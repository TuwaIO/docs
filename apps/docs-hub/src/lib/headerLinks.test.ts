import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import type { PageMapItem } from 'nextra';
import { normalizePages } from 'nextra/normalize-pages';
import { normalizePageMap } from 'nextra/page-map';
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Header } from '../components/Header';
import { en, I18nProvider, uk, zhCN } from '../i18n';

// The hub has two headers: its own over the React pages and the one of Nextra over the MDX sections. A reader goes from
// one to the other all the time, so both hold the same sections, by the same names and in the same order

const page = vi.hoisted(() => ({ pathname: '/' }));
vi.mock('next/navigation', () => ({
  usePathname: () => page.pathname,
  useRouter: () => ({ push: () => undefined, replace: () => undefined }),
}));
/** What the hub gives the shared layout of the documentation sites. */
const layout = vi.hoisted(() => ({ props: {} as { links?: { title: string; href: string }[]; pageMap?: unknown } }));
vi.mock('@tuwaio/docs-ui/nextra', () => ({
  NextraDocsLayout: (props: object) => {
    layout.props = props;
    return null;
  },
}));
vi.mock('nextra-theme-docs', () => ({ setMenu: () => undefined, useMDXComponents: () => ({}) }));

const { NextraLocalizedShell } = await import('../components/NextraLocalizedShell');

const LANGUAGES = [
  ['en', en, ''],
  ['uk', uk, '/uk'],
  ['zh-CN', zhCN, '/zh-CN'],
] as const;

const SECTIONS = [
  '/payments',
  '/guides',
  '/quasar',
  '/countries',
  '/comparisons/payments',
  '/configurator',
  '/playground',
];

/**
 * The page map of the hub, by the functions of Nextra that make it at the build: the MDX pages of `src/content` and every
 * `page.tsx` of `src/app` outside a dynamic folder. A list written by hand here knew nothing of a new React page, whose
 * address Nextra puts before the one that `_meta` gives the section.
 */
const hub = path.resolve(__dirname, '../..');
const nextraFile = (file: string) =>
  import(pathToFileURL(path.join(hub, 'node_modules/nextra/dist/server/page-map', file)).href);
const { findMetaAndPageFilePaths } = await nextraFile('find-meta-and-page-file-paths.js');
const { convertToPageMap } = await nextraFile('to-page-map.js');
interface FoundItem {
  name: string;
  route: string;
  children?: FoundItem[];
  __pagePath?: string;
  __metaPath?: string;
}
const found = convertToPageMap({
  filePaths: await findMetaAndPageFilePaths({ dir: path.join(hub, 'src/app'), cwd: hub, contentDir: 'src/content' }),
}).pageMap as FoundItem[];
/** The items as the build fills them: a page with its front matter, `_meta` with its data. */
const filled = async (items: FoundItem[]): Promise<PageMapItem[]> =>
  Promise.all(
    items.map(async ({ __pagePath, __metaPath, children, ...item }) => {
      if (__metaPath) return { data: (await import(path.join(hub, __metaPath))).default };
      return { ...item, ...(children ? { children: await filled(children) } : { frontMatter: { title: __pagePath } }) };
    }),
  ) as Promise<PageMapItem[]>;
const pageMap = normalizePageMap(await filled(found)) as PageMapItem[];

