import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { compile } from 'tailwindcss';
import { describe, expect, it } from 'vitest';

import * as home from '../components/home/homeLayout';
import * as ledger from '../components/home/ledgerLayout';

const sources = [path.resolve(__dirname, '..'), path.resolve(__dirname, '../../../../packages/docs-ui/src')];

/**
 * Every class of the hub and of docs-ui that waits for a width of the window and for nothing else, without the prefix
 * of docs-ui. Tailwind sorts a class of two conditions (`lg:dark:`) by the other one.
 */
const widthClasses = new Set(
  sources
    .flatMap((folder) =>
      readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((file) => path.join(folder, file)),
    )
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .flatMap(
      (file) =>
        readFileSync(file, 'utf8').match(/(?<=[\s'"`:])(?:sm|md|lg|xl|2xl|min-\[[\d.]+(?:px|rem)\]):[^\s'"`]+/g) ?? [],
    )
    .filter((name) => name.replace(/\[[^\]]*\]/g, '').split(':').length === 2),
);

/** The rules Tailwind writes for some classes, in their order: the class and the width it waits for, in pixels. */
async function rulesOf(classes: Iterable<string>) {
  const { build } = await compile(
    `@theme { --spacing: 0.25rem; ${Object.entries({ sm: 40, md: 48, lg: 64, xl: 80, '2xl': 96 })
      .map(([name, width]) => `--breakpoint-${name}: ${width}rem;`)
      .join(' ')} } @tailwind utilities;`,
  );
  const rules: { name: string; width: number }[] = [];
  let width = 0;
  for (const line of build([...classes]).split('\n')) {
    const media = line.match(/^@media \(width >= ([\d.]+)(px|rem)\)/);
    if (media) width = Number(media[1]) * (media[2] === 'rem' ? 16 : 1);
    if (line === '}') width = 0;
    const name = line.match(/^\s*\.((?:\\.|[\w-])+)/)?.[1];
    if (name) rules.push({ name: name.replaceAll('\\', ''), width });
  }
  return rules;
}

describe('the widths at which the pages change', () => {
  // Tailwind sorts them by their unit first: a rule from `min-[1600px]` stands before the rule from `xl` (80rem), which
  // then wins at every width. So the margins of the column stayed at 48px from 1600px, and the cell of a project in a
  // ledger at 260px from 1440px. A width past the first breakpoint of Tailwind is written in rem, as its own are
  it('come in their order in the styles, so that the widest one wins', async () => {
    expect(widthClasses.size).toBeGreaterThan(100);
    const rules = await rulesOf(widthClasses);
    expect(rules.length).toBeGreaterThan(100);
    const late = rules.filter(({ width }, index) => rules.slice(index).some((next) => next.width < width));
    expect(late.map(({ name }) => name)).toEqual([]);
  });

  it('give the column its margins and the ledgers their first cell', async () => {
    /** The last rule with a name that starts so, which wins in a window as wide as `width`. */
    const winner = async (classes: string, start: string, width: number) =>
      (await rulesOf(classes.split(' ')))
        .filter((rule) => rule.width <= width && rule.name.split(':').at(-1)!.startsWith(start))
        .at(-1)
        ?.name.split(':')
        .at(-1);
    for (const [width, step] of [
      [390, 4],
      [768, 8],
      [1280, 12],
      [1599, 12],
      [1600, 14],
      [2560, 14],
    ] as const) {
      expect(await winner(home.homeContentClassName, 'px-', width)).toBe(`px-${step}`);
      expect(await winner(home.homeBleedClassName, 'px-', width)).toBe(`px-${step}`);
      expect(await winner(home.homeBleedClassName, '-mx-', width)).toBe(`-mx-${step}`);
      expect(await winner(home.homeEdgeToEdgeClassName, '-mx-', width)).toBe(`-mx-${step}`);
      expect(await winner(home.homeMarginLeftClassName, 'pl-', width)).toBe(`pl-${step}`);
      expect(await winner(home.homeMarginRightClassName, 'pr-', width)).toBe(`pr-${step}`);
    }
    for (const [width, cell] of [
      [1024, 260],
      [1439, 260],
      [1440, 300],
      [1920, 300],
    ] as const) {
      expect(await winner(ledger.ledgerProductGrid, 'grid-cols-', width)).toBe(`grid-cols-[${cell}px_minmax(0,1fr)]`);
    }
  });
});
