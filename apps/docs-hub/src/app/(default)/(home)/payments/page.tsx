import type { Metadata } from 'next';

import { type LanguagePageProps, localizedJsonLd } from '@/lib/languageMetadata';

import { JsonLd } from '../../../../components/JsonLd';
import { PageBackground } from '../../../../components/PageBackground';
import { PaymentsContent } from '../../../../components/PaymentsContent';
import { ORGANIZATION, SITE_URL, WEBSITE_ID, withPageMetadata } from '../../../../lib/site';

const ROUTE = '/payments';
const TITLE = 'TUWA Quasar Payments Docs: Invoices, Checkout, SDK and Webhooks';
const DESCRIPTION =
  'How a payment works in TUWA Quasar Payments and where to start: payment link, Nova Payments component, server SDK and webhooks. Docs only, not live in production.';

export const metadata: Metadata = withPageMetadata({ title: TITLE, description: DESCRIPTION }, ROUTE);

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: TITLE,
      description: DESCRIPTION,
      url: `${SITE_URL}${ROUTE}`,
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      publisher: ORGANIZATION,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Docs Hub', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Payments', item: `${SITE_URL}${ROUTE}` },
      ],
    },
  ],
};

/**
 * `/payments`: what Quasar Payments does, how a payment goes, the ways to start and what to read next. The documents
 * themselves are the API reference and the Quasar pages of this hub and the reference of the checkout and the SDK on
 * payments.docs.tuwa.io.
 */
export default async function PaymentsPage({ params }: LanguagePageProps) {
  const { lang } = await params;

  return (
    <>
      <JsonLd data={localizedJsonLd(structuredData, ROUTE, lang)} />
      <PageBackground />
      <PaymentsContent />
    </>
  );
}
