import { describe, expect, it } from 'vitest';

import { en, uk, zhCN } from '../i18n';
import { paymentsComparisonTexts } from '../i18n/paymentsComparison';
import {
  axisScore,
  type Comparison,
  formatCost,
  fullNameOf,
  type Mark,
  type Product,
  productScores,
  productsOf,
  sourceIndex,
  sourcesByProduct,
  sumsOf,
  verifiedAsOf,
} from './comparisons';
import { PACKAGES } from './comparisons/packages';
import { PAYMENTS } from './comparisons/payments';
import { showSource } from './comparisons/showSource';
import { type ComparisonTexts, packagesTexts } from './comparisons/texts';

// The data of the two comparisons: the marks and their sources, the scores the page computes from them, what a payment
// costs, and the texts of the other two languages, which name everything by the ids of the data

const COMPARISONS: [string, Comparison, Record<'uk' | 'zh-CN', ComparisonTexts>][] = [
  ['the packages', PACKAGES, { uk: packagesTexts(uk), 'zh-CN': packagesTexts(zhCN) }],
  ['Quasar Payments', PAYMENTS, paymentsComparisonTexts],
];
const idsOf = (items: { id: string }[]) => items.map(({ id }) => id).sort();
const keysOf = (texts: object | undefined) => Object.keys(texts ?? {}).sort();

describe.each(COMPARISONS)('the comparison of %s', (_name, comparison, texts) => {
  const products = productsOf(comparison);

  it('has three criteria for every axis, and a fact with a source for every product and criterion', () => {
    expect(new Set(products.map(({ id }) => id)).size).toBe(products.length);
    for (const { id } of comparison.axes)
      expect(
        comparison.criteria.filter(({ axis }) => axis === id),
        id,
      ).toHaveLength(3);
    expect(comparison.criteria).toHaveLength(comparison.axes.length * 3);

    for (const product of products) {
      expect(keysOf(product.facts), product.id).toEqual(idsOf(comparison.criteria));
      const checked = [
        ...Object.entries(product.facts).map(([id, { note, ...source }]) => ({ id, text: note, ...source })),
        { id: 'pricing', ...product.pricing },
      ];
      for (const { id, text, sourceUrl, checkedAt } of checked) {
        const where = `${product.id}: ${id}`;
        // A sentence, as the notes stand in the text of the page
        expect(text, where).toMatch(/^\S.*\.$/);
        expect(sourceUrl, where).toMatch(/^https:\/\/[^\s]+$/);
        expect(checkedAt, where).toMatch(/^20\d\d-\d\d-\d\d$/);
      }
    }
  });

  it('says of every other product when to pick it, and to which segment it belongs', () => {
    expect(comparison.tuwa.segment).toBeNull();
    for (const product of comparison.competitors) {
      expect(idsOf(comparison.segments), product.id).toContain(product.segment);
      expect(product.chooseWhen.length, product.id).toBeGreaterThan(20);
      expect(product.tuwaDifference.length, product.id).toBeGreaterThan(20);
    }
    // The page opens on one of them, and a segment without products would be an empty group of the picker
    expect(comparison.competitors.map(({ id }) => id)).toContain(comparison.defaultProduct);
    for (const { id } of comparison.segments)
      expect(comparison.competitors.map(({ segment }) => segment)).toContain(id);
  });

  // "We found no mention of it" is not "it does not do it": the page draws the two differently, and the words follow
  it('marks as undocumented exactly the facts whose note says so, in every language', () => {
    const wrong = products.flatMap((product) =>
      Object.entries(product.facts).flatMap(([id, { mark, note }]) =>
        [
          [note, en.common.undocumented],
          [texts.uk.products![product.id]!.facts[id]!, uk.common.undocumented],
          [texts['zh-CN'].products![product.id]!.facts[id]!, zhCN.common.undocumented],
        ]
          .filter(([text, words]) => text!.startsWith(words!) !== (mark === 'undocumented'))
          .map(([text]) => `${product.id}: ${id}: ${text}`),
      ),
    );
    expect(wrong).toEqual([]);
    expect(products.flatMap(({ facts }) => Object.values(facts)).some(({ mark }) => mark === 'undocumented')).toBe(
      true,
    );
  });

  it('numbers its sources in the order the page names them, each of them once', () => {
    const groups = sourcesByProduct(comparison);
    expect(groups.map(({ product }) => product.id)).toEqual(products.map(({ id }) => id));
    const sources = groups.flatMap((group) => group.sources);
    expect(sources.map(({ index }) => index)).toEqual(sources.map((_, index) => index + 1));
    expect(new Set(sources.map(({ url }) => url)).size).toBe(sources.length);

    const numbers = sourceIndex(comparison);
    const named = [
      ...products.flatMap(({ facts, pricing }) => [...Object.values(facts), pricing]),
      ...(comparison.costs ?? []),
    ];
    for (const { sourceUrl } of named) expect(numbers.get(sourceUrl), sourceUrl).toBeGreaterThan(0);
    expect(new Set(named.map(({ sourceUrl }) => sourceUrl)).size).toBe(sources.length);
  });

  it.each(['uk', 'zh-CN'] as const)('is complete in the texts of %s', (locale) => {
    const { axes, segments, criteriaTexts, products: translated } = texts[locale];
    expect(keysOf(axes)).toEqual(idsOf(comparison.axes));
    expect(keysOf(segments)).toEqual(idsOf(comparison.segments));
    expect(keysOf(criteriaTexts)).toEqual(idsOf(comparison.criteria));
    expect(keysOf(translated)).toEqual(idsOf(products));
    for (const product of products) {
      const { facts, ...profile } = translated![product.id]!;
      expect(keysOf(facts), product.id).toEqual(idsOf(comparison.criteria));
      for (const key of ['summary', 'license', 'pricingText'] as const)
        expect(profile[key], `${product.id}: ${key}`).toBeTruthy();
      if (product.segment === null) continue;
      expect(profile.chooseWhen, product.id).toBeTruthy();
      expect(profile.tuwaDifference, product.id).toBeTruthy();
    }
  });
});

