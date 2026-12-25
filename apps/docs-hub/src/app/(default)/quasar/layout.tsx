import type { Metadata } from 'next';

import { SectionLayout } from '@/lib/nextraSection';

export const metadata: Metadata = {
  title: {
    default: 'TUWA Quasar',
    template: '%s – TUWA Quasar',
  },
  description:
    'TUWA Quasar, the backend that tracks the transactions of your app on the server, keeps their history and sends webhooks: Quasar Cloud and the self-hosted Community Edition.',
};

export default SectionLayout;
