'use client';

import { footerPolicies, getPolicyPageUrl, SiteLogo } from '@tuwaio/docs-ui';

import Link from '@/components/LocaleNextLink';
import { policyLanguageOf, useI18n } from '@/i18n';

import { homeContentClassName, homeFrameClassName } from './home/homeLayout';
import { CrossMark } from './home/SectionHead';

const capsClassName = 'font-mono text-[11px] leading-[1.3] uppercase tracking-[0.12em]';
const linkClassName = `${capsClassName} block py-1 font-medium text-[var(--tuwa-text-secondary)] transition-colors hover:text-[var(--tuwa-text-primary)]`;

/**
 * The footer of the hub pages, in paper and ink: a line of 1px above, in the grey of every rule of the page (a line of
 * ink drew too much attention); the logo, at the size of the logo of tuwa.io, and the description of TUWA on the left;
 * Payments-first link groups (Payments, Ecosystem, About) alongside the policies in force on tuwa.io and all policies
 * (`/policies`, in ink) on the right, in mono caps; the payment-path caption and the copyright with the address of the
 * hub in mono below a line of 1px. On phones the parts stack and the links wrap.
 *
 * Under a page with the frame of the main page (`framed`), from 1280px the two sides of that frame run on into the
 * footer: through the space above it, across its top line, which they meet with a cross, and down to the end of the
 * page, so the column never closes above the footer.
 *
 * @param props.framed - Whether the page above has the frame of the main page (default: `false`).
 * @returns The footer.
 */
export function Footer({ framed = false }: { framed?: boolean }) {
  const { locale, t } = useI18n();
  const policyLanguage = policyLanguageOf(locale);

  const columns = [
    {
      id: 'payments',
      title: t.footer.groups.payments,
      links: [
        { href: 'https://tuwa.io/payments', label: t.footer.links.paymentsOverview, external: true },
        { href: '/payments', label: t.footer.links.paymentsDocs, external: false },
        { href: 'https://tuwa.io/#demo', label: t.footer.links.demoStore, external: true },
      ],
    },
    {
      id: 'ecosystem',
      title: t.footer.groups.ecosystem,
      links: [
        { href: 'https://tuwa.io/quasar', label: t.footer.links.quasar, external: true },
        { href: 'https://tuwa.io/pricing', label: t.footer.links.pricing, external: true },
        { href: '/guides', label: t.nav.guides, external: false },
        { href: '/comparisons/payments', label: t.footer.links.comparisons, external: false },
        { href: 'https://github.com/TuwaIO/quasar-community', label: t.footer.links.quasarCommunity, external: true },
      ],
    },
    {
      id: 'company',
      title: t.footer.groups.company,
      links: [
        { href: 'https://tuwa.io/services', label: t.footer.links.services, external: true },
        { href: 'https://tuwa.io/brand', label: t.footer.links.brand, external: true },
        { href: 'https://tuwa.io/status', label: t.footer.links.status, external: true },
        { href: 'https://tuwa.io/business-details', label: t.footer.links.businessDetails, external: true },
      ],
    },
  ];

  return (
    <footer className={`relative z-10 ${framed ? '' : 'mt-[120px]'}`}>
      {/* The space above the footer, with the sides of the frame: a margin would cut them off above it */}
      {framed && <div aria-hidden="true" className={`${homeContentClassName} ${homeFrameClassName} h-[120px]`} />}
      <div className="border-t border-[var(--tuwa-border-primary)]">
        <div
          className={`${homeContentClassName} ${framed ? homeFrameClassName : ''} pt-7 pb-9 md:pt-8 md:pb-10 xl:pb-11`}
        >
          {framed && (
            <>
              <CrossMark x="left" y="top" />
              <CrossMark x="right" y="top" />
            </>
          )}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] lg:gap-x-10">
            <div className="grid content-start justify-items-start gap-3.5">
              <SiteLogo />
              <p className="m-0 max-w-[440px] text-sm text-[var(--tuwa-text-secondary)]">{t.footer.description}</p>
            </div>

            {columns.map((column) => (
              <nav key={column.id} aria-label={column.title}>
                <p className={`${capsClassName} m-0 font-bold text-[var(--tuwa-text-primary)]`}>{column.title}</p>
                <ul className="m-0 mt-2.5 list-none p-0">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      {link.external ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={linkClassName}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <nav aria-label={t.footer.policiesAriaLabel}>
              <p className={`${capsClassName} m-0 font-bold text-[var(--tuwa-text-primary)]`}>
                {t.footer.groups.policies}
              </p>
              <ul className="m-0 mt-2.5 list-none p-0">
                {footerPolicies.map((policy) => (
                  <li key={policy.slug}>
                    <a
                      href={getPolicyPageUrl(policy.slug, undefined, policyLanguage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClassName}
                    >
                      {t.footer.policyTitles[policy.slug] ?? policy.title}
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    href="/policies"
                    className={`${capsClassName} block py-1 font-bold text-[var(--tuwa-text-primary)] transition-colors hover:text-[var(--tuwa-text-accent)]`}
                  >
                    {t.footer.allPolicies}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
          <p className="mt-8 mb-0 font-mono text-xs leading-[1.4] text-[var(--tuwa-text-secondary)]">
            {t.footer.tagline}
          </p>
          {/* Below 1280px the button to the top stands over the lower right corner of the window (`PageFlightPlan`):
              the address of the hub follows the copyright there, so at the end of the page the button covers nothing */}
          <p className="mt-7 flex flex-wrap gap-x-6 gap-y-1 border-t border-[var(--tuwa-border-primary)] pt-4 font-mono text-xs leading-[1.4] text-[var(--tuwa-text-secondary)] xl:justify-between">
            <span>
              © 2025–{new Date().getFullYear()} TUWA. {t.footer.copyright}
            </span>
            <span>docs.tuwa.io</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