const render = (element: ReactNode, locale: 'en' | 'uk' | 'zh-CN', pathname: string) => {
  page.pathname = pathname;
  return renderToStaticMarkup(createElement(I18nProvider, { initialLocale: locale, children: element }));
};
/** The links of a `nav` of the header of the hub, by its name: the address and the words. */
const linksOf = (html: string, name: string) => {
  const nav = html.slice(html.indexOf(`<nav aria-label="${name}"`)).split('</nav>')[0]!;
  return [...nav.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map(([, href, title]) => ({ href, title }));
};

describe.each(LANGUAGES)('the headers of the hub in %s', (locale, labels, prefix) => {
  const html = render(createElement(Header, { logo: null }), locale, prefix || '/');
  const own = linksOf(html, labels.nav.mainNavAria);
  render(createElement(NextraLocalizedShell, { logo: null, pageMap, children: null }), locale, `${prefix}/guides`);
  const nextra = normalizePages({ list: layout.props.pageMap as PageMapItem[], route: `${prefix}/guides` });
  // The address, as the navbar of Nextra picks it: that of a page of its page map before the one of `_meta`
  const linkOf = (item: { title?: ReactNode; href?: string; route?: string; firstChildRoute?: string }) => ({
    href: ('frontMatter' in item ? item.route : item.firstChildRoute) || item.href || item.route,
    title: item.title,
  });

  it('name the sections in one order, Payments first', () => {
    expect(own.map(({ href }) => href)).toEqual(SECTIONS.map((href) => `${prefix}${href}`));
    expect(own[0]!.title).toBe('Payments');
    expect(nextra.topLevelNavbarItems.map(linkOf)).toEqual(own);
  });

  // The link of a section may lead to one of its pages: the reader is in Comparisons on both of its comparisons
  it.each([
    ['/comparisons', '/comparisons/payments'],
    ['/comparisons/payments', '/comparisons/payments'],
    ['/payments', '/payments'],
    ['/', undefined],
  ])('light the section of the page %s', (pathname, section) => {
    const page = render(createElement(Header, { logo: null }), locale, `${prefix}${pathname}`);
    for (const name of [labels.nav.mainNavAria, labels.nav.mobileNavAria]) {
      const nav = page.slice(page.indexOf(`<nav aria-label="${name}"`)).split('</nav>')[0]!;
      const lit = [...nav.matchAll(/<a [^>]*>/g)].map(([link]) => link).filter((link) => link.includes('aria-current'));
      expect(lit.map((link) => link.match(/href="([^"]+)"/)![1])).toEqual(section ? [`${prefix}${section}`] : []);
    }
  });

  // The main page is behind the logo, as on every other page of the hub
  it('name each of them once in the menus of phones, and that of Nextra the policies after them, in few words', () => {
    expect(linksOf(html, labels.nav.mobileNavAria)).toEqual(own);
    const sections = nextra.directories.filter((item) => item.type !== 'separator');
    expect(sections.map(linkOf)).toEqual([
      ...own,
      { href: `${prefix}/policies`, title: labels.nextra.sidebar.policies },
    ]);
    // A section with pages of its own is a folder there, and lists them by their titles: only the MDX sections are
    expect(sections.filter(({ children }) => children?.length).map(({ route }) => route)).toEqual(
      ['/guides', '/quasar', '/countries'].map((route) => `${prefix}${route}`),
    );
  });
});

describe('the header of the MDX sections', () => {
  // The row of pages has Payments: beside it stood a second link of that name, to the page about it on tuwa.io
  it('has no second link of the name of a section', () => {
    render(createElement(NextraLocalizedShell, { logo: null, pageMap: [], children: null }), 'en', '/guides');
    expect(layout.props.links?.map(({ href }) => href)).toEqual(['https://npmjs.com/org/tuwaio']);
  });

  // Seven sections stand closer together until the header has its full width, as those of the hub header do
  it.each([
    ['source', 'src/styles/site.css'],
    ['build', 'dist/index.css'],
  ])('stands its sections 10px apart below 1440px, and 16px from there (%s)', (_, file) => {
    const css = readFileSync(path.resolve(__dirname, '../../../../packages/docs-ui', file), 'utf8').replace(
      /\s+/g,
      ' ',
    );
    expect(css).toMatch(/\.nextra-navbar nav ?> ?\.nextra-scrollbar ?\{ ?gap: ?10px;? ?\}/);
    expect(css).toMatch(
      /@media \((?:min-width: ?90rem|width ?>= ?90rem)\) ?\{ ?\.nextra-navbar nav ?> ?\.nextra-scrollbar ?\{ ?gap: ?1rem;? ?\}/,
    );
  });
});

describe('the header of the React pages', () => {
  const source = readFileSync(path.resolve(__dirname, '../components/Header.tsx'), 'utf8');
  const nav = source.slice(source.indexOf('<nav aria-label={t.nav.mainNavAria}'), source.indexOf('</nav>'));

  // With seven sections in Ukrainian the row is as wide as a window of 1024px, both switches and the logo beside it
  it('gives its sections more room as the window grows: 1024px, 1280px, 1440px', () => {
    expect(nav).toMatch(/className="hidden lg:flex items-stretch pl-0 xl:pl-\[6px\]"/);
    expect(nav).toMatch(/className="flex items-center px-\[10px\] xl:px-\[14px\] min-\[90rem\]:px-\[18px\] /);
  });
});
