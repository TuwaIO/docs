import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';

import { createElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildSearchIndex, findPrerenderedPages } from '../../../../packages/docs-ui/src/searchIndex';
import { PackagesComparison } from '../components/comparisons/PackagesComparison';
import { PaymentsComparison } from '../components/comparisons/PaymentsComparison';
import { ConfiguratorHeader, StackConfigurator } from '../components/configurator/StackConfigurator';
import { NotFoundContent } from '../components/NotFoundContent';
import { PaymentsContent } from '../components/PaymentsContent';
import { PlaygroundHeader } from '../components/playground/PlaygroundLoader';
import { PoliciesContent } from '../components/PoliciesContent';
import { en, I18nProvider, uk, zhCN } from '../i18n';
import { paymentsComparisonTexts } from '../i18n/paymentsComparison';

vi.mock('nextra/components', () => ({
  Callout: ({ children }: { children: ReactNode }) => createElement('aside', null, children),
}));

// Next 16.4 builds on Vercel with its adapter, which keeps prerendered pages in `.next/server/route-cache/<kind>/
// <hash of the route>/$/<path>.html` instead of `.next/server/app/<path>.html`; `pagefind --site .next/server/app` found
// no pages and failed the deploys. The documentation sites index both layouts with the URLs Pagefind gave them before.
const page = (title: string) =>
  `<html lang="en"><body><main data-pagefind-body><h1>${title}</h1><p>About ${title}.</p></main></body></html>`;

let root: string;
let server: string;
const write = (path: string, content: string) => {
  mkdirSync(dirname(join(server, path)), { recursive: true });
  writeFileSync(join(server, path), content);
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'docs-search-'));
  server = join(root, '.next/server');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

/** What Pagefind keeps of each page of an index: its address, its title and its text. */
const indexedPages = (outputPath: string) =>
  readdirSync(join(outputPath, 'fragment'))
    .map((file) => {
      const fragment = gunzipSync(readFileSync(join(outputPath, 'fragment', file))).toString('utf8');
      return JSON.parse(fragment.slice(fragment.indexOf('{'))) as {
        url: string;
        content: string;
        meta: { title: string };
      };
    })
    .sort((a, b) => (a.url < b.url ? -1 : 1));

// Nextra marks the text of a documentation page for the search (`data-pagefind-body`), and Pagefind then leaves out every
// page without the mark: whoever searched for payments found the notes on countries, never the page about Payments
describe('the pages of the hub made in React', () => {
  const dictionaries = { en, uk, 'zh-CN': zhCN } as const;
  const indexOf = async (locale: keyof typeof dictionaries) => {
    const draw = (content: ReactElement) =>
      renderToStaticMarkup(createElement(I18nProvider, { initialLocale: locale, children: content }));
    const made: Record<string, string> = {
      payments: draw(createElement(PaymentsContent)),
      policies: draw(createElement(PoliciesContent, { dates: [] })),
      comparisons: draw(createElement(PackagesComparison)),
      'comparisons/payments': draw(createElement(PaymentsComparison, { texts: paymentsComparisonTexts[locale] })),
      configurator: draw(createElement(ConfiguratorHeader)) + draw(createElement(StackConfigurator)),
      playground: draw(createElement(PlaygroundHeader)),
      '_not-found': draw(createElement(NotFoundContent)),
    };
    write('app/guides.html', page('Guides').replace('lang="en"', `lang="${locale}"`));
    for (const [name, html] of Object.entries(made))
      write(`app/${name}.html`, `<html lang="${locale}"><body><main id="content">${html}</main></body></html>`);
    const outputPath = join(root, 'public/_pagefind');
    await buildSearchIndex({ serverDir: server, outputPath });
    return indexedPages(outputPath);
  };

  it.each(['en', 'uk', 'zh-CN'] as const)(
    'are found beside the documentation, the 404 page is not: %s',
    async (locale) => {
      const texts = dictionaries[locale];
      const pages = await indexOf(locale);
      expect(pages.map(({ url, meta }) => [url, meta.title])).toEqual([
        ['/comparisons.html', `${texts.comparisons.titlePrefix} ${texts.comparisons.titleHighlight}`],
        ['/comparisons/payments.html', paymentsComparisonTexts[locale].title],
        ['/configurator.html', texts.configurator.titleHighlight],
        ['/guides.html', 'Guides'],
        ['/payments.html', texts.payments.title],
        ['/playground.html', `${texts.playground.titlePrefix} ${texts.playground.titleHighlight}`],
        ['/policies.html', texts.policies.title],
      ]);
    },
  );

  // Pagefind answers with the pages that have the exact word alone: a name of a package in the table of sizes or in the
  // options of the configurator hid the guides that tell how to use it
  it('give the search their texts, not the packages a table or a tool lists', async () => {
    const pages = await indexOf('en');
    const textOf = (url: string) => pages.find((found) => found.url === url)!.content;
    expect(textOf('/payments.html')).toContain('How a payment works');
    expect(textOf('/policies.html')).toContain('Privacy Policy');
    expect(textOf('/comparisons.html')).toContain('RainbowKit');
    expect(textOf('/comparisons.html')).toContain(en.ui.comparisonsExtra.bundleTitle);
    // Every product of the table, though a phone shows one of them at a time
    for (const name of ['BTCPay Server', 'NOWPayments', 'Stripe stablecoin payments', 'Quasar Community Edition'])
      expect(textOf('/comparisons/payments.html')).toContain(name);
    for (const { url, content } of pages)
      expect(content, url).not.toMatch(/\b(?:orbit|satellite|pulsar|nova|siwx)-(?:core|evm|solana|react)\b/);
    expect(textOf('/configurator.html')).not.toContain('pnpm');
  });
});

