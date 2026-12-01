import type { Metadata } from 'next';

import { SectionLayout } from '@/lib/nextraSection';

export const metadata: Metadata = {
  title: {
    default: 'Countries',
    template: '%s – TUWA Countries',
  },
  description:
    'Public notes for businesses that accept crypto payments for their own goods and services, by country, with official sources, check dates and questions for a local lawyer.',
};

export default SectionLayout;
