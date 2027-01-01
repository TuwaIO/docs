import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import englishMeta from '../content/countries/_meta';
import { en, uk, zhCN } from '../i18n';
import { COUNTRY_PAGES } from '../i18n/countries';
import ukMeta from '../i18n/uk/countries/_meta';
import zhMeta from '../i18n/zh-CN/countries/_meta';
import { HUB_SECTIONS } from './hubPages';
import { hasLanguageUrl } from './languageUrls';

const SRC = join(__dirname, '..');
/** The MDX pages of a folder, by name without the extension. */
const pagesIn = (folder: string) =>
  readdirSync(join(SRC, folder))
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => file.replace(/\.mdx$/, ''))
    .sort();
const routeOf = (page: string) => (page === 'index' ? '/countries' : `/countries/${page}`);

// The country pages are written in English and translated into Ukrainian and Simplified Chinese: each translation is
// served at the language URL of its page, the sidebar names each country in the language of the reader
describe('the country pages', () => {
  it('serve the translation of every English page at its language URL', () => {
    const pages = pagesIn('content/countries');
    expect(pages.length).toBeGreaterThan(30);
    expect(Object.keys(COUNTRY_PAGES).sort()).toEqual(pages.map(routeOf).sort());
    for (const page of pages) {
      const loaders = COUNTRY_PAGES[routeOf(page)]!;
      for (const [language, folder] of [
        ['uk', 'i18n/uk/countries'],
        ['zh-CN', 'i18n/zh-CN/countries'],
      ] as const) {
        expect(existsSync(join(SRC, folder, `${page}.mdx`))).toBe(true);
        // The loader imports the translation of this page, in this language
        expect(String(loaders[language])).toContain(`/${language}/countries/${page}.mdx`);
      }
      expect(hasLanguageUrl(routeOf(page))).toBe(true);
    }
    expect(pagesIn('i18n/uk/countries')).toEqual(pages);
    expect(pagesIn('i18n/zh-CN/countries')).toEqual(pages);
  });

  it('name each country in the sidebar of every language, from the _meta of its translations', () => {
    for (const [labels, meta] of [
      [en, englishMeta],
      [uk, ukMeta],
      [zhCN, zhMeta],
    ] as const) {
      for (const [page, title] of Object.entries(meta)) {
        expect(labels.nextra.sidebar[`countries/${page}`]).toBe(title);
      }
    }
    expect(Object.keys(ukMeta).sort()).toEqual(Object.keys(englishMeta).sort());
    expect(Object.keys(zhMeta).sort()).toEqual(Object.keys(englishMeta).sort());
    expect([en, uk, zhCN].map((labels) => [labels.nextra.sidebar.countries, labels.nav.countries])).toEqual([
      ['Countries', 'Countries'],
      ['Країни', 'Країни'],
      ['国家和地区', '国家和地区'],
    ]);
  });

  // The Terms of Service close all of Quasar Cloud there, not only Payments: a reader must learn it before they sign up
  it.each([
    ['content/countries', ' does not offer Quasar Cloud in ', 'TUWA does not offer Quasar Cloud yet.'],
    ['i18n/uk/countries', ' TUWA поки не пропонує Quasar Cloud', ' TUWA поки не пропонує Quasar Cloud.'],
    ['i18n/zh-CN/countries', 'TUWA 暂不在', 'TUWA 暂不在欧盟、欧洲经济区和英国提供 Quasar Cloud。'],
  ])('say that Quasar Cloud is not offered in the EU, the EEA and the UK yet: %s', (folder, note, inIndex) => {
    const read = (page: string) => readFileSync(join(SRC, folder, `${page}.mdx`), 'utf8').replace(/\n(?=\S)/g, ' ');
    for (const page of ['eu', 'united-kingdom']) {
      const intro = read(page).split('\n## ')[0]!;
      expect(intro).toContain(note);
      expect(intro).toContain('](https://tuwa.io/terms)');
      expect(intro).toContain('Community Edition');
    }
    expect(read('index')).toContain(inIndex);
    for (const page of pagesIn(folder).filter((name) => !['index', 'eu', 'united-kingdom'].includes(name))) {
      expect(read(page)).not.toContain(note);
    }
  });

  it('are a section of the hub, in the sitemap and llms.txt', () => {
    expect(HUB_SECTIONS.map((section) => section.id)).toContain('countries');
  });

  it('have a route in English and at the language URLs', () => {
    for (const root of ['(default)', '[lang]']) {
      expect(existsSync(join(SRC, 'app', root, 'countries/[[...mdxPath]]/page.tsx'))).toBe(true);
    }
  });
});
