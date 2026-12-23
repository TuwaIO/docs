import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { en, formatLabel, I18nProvider, uk, zhCN } from '../i18n';
import { paymentsComparisonTexts } from '../i18n/paymentsComparison';
import {
  type Comparison,
  formatCheckDate,
  formatCost,
  fullNameOf,
  MARKS,
  productsOf,
  sourcesByProduct,
  sumsOf,
  verifiedAsOf,
} from './comparisons';
import { PACKAGES } from './comparisons/packages';
import { PAYMENTS } from './comparisons/payments';
import { type ComparisonTexts, packagesTexts } from './comparisons/texts';

vi.mock('nextra/components', () => ({
  Callout: ({ children }: { children: ReactNode }) => createElement('aside', null, children),
}));

const { ComparisonsContent } = await import('../components/comparisons/ComparisonsContent');
const { MarkIcon } = await import('../components/comparisons/MarkIcon');
const { PackagesComparison } = await import('../components/comparisons/PackagesComparison');
const { PaymentsComparison } = await import('../components/comparisons/PaymentsComparison');

// The two comparisons in paper and ink, on the frame of the main page: one set of components draws both, with the radar in
// lines of 1px with square points, the criteria on shared lines, marks as squares, and no colour but ink and the accent

type Language = 'en' | 'uk' | 'zh-CN';
const LANGUAGES = [
  ['en', en],
  ['uk', uk],
  ['zh-CN', zhCN],
] as const;

const folder = path.resolve(__dirname, '../components/comparisons');
const read = (file: string) => readFileSync(path.join(folder, file), 'utf8');
const sources = readdirSync(folder).filter((file) => /\.tsx?$/.test(file));
const inLanguage = (locale: Language, children: ReactElement) =>
  renderToStaticMarkup(createElement(I18nProvider, { initialLocale: locale, children }));
const draw = {
  packages: (locale: Language = 'en') => inLanguage(locale, createElement(PackagesComparison)),
  payments: (locale: Language = 'en') =>
    inLanguage(locale, createElement(PaymentsComparison, { texts: paymentsComparisonTexts[locale] })),
};
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
/**
 * The width of a word in mono caps of 11px: a letter of Geist Mono is 0.6em wide, a Chinese character 1em, and each is
 * followed by its tracking.
 */
const monoWidth = (word: string, tracking: number) =>
  [...word].reduce((sum, letter) => sum + ((letter.codePointAt(0) ?? 0) > 0x2e80 ? 1 : 0.6) + tracking, 0) * 11;
/** The part of a page from the start of one tag to the end of another. */
const partOf = (html: string, start: string, end: string) => {
  const from = html.indexOf(start);
  expect(from, start).toBeGreaterThan(-1);
  return html.slice(from, html.indexOf(end, from) + end.length);
};

interface Page {
  comparison: Comparison;
  render: (locale?: Language) => string;
  texts: Record<Language, ComparisonTexts>;
  /** The sections with the names of their bars */
  sections: [id: string, name: string][];
  next: string[];
}
const PAGES: [string, Page][] = [
  [
    '/comparisons',
    {
      comparison: PACKAGES,
      render: draw.packages,
      texts: { en: packagesTexts(en), uk: packagesTexts(uk), 'zh-CN': packagesTexts(zhCN) },
      sections: [
        ['radar', 'Radar'],
        ['criteria', 'Criteria'],
        ['choose-instead', 'Alternatives'],
        ['bundle-size', 'Bundle size'],
        ['methodology', 'Method'],
      ],
      next: ['/guides/starter-templates', '/guides/full-stack-react'],
    },
  ],
  [
    '/comparisons/payments',
    {
      comparison: PAYMENTS,
      render: draw.payments,
      texts: paymentsComparisonTexts,
      sections: [
        ['radar', 'Radar'],
        ['cost', 'Cost'],
        ['criteria', 'Criteria'],
        ['choose-instead', 'Alternatives'],
        ['methodology', 'Method'],
      ],
      next: ['/payments', '/quasar/api'],
    },
  ],
];

