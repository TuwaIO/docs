import { SiteLogo } from '@tuwaio/docs-ui';
import { localizedPath, normalizeLocale, type TuwaLocale } from '@tuwaio/docs-ui/locale';
import type { LocalizedPageLoaders } from '@tuwaio/docs-ui/nextra/page';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NextTopLoader from 'nextjs-toploader';
import type { EvaluateResult } from 'nextra';
import { getPageMap } from 'nextra/page-map';
import { generateStaticParamsFor, importPage } from 'nextra/pages';
import type { ReactNode } from 'react';

import { JsonLd } from '../components/JsonLd';
import { NextraLocalizedShell, NextraPageWrapper } from '../components/NextraLocalizedShell';
import { languageTexts } from './languageMetadata';
import { ORGANIZATION, SITE_NAME, SITE_URL, WEBSITE_ID, withPageMetadata } from './site';

const logo = <SiteLogo className="tuwadocs:transition-opacity tuwadocs:duration-300" />;

/** Route params of the `[[...mdxPath]]` page of a section. */
export type SectionPageProps = {
  params: Promise<{
    /** The language of the URL; none on the English page. */
    lang?: string;
    mdxPath?: string[];
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Checks whether a path requested from a section route is a static asset or a Next.js internal path.
 *
 * @param mdxPath - Path segments after the section.
 * @returns `true` for `_next/...` and for paths whose last segment has a file extension.
 */
function isAssetOrInternal(mdxPath?: string[]): boolean {
  if (!mdxPath || mdxPath.length === 0) return false;
  if (mdxPath[0] === '_next') return true;
  const lastSegment = mdxPath[mdxPath.length - 1];
  return Boolean(lastSegment && lastSegment.includes('.'));
}

/**
 * Creates the `[[...mdxPath]]` route of a section of MDX pages in `src/content/<section>` (`guides`, `quasar`,
 * `countries`): the static params, the metadata (with the canonical URL, Open Graph and Twitter card of the page) and the
 * page component, which adds `TechArticle` and `BreadcrumbList` structured data. Re-export them from the `page.tsx` of the
 * section. A section with `translations` serves each translated page at its language URL (`/uk/countries/ukraine`), with
 * its own title, description and table of contents; its other pages, and the pages of a section without them, are the
 * English page with the titles of the dictionaries.
 *
 * @param section - Name of the content folder, which is also the first URL segment.
 * @param sectionTitle - Title of the section in the breadcrumbs, as in the navbar.
 * @param translations - The translated pages of the section by route, as `src/i18n/countries.ts` lists them.
 * @returns `generateStaticParams`, `generateMetadata` and `Page`.
 */
export function createSectionPage(
  section: string,
  sectionTitle: string,
  translations: Readonly<Record<string, LocalizedPageLoaders>> = {},
) {
  const routeOf = (mdxPath?: string[]) => `/${[section, ...(mdxPath ?? [])].join('/')}`;
  const translated = Object.keys(translations).length > 0;

  /** The page of a route at the URL of a language: its translation where there is one, else the English page. */
  async function pageAt(mdxPath: string[] | undefined, locale: TuwaLocale | null) {
    const load = locale && locale !== 'en' ? translations[routeOf(mdxPath)]?.[locale] : undefined;
    const page: EvaluateResult = load ? await load() : await importPage([section, ...(mdxPath || [])]);
    return { page, inLanguage: Boolean(load) };
  }

  /**
   * Whether the title of a page is the name of the section, as on the first page of `/quasar`: the layout of the section
   * adds that name to every title, and the tab would say it twice ("Quasar – Quasar").
   */
  async function isNamedAsSection(mdxPath: string[] | undefined) {
    return !mdxPath?.length && (await importPage([section])).metadata.title === sectionTitle;
  }

  async function generateStaticParams() {
    const getStaticParams = generateStaticParamsFor('mdxPath');
    const params = await getStaticParams();
    return params.filter((p) => p.mdxPath?.[0] === section).map((p) => ({ mdxPath: p.mdxPath.slice(1) }));
  }

  async function generateMetadata(props: SectionPageProps): Promise<Metadata> {
    const { mdxPath, lang } = await props.params;
    if (isAssetOrInternal(mdxPath)) return {};
    try {
      const locale = normalizeLocale(lang);
      const { page, inLanguage } = await pageAt(mdxPath, locale);
      const route = routeOf(mdxPath);
      // A translated page names itself; the others take their title and description from the dictionaries
      const texts = !locale || inLanguage ? page.metadata : languageTexts(route, locale, page.metadata);
      const metadata = withPageMetadata(texts, locale ? localizedPath(route, locale) : route);
      return (await isNamedAsSection(mdxPath))
        ? { ...metadata, title: { absolute: `${texts.title} – ${SITE_NAME}` } }
        : metadata;
    } catch {
      return {};
    }
  }

  async function Page(props: SectionPageProps) {
    const params = await props.params;
    if (isAssetOrInternal(params.mdxPath)) notFound();

    let result;
    try {
      result = await pageAt(params.mdxPath, normalizeLocale(params.lang));
    } catch {
      notFound();
    }

    const { default: MDXContent, toc, metadata, sourceCode } = result.page;
    const locale = normalizeLocale(params.lang) ?? 'en';
    const route = routeOf(params.mdxPath);
    const urlOf = (path: string) => `${SITE_URL}${localizedPath(path, locale).replace(/^\/$/, '')}`;
    const { title, description } = result.inLanguage ? metadata : languageTexts(route, locale, metadata);
    const breadcrumbs = [
      { name: 'Docs Hub', url: urlOf('/') },
      { name: languageTexts(`/${section}`, locale, { title: sectionTitle }).title, url: urlOf(`/${section}`) },
      ...(params.mdxPath?.length ? [{ name: title, url: urlOf(route) }] : []),
    ];
    return (
      <>
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'TechArticle',
                headline: title,
                description,
                url: urlOf(route),
                inLanguage: locale,
                isPartOf: { '@id': WEBSITE_ID },
                author: ORGANIZATION,
                publisher: ORGANIZATION,
                ...(typeof metadata.timestamp === 'number' && {
                  dateModified: new Date(metadata.timestamp).toISOString(),
                }),
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: breadcrumbs.map((crumb, index) => ({
                  '@type': 'ListItem',
                  position: index + 1,
                  name: crumb.name,
                  item: crumb.url,
                })),
              },
            ],
          }}
        />
        <NextraPageWrapper
          toc={toc}
          metadata={metadata}
          sourceCode={sourceCode}
          routeKey={`${section}/${params.mdxPath?.join('/') || 'index'}`}
          translated={translated}
        >
          <MDXContent {...props} params={params} />
        </NextraPageWrapper>
      </>
    );
  }

  return { generateStaticParams, generateMetadata, Page };
}

/**
 * The Nextra docs layout of a section: the TUWA navbar and footer, the sidebar built from the page map of
 * `src/content` and the top loading bar.
 *
 * @param props - Layout props.
 * @param props.children - The page.
 * @returns The layout.
 */
export async function SectionLayout({ children }: { children: ReactNode }) {
  const pageMap = await getPageMap();

  return (
    <div className="min-h-screen">
      <NextraLocalizedShell logo={logo} pageMap={pageMap}>
        <NextTopLoader color="var(--tuwa-text-accent)" shadow={false} showSpinner={false} />
        {children}
      </NextraLocalizedShell>
    </div>
  );
}
