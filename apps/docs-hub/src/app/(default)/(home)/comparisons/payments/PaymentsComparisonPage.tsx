import { normalizeLocale } from '@tuwaio/docs-ui/locale';
import type { Metadata } from 'next';

import { paymentsComparisonTexts } from '@/i18n/paymentsComparison';
import { type LanguagePageProps, localizedJsonLd } from '@/lib/languageMetadata';

import { PaymentsComparison } from '../../../../../components/comparisons/PaymentsComparison';
import { JsonLd } from '../../../../../components/JsonLd';
import { PageBackground } from '../../../../../components/PageBackground';
import { verifiedAsOf } from '../../../../../lib/comparisons';
import { PAYMENTS } from '../../../../../lib/comparisons/payments';
import { ORGANIZATION, SITE_URL, WEBSITE_ID, withPageMetadata } from '../../../../../lib/site';

const ROUTE = '/comparisons/payments';
const TITLE = 'TUWA Quasar Payments Compared with BTCPay Server, BitPay, Stripe';
const DESCRIPTION =
  'TUWA Quasar Payments, not live in production yet, beside BTCPay Server, BitPay, CoinGate, Stripe and six others: price, documents and networks, with sources.';

export const metadata: Metadata = withPageMetadata({ title: TITLE, description: DESCRIPTION }, ROUTE);

// An article and its place in the hub: no reviews and no ratings, as TUWA is one of the products it compares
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
      dateModified: verifiedAsOf(PAYMENTS),
      about: PAYMENTS.competitors.map(({ name, url }) => ({ '@type': 'SoftwareApplication', name, url })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Docs Hub', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Comparisons', item: `${SITE_URL}/comparisons` },
        { '@type': 'ListItem', position: 3, name: 'Payments', item: `${SITE_URL}${ROUTE}` },
      ],
    },
  ],
};

/**
 * `/comparisons/payments`: Quasar Payments against other ways to take a payment in stablecoins, with the radar, what a
 * payment costs, every criterion with its source, when to choose each product instead and the methodology. The data is
 * `src/lib/comparisons/payments.ts`.
 */
export default async function PaymentsComparisonPage({ params }: LanguagePageProps) {
  const { lang } = await params;
  return (
    <>
      <JsonLd data={localizedJsonLd(structuredData, ROUTE, lang)} />
      <PageBackground />
      <PaymentsComparison texts={paymentsComparisonTexts[normalizeLocale(lang) ?? 'en']} />
    </>
  );
}