describe.each(PAGES)('the page %s', (route, { comparison, render, texts, sections, next }) => {
  const markup = render();
  const products = productsOf(comparison);
  const { axes, criteria, segments, competitors } = comparison;
  const table = partOf(markup, '<table', '</table>');
  const criteriaTable = partOf(markup.slice(markup.indexOf('<section id="criteria"')), '<table', '</table>');

  it('stands on the frame of the main page, and the footer takes the sides of that frame', () => {
    expect(comparison.route).toBe(route);
    const shell = readFileSync(path.resolve(__dirname, '../components/HubShell.tsx'), 'utf8');
    expect(partOf(shell, 'const FRAMED_PAGES = [', '];')).toContain(`'${route}'`);
  });

  it('has its sections under their bars, numbered, at the anchors the page had', () => {
    const shown = [...markup.matchAll(/<section id="([\w-]+)" aria-labelledby="([\w-]+)"/g)];
    expect(shown.map((match) => [match[1], match[2]])).toEqual([
      ...sections.map(([id]) => [id, `${id}-title`]),
      // The end of the page, where the flight plan ends
      ['next', 'comparisons-next'],
    ]);
    // Each bar sticks under the header with the number and the short name of its section
    const bars = [
      ...markup.matchAll(
        /class="sticky top-\[56px\][^"]*"[\s\S]*?<span[^>]*>(\d\d) \/<\/span>(?:<!-- -->)? ?(?:<!-- -->)?([^<]+)</g,
      ),
    ];
    expect(bars.map((bar) => [bar[1], bar[2]])).toEqual(sections.map(([, name], index) => [`0${index + 1}`, name]));
  });

  it('names its sections in every language', () => {
    for (const [locale] of LANGUAGES) {
      const names = Object.values(texts[locale].sections);
      expect(names).toHaveLength(sections.length + 1);
      for (const name of names) expect(name.length).toBeGreaterThan(1);
      expect(Object.keys(texts[locale].sections)).toEqual(Object.keys(texts.en.sections));
    }
    expect(render('uk')).toContain('Радар');
    expect(render('zh-CN')).toContain('雷达图');
  });

  it('has one title in ink, whose words fit the narrowest phones', () => {
    for (const [locale] of LANGUAGES) {
      const titles = [...render(locale).matchAll(/<h1[^>]*>([^<]*)<\/h1>/g)].map(([, title]) => title);
      expect(titles).toEqual([texts[locale].title]);
      // A letter is 21.6px wide there, a Chinese character 36px, the column 288px
      const longest = locale === 'zh-CN' ? 8 : 13;
      for (const word of titles[0]!.split(/[\s-]+/)) expect(word.length, word).toBeLessThanOrEqual(longest);
      // A Chinese line may break after any character: the title keeps its words whole, and breaks at its spaces
      expect(render(locale)).toMatch(/<h1 class="[^"]*\[&amp;:lang\(zh\)\]:break-keep/);
      expect(titles[0]).not.toMatch(/\p{Script=Han} \p{Script=Han}/u);
    }
  });

  // Each comparison is a page of its own: two links, and no tabs, which would change what stands under them
  it.each(LANGUAGES)(
    'leads to the other comparison from its top, in the language of the reader: %s',
    (locale, labels) => {
      const prefix = locale === 'en' ? '' : `/${locale}`;
      const { aria, payments, packages } = labels.comparisons.switch;
      const html = render(locale);
      const nav = partOf(html, `<nav aria-label="${aria}"`, '</nav>');
      const links = [...nav.matchAll(/<a ([^>]*)>([^<]*)<\/a>/g)].map(([, attributes, name]) => ({
        name,
        href: attributes!.match(/href="([^"]*)"/)?.[1],
        open: attributes!.includes('aria-current="page"'),
      }));
      expect(links).toEqual([
        { name: payments, href: `${prefix}/comparisons/payments`, open: route === '/comparisons/payments' },
        { name: packages, href: `${prefix}/comparisons`, open: route === '/comparisons' },
      ]);
      expect(html.indexOf('<nav aria-label')).toBeLessThan(html.indexOf('<h1'));
    },
  );

  it.each(LANGUAGES)('counts its products and criteria in the plural form of the language: %s', (locale) => {
    const count = {
      en: { '/comparisons': '9 products · 18 criteria', '/comparisons/payments': '10 products · 24 criteria' },
      uk: { '/comparisons': '9 продуктів · 18 критеріїв', '/comparisons/payments': '10 продуктів · 24 критерії' },
      'zh-CN': { '/comparisons': '9 款产品 · 18 项评估标准', '/comparisons/payments': '10 款产品 · 24 项评估标准' },
    }[locale][route as '/comparisons'];
    const header = partOf(render(locale), '<header id="overview"', '<h1');
    expect(words(header)).toContain(count);
  });

  // The tabs of the axes stand two in a row on phones, on shared lines, in a frame of 1px inside the margins of the
  // page (16px): at 320px a tab is 142.5px wide, and the Ukrainian «Некастодіальність» in mono caps of 11px with a
  // tracking of 0.12em ran out of it. Below 375px a tab has margins of 10px and its label a tracking of 0.04em; from
  // 375px the usual margins of 16px and tracking of 0.12em have room
  it('fits the longest word of an axis in its tab on the narrowest phones, in every language', () => {
    const radar = read('ComparisonRadar.tsx');
    expect(radar).toContain('px-4 py-3.5 text-left transition-colors max-[374px]:px-2.5');
    expect(radar).toContain('className={`block max-[374px]:tracking-[0.04em] ${capsClassName}');
    const tab = (screen: number) => (screen - 2 * 16 - 2 - 1) / 2;
    for (const [locale] of LANGUAGES)
      for (const axis of axes)
        for (const word of (texts[locale].axes?.[axis.id]?.label ?? axis.label).split(/\s+/)) {
          expect(monoWidth(word, 0.04), word).toBeLessThanOrEqual(tab(320) - 2 * 10);
          expect(monoWidth(word, 0.12), word).toBeLessThanOrEqual(tab(375) - 2 * 16);
        }
    expect(monoWidth('Некастодіальність', 0.12)).toBeGreaterThan(tab(320) - 2 * 16);
  });

  it('has a tab for every axis and a button for every product, the chosen one a block of ink', () => {
    expect(markup.match(/role="tab"/g)).toHaveLength(axes.length);
    expect(markup).toMatch(
      /role="tab"[^>]*aria-selected="true"[^>]*class="[^"]*bg-\[var\(--tuwa-text-primary\)\] text-\[var\(--tuwa-docs-paper\)\]/,
    );
    expect(markup.match(/aria-pressed="(true|false)"/g)).toHaveLength(competitors.length);
    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
  });

  // The chips of the radar and the list over the table on phones are two ways to the same choice
  it.each(competitors.map((product) => [product.name, product] as const))(
    'lays one product over TUWA everywhere, in the radar, its profile and the table on phones: %s',
    (_product, product) => {
      const html = inLanguage(
        'en',
        createElement(ComparisonsContent, {
          comparison: { ...comparison, defaultProduct: product.id },
          texts: texts.en,
          next: { primary: '/', secondary: '/' },
        }),
      );
      expect(html.match(/aria-pressed="true"[^>]*>([^<]*)</)?.[1]).toBe(product.name);
      expect(html).toContain(`TUWA &amp; ${fullNameOf(product)}. `);
      expect(words(html.match(/<option [^>]*selected=""[^>]*>[^<]*<\/option>/)![0])).toBe(product.name);
      // Phones show TUWA beside that product alone; the others stay in the page for search engines
      const heads = [...html.matchAll(/<th scope="col" class="([^"]*)"><span class="md:hidden">([^<]*)<\/span>/g)];
      expect(heads).toHaveLength(products.length);
      expect(heads.filter(([, classes]) => !classes!.includes('max-md:hidden')).map(([, , name]) => name)).toEqual([
        'TUWA',
        product.shortName ?? product.name,
      ]);
      // What the page says of the other products keeps its place, out of sight: the names, the profiles, the scores and
      // the facts of the open axis. The radar, the tabs under it and the sections after them never move
      const inOneCell = [...html.matchAll(/<(div|span) class="([^"]*\[grid-area:1\/1\][^"]*)">/g)];
      const facts = comparison.criteria.filter((criterion) => criterion.axis === comparison.axes[0]!.id);
      expect(facts.length).toBeGreaterThan(1);
      expect(inOneCell).toHaveLength((3 + facts.length) * competitors.length);
      const inSight = inOneCell.filter(([, , classes]) => !classes!.split(' ').includes('invisible'));
      const saidOf = (index: number) => words(html.slice(index, index + 1600));
      expect(inSight).toHaveLength(3 + facts.length);
      expect(inSight.slice(0, 2).map(({ index }) => saidOf(index).startsWith(fullNameOf(product)))).toEqual([
        true,
        true,
      ]);
      expect(saidOf(inSight[2]!.index)).toMatch(/^TUWA \d+ · /);
      expect(saidOf(inSight[2]!.index)).toContain(` · ${fullNameOf(product)} `);
      for (const { index } of inSight.slice(3)) expect(saidOf(index)).toContain(`${product.name}: `);
    },
  );

  it('changes the product from the chips and from the list', () => {
    expect(read('ComparisonRadar.tsx')).toContain('onClick={() => select(product.id)}');
    expect(read('CriteriaMatrix.tsx')).toContain('onChange={(event) => select(event.target.value)}');
  });

  it('lists every product by its segment over the table on phones', () => {
    const picker = partOf(markup, '<select', '</select>');
    const groups = picker.split('<optgroup').slice(1);
    expect(groups.map((group) => group.match(/label="([^"]*)"/)?.[1]!.replace(/&amp;/g, '&'))).toEqual(
      segments.map(({ label }) => label),
    );
    expect(groups.map((group) => [...group.matchAll(/value="([^"]*)"/g)].map(([, id]) => id))).toEqual(
      segments.map(({ id }) => competitors.filter(({ segment }) => segment === id).map((product) => product.id)),
    );
    // It has a name of its own, and letters of 16px: iOS zooms into a field with smaller ones
    expect(markup).toContain(`<label for="${picker.match(/ id="([^"]*)"/)![1]}"`);
    expect(picker).toMatch(/class="[^"]*\btext-base\b[^"]*"/);
  });

  it('shows every criterion against every product, with its source', () => {
    expect(criteriaTable.match(/<th scope="col"/g)).toHaveLength(products.length + 1);
    expect(criteriaTable.match(/<th scope="rowgroup"/g)).toHaveLength(axes.length);
    expect(criteriaTable.match(/<th scope="row"/g)).toHaveLength(criteria.length);
    expect(criteriaTable.match(/href="#source-\d+"/g)).toHaveLength(criteria.length * products.length);
    expect(words(partOf(criteriaTable, '<caption', '</caption>'))).toMatch(
      new RegExp(`${competitors.length} .*${criteria.length} `),
    );
  });

  // A dash in a square says "it does not do it", a dash alone "we found no mention of it". Without the words beside the
  // table, a reader takes both for a no: the page explains them at its end, and a phone has no hints on pointing
  it('says what its marks mean right over the table of criteria, in every language', () => {
    for (const [locale] of LANGUAGES) {
      const section = render(locale).split('<section id="criteria"')[1]!.split('<table')[0]!;
      const legend = section.slice(section.lastIndexOf('<ul'));
      // Nothing but the scroller of the table stands between the two
      expect(legend.split('</ul>')[1]).toMatch(/^<div class="relative overflow-x-auto[^"]*">$/);
      const items = legend.split('<li').slice(1);
      expect(
        items.map((item) => words(`<li${item.split('</svg>')[1]!.replace(/<span[^>]*>[^<]*<\/span>/, '')}`)),
      ).toEqual(Object.values(texts[locale].method.marks).map(({ lead }) => lead.replace(/[:：]$/, '')));
      // Each word stands beside its own mark, the one of the table
      expect(items.map((item) => item.match(/<svg[\s\S]*<\/svg>/)![0])).toEqual(
        MARKS.map((mark) => inLanguage(locale, createElement(MarkIcon, { mark })).match(/<svg[\s\S]*<\/svg>/)![0]),
      );
    }
  });

  // At 320px the column of the criteria is 138px wide, with a margin of 12px before its words; the names of the criteria
  // are in 13px letters of about 7.2px each, those of the axes in mono caps of 11px, with a tracking of 0.04em there
  it('has no word in the first column of the table that runs into the next one on the narrowest phones', () => {
    for (const [locale] of LANGUAGES) {
      for (const criterion of criteria)
        for (const word of (texts[locale].criteriaTexts?.[criterion.id]?.label ?? criterion.label).split(/[\s-]+/))
          expect(word.length, word).toBeLessThanOrEqual(16);
      for (const axis of axes)
        for (const word of (texts[locale].axes?.[axis.id]?.label ?? axis.label).split(/\s+/))
          expect(12 + monoWidth(word, 0.04), word).toBeLessThan(138);
    }
    const heads = [...criteriaTable.matchAll(/<th scope="rowgroup" class="([^"]*)"/g)].map(([, classes]) => classes);
    expect(heads).toHaveLength(axes.length);
    for (const classes of heads) expect(classes).toContain('max-[374px]:tracking-[0.04em]');
  });

  // The page takes its words from the texts of the language, and from the data, in English, where they have none
  it.each(LANGUAGES)('speaks the language of the reader in every part of it: %s', (locale) => {
    const html = render(locale);
    const own = texts[locale];
    const table = partOf(html.slice(html.indexOf('<section id="criteria"')), '<table', '</table>');
    const noteOf = (product: (typeof products)[number], id: string) =>
      own.products?.[product.id]?.facts[id] ?? product.facts[id]!.note;
    const notes = [...table.matchAll(/<td title="([^"]*)"/g)].map(([, title]) => words(title!));
    expect(notes).toEqual(
      criteria.flatMap(({ id }) => products.map((product) => words(`${product.name}: ${noteOf(product, id)}`))),
    );
    const heads = [...table.matchAll(/<th scope="row(?:group)?"[^>]*>([^<]*)</g)].map(([, name]) => words(name!));
    expect(heads).toEqual(
      axes.flatMap((axis) => [
        words(own.axes?.[axis.id]?.label ?? axis.label),
        ...criteria
          .filter((criterion) => criterion.axis === axis.id)
          .map((criterion) => words(own.criteriaTexts?.[criterion.id]?.label ?? criterion.label)),
      ]),
    );

    const text = words(html);
    const axis = axes[0]!;
    expect(text).toContain(words(own.axes?.[axis.id]?.question ?? axis.question));
    for (const criterion of criteria.filter((item) => item.axis === axis.id))
      expect(text).toContain(words(own.criteriaTexts?.[criterion.id]?.description ?? criterion.description));
    for (const segment of segments)
      expect(text).toContain(words(`${own.segments?.[segment.id] ?? segment.label} ${segment.counterpart}`));
    for (const product of competitors) {
      const profile = own.products?.[product.id] ?? { ...product, pricingText: product.pricing.text };
      for (const key of ['summary', 'license', 'pricingText', 'chooseWhen', 'tuwaDifference'] as const)
        expect(text, `${product.id}: ${key}`).toContain(words(profile[key]!));
    }
  });

  it('has a source at the end of the page for every footnote, under the product that names it first', () => {
    const groups = [...markup.matchAll(/<details[\s\S]*?<\/details>/g)].map(([group]) => group);
    const expected = sourcesByProduct(comparison).filter((group) => group.sources.length > 0);
    expect(groups.map((group) => words(partOf(group, '<summary', '</summary>')))).toEqual(
      expected.map(({ product, sources: own }) => `${fullNameOf(product)} ${own.length}`),
    );
    const listed = groups.flatMap((group) => [...group.matchAll(/<li id="source-(\d+)"/g)].map(([, number]) => number));
    const footnotes = new Set([...markup.matchAll(/href="#source-(\d+)"/g)].map(([, number]) => number));
    expect([...footnotes].sort()).toEqual([...listed].sort());
    // Closed, or the list would be many screens long on a phone
    expect(markup).not.toMatch(/<details[^>]* open/);
  });

  // "tuwa.io" alone did not tell that the number leads to the roadmap of its main page
  it('names every source by its whole address, with the anchor it leads to', () => {
    const named = [...markup.matchAll(/<li id="source-\d+"[^>]*>([\s\S]*?)<\/li>/g)].map(([, item]) =>
      item!.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'),
    );
    const listed = sourcesByProduct(comparison).flatMap((group) => group.sources);
    expect(named).toEqual(
      listed.map(
        ({ url, index }) => `[${index}]${url.replace(/^https:\/\/(www\.)?/, '').replace(/^([^/]+)\/$/, '$1')}`,
      ),
    );
  });

  it('says what each of the four marks means, and who wrote the page', () => {
    for (const [locale, labels] of LANGUAGES) {
      const method = words(render(locale).split('<section id="methodology"')[1]!);
      for (const { lead, body } of Object.values(texts[locale].method.marks))
        expect(method).toContain(`${lead} ${body.trim()}`);
      const { title, issueLink, email } = labels.comparisons.disclaimer;
      expect(method).toContain(title);
      expect(method).toContain(formatCheckDate(verifiedAsOf(comparison), locale));
      expect(method).toContain(issueLink);
      expect(method).toContain(email);
    }
    expect(markup).toContain(`href="${comparison.dataUrl}"`);
    const file = comparison.dataUrl.split('/apps/docs-hub/')[1]!;
    expect(existsSync(path.resolve(__dirname, '../..', file)), file).toBe(true);
  });

  // The flight plan of the main page flies here too: from the top of the page past its sections, and the segments of
  // the alternatives, to its end, where the reader starts: the Earth
  it('has the flight plan of the main page, to the buttons at its end', () => {
    // A link of the rail is named by what it holds (it has no `aria-label`): its text, without what is hidden from
    // assistive technology
    const links = [
      ...markup.matchAll(
        /<a href="#([\w-]+)"(?: aria-current="location")? class="tuwadocs:group\/waypoint[^>]*>(.*?)<\/a>/g,
      ),
    ].map((match) => [
      match[1],
      words(
        (match[2] ?? '')
          .replace(/<svg[\s\S]*?<\/svg>/g, '')
          .replace(/<span[^>]*aria-hidden="true"[^>]*>[^<]*<\/span>/g, ''),
      ),
    ]);
    expect(links).toEqual([
      ['overview', '00 Overview'],
      ...sections.flatMap(([id, name], index) => [
        [id, `0${index + 1} ${name}`],
        ...(id === 'choose-instead' ? segments.map((segment) => [`segment-${segment.id}`, segment.label]) : []),
      ]),
      ['next', 'Start'],
    ]);
    // Every waypoint is a part of the page
    for (const [id] of links) expect(markup, id).toContain(`id="${id}"`);
  });

  it('names the TUWA projects that do the job of each segment, and when to choose each product', () => {
    const text = words(markup);
    for (const segment of segments) expect(text).toContain(`${segment.label} ${segment.counterpart}`);
    for (const product of competitors)
      expect(text).toContain(`Pick ${fullNameOf(product)} when ${product.chooseWhen} `);
  });

  it('ends with two ways to start', () => {
    const end = markup.split('<section id="next"')[1]!;
    expect([...end.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, href]) => href)).toEqual(next);
    expect(words(`<section${end}`)).toBe(Object.values(texts.en.next).join(' '));
  });

  it('keeps every table inside its own scroller or the width of the page', () => {
    // The first table of the page stands in a frame: its text set out of sight never widens the page
    expect(table).toContain('<caption class="sr-only">');
  });
});

