import type { Metadata } from 'next';

import { type LanguagePageProps, localizedJsonLd } from '@/lib/languageMetadata';

import { PackagesComparison } from '../../../../components/comparisons/PackagesComparison';
import { JsonLd } from '../../../../components/JsonLd';
import { PageBackground } from '../../../../components/PageBackground';
import { verifiedAsOf } from '../../../../lib/comparisons';
import { PACKAGES } from '../../../../lib/comparisons/packages';
import { ORGANIZATION, SITE_URL, WEBSITE_ID, withPageMetadata } from '../../../../lib/site';

const ROUTE = '/comparisons';
const TITLE = 'TUWA vs RainbowKit, Privy, Dynamic, thirdweb & More';
const DESCRIPTION =
  'How TUWA compares with RainbowKit, ConnectKit, AppKit, Privy, Dynamic, thirdweb, Alchemy and The Graph on custody, openness and cost, with sources.';

export const metadata: Metadata = withPageMetadata({ title: TITLE, description: DESCRIPTION }, ROUTE);

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TechArticle',
      headline: TITLE,
      description: DESCRIPTION,
      url: `${SITE_URL}${ROUTE}`,
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      author: ORGANIZATION,
      publisher: ORGANIZATION,
      dateModified: verifiedAsOf(PACKAGES),
      about: PACKAGES.competitors.map(({ name, url }) => ({ '@type': 'SoftwareApplication', name, url })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Docs Hub', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Comparisons', item: `${SITE_URL}${ROUTE}` },
      ],
    },
  ],
};

/**
 * `/comparisons`: the TUWA packages against other tools for wallets, sign-in and transactions, with the radar, every
 * criterion with its source, when to choose each product instead, the sizes and the methodology. The data is
 * `src/lib/comparisons/packages.ts`.
 */
export default async function ComparisonsPage({ params }: LanguagePageProps) {
  const { lang } = await params;
  return (
    <>
      <JsonLd data={localizedJsonLd(structuredData, '/comparisons', lang)} />
      <PageBackground />
      <PackagesComparison />
    </>
  );
}
