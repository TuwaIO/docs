import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { DottedParts, SectionBar } from '../components/home/SectionHead';

// The lines in mono caps that name what a section holds (`9 products · 5 stages · 27 packages`) are longer than the
// screen of a small phone. They broke wherever a space was: a number at the end of a line, its word on the next one, and
// `Apache-2.0` at its hyphen

const components = path.resolve(__dirname, '../components');
const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    return statSync(full).isDirectory() ? sources(full) : /\.tsx$/.test(entry) ? [full] : [];
  });

describe('the parts of a line set apart by dots', () => {
  const parts = ['27 пакетів', 'Перевірено 1 жовтня 2026 р.', 'Apache-2.0'];
  /** The pieces a line may break between, and what stands between them. */
  const piecesOf = (html: string) => {
    const pieces = [
      ...html.matchAll(/<span class="inline-block">(.*?)<\/span>(?= <span class="inline-block">|<\/(?:span|p)>)/g),
    ];
    return pieces.map(([, piece]) => piece!.replace(/<[^>]+>/g, ''));
  };

  it('break between two parts, after the dot, and never inside a part', () => {
    const html = renderToStaticMarkup(createElement(DottedParts, { parts }));
    expect(piecesOf(html)).toEqual(['27 пакетів\u00a0·', 'Перевірено 1 жовтня 2026 р.\u00a0·', 'Apache-2.0']);
    // Nothing of the line stands outside its pieces but the spaces between them
    expect(html.replace(/<span class="inline-block">.*?<\/span>(?= <span class="inline-block">|<\/span>$)/g, '')).toBe(
      '<span>  </span>',
    );
  });

  it('are read without the dots, and a part alone has none', () => {
    const html = renderToStaticMarkup(createElement(DottedParts, { parts }));
    expect(html.match(/<span aria-hidden="true">\u00a0·<\/span>/g)).toHaveLength(2);
    expect(renderToStaticMarkup(createElement(DottedParts, { parts: ['8 products'] }))).toBe(
      '<span><span class="inline-block">8 products</span></span>',
    );
  });

  it('stand so in the bar of every section', () => {
    const bar = renderToStaticMarkup(createElement(SectionBar, { number: 1, name: 'Екосистема', meta: parts }));
    expect(piecesOf(bar)).toHaveLength(3);
  });

  it('and in every line over a title that has more than one', () => {
    const kickers = sources(components).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/<Kicker>([\s\S]*?)<\/Kicker>/g)].map(([, inside]) => ({
        file: path.basename(file),
        inside: inside!,
      })),
    );
    expect(kickers.length).toBeGreaterThan(5);
    const joined = kickers.filter(({ inside }) => inside.includes('DottedParts')).map(({ file }) => file);
    expect(joined.sort()).toEqual(['ComparisonsContent.tsx', 'PoliciesContent.tsx', 'StackConfigurator.tsx']);
    // The 404 page sets the address it was asked for after the dot: that may break anywhere
    for (const { file, inside } of kickers) if (file !== 'NotFoundContent.tsx') expect(inside, file).not.toContain('·');
  });
});