describe('the components of a comparison page', () => {
  it('are the same for both pages, on the frame of the main page', () => {
    for (const file of ['PackagesComparison.tsx', 'PaymentsComparison.tsx']) {
      expect(read(file)).toContain('<ComparisonsContent');
      expect(read(file)).not.toMatch(/<(section|div|table|svg)\b/);
    }
    const content = read('ComparisonsContent.tsx');
    expect(content).toContain('<div className={`${homeContentClassName} ${homeFrameClassName}`}>');
    expect(content).toMatch(/<CrossMark x="left" y="top" \/>\s*<CrossMark x="right" y="top" \/>/);
    // The strip of the flight plan lies over the line of the header: inside the page, which is under it, it could not
    expect(content).toMatch(
      /<PageFlightPlan waypoints=\{waypoints\} \/>\s*<div data-pagefind-body className="relative z-10">/,
    );
  });

  // The segments had a colour each (sky, amber, emerald, rose) on the radar, the chips and the cards. Paper and ink has
  // ink and the accent: TUWA is lit, the other product is ink, and a segment is named, not coloured
  it('have no colour of their own: ink, the accent and the greys of the theme', () => {
    expect(existsSync(path.join(folder, 'segmentColors.ts'))).toBe(false);
    for (const file of sources) {
      const source = read(file);
      expect(source, file).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      expect(source, file).not.toMatch(/\b(emerald|amber|sky|rose|purple|violet|indigo|fuchsia)-\d/);
      expect(source, file).not.toMatch(/dark:(bg|border|text)-white/);
      expect(source, file).not.toMatch(/bg-clip-text|text-transparent|--tuwa-hero-gradient/);
    }
  });

  it('draw the radar in lines and square points, with no gradient and no glow', () => {
    const radar = read('ComparisonRadar.tsx');
    expect(radar).not.toMatch(/<circle|linearGradient|feGaussianBlur|<filter|<defs/);
    expect(radar.match(/<rect\b/g)?.length).toBeGreaterThanOrEqual(1);
    // TUWA lit and solid, the other product in ink and dashed
    expect(radar).toMatch(/className="stroke-\[var\(--tuwa-docs-lit\)\]"\s+strokeWidth=\{2\}/);
    expect(radar).toMatch(
      /className="stroke-\[var\(--tuwa-text-primary\)\]"\s+strokeWidth=\{1\.5\}\s+strokeDasharray="5 4"/,
    );
  });

  // Eight labels do not fit the drawing of the wide screens scaled down to a phone: they would be under 8px high
  it('draw eight axes twice, for phones and for wider screens, and six once', () => {
    const drawings = (html: string) =>
      [...html.matchAll(/<svg viewBox="([\d ]+)" class="([^"]*)" role="img"/g)].map(([, box, classes]) => [
        box,
        classes!.split(' ').filter((name) => name.endsWith('md:hidden')),
      ]);
    expect(drawings(draw.payments())).toEqual([
      ['0 0 560 430', ['max-md:hidden']],
      ['0 0 254 222', ['md:hidden']],
    ]);
    expect(drawings(draw.packages())).toEqual([['0 0 560 425', []]]);
  });

  // In the dark theme the open tab is a light block, and the lit bar on it could not be seen (1.12:1)
  it('draw both bars of the open tab in the colour of its text', () => {
    for (const html of [draw.packages(), draw.payments()]) {
      const tabs = [...html.matchAll(/<button type="button" role="tab"[\s\S]*?<\/button>/g)].map(([tab]) => tab);
      for (const tab of tabs) {
        const bars = [...tab.matchAll(/<span class="absolute inset-y-0 left-0 ([^"]+)"/g)].map(([, fill]) => fill);
        const open = tab.includes('aria-selected="true"');
        expect(bars).toEqual([open ? 'bg-current' : 'bg-[var(--tuwa-docs-lit)]', 'bg-current']);
      }
    }
  });

  it('draw a mark as a square that is as full as the criterion is met, and what is not documented without one', () => {
    const marks = (['yes', 'partial', 'no', 'undocumented'] as const).map((mark) =>
      inLanguage('en', createElement(MarkIcon, { mark })),
    );
    for (const mark of marks) {
      expect(mark).toContain('<rect');
      expect(mark).not.toContain('<circle');
    }
    expect(marks[0]).toMatch(/<rect x="1" y="1" width="14" height="14" class="fill-\[var\(--tuwa-text-primary\)\]"/);
    expect(marks[1]).toMatch(/<rect x="1" y="1" width="7" height="14" class="fill-\[var\(--tuwa-text-primary\)\]"/);
    expect(marks[2]).toMatch(/<rect x="1\.5" y="1\.5" width="13" height="13" fill="none"/);
    expect(marks[2]).not.toMatch(/width="14" height="14" class="fill-\[var\(--tuwa-text-primary\)\]"/);
    // A lone bar: with a square around it, it would read as "No"
    expect(marks[3]!.match(/<rect[^>]*>/g)).toEqual([
      '<rect x="4" y="7" width="8" height="2" class="fill-[var(--tuwa-text-secondary)]">',
    ]);
    // The mark is read out as text
    expect(marks.map((mark) => mark.match(/<span class="sr-only">([^<]+)<\/span>/)?.[1])).toEqual([
      en.common.yes,
      en.common.partial,
      en.common.no,
      en.common.undocumented,
    ]);
  });

  // The marks carry their meaning as text set out of sight, placed absolutely. Without a positioned box around the
  // table that text is placed from the page, outside the scroller of the table, and a phone scrolls the whole page
  // sideways as far as the last column
  it('keep the hidden text of the marks inside the scroller of the table', () => {
    expect(read('CriteriaMatrix.tsx')).toContain('<div className="relative overflow-x-auto lg:overflow-visible">');
    expect(read('BundleSizes.tsx')).toContain('<div className="relative overflow-x-auto">');
    for (const html of [draw.packages(), draw.payments()]) expect(html).toMatch(/class="relative overflow-x-auto/);
  });

  // The head of the table sticks under the header (56px) and the bar of the section (48px), below that bar. With
  // collapsed borders its lines would stay behind, and through a transparent cell the rows would show
  it('stick the head of the table under the bar of its section from 1024px, on opaque paper', () => {
    for (const html of [draw.packages(), draw.payments()]) {
      const table = partOf(html.slice(html.indexOf('<section id="criteria"')), '<table', '</table>');
      expect(table).toMatch(/^<table class="[^"]*\bborder-separate border-spacing-0\b/);
      const heads = [...partOf(table, '<thead', '</thead>').matchAll(/<th scope="col" class="([^"]*)"/g)];
      expect(heads.length).toBeGreaterThan(9);
      for (const [, classes] of heads) {
        expect(classes).toContain('lg:sticky lg:top-[104px] lg:z-20');
        expect(classes).toMatch(/bg-\[(?:var\(--tuwa-docs-raised\)|color-mix\([^\]]*,var\(--tuwa-docs-raised\)\))\]/);
      }
    }
  });

  // The target of a footnote stands in a closed group, where the browser would find nothing to scroll to, among up to
  // eighteen sources: the one the reader came for is marked
  it('open the group of a source before the browser goes to it, and mark the source', () => {
    const method = read('Methodology.tsx');
    expect(method).toContain('event.target.closest(\'a[href^="#source-"]\')');
    expect(method).toContain("document.addEventListener('click', onClick, true)");
    expect(method).toContain('showSource(window.location.hash, document);');
    expect(method).toContain("showSource(link.getAttribute('href')!, document);");
    // Some browsers have opened the group by then, and React would report the attribute as a difference
    expect(method).toMatch(/<details key=\{product\.id\} suppressHydrationWarning/);
    // The number and the host have colours of their own, which that of the row does not reach
    const source = draw.payments().match(/<li id="source-1"[\s\S]*?<\/li>/)![0];
    expect(source).toMatch(/^<li id="source-1" class="group\/source /);
    expect(
      source.match(/<span class="[^"]*group-data-\[cited\]\/source:text-\[var\(--tuwa-text-accent\)\]/g),
    ).toHaveLength(2);
  });

  // WebKit rounds the corners of a list with its native look, whatever its styles say: here every corner is square
  it('draw their lists without the native look, as every list of the hub', () => {
    const components = path.resolve(__dirname, '../components');
    const lists = (readdirSync(components, { recursive: true }) as string[])
      .filter((file) => file.endsWith('.tsx'))
      .flatMap((file) => {
        const source = readFileSync(path.join(components, file), 'utf8');
        return [...source.matchAll(/<select\b[\s\S]*?<\/select>/g)].map(([list]) => ({ file, list }));
      });
    expect(lists.map(({ file }) => file)).toContain(path.join('comparisons', 'CriteriaMatrix.tsx'));
    for (const { file, list } of lists) expect(list, file).toMatch(/className=[^>]*\bappearance-none\b/);
  });

  // The number of a source belongs to the last word of a note: alone on a line, it reads as the start of the next one
  it('never leave the number of a source alone on a line', () => {
    const joiner = String.fromCodePoint(0x2060);
    for (const html of [draw.packages(), draw.payments()]) {
      const footnotes = [...html.matchAll(/<a href="#source-\d+"[^>]*>([^<]*)</g)].map(([, text]) => text!);
      expect(footnotes.length).toBeGreaterThan(100);
      expect(footnotes.filter((text) => !text.startsWith(`${joiner}[`))).toEqual([]);
    }
  });
});

