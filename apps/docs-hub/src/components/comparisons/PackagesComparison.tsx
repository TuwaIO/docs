'use client';

import bundleSizes from '@/generated/bundle-sizes.json';
import { useI18n } from '@/i18n';
import { formatCheckDate } from '@/lib/comparisons';
import { PACKAGES } from '@/lib/comparisons/packages';
import { packagesTexts } from '@/lib/comparisons/texts';

import { BundleSizes } from './BundleSizes';
import { ComparisonsContent } from './ComparisonsContent';

/**
 * The content of `/comparisons`: the TUWA packages beside the tools an app would otherwise combine, with what each set of
 * them adds to a page.
 *
 * @returns The page.
 */
export function PackagesComparison() {
  const { locale, t } = useI18n();
  const extra = t.ui.comparisonsExtra;
  const measuredAt = (bundleSizes as { measuredAt?: string }).measuredAt;
  return (
    <ComparisonsContent
      comparison={PACKAGES}
      texts={packagesTexts(t)}
      next={{ primary: '/guides/starter-templates', secondary: '/guides/full-stack-react' }}
      extraSection={{
        id: 'bundle-size',
        name: t.comparisons.sections.bundle,
        meta: ['gzip', ...(measuredAt ? [formatCheckDate(measuredAt, locale)] : [])],
        title: extra.bundleTitle,
        lead: extra.bundleIntro,
        content: <BundleSizes />,
      }}
    />
  );
}
