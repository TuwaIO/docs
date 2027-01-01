import { createElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { en, I18nProvider, uk, zhCN } from '../i18n';
import { PAGE_METADATA } from '../i18n/pageMetadata';
import { paymentsComparisonTexts } from '../i18n/paymentsComparison';
import { verifiedAsOf } from './comparisons';
import { PAYMENTS } from './comparisons/payments';

vi.mock('nextra/components', () => ({
  Callout: ({ children }: { children: ReactNode }) => createElement('aside', null, children),
}));
// The pages of Nextra come from its page map, which only Next.js can read: here the hub has none
vi.mock('@/lib/hubPages', () => ({ getHubPages: async () => [] }));
vi.mock('./hubPages', () => ({ getHubPages: async () => [] }));

const englishRoute = await import('../app/(default)/(home)/comparisons/payments/page');
const languageRoute = await import('../app/[lang]/(home)/comparisons/payments/page');
const { default: sitemap } = await import('../app/sitemap');
const { getLlmsIndex } = await import('./llms');

// What search engines, messengers and AI agents read of the comparison of Quasar Payments without the page itself: they
// show it without its notice, so every one of these texts says on its own that Payments is not live

const ROUTE = '/comparisons/payments';
const LANGUAGES = [
  ['en', en, ''],
  ['uk', uk, '/uk'],
  ['zh-CN', zhCN, '/zh-CN'],
] as const;
const NOT_LIVE = { en: 'not live in production', uk: 'у продакшні ще не працює', 'zh-CN': '尚未在生产环境上线' };

describe('the address of the comparison of Quasar Payments', () => {
  it.each(LANGUAGES)('has a title, a description and a URL of its own: %s', async (locale, _labels, prefix) => {
    const metadata =
      locale === 'en'
        ? englishRoute.metadata
        : await languageRoute.generateMetadata({ params: Promise.resolve({ lang: locale }) });
    expect(metadata.alternates).toMatchObject({
      canonical: `${prefix}${ROUTE}`,
      languages: { en: ROUTE, uk: `/uk${ROUTE}`, 'zh-CN': `/zh-CN${ROUTE}`, 'x-default': ROUTE },
    });
    const [title, description] = [metadata.title as string, metadata.description!];
    if (locale !== 'en') expect({ title, description }).toEqual(PAGE_METADATA[locale]![ROUTE]);
    expect(description).toContain(NOT_LIVE[locale]);
    // A search result cuts a longer title or description off
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description.length).toBeLessThanOrEqual(170);
    // They name products of the comparison, and count the rest right
    const shown = PAYMENTS.competitors.filter(({ name }) => description.includes(name));
    const others = { en: 'six others', uk: 'ще шістьма', 'zh-CN': '等十款产品' }[locale];
    expect(description).toContain(others);
    expect(shown).toHaveLength(4);
    expect(PAYMENTS.competitors).toHaveLength(10);
  });

  it.each(LANGUAGES)(
    'tells search engines what it is, with no review and no rating: %s',
    async (locale, _l, prefix) => {
      const params = Promise.resolve(locale === 'en' ? {} : { lang: locale });
      const page = (await englishRoute.default({ params })) as ReactElement;
      const html = renderToStaticMarkup(createElement(I18nProvider, { initialLocale: locale, children: page }));
      expect(html).toContain(`>${paymentsComparisonTexts[locale].title}</h1>`);

      const [json] = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(
        ([, found]) => found!,
      );
      const graph = (JSON.parse(json!) as { '@graph': Record<string, unknown>[] })['@graph'];
      const url = `https://docs.tuwa.io${prefix}${ROUTE}`;
      const title = locale === 'en' ? englishRoute.metadata.title : PAGE_METADATA[locale]![ROUTE]!.title;
      expect(graph).toHaveLength(2);
      expect(graph[0]).toMatchObject({
        '@type': 'TechArticle',
        url,
        headline: title,
        inLanguage: locale,
        dateModified: verifiedAsOf(PAYMENTS),
        about: PAYMENTS.competitors.map(({ name }) => ({ name })),
      });
      expect(graph[1]).toMatchObject({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { position: 1, name: 'Docs Hub' },
          { position: 2, item: `https://docs.tuwa.io${prefix}/comparisons` },
          { position: 3, item: url },
        ],
      });
      expect(json).not.toMatch(/Review|Rating/);
    },
  );

  it('is in the sitemap, and in llms.txt with the words that Payments is not live', async () => {
    const urls = (await sitemap()).map(({ url }) => url);
    for (const [, , prefix] of LANGUAGES) expect(urls).toContain(`https://docs.tuwa.io${prefix}${ROUTE}`);
    const comparisons = (await getLlmsIndex()).split('## Comparisons')[1]!.split('\n## ')[0]!.trim().split('\n');
    expect(comparisons).toHaveLength(2);
    expect(comparisons[0]).toMatch(
      /^- \[[^\]]+\]\(https:\/\/docs\.tuwa\.io\/comparisons\/payments\): .*not live in production/,
    );
    for (const { fullName, name } of PAYMENTS.competitors) expect(comparisons[0]).toContain(fullName ?? name);
    expect(comparisons[1]).toMatch(/^- \[[^\]]+\]\(https:\/\/docs\.tuwa\.io\/comparisons\): /);
  });

  // The dictionaries go to the browser with every page of the hub: these texts are as long as a quarter of one
  it('keeps its texts out of the dictionaries', () => {
    for (const [locale, labels] of LANGUAGES) {
      const dictionary = JSON.stringify(labels);
      expect(dictionary).not.toContain(paymentsComparisonTexts[locale].radar.lead);
      expect(dictionary).not.toContain(paymentsComparisonTexts[locale].costs!.lead);
    }
  });
});