describe('the comparison of Quasar Payments on its page', () => {
  it.each(LANGUAGES)('says under its title that Payments is not live yet: %s', (locale) => {
    const said = { en: 'not live in production', uk: 'у продакшні ще не працює', 'zh-CN': '尚未在生产环境上线' };
    const header = draw.payments(locale).split('</header>')[0]!;
    expect(header.slice(header.indexOf('</h1>'))).toContain(said[locale]);
    expect(draw.packages(locale)).not.toContain(said[locale]);
  });

  it.each(LANGUAGES)('shows what a payment costs, on your own server and hosted apart: %s', (locale) => {
    const costs = paymentsComparisonTexts[locale].costs!;
    const section = draw.payments(locale).split('<section id="cost"')[1]!.split('</section>')[0]!;
    const [own, hosted] = section.split('<tbody').slice(1);
    for (const [group, body, name] of [
      ['own-server', own, costs.ownServer],
      ['hosted', hosted, costs.hosted],
    ] as const) {
      const rows = PAYMENTS.costs!.filter((row) => row.group === group);
      const cells = rows.map((row) => {
        const how = costs.how?.[row.id] ?? row.how;
        return words(`${row.name} ${sumsOf(row)?.map(formatCost).join(' ') ?? costs.notPublished} ${how}`);
      });
      const text = words(`<tbody${body!}`).replace(/\s*\u2060\[\d+\]/g, '');
      expect(text.startsWith(`${name} ${cells.join(' ')}`), `${text}\n${cells.join(' ')}`).toBe(true);
    }
    // The day of the prices stands with them: a price is true of a day
    const note = formatLabel(costs.note, { date: formatCheckDate(verifiedAsOf(PAYMENTS), locale) });
    expect(words(section.split('</table>')[1]!)).toBe(note);
  });

  // At 320px the column of the names is 110px wide: at 14px "NOWPayments" and "BTCPay Server" touched the line after it
  it('sets the names in the table of costs in 13px on the narrowest phones', () => {
    const section = partOf(draw.payments(), '<section id="cost"', '</section>');
    const names = [...section.matchAll(/<th scope="row" class="([^"]*)"/g)].map(([, classes]) => classes);
    expect(names).toHaveLength(PAYMENTS.costs!.length);
    for (const classes of names) expect(classes).toContain('max-[374px]:text-[13px]');
  });

  // A share is less on a small payment, a fixed price on a large one: the page gives the sums and leaves the choice
  it('calls nobody cheaper', () => {
    expect(words(draw.payments())).not.toMatch(/\b(cheap\w*|lowest|best price|save \d)/i);
  });

  it('has its costs, and the page of the packages its sizes, but not each other', () => {
    expect(draw.packages()).not.toContain('id="cost"');
    expect(draw.payments()).not.toContain('id="bundle-size"');
  });

  it('keeps to the words of the product: software for invoices, not a gateway', () => {
    // What the page says itself, not the names and the words of the other products
    const own = (locale: Language) =>
      JSON.stringify([
        { ...paymentsComparisonTexts[locale], products: undefined },
        locale === 'en' ? PAYMENTS.tuwa : paymentsComparisonTexts[locale].products!.tuwa,
      ]);
    expect(own('en')).not.toMatch(/\b(gateway|seamless|comprehensive|powerful|effortless|robust)\b|!/i);
    expect(own('en')).not.toMatch(/TUWA (accepts|processes)/i);
    expect(own('uk')).not.toMatch(/руші|обрати|оберіть|обер|шлюз|!/i);
    expect(own('zh-CN')).not.toMatch(/网关|！/);
  });
});

