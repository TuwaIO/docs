import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { uk, zhCN } from '../i18n';
import { headingTranslation } from './headingTranslation';

// A section added to a translated page kept its English name in the list of the page's contents: the list is translated
// by the dictionaries, apart from the page
const content = path.resolve(__dirname, '../content');
const pages = ['quasar', 'guides'].flatMap((section) =>
  readdirSync(path.join(content, section))
    .filter((file) => file.endsWith('.mdx') && file !== 'api.mdx')
    .map((file) => ({ route: `${section}/${file.replace(/\.mdx$/, '')}`, file: path.join(content, section, file) })),
);

/** The ids of the headings of a page: every one has its own, which its list of contents links to. */
const headingsOf = (file: string) =>
  [
    ...readFileSync(file, 'utf8')
      .replace(/^(```|~~~)[^]*?^\1/gm, '')
      .matchAll(/^#{2,6} +(.+?)(?: *\[#([^\]]+)\])? *$/gm),
  ].map(([, text, id]) => ({ text, id }));

describe('the list of contents of a translated page', () => {
  it.each(pages)('has every heading of $route in both languages', ({ route, file }) => {
    const headings = headingsOf(file);
    expect(headings.length).toBeGreaterThan(0);
    for (const [language, dictionary] of Object.entries({ uk, 'zh-CN': zhCN })) {
      const missing = headings.filter(({ id }) => !id || !headingTranslation(dictionary.nextra.headings, route, id));
      expect({ language, missing: missing.map(({ text }) => text) }).toEqual({ language, missing: [] });
    }
  });
});