describe('the score of a product on an axis', () => {
  const product = (marks: Mark[]) =>
    ({
      facts: Object.fromEntries(
        PAYMENTS.criteria
          .filter(({ axis }) => axis === 'custody')
          .map(({ id }, index) => [id, { mark: marks[index]!, note: '', sourceUrl: '', checkedAt: '' }]),
      ),
    }) as unknown as Product;

  it.each<[Mark[], number]>([
    [['yes', 'yes', 'yes'], 100],
    [['yes', 'yes', 'partial'], 83],
    [['yes', 'partial', 'no'], 50],
    [['partial', 'no', 'no'], 17],
    [['no', 'no', 'no'], 0],
    // No mention of it counts as not met
    [['undocumented', 'undocumented', 'undocumented'], 0],
    [['yes', 'undocumented', 'partial'], 50],
  ])('is the share of its criteria that the product meets, a partial one half: %j', (marks, score) => {
    expect(axisScore(PAYMENTS, product(marks), 'custody')).toBe(score);
  });

  it('is taken for every axis in the order of the axes', () => {
    for (const comparison of [PACKAGES, PAYMENTS])
      expect(productScores(comparison, comparison.tuwa)).toEqual(
        comparison.axes.map(({ id }) => axisScore(comparison, comparison.tuwa, id)),
      );
  });
});

