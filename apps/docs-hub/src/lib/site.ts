import { languageAlternates, localeOfPath, pathWithoutLocale, type TuwaLocale } from '@tuwaio/docs-ui/locale';
import type { Metadata } from 'next';

import { hasLanguageUrl } from './languageUrls';

/** Production origin of the hub: the base of canonical URLs, Open Graph, the sitemap and llms.txt */
export const SITE_URL = 'https://docs.tuwa.io';

export const SITE_NAME = 'TUWA Docs Hub';

/** The X account of TUWA, for the `twitter:site` card tag */
export const X_HANDLE = '@tuwa_io';

/** One-paragraph summary of TUWA, shared by the structured data and llms.txt */
export const TUWA_SUMMARY =
  'TUWA is an open-source (Apache-2.0), headless TypeScript toolkit for self-custodial Web3 apps on EVM and Solana: multi-chain sign-in (SIWX, CAIP-122), wallet connection state (Satellite Connect), transaction tracking (Pulsar), React components (Nova UI Kit) and server-side transaction tracking with history and webhooks (TUWA Quasar, managed or self-hosted).';

/** The guide for AI coding agents, as plain Markdown */
export const TUWA_AGENTS_URL = 'https://raw.githubusercontent.com/TuwaIO/workflows/main/TUWA_AGENTS.md';

/** The picture of a link in a messenger or a social network: a file of tuwa.io, 1200×630. */
interface LinkPicture {
  url: string;
  width: number;
  height: number;
  alt: string;
}

/** The picture of a link to the hub, the one of tuwa.io. */
export const OG_IMAGE: LinkPicture = {
  url: 'https://tuwa.io/brand/social.png',
  width: 1200,
  height: 630,
  alt: 'TUWA: crypto payments, open-source packages, transaction history',
};

/**
 * The pages with a picture of their own, by their route without a language. The files are drawn and kept by tuwa.io; `alts`
 * are the words of `alt` in the other languages.
 */
export const PAGE_IMAGES: Readonly<Record<string, LinkPicture & { alts?: Partial<Record<TuwaLocale, string>> }>> = {
  '/payments': {
    url: 'https://tuwa.io/brand/og-payments.png',
    width: 1200,
    height: 630,
    alt: 'Crypto paid straight to your wallet: the checkout page of TUWA Quasar Payments',
  },
  // Drawn from the facts of the page, in `comparisons/og-comparison.json` as they were that day
  '/comparisons/payments': {
    url: 'https://tuwa.io/brand/og-comparison.png',
    width: 1200,
    height: 630,
    alt: 'Radar of TUWA and BTCPay Server on eight axes, by public sources',
    alts: {
      uk: 'Радар TUWA та BTCPay Server за вісьмома осями, за публічними джерелами',
      'zh-CN': 'TUWA 与 BTCPay Server 在八个维度上的雷达图，依据公开来源',
    },
  },
  '/quasar': {
    url: 'https://tuwa.io/brand/og-quasar.png',
    width: 1200,
    height: 630,
    alt: 'Tracks transactions, checks payments: the invoices in the panel of TUWA Quasar',
  },
};

/** The TUWA organization in the structured data: the publisher of the hub and the author of its pages */
export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': 'https://tuwa.io/#organization',
  name: 'TUWA',
  url: 'https://tuwa.io',
  logo: 'https://tuwa.io/brand/web-app-manifest-512x512.png',
  sameAs: [
    'https://github.com/TuwaIO',
    'https://x.com/tuwa_io',
    'https://t.me/tuwa_io',
    'https://www.npmjs.com/org/tuwaio',
  ],
};

/** `@id` of the hub website in the structured data */
export const WEBSITE_ID = `${SITE_URL}/#website`;

const OG_LOCALES: Partial<Record<TuwaLocale, string>> = { uk: 'uk_UA', 'zh-CN': 'zh_CN' };

/**
 * Adds the canonical URL, Open Graph and Twitter card of a page to the metadata of its MDX file. Without them, every
 * page would share the Open Graph title of the root layout. The picture is that of the page ({@link PAGE_IMAGES}), else
 * the common one ({@link OG_IMAGE}).
 *
 * @param metadata - Metadata of the page (title and description from its front matter).
 * @param route - Path of the page, for example `/guides/full-stack-react`, with its language when it has one (`/uk/guides/...`).
 * @returns The metadata with `alternates.canonical`, `openGraph` and `twitter`.
 */
export function withPageMetadata(metadata: Metadata, route: string): Metadata {
  const base = pathWithoutLocale(route);
  const locale = localeOfPath(route);
  const title = typeof metadata.title === 'string' ? metadata.title : undefined;
  const description = metadata.description ?? undefined;
  const { alts, ...common } = PAGE_IMAGES[base] ?? { ...OG_IMAGE, alts: undefined };
  const picture: LinkPicture = { ...common, alt: (locale && alts?.[locale]) ?? common.alt };
  return {
    ...metadata,
    alternates: { canonical: route, ...(hasLanguageUrl(base) && { languages: languageAlternates(base) }) },
    openGraph: {
      type: 'article',
      url: route,
      siteName: SITE_NAME,
      locale: (locale && OG_LOCALES[locale]) ?? 'en_US',
      title,
      description,
      images: [picture],
    },
    twitter: { card: 'summary_large_image', site: X_HANDLE, title, description, images: [picture.url] },
  };
}