describe('search index of the documentation sites', () => {
  it('finds the pages that a build with an adapter keeps in the route cache', () => {
    write('route-cache/APP_PAGE/aaa/$/index.html', page('Home'));
    write('route-cache/APP_PAGE/aaa/$/packages/orbit-core.html', page('Orbit'));
    write('route-cache/APP_PAGE/aaa/$/packages/orbit-core.rsc', 'rsc');
    write('route-cache/APP_PAGE/bbb/$/_not-found.html', page('Not found'));
    write('route-cache/APP_ROUTE/ccc/$/llms.txt.body', 'text');

    expect(findPrerenderedPages(server).map((p) => p.sourcePath)).toEqual([
      '_not-found.html',
      'index.html',
      'packages/orbit-core.html',
    ]);
  });

  it('finds the pages of a build without an adapter in server/app', () => {
    write('app/index.html', page('Home'));
    write('app/guides/full-stack-react.html', page('Guide'));
    write('app/guides/full-stack-react.meta', '{}');

    expect(findPrerenderedPages(server).map((p) => p.sourcePath)).toEqual([
      'guides/full-stack-react.html',
      'index.html',
    ]);
  });

  it('writes a Pagefind index with the URLs of the pages', async () => {
    write('route-cache/APP_PAGE/aaa/$/index.html', page('Home'));
    write('route-cache/APP_PAGE/aaa/$/packages/orbit-core.html', page('Orbit'));
    const outputPath = join(root, 'public/_pagefind');

    const { urls } = await buildSearchIndex({ serverDir: server, outputPath });

    expect(urls).toEqual(['/', '/packages/orbit-core.html']);
    expect(existsSync(join(outputPath, 'pagefind.js'))).toBe(true);
  });

  it('keeps every page in one index when a site asks for it, as its reference is English', async () => {
    const translated =
      '<html lang="uk"><body><main data-pagefind-body><h1>Вступ</h1><p>Про TUWA.</p></main></body></html>';
    write('app/index.html', page('Home'));
    write('app/uk.html', translated);
    const languagesOf = async (forceLanguage?: string) => {
      const outputPath = join(root, `out-${forceLanguage ?? 'each'}`);
      await buildSearchIndex({ serverDir: server, outputPath, forceLanguage });
      return Object.keys(JSON.parse(readFileSync(join(outputPath, 'pagefind-entry.json'), 'utf8')).languages);
    };
    expect((await languagesOf()).sort()).toEqual(['en', 'uk']);
    expect(await languagesOf('en')).toEqual(['en']);
  });

  it('fails when the build has no pages', async () => {
    write('app/_global-error.rsc', 'rsc');

    await expect(buildSearchIndex({ serverDir: server, outputPath: join(root, 'out') })).rejects.toThrow(
      /no prerendered pages/,
    );
  });
});
