import { readFileSync } from 'node:fs';
import path from 'node:path';

import type { Metadata } from 'next';
import { describe, expect, it, vi } from 'vitest';

import { PAGE_METADATA } from '../i18n/pageMetadata';

const app = path.resolve(__dirname, '..');
const frontMatterTitle = (folders: string[]) => {
  const page = path.join(app, 'content', ...folders);
  const source = readFileSync(folders.length === 1 ? path.join(page, 'index.mdx') : `${page}.mdx`, 'utf8');
  return source.match(/^title: *['"]?(.*?)['"]? *$/m)?.[1];
};

// The routes of Nextra run in Next.js only: here a page gives the title of its own file
vi.mock('nextra/pages', () => ({
  generateStaticParamsFor: () => async () => [],
  importPage: async (folders: string[]) => ({ metadata: { title: frontMatterTitle(folders) } }),
}));
vi.mock('nextra/page-map', () => ({ getPageMap: async () => [] }));
vi.mock('nextjs-toploader', () => ({ default: () => null }));
vi.mock('../components/NextraLocalizedShell', () => ({
  NextraLocalizedShell: () => null,
  NextraPageWrapper: () => null,
}));

vi.mock('nextra/components', () => ({ Head: () => null }));
vi.mock('../app/providers', () => ({ Providers: () => null }));

const { rootMetadata } = await import('../app/rootDocument');
const { createSectionPage } = await import('./nextraSection');
// The pages of the routes themselves, the English one and the one of the language addresses: each names its section. The
// translations of the countries are MDX files, which only Next.js compiles
const countries = createSectionPage('countries', 'Countries');
const sections = {
  quasar: {
    english: await import('../app/(default)/quasar/[[...mdxPath]]/page'),
    translated: await import('../app/[lang]/quasar/[[...mdxPath]]/page'),
    layout: await import('../app/(default)/quasar/layout'),
  },
  countries: { english: countries, translated: countries, layout: await import('../app/(default)/countries/layout') },
  guides: {
    english: await import('../app/(default)/guides/[[...mdxPath]]/page'),
    translated: await import('../app/[lang]/guides/[[...mdxPath]]/page'),
    layout: await import('../app/(default)/guides/layout'),
  },
};

/** The text of the tab, as Next.js puts it together from the title of a page and the template of its section. */
async function tabOf(section: keyof typeof sections, lang?: string, ...mdxPath: string[]) {
  const { english, translated, layout } = sections[section];
  const params = Promise.resolve({ lang, mdxPath });
  const { title } = await (lang ? translated : english).generateMetadata({ params });
  if (typeof title === 'object') return (title as { absolute?: string } | null)?.absolute;
  return (layout.metadata as Metadata & { title: { template: string } }).title.template.replace('%s', String(title));
}

describe('the title of a page in the tab', () => {
  // The first page of a section has its name, and the section adds its name to every page: "TUWA Quasar – TUWA Quasar"
  it('does not say the name of the section twice', async () => {
    expect(await tabOf('quasar')).toBe('TUWA Quasar – TUWA Docs Hub');
    expect(await tabOf('quasar', 'uk')).toBe('TUWA Quasar – TUWA Docs Hub');
    expect(await tabOf('quasar', 'zh-CN')).toBe('TUWA Quasar – TUWA Docs Hub');
    expect(await tabOf('countries')).toBe('Countries – TUWA Docs Hub');
    expect(await tabOf('countries', 'uk')).toBe('Країни – TUWA Docs Hub');
    expect(await tabOf('countries', 'zh-CN')).toBe('国家和地区 – TUWA Docs Hub');
  });

  it('names the section after a page with a name of its own', async () => {
    expect(await tabOf('quasar', undefined, 'webhooks')).toBe('Webhooks – TUWA Quasar');
    expect(await tabOf('quasar', 'uk', 'webhooks')).toBe('Вебхуки – TUWA Quasar');
    expect(await tabOf('guides')).toMatch(/ – TUWA Guides$/);
    expect(await tabOf('guides', 'uk')).toMatch(/ – TUWA Guides$/);
  });

  // Quasar Payments is what the documentation starts with, and neither the tab nor a search result named it
  it('says Payments on the main page, in the title and the description of every language', () => {
    const { title: english, description: about, openGraph, twitter } = rootMetadata;
    // The preview of a link to the main page says the same
    expect(openGraph).toMatchObject({ title: english, description: about });
    expect(twitter).toMatchObject({ title: english, description: about });
    const texts = [
      { title: english as string, description: about! },
      PAGE_METADATA.uk!['/']!,
      PAGE_METADATA['zh-CN']!['/']!,
    ];
    for (const { title, description } of texts) {
      expect(title).toMatch(/^TUWA Docs Hub.*Quasar Payments/);
      expect(description).toContain('Quasar Payments');
      // A search result cuts a longer title off
      expect(title.length).toBeLessThanOrEqual(65);
    }
  });
});
