import { DiscordIcon, GitHubIcon, NpmIcon, TelegramIcon, XIcon } from '@tuwaio/nova-icons/brands';
import { InvoiceIcon } from '@tuwaio/nova-icons/tuwa';
import type { ReactNode } from 'react';

import type { DocsLabels } from './docsLabels';

/**
 * A link to an external page, rendered with its icon by `Navbar` and `Footer`. Links open in a new tab.
 */
export type SocialLink = {
  /** Text of the link; `Navbar` shows it from 1024px wide and keeps it as the accessible name and tooltip below */
  title: string;
  /** Absolute URL of the page */
  href: string;
  /** Icon rendered before the title */
  image: ReactNode;
  /** Classes added to the link */
  className?: string;
};

/**
 * A top-level site navigation destination in the Payments-first order of tuwa.io
 * (`Payments · Quasar · Pricing · Services · Docs`).
 */
export type SiteNavLink = {
  /** Key matching {@link DocsLabels.siteNav}. */
  id: keyof DocsLabels['siteNav'];
  /** Default English label in sentence case. */
  title: string;
  /** Absolute URL of the destination. */
  href: string;
};

/**
 * A link inside a {@link FooterNavColumn} of {@link Footer}.
 */
export type FooterNavLink = {
  /** Key matching {@link DocsLabels.footer.links}. */
  id: keyof DocsLabels['footer']['links'];
  /** Default English label in sentence case. */
  title: string;
  /** Absolute URL of the destination. */
  href: string;
};

/**
 * A column of links rendered in the Payments-first {@link Footer}.
 */
export type FooterNavColumn = {
  /** Column identifier matching {@link DocsLabels.footer.groups}. */
  id: 'payments' | 'ecosystem' | 'company';
  /** Default English column heading. */
  title: string;
  /** Links listed under the column heading. */
  links: readonly FooterNavLink[];
};

/**
 * Top-level Payments-first navigation links of the TUWA ecosystem (`Payments · Quasar · Pricing · Services · Docs`).
 */
export const siteNavLinks: readonly SiteNavLink[] = [
  { id: 'payments', title: 'Payments', href: 'https://tuwa.io/payments' },
  { id: 'quasar', title: 'Quasar', href: 'https://tuwa.io/quasar' },
  { id: 'pricing', title: 'Pricing', href: 'https://tuwa.io/pricing' },
  { id: 'services', title: 'Services', href: 'https://tuwa.io/services' },
  { id: 'docs', title: 'Docs', href: 'https://docs.tuwa.io' },
];

/**
 * The default links of `Navbar`: Payments first, followed by the npm organization of TUWA, each with its pixel icon
 * from `@tuwaio/nova-icons`. Sites spread it into their own `links` next to site-specific links (for example the
 * GitHub repository).
 */
export const baseNavLinks: SocialLink[] = [
  {
    title: 'Payments',
    href: 'https://tuwa.io/payments',
    image: <InvoiceIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
  {
    title: 'NPM',
    href: 'https://npmjs.com/org/tuwaio',
    image: <NpmIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
];

/**
 * The default social and registry links of `Footer`, with their pixel marks from `@tuwaio/nova-icons/brands`.
 * Preserves the `'GitHub'` and `'NPM'` entries that project documentation sites reuse for repository links.
 */
export const baseFooterLinks: SocialLink[] = [
  {
    title: 'X',
    href: 'https://x.com/tuwa_io',
    image: <XIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
  {
    title: 'Telegram',
    href: 'https://t.me/tuwa_io',
    image: <TelegramIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
  {
    title: 'Discord',
    href: 'https://discord.gg/9dN8tkTk7u',
    image: <DiscordIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
  {
    title: 'GitHub',
    href: 'https://github.com/TuwaIO',
    className: 'tuwa-footer-link--github',
    image: <GitHubIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
  {
    title: 'NPM',
    href: 'https://npmjs.com/org/tuwaio',
    className: 'tuwa-footer-link--npm',
    image: <NpmIcon className="tuwadocs:w-4 tuwadocs:h-4" aria-hidden="true" />,
  },
];

/**
 * The default Payments-first navigation groups of `Footer`: Payments, Ecosystem, and About (followed by Policies). The
 * id of the last one is `company`: it names the label in {@link DocsLabels}, which sites give in their own languages.
 */
export const baseFooterColumns: readonly FooterNavColumn[] = [
  {
    id: 'payments',
    title: 'Payments',
    links: [
      { id: 'paymentsOverview', title: 'Overview', href: 'https://tuwa.io/payments' },
      { id: 'paymentsDocs', title: 'Documentation', href: 'https://docs.tuwa.io/payments' },
      { id: 'demoStore', title: 'Demo store', href: 'https://tuwa.io/#demo' },
    ],
  },
  {
    id: 'ecosystem',
    title: 'Ecosystem',
    links: [
      { id: 'quasar', title: 'Quasar', href: 'https://tuwa.io/quasar' },
      { id: 'pricing', title: 'Pricing', href: 'https://tuwa.io/pricing' },
      { id: 'docs', title: 'Docs', href: 'https://docs.tuwa.io' },
      { id: 'comparisons', title: 'Comparisons', href: 'https://docs.tuwa.io/comparisons/payments' },
      { id: 'quasarCommunity', title: 'Quasar Community', href: 'https://github.com/TuwaIO/quasar-community' },
    ],
  },
  {
    id: 'company',
    title: 'About',
    links: [
      { id: 'services', title: 'Services', href: 'https://tuwa.io/services' },
      { id: 'brand', title: 'Brand', href: 'https://tuwa.io/brand' },
      { id: 'status', title: 'Status', href: 'https://tuwa.io/status' },
      { id: 'businessDetails', title: 'Business details', href: 'https://tuwa.io/business-details' },
    ],
  },
];
