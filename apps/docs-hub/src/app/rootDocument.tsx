import './globals.css';

import { PreferenceExpiry } from '@tuwaio/docs-ui';
import { localeOfPath } from '@tuwaio/docs-ui/locale';
import type { Metadata } from 'next';
import { Head } from 'nextra/components';
import type { ReactNode } from 'react';

import { SITE_NAME, SITE_URL, X_HANDLE } from '../lib/site';
import { STORED_PREFERENCES } from '../lib/storedPreferences';
import { Providers } from './providers';

/** The main page in the tab, in search results and in the previews of links to it. */
const TITLE = `${SITE_NAME}: Quasar Payments and packages for EVM and Solana`;
const DESCRIPTION =
  'Documentation of Quasar Payments and of the TUWA packages: SIWX, Orbit, Satellite, Pulsar, Nova, Quasar (managed cloud or self-hosted Community Edition) and the TUWA SDK.';

/** The metadata of the whole site. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  manifest: '/manifest.json',
  icons: {
    icon: 'https://tuwa.io/brand/icon0.svg',
    shortcut: 'https://tuwa.io/brand/web-app-manifest-512x512.png',
    apple: 'https://tuwa.io/brand/web-app-manifest-512x512.png',
  },
  appleWebApp: {
    title: SITE_NAME,
  },
  keywords: [
    'tuwa',
    'web3',
    'documentation',
    'headless',
    'state management',
    'transaction tracking',
    'orbit',
    'satellite',
    'pulsar',
    'nova',
    'quasar',
    'quasar community edition',
    'self-hosted transaction indexer',
    'siwx',
    'zustand',
    'wagmi',
    'viem',
    'solana',
    'typescript',
  ],
  authors: [{ name: 'TUWA', url: 'https://github.com/TuwaIO' }],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://docs.tuwa.io/',
    siteName: SITE_NAME,
    images: [
      {
        url: 'https://tuwa.io/brand/preview-logo.png',
        width: 1200,
        height: 630,
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: X_HANDLE,
    title: TITLE,
    description: DESCRIPTION,
    images: ['https://tuwa.io/brand/preview-logo.png'],
  },
};

/**
 * The document of every page: a root layout of the site renders it with the language of its URLs, so that the prerendered HTML
 * names its language for search engines and for the search index, before any script runs.
 *
 * @param props.lang - The language of the page.
 * @param props.children - The page.
 * @returns The document.
 */
export function RootDocument({ lang, children }: { lang: string; children: ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      {/* Defines the Nextra theme variables; without --nextra-bg the mobile menu of the Nextra pages is transparent.
          The colors are the paper of each theme, as the body below: Nextra paints its sticky header and the foot of its
          sidebar with them. */}
      <Head backgroundColor={{ light: '#f2f1ee', dark: '#101014' }}>
        {/* Before the theme script of next-themes and the tabs of Nextra: every interface setting of the hub is kept 30
            days after it is chosen (Cookie Policy) */}
        <PreferenceExpiry keys={STORED_PREFERENCES} />
      </Head>
      <body className={`antialiased bg-[var(--tuwa-docs-paper)] text-[var(--tuwa-text-primary)]`}>
        <Providers urlLocale={localeOfPath(`/${lang}`) ?? undefined}>{children}</Providers>
      </body>
    </html>
  );
}