describe('the date of a comparison', () => {
  it('is that of its oldest fact', () => {
    const [first, ...others] = PAYMENTS.competitors;
    const stale = { ...first!, pricing: { ...first!.pricing, checkedAt: '2026-01-31' } };
    expect(verifiedAsOf({ ...PAYMENTS, competitors: [stale, ...others] })).toBe('2026-01-31');
    const [id, fact] = Object.entries(first!.facts)[0]!;
    const older = { ...first!, facts: { ...first!.facts, [id]: { ...fact, checkedAt: '2026-02-28' } } };
    expect(verifiedAsOf({ ...PAYMENTS, competitors: [older, ...others] })).toBe('2026-02-28');
  });
});

describe('what a payment costs', () => {
  const rows = PAYMENTS.costs!;

  it('has a row for every product, in the order of the page, and one for each way to run Quasar', () => {
    const orderOf = (group: string) => rows.filter((row) => row.group === group).map(({ product }) => product);
    const order = productsOf(PAYMENTS).map(({ id }) => id);
    for (const group of ['own-server', 'hosted']) {
      const shown = orderOf(group);
      expect(shown[0], group).toBe('tuwa');
      expect(shown, group).toEqual(order.filter((id) => shown.includes(id)));
    }
    expect([...orderOf('own-server'), ...orderOf('hosted').slice(1)].sort()).toEqual([...order].sort());
    // Software on your own server is the segment of that name
    for (const { product, group } of rows.filter((row) => row.product !== 'tuwa')) {
      const { segment } = PAYMENTS.competitors.find(({ id }) => id === product)!;
      expect(group === 'own-server', product).toBe(segment === 'self-hosted');
    }
  });

  // Most of the prices stand on a page that a fact names too, and would be found by it
  it('has its sources in the list at the end of the page, and those of the prices of the products', () => {
    const [sum, price] = ['https://example.com/fees', 'https://example.com/pricing'];
    const costs = rows.map((row) => (row.id === 'stripe' ? { ...row, sourceUrl: sum } : row));
    const competitors = PAYMENTS.competitors.map((product) =>
      product.id === 'stripe' ? { ...product, pricing: { ...product.pricing, sourceUrl: price } } : product,
    );
    const groups = sourcesByProduct({ ...PAYMENTS, costs, competitors });
    const { sources } = groups.find(({ product }) => product.id === 'stripe')!;
    expect(sources.map(({ url }) => url)).toEqual(expect.arrayContaining([sum, price]));
  });

  it('names a product as the rest of the page does', () => {
    for (const { product, name } of rows.filter((row) => row.product !== 'tuwa'))
      expect(name).toBe(fullNameOf(PAYMENTS.competitors.find(({ id }) => id === product)!));
    expect(rows.filter((row) => row.product === 'tuwa').map(({ name }) => name)).toEqual([
      'Quasar Community Edition',
      'Quasar Cloud',
    ]);
  });

  it('gives the three sums or none of them', () => {
    for (const row of rows) {
      const given = [row.of20, row.of100, row.of1000].filter((sum) => sum !== null);
      expect([0, 3], row.id).toContain(given.length);
      expect(sumsOf(row), row.id).toEqual(given.length === 3 ? given : null);
    }
    expect(rows.some((row) => sumsOf(row) === null)).toBe(true);
    for (const sum of ['of20', 'of100', 'of1000']) expect(sumsOf({ ...rows[0]!, [sum]: null }), sum).toBeNull();
  });

  // The table has no column for the payout, as it would be a column of zeros. A product that charges for it needs one
  it('leaves out a payout that nobody charges for', () => {
    for (const { id, payout } of rows) expect([0, null], id).toContain(payout);
  });

  it('writes a sum with its cents, and nothing as $0', () => {
    expect([0, 0.2, 0.9, 20.25, 1000].map(formatCost)).toEqual(['$0', '$0.20', '$0.90', '$20.25', '$1000.00']);
  });

  it.each(['uk', 'zh-CN'] as const)('says in %s how every row was counted, and heads the same three sums', (locale) => {
    const costs = paymentsComparisonTexts[locale].costs!;
    expect(keysOf(costs.how)).toEqual(idsOf(rows));
    const digits = (sums: string[]) => sums.map((sum) => sum.replace(/\D/g, ''));
    expect(digits(costs.sums)).toEqual(['20', '100', '1000']);
    expect(digits(paymentsComparisonTexts.en.costs!.sums)).toEqual(['20', '100', '1000']);
  });
});

