import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// A link to a section led nowhere, and one to a section of another page opened the top of that page: its anchor kept the
// dash an emoji of the heading leaves in an id, and the heading has an id of its own
const src = path.resolve(__dirname, '..');
const content = path.join(src, 'content');
const read = (file: string) => readFileSync(file, 'utf8');
const files = (folder: string, extension: RegExp) =>
  readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => extension.test(file))
    .map((file) => path.join(folder, file));

const anchors = new Map(
  files(content, /\.mdx?$/).map((file) => [
    `/${path.relative(content, file).replace(/\.mdx?$/, '')}`.replace(/\/index$/, ''),
    new Set([...read(file).matchAll(/^#{1,6} .*\[#([^\]]+)\] *$/gm)].map(([, id]) => id)),
  ]),
);
const links = [...files(content, /\.mdx?$/), ...files(path.join(src, 'components'), /\.tsx$/)].flatMap((file) =>
  [...read(file).matchAll(/["'(](\/(?:quasar|guides|countries)[a-z0-9/-]*)#([a-z0-9-]+)["')]/g)].map(
    ([, page, anchor]) => ({ from: path.relative(src, file), page: page!, anchor: anchor! }),
  ),
);

describe('a link to a section of the same page', () => {
  it('leads to a section the page has', () => {
    const own = files(content, /\.mdx?$/).flatMap((file) =>
      [...read(file).matchAll(/\]\(#([^)]+)\)|href="#([^"]+)"/g)].map(([, inText, inTag]) => ({
        page: `/${path.relative(content, file).replace(/\.mdx?$/, '')}`.replace(/\/index$/, ''),
        anchor: (inText ?? inTag)!,
      })),
    );
    expect(own.length).toBeGreaterThan(5);
    expect(own.filter(({ page, anchor }) => !anchors.get(page)?.has(anchor))).toEqual([]);
  });
});

describe('a link to a section of another page', () => {
  it('leads to a section that page has', () => {
    expect(links.length).toBeGreaterThan(15);
    // The reference of the API builds its sections in the browser
    const dead = links.filter(({ page, anchor }) => page !== '/quasar/api' && !anchors.get(page)?.has(anchor));
    expect(dead).toEqual([]);
  });
});
