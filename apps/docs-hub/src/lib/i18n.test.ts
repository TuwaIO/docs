import { publishedPolicies } from '@tuwaio/docs-ui';
import { afterEach, describe, expect, it, vi } from 'vitest';

import * as locales from '../../../../packages/docs-ui/src/locale';
import { en, formatLabel, LOCALE_STORAGE_KEY, normalizeLocale, resolveClientLocale, uk, zhCN } from '../i18n';
import { productsOf } from './comparisons';
import { PACKAGES } from './comparisons/packages';
import { layers } from './ecosystem';

function collectKeys(obj: unknown, prefix = ''): string[] {
  if (!obj || typeof obj !== 'object') return [prefix];
  if (Array.isArray(obj)) {
    return obj.flatMap((item, index) => collectKeys(item, `${prefix}[${index}]`));
  }
  return Object.entries(obj as Record<string, unknown>).flatMap(([key, value]) =>
    collectKeys(value, prefix ? `${prefix}.${key}` : key),
  );
}

describe('docs-hub i18n', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes supported locale tags', () => {
    expect(normalizeLocale('en')).toBe('en');
    expect(normalizeLocale('en-US')).toBe('en');
    expect(normalizeLocale('uk')).toBe('uk');
    expect(normalizeLocale('uk-UA')).toBe('uk');
    expect(normalizeLocale('ua')).toBe('uk');
    expect(normalizeLocale('zh-CN')).toBe('zh-CN');
    expect(normalizeLocale('zh-Hans')).toBe('zh-CN');
    expect(normalizeLocale('zh')).toBe('zh-CN');
    expect(normalizeLocale('fr-FR')).toBeNull();
    expect(normalizeLocale(null)).toBeNull();
  });

  it('formats template labels with placeholders', () => {
    expect(formatLabel('Verified {date} · {count} items', { date: 'Oct 2026', count: 8 })).toBe(
      'Verified Oct 2026 · 8 items',
    );
  });

  it('resolves client locale from localStorage, navigator.languages, or timezone', () => {
    const storage = new Map<string, string>();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
      },
    });
    vi.stubGlobal('navigator', {
      language: 'en-US',
      languages: ['en-US'],
    });

    storage.set(LOCALE_STORAGE_KEY, 'zh-CN');
    expect(resolveClientLocale()).toBe('zh-CN');

    storage.delete(LOCALE_STORAGE_KEY);
    vi.stubGlobal('navigator', {
      language: 'uk-UA',
      languages: ['uk-UA', 'en-US'],
    });
    expect(resolveClientLocale()).toBe('uk');
  });

  // A 404 is prerendered once, in English, for every address: only the browser can read the language its address names
  it('puts the language an address names before the choice of the reader and the browser', () => {
    const { detectLocale } = locales;
    const reader = { stored: 'zh-CN', languages: ['en-US'], timeZone: 'Asia/Shanghai' };
    expect(detectLocale({ ...reader, path: '/uk/nowhere' })).toBe('uk');
    expect(detectLocale({ languages: ['uk-UA'], timeZone: 'Europe/Kyiv', path: '/zh-CN/quasar/nowhere' })).toBe(
      'zh-CN',
    );
    // An address with no language leaves the choice to the reader
    for (const path of ['/nowhere', '/', '/ukraine', '/countries/uk', undefined]) {
      expect(detectLocale({ ...reader, path }), path).toBe('zh-CN');
      expect(detectLocale({ languages: ['en-US'], timeZone: 'UTC', path }), path).toBe('en');
    }
  });

  it('reads the address of the page, where the browser gives one', () => {
    const { resolveClientLocale } = locales;
    const localStorage = { getItem: () => 'zh-CN' };
    vi.stubGlobal('navigator', { language: 'en-US', languages: ['en-US'] });
    vi.stubGlobal('window', { localStorage, location: { pathname: '/uk/guides/nowhere' } });
    expect(resolveClientLocale()).toBe('uk');
    vi.stubGlobal('window', { localStorage, location: { pathname: '/guides/nowhere' } });
    expect(resolveClientLocale()).toBe('zh-CN');
    vi.stubGlobal('window', { localStorage });
    expect(resolveClientLocale()).toBe('zh-CN');
  });

  it('maintains identical recursive key structure across en, uk, and zh-CN', () => {
    const enKeys = collectKeys(en).sort();
    const ukKeys = collectKeys(uk).sort();
    const zhKeys = collectKeys(zhCN).sort();

    expect(ukKeys).toEqual(enKeys);
    expect(zhKeys).toEqual(enKeys);
  });

  it('covers all ecosystem entries, comparison products/criteria, and published policies', () => {
    for (const [index, layer] of layers.entries()) {
      const stage = index + 1;
      expect(en.home.timeline.stages[stage]).toBeDefined();
      expect(uk.home.timeline.stages[stage]).toBeDefined();
      expect(zhCN.home.timeline.stages[stage]).toBeDefined();
      // The title alone, for the board, the ledgers and the flight plan: the label is "Stage N — title"
      for (const dictionary of [en, uk, zhCN]) {
        const { label, title } = dictionary.home.timeline.stages[stage]!;
        expect(title).toBeTruthy();
        expect(label.endsWith(title)).toBe(true);
        expect(title).not.toMatch(/\d/);
      }
      for (const entry of layer.entries) {
        expect(en.home.entries[entry.id]?.tagline).toBeTruthy();
        expect(uk.home.entries[entry.id]?.tagline).toBeTruthy();
        expect(zhCN.home.entries[entry.id]?.tagline).toBeTruthy();
      }
    }

    const idsOf = (items: { id: string }[]) => items.map(({ id }) => id).sort();
    for (const dictionary of [en, uk, zhCN]) {
      expect(Object.keys(dictionary.comparisons.axes).sort()).toEqual(idsOf(PACKAGES.axes));
      expect(Object.keys(dictionary.comparisons.segments).sort()).toEqual(idsOf(PACKAGES.segments));
    }

    for (const criterion of PACKAGES.criteria) {
      expect(uk.comparisons.criteria[criterion.id]?.label).toBeTruthy();
      expect(zhCN.comparisons.criteria[criterion.id]?.label).toBeTruthy();
    }

    for (const product of productsOf(PACKAGES)) {
      expect(uk.comparisons.products[product.id]?.summary).toBeTruthy();
      expect(zhCN.comparisons.products[product.id]?.summary).toBeTruthy();
      for (const criterion of PACKAGES.criteria) {
        expect(uk.comparisons.products[product.id]?.facts[criterion.id]).toBeTruthy();
        expect(zhCN.comparisons.products[product.id]?.facts[criterion.id]).toBeTruthy();
      }
    }

    for (const policy of publishedPolicies) {
      expect(uk.footer.policyTitles[policy.slug]).toBeTruthy();
      expect(zhCN.footer.policyTitles[policy.slug]).toBeTruthy();
      expect(uk.policies.items[policy.slug]?.description).toBeTruthy();
      expect(zhCN.policies.items[policy.slug]?.description).toBeTruthy();
    }
  });
});