describe('a footnote', () => {
  /** A page with two groups of sources, closed as they are at first. */
  const pageOf = () => {
    const groups = [{ open: false }, { open: false }];
    const sources = new Map(
      [1, 2, 3].map((number) => {
        const attributes = new Set<string>();
        const source = {
          attributes,
          closest: (selector: string) => (selector === 'details' ? groups[number === 3 ? 1 : 0] : null),
          setAttribute: (name: string) => attributes.add(name),
          removeAttribute: (name: string) => attributes.delete(name),
        };
        return [`source-${number}`, source];
      }),
    );
    const page = {
      getElementById: (id: string) => sources.get(id) ?? null,
      querySelector: () => [...sources.values()].find(({ attributes }) => attributes.has('data-cited')) ?? null,
    } as unknown as Document;
    const cited = () => [...sources].filter(([, { attributes }]) => attributes.has('data-cited')).map(([id]) => id);
    return { page, groups, cited };
  };

  it('opens the closed group of its source, and marks that source alone', () => {
    const { page, groups, cited } = pageOf();
    showSource('#source-2', page);
    expect(groups).toEqual([{ open: true }, { open: false }]);
    expect(cited()).toEqual(['source-2']);
    // The next one takes the mark; the group a reader has seen stays open
    showSource('#source-3', page);
    expect(groups).toEqual([{ open: true }, { open: true }]);
    expect(cited()).toEqual(['source-3']);
  });

  it.each(['', '#criteria', '#source-', '#source-9', '#source-2x', '#sources'])('is no other anchor: "%s"', (hash) => {
    const { page, groups, cited } = pageOf();
    showSource(hash, page);
    expect(groups).toEqual([{ open: false }, { open: false }]);
    expect(cited()).toEqual([]);
  });
});

// Written by hand, so they are held to the facts: they change together
describe('the notes on the axes where other products lead', () => {
  const scoreOf = (id: string) => axisScore(PAYMENTS, PAYMENTS.tuwa, id);

  it('stand on the same axes in every language', () => {
    for (const { axisNotes } of Object.values(paymentsComparisonTexts))
      expect(keysOf(axisNotes)).toEqual(['networks', 'ordinary-money']);
    for (const dictionary of [en, uk, zhCN])
      expect(keysOf(packagesTexts(dictionary).axisNotes)).toEqual(['chains', 'onboarding']);
    for (const [comparison, notes] of [
      [PACKAGES, packagesTexts(en).axisNotes],
      [PAYMENTS, paymentsComparisonTexts.en.axisNotes],
    ] as const)
      for (const id of keysOf(notes)) {
        const own = axisScore(comparison, comparison.tuwa, id);
        const best = Math.max(...comparison.competitors.map((product) => axisScore(comparison, product, id)));
        expect(best, id).toBeGreaterThan(own);
      }
  });

  it('name the score of TUWA on ordinary money', () => {
    expect(paymentsComparisonTexts.en.axisNotes['ordinary-money']).toContain(
      `scores ${scoreOf('ordinary-money')} here`,
    );
    for (const { axisNotes } of Object.values(paymentsComparisonTexts))
      expect(axisNotes['ordinary-money']!.match(/\d+/g)).toEqual([String(scoreOf('ordinary-money'))]);
  });

  it('say that TUWA takes no Bitcoin and no Tron, as the fact does', () => {
    expect(PAYMENTS.tuwa.facts['other-chains']!.mark).toBe('no');
    for (const { axisNotes } of Object.values(paymentsComparisonTexts))
      expect(axisNotes.networks).toMatch(/Bitcoin[\s\S]*Tron/);
  });
});