// TUWA keeps the keys of its services (provider keys, encryption keys), so the comparison never says that it handles no
// keys at all: what is true is narrower, no custodial wallet, and no key or seed phrase of a wallet
describe('the cell of TUWA on vendor-run key management', () => {
  const TEXT = 'TUWA creates no custodial wallets and keeps no wallet keys or seed phrases.';

  it.each([
    ['en', en, TEXT],
    ['uk', uk, 'TUWA не створює кастодіальних гаманців і не зберігає ключів чи seed-фраз гаманців.'],
    ['zh-CN', zhCN, 'TUWA 不创建托管钱包，也不保存任何钱包的密钥或助记词。'],
  ])('says in %s what TUWA keeps, never that it handles no keys', (_locale, labels, text) => {
    expect(labels.comparisons.products.tuwa.facts['no-vendor-keys']).toBe(text);
  });

  it('says the same in the data of the page', () => {
    expect(PACKAGES.tuwa.facts['no-vendor-keys']).toMatchObject({ mark: 'yes', note: TEXT });
  });
});

// The chart says why hosted platforms lead on onboarding: they create wallets for users, TUWA connects the ones users
// have. What TUWA never creates or holds is a custodial wallet, as the cell on vendor-run key management says
describe('the caption of the chart where hosted platforms lead', () => {
  it.each([
    [
      'en',
      en,
      'Hosted platforms lead here by design: TUWA connects the wallets users already have and never creates or holds custodial wallets for them.',
    ],
    [
      'uk',
      uk,
      'Хмарні платформи лідирують тут за задумом: TUWA підключає гаманці, які вже є у користувачів, і ніколи не створює та не зберігає кастодіальних гаманців замість них.',
    ],
    [
      'zh-CN',
      zhCN,
      '托管平台在此维度按设计初衷占优：TUWA 专注于连接用户已有的自托管钱包，绝不代用户创建或持有托管钱包。',
    ],
  ])('says in %s that TUWA creates and holds no custodial wallets', (_locale, labels, text) => {
    expect(labels.ui.comparisonsExtra.favorsHostedOnboarding).toBe(text);
  });
});
