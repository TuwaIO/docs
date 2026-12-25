import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { en, I18nProvider, uk, zhCN } from '../i18n';
import { PAGE_METADATA } from '../i18n/pageMetadata';

vi.mock('nextra/components', () => ({
  Callout: ({ children }: { children: ReactNode }) => createElement('aside', null, children),
}));
// The pages of Nextra come from its page map, which only Next.js can read: here the hub has none
vi.mock('@/lib/hubPages', () => ({ getHubPages: async () => [] }));
vi.mock('./hubPages', () => ({ getHubPages: async () => [] }));

const { PaymentsContent } = await import('../components/PaymentsContent');
const { SectionBar } = await import('../components/home/SectionHead');
const { homeEdgeToEdgeClassName } = await import('../components/home/homeLayout');
const englishRoute = await import('../app/(default)/(home)/payments/page');
const languageRoute = await import('../app/[lang]/(home)/payments/page');
const { default: sitemap } = await import('../app/sitemap');
const { default: topMeta } = await import('../content/_meta');
const { PAYMENTS } = await import('./comparisons/payments');
const { DEFAULT_STACK_OPTIONS, stackQuery } = await import('./configurator/generate');
const { getPackageDetails } = await import('./packages');
const { hasLanguageUrl } = await import('./languageUrls');
const { getLlmsIndex } = await import('./llms');

// The page that says what Quasar Payments does and sends the reader on: how a payment goes, the four ways to start and
// what to read next, on the frame of the main page

type Language = 'en' | 'uk' | 'zh-CN';
const LANGUAGES = [
  ['en', en, ''],
  ['uk', uk, '/uk'],
  ['zh-CN', zhCN, '/zh-CN'],
] as const;
const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const source = read('components/PaymentsContent.tsx');
const inLanguage = (locale: Language, children: ReactElement) =>
  renderToStaticMarkup(createElement(I18nProvider, { initialLocale: locale, children }));
const render = (locale: Language) => inLanguage(locale, createElement(PaymentsContent));
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
const headingsOf = (html: string) =>
  [...html.matchAll(/<h([1-6])[^>]*>(.*?)<\/h\1>/g)].map(([, level, name]) => `${level} ${words(name!)}`);
const hrefsOf = (html: string) =>
  [...html.matchAll(/ href="([^"]+)"/g)].map(([, href]) => href!.replace(/&amp;/g, '&'));
/** The part of the page a heading names, by the id of the part. */
const partOf = (html: string, id: string) => {
  const start = html.indexOf(`<section id="${id}"`);
  expect(start, id).toBeGreaterThan(-1);
  const next = html.indexOf('<section id="', start + 1);
  return html.slice(start, next === -1 ? undefined : next);
};

const REFERENCE = 'https://payments.docs.tuwa.io/';
/** What the notice of the page says in every language, and what goes with it on the day Payments is live. */
const NOT_LIVE = { en: 'not live in production', uk: 'у продакшні ще не працює', 'zh-CN': '尚未在生产环境上线' };
/** The Terms have a Ukrainian text; the Chinese page links the English one. */
const TERMS = { en: 'https://tuwa.io/terms', uk: 'https://tuwa.io/terms?lang=uk', 'zh-CN': 'https://tuwa.io/terms' };

