'use client';

import { useI18n } from '@/i18n';
import { PAYMENTS } from '@/lib/comparisons/payments';
import type { ComparisonTexts } from '@/lib/comparisons/texts';

import { PaymentsNotLive } from '../PaymentsNotLive';
import { ComparisonsContent } from './ComparisonsContent';

/**
 * The content of `/comparisons/payments`: Quasar Payments beside other ways to take a payment in stablecoins, with what a
 * payment costs with each, and the notice that Payments is not live yet ({@link PaymentsNotLive}).
 *
 * @param props.texts - The texts in the language of the page, from the server: they are no part of the dictionaries.
 * @returns The page.
 */
export function PaymentsComparison({ texts }: { texts: ComparisonTexts }) {
  const { locale } = useI18n();
  return (
    <ComparisonsContent
      comparison={PAYMENTS}
      texts={texts}
      next={{ primary: '/payments', secondary: '/quasar/api' }}
      notice={<PaymentsNotLive locale={locale} />}
    />
  );
}