describe('the Payments page', () => {
  it('stands on the frame of the main page, and the footer takes the sides of that frame', () => {
    expect(source).toContain('<div className={`${homeContentClassName} ${homeFrameClassName}`}>');
    expect(read('components/HubShell.tsx')).toMatch(/const FRAMED_PAGES = \[[^\]]*'\/payments'[^\]]*\];/);
  });

  it.each(LANGUAGES)('has a heading for every part and every way to start, none skipped: %s', (locale, labels) => {
    const { title, bars, groups, entries } = labels.payments;
    const html = render(locale);
    expect(headingsOf(html)).toEqual([
      `1 ${title}`,
      `2 01 / ${bars.steps}`,
      `2 02 / ${bars.start}`,
      `3 ${groups.buyer.name}`,
      `4 ${entries.link.name}`,
      `4 ${entries.component.name}`,
      `3 ${groups.server.name}`,
      `4 ${entries.sdk.name}`,
      `4 ${entries.webhooks.name}`,
      `2 03 / ${bars.next}`,
    ]);
    // Each part is named by its heading
    const names = [...html.matchAll(/<section [^>]*aria-labelledby="([^"]+)"/g)].map(([, id]) => id);
    expect(names).toHaveLength(5);
    for (const id of names) expect(html).toMatch(new RegExp(`<h[23] id="${id}"`));
  });

  // On the main page the name of a bar stands over the title of its section, which is the heading
  it('makes the name of a bar a heading only where its section has no other title', () => {
    const bar = { number: 1, name: 'Ecosystem', meta: ['8 products'] };
    expect(headingsOf(renderToStaticMarkup(createElement(SectionBar, bar)))).toEqual([]);
    const named = renderToStaticMarkup(createElement(SectionBar, { ...bar, titleId: 'ecosystem-title' }));
    expect(headingsOf(named)).toEqual(['2 01 / Ecosystem']);
    expect(named).toContain('<h2 id="ecosystem-title"');
  });

  it.each(LANGUAGES)('says under its title that Payments is not live yet: %s', (locale) => {
    const header = render(locale).split('</header>')[0]!;
    expect(header.slice(header.indexOf('<aside>'))).toContain(NOT_LIVE[locale]);
  });

  // A developer learns it here, before the setup, and it stays when the notice goes
  it.each(LANGUAGES)('says under the notice that Quasar Cloud needs an approved request: %s', (locale, labels) => {
    const { before, terms, after } = labels.payments.access;
    const header = render(locale).split('</header>')[0]!;
    const access = words(header.slice(header.indexOf('</aside>')));
    expect(access.replace(/ /g, '')).toBe(`${before}${terms}${after}`.replace(/ /g, ''));
    expect(hrefsOf(header).at(-1)).toBe(TERMS[locale]);
  });

  // The comparison names this page as the source of what TUWA does not do
  it.each(LANGUAGES)('says under its lead what Quasar does not do: %s', (locale, labels) => {
    const { lead, limits } = labels.payments;
    expect(words(render(locale))).toContain(`${lead} ${limits}`);
    const sources = Object.values(PAYMENTS.tuwa.facts).map(({ mark, sourceUrl }) => [mark, sourceUrl]);
    expect(sources).toContainEqual(['no', 'https://docs.tuwa.io/payments']);
  });

  it.each(LANGUAGES)('leads from its title to the reference and to the API: %s', (locale, labels, prefix) => {
    const header = render(locale).split('</header>')[0]!;
    expect(hrefsOf(header).slice(0, 2)).toEqual([REFERENCE, `${prefix}/quasar/api`]);
    expect(words(header)).toContain(`${labels.payments.reference} ${labels.payments.api}`);
  });

  it.each(LANGUAGES)('tells how a payment goes in four numbered steps: %s', (locale, labels) => {
    const { steps, meta } = labels.payments;
    const part = partOf(render(locale), 'steps');
    const list = part.slice(part.indexOf('<ol'), part.indexOf('</ol>'));
    const items = list
      .split('<li')
      .slice(1)
      .map((item) => words(`<li${item}`));
    expect(items).toEqual(
      [steps.invoice, steps.checkout, steps.check, steps.receipt].map(
        ({ name, text }, index) => `0${index + 1} ${name} ${text}`,
      ),
    );
    expect(words(part.slice(0, part.indexOf('<ol')))).toContain(meta.steps);
    expect(meta.steps).toMatch(new RegExp(`^${items.length} `));
  });

  it.each(LANGUAGES)('shows the four ways to start, each with its code and its page: %s', (locale, labels, prefix) => {
    const { entries, groups, meta } = labels.payments;
    const part = partOf(render(locale), 'start');
    const rows = part.split('<li').slice(1);
    expect(rows.map((row) => row.match(/<code[^>]*>(.*?)<\/code>/)?.[1]).map((code) => words(` ${code}`))).toEqual([
      'payUrl',
      '<PaymentCheckout token={…} />',
      'payments.createInvoice()',
      'invoice.paid · verifyWebhook()',
    ]);
    expect(rows.flatMap(hrefsOf)).toEqual([
      `${prefix}/quasar/api#api-1/tag/invoices`,
      `${REFERENCE}?path=/docs/packages-nova-payments-overview--docs`,
      `${REFERENCE}?path=/docs/packages-quasar-sdk-overview--docs`,
      `${prefix}/quasar/webhooks#payment-events`,
    ]);
    const shown = [entries.link, entries.component, entries.sdk, entries.webhooks];
    shown.forEach(({ name, text, action }, index) => {
      expect(words(`<li${rows[index]}`).startsWith(`${name} ${text} `)).toBe(true);
      expect(words(`<li${rows[index]!.split('</li>')[0]}`).endsWith(action)).toBe(true);
    });
    for (const { note } of [groups.buyer, groups.server]) expect(words(part)).toContain(note);
    expect(words(part)).toContain(meta.parts);
    expect(meta.parts).toMatch(new RegExp(`^${rows.length} `));
  });

  it.each(LANGUAGES)(
    'ends with six pages to read, each row one link that names its address: %s',
    (locale, labels, prefix) => {
      const { configurator, reference, api, quota, countries, comparison, meta } = labels.payments;
      const part = partOf(render(locale), 'next');
      const rows = part
        .split('<li')
        .slice(1)
        .map((row) => `<li${row.split('</li>')[0]}`);
      expect(rows.map(words)).toEqual([
        `${configurator} docs.tuwa.io/configurator`,
        `${reference} payments.docs.tuwa.io`,
        `${api} docs.tuwa.io/quasar/api`,
        `${quota} docs.tuwa.io/quasar/quotas-and-limits`,
        `${countries} docs.tuwa.io/countries`,
        `${comparison} docs.tuwa.io/comparisons/payments`,
      ]);
      expect(rows.flatMap(hrefsOf)).toEqual([
        `${prefix}/configurator?${stackQuery({ ...DEFAULT_STACK_OPTIONS, solana: true, payments: true })}`,
        REFERENCE,
        `${prefix}/quasar/api`,
        `${prefix}/quasar/quotas-and-limits#payments`,
        `${prefix}/countries`,
        `${prefix}/comparisons/payments`,
      ]);
      for (const row of rows) {
        expect(row).toMatch(/^<li[^>]*><a [^>]*>.*<\/a>$/);
        // The row is edge to edge: the outline of the browser around it would lie under the bar above
        expect(row).toContain('focus-visible:-outline-offset-2');
      }
      expect(meta.pages).toMatch(new RegExp(`^${rows.length} `));
    },
  );

  // The footer starts right under the last line of the page, and the sides of the frame it runs on would lie over the
  // lower half of a cross there
  it('ends on a line from side to side of the frame, with no cross cut in half', () => {
    const part = partOf(render('en'), 'next');
    const [bar, list] = [part.slice(0, part.indexOf('<ul')), part.slice(part.indexOf('<ul'))];
    expect(bar.match(/ -top-\[6px\]"/g)).toHaveLength(2);
    expect(list).not.toMatch(/ -(?:top|bottom)-\[6px\]"/);
    expect(list.match(/^<ul role="list" class="([^"]*)"/)![1]).toContain(homeEdgeToEdgeClassName);
    expect(list.match(/<li class="([^"]*)"/g)!.at(-1)).toContain('border-b');
  });

  it('opens another site in a new tab and a page of the hub in this one', () => {
    const anchors = [...render('uk').matchAll(/<a [^>]*>/g)].map(([anchor]) => anchor);
    expect(anchors).toHaveLength(13);
    for (const anchor of anchors) {
      const leaves = anchor.includes(' href="https://');
      expect(anchor.includes('target="_blank" rel="noopener noreferrer"'), anchor).toBe(leaves);
      if (!leaves) expect(anchor).toContain(' href="/uk/');
    }
  });

  it('knows the packages at the addresses of their references', () => {
    const packages = getPackageDetails();
    const hrefs = hrefsOf(render('en'));
    expect(hrefs).toContain(packages['@tuwaio/nova-payments']!.docsUrl);
    expect(hrefs).toContain(packages['@tuwaio/quasar-sdk']!.docsUrl);
  });

  it('links a tag that the API reference has', () => {
    expect(read('../public/quasar-openapi.yaml')).toMatch(/^tags:\n(?: {2}.*\n)* {2}- name: Invoices$/m);
  });

  // The names on the grid of the icons are 16px: at 20px their pixels come out uneven
  it('draws the icon of a way to start at 16px in a square of 34px', () => {
    const rows = partOf(render('en'), 'start').split('<li').slice(1);
    for (const row of rows) {
      const square = row.slice(row.indexOf('<span aria-hidden="true"'), row.indexOf('</span>'));
      expect(square).toMatch(/h-\[34px\] w-\[34px\]/);
      expect(square).toMatch(/<svg[^>]* class="h-4 w-4"/);
    }
  });

  it('has no gradient, no round corner, no motion of its own and no icon of another set', () => {
    expect(source).not.toMatch(/bg-clip-text|gradient|backdrop-blur|rounded-|@heroicons|animate-|assemble/);
  });

  it('keeps to the words of the product: software for invoices, not a gateway', () => {
    const english = words(render('en'));
    expect(english).not.toMatch(/\b(gateway|processor|seamless|comprehensive|powerful|effortless|robust)\b|!/i);
    expect(english).not.toMatch(/TUWA (accepts|processes)/i);
    expect(words(render('uk'))).not.toMatch(/руші|обрати|оберіть|обер|шлюз|!/i);
    expect(words(render('zh-CN'))).not.toMatch(/网关|！/);
  });
});

describe('the address of the Payments page', () => {
  it('has a page of its own in every language', async () => {
    expect(hasLanguageUrl('/payments')).toBe(true);
    const titles = new Set<unknown>();
    for (const [locale, , prefix] of LANGUAGES) {
      const metadata =
        locale === 'en'
          ? englishRoute.metadata
          : await languageRoute.generateMetadata({ params: Promise.resolve({ lang: locale }) });
      expect(metadata.alternates).toMatchObject({
        canonical: `${prefix}/payments`,
        languages: { en: '/payments', uk: '/uk/payments', 'zh-CN': '/zh-CN/payments' },
      });
      titles.add(metadata.title);
      expect(metadata.title).toContain('Quasar Payments');
      expect(metadata.description).toContain('Quasar Payments');
      // A search result and the preview of a link are read without the page and its notice
      expect(metadata.description).toContain(NOT_LIVE[locale]);
      // A search result cuts a longer title or description off
      expect((metadata.title as string).length).toBeLessThanOrEqual(65);
      expect(metadata.description!.length).toBeLessThanOrEqual(170);
    }
    expect(titles.size).toBe(3);
  });

  it.each(LANGUAGES)('tells search engines what it is and where it stands: %s', async (locale, _labels, prefix) => {
    const params = Promise.resolve(locale === 'en' ? {} : { lang: locale });
    const html = inLanguage(locale, (await englishRoute.default({ params })) as ReactElement);
    const [data] = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(([, json]) =>
      JSON.parse(json!),
    ) as [{ '@graph': Record<string, unknown>[] }];
    const url = `https://docs.tuwa.io${prefix}/payments`;
    expect(data['@graph'][0]).toMatchObject({
      '@type': 'WebPage',
      url,
      inLanguage: locale,
      name: locale === 'en' ? englishRoute.metadata.title : PAGE_METADATA[locale]!['/payments']!.title,
    });
    expect(data['@graph'][1]).toMatchObject({
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: 'Docs Hub' }, { name: 'Payments', item: url }],
    });
  });

  it('is in the sitemap and at the start of llms.txt, which says that Payments is not live', async () => {
    const urls = (await sitemap()).map(({ url }) => url);
    for (const [, , prefix] of LANGUAGES) expect(urls).toContain(`https://docs.tuwa.io${prefix}/payments`);
    const start = (await getLlmsIndex()).split('## Start here')[1]!.split('\n## ')[0]!;
    expect(start).toMatch(/^- \[Payments\]\(https:\/\/docs\.tuwa\.io\/payments\): .*not live in production/m);
  });

  // Nextra lists a React page that its `_meta` does not name at the end of the menu, under its title for search engines
  it('is the first section of the documentation, under its short name', () => {
    expect(Object.keys(topMeta).slice(0, 2)).toEqual(['index', 'payments']);
    expect(topMeta.payments).toEqual({ type: 'page', title: 'Payments', href: '/payments' });
  });
});
