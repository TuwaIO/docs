import { Footer as NextraFooter } from 'nextra-theme-docs';

import { cn } from '../cn';
import type { DocsLabels } from '../docsLabels';
import {
  footerPolicies,
  getPolicyPageUrl,
  POLICIES_INDEX_URL,
  type PolicyLanguage,
  type PolicySlug,
} from '../policies';
import { baseFooterColumns, baseFooterLinks, type FooterNavColumn } from '../utils';
import { NavProps } from './NavBar';

/**
 * Optional localized strings for {@link Footer}.
 */
export interface FooterLabels {
  /** Description of TUWA */
  description?: string;
  /** License notice */
  license?: string;
  /** Payment-path caption rendered above the copyright line */
  tagline?: string;
  /** Localized headings for the Payments-first footer groups */
  groups?: Partial<DocsLabels['footer']['groups']>;
  /** Localized labels for links in the Payments-first footer groups */
  links?: Partial<DocsLabels['footer']['links']>;
  /** Accessible name of the policies nav */
  policiesAriaLabel?: string;
  /** Label of the link to all policies */
  allPolicies?: string;
  /** Copyright text after the year */
  copyright?: string;
  /** Localized titles for policies by slug */
  policyTitles?: Partial<Record<PolicySlug, string>>;
}

/**
 * Props of {@link Footer}.
 */
export interface FooterProps extends NavProps {
  /** Optional localized strings */
  labels?: FooterLabels;
  /** Language of the policy page links (default: `'en'`) */
  policyLanguage?: PolicyLanguage;
  /** Optional override for the navigation columns (default: {@link baseFooterColumns}) */
  columns?: readonly FooterNavColumn[];
}

const capsHeadingClassName =
  'tuwadocs:m-0 tuwadocs:font-mono tuwadocs:text-[11px] tuwadocs:font-bold tuwadocs:leading-[1.3] tuwadocs:uppercase tuwadocs:tracking-[0.12em] tuwadocs:text-[var(--tuwa-text-primary)]';
const columnLinkClassName =
  'tuwa-footer-link tuwadocs:block tuwadocs:py-1 tuwadocs:font-mono tuwadocs:text-[11px] tuwadocs:font-medium tuwadocs:leading-[1.3] tuwadocs:uppercase tuwadocs:tracking-[0.12em]';

/**
 * The footer of a TUWA documentation site, in paper and ink: the `Footer` of `nextra-theme-docs` on the paper with a
 * line of 1px above, the logo and external brand links (mono caps, pixel marks), the TUWA description and the license,
 * the Payments-first navigation groups (Payments, Ecosystem, Company) alongside links to the policies in force on
 * tuwa.io (`footerPolicies`) and all policies on the docs hub, the payment-path caption, and the copyright line in
 * mono below (the current year is read on render; while a prerendered page hydrates, the year of its HTML stays
 * without a hydration error). Render it in the `footer` prop of the Nextra `Layout`.
 *
 * @param props - See {@link FooterProps}.
 * @returns The footer.
 */
export function Footer({ links, logo, labels, policyLanguage = 'en', columns = baseFooterColumns }: FooterProps) {
  return (
    <NextraFooter>
      <div className="tuwadocs:flex tuwadocs:w-full tuwadocs:flex-col tuwadocs:items-start">
        <div className="tuwadocs:mb-6 tuwadocs:flex tuwadocs:w-full tuwadocs:flex-wrap tuwadocs:items-center tuwadocs:justify-between tuwadocs:gap-4">
          <div className="tuwadocs:flex tuwadocs:items-center">{logo}</div>

          <div className="tuwadocs:flex tuwadocs:flex-wrap tuwadocs:items-center tuwadocs:gap-4 tuwadocs:font-mono tuwadocs:text-xs tuwadocs:uppercase tuwadocs:tracking-[0.12em]">
            {(links ?? baseFooterLinks).map(({ title, href, image, className }) => (
              <a
                key={title}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={title}
                title={title}
                className={cn('tuwa-footer-link tuwadocs:flex tuwadocs:items-center tuwadocs:gap-1', className)}
              >
                {image}
                <span className="tuwadocs:hidden tuwadocs:sm:inline">{title}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="tuwadocs:w-full tuwa-footer-border tuwadocs:pt-6">
          <div className="tuwadocs:grid tuwadocs:w-full tuwadocs:gap-8 tuwadocs:sm:grid-cols-2 tuwadocs:lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] tuwadocs:lg:gap-x-10">
            <div className="tuwadocs:text-left">
              <p className="tuwa-footer-description">
                {labels?.description ??
                  'Open-source TypeScript packages and backend software for self-custodial apps and direct-to-wallet crypto payments on EVM and Solana.'}
              </p>
              <p className="tuwa-footer-license">
                {labels?.license ?? 'Licensed under Apache 2.0. Open source and free to use.'}
              </p>
            </div>

            {columns.map((column) => (
              <nav key={column.id} aria-label={labels?.groups?.[column.id] ?? column.title}>
                <p className={capsHeadingClassName}>{labels?.groups?.[column.id] ?? column.title}</p>
                <ul className="tuwadocs:m-0 tuwadocs:mt-2.5 tuwadocs:list-none tuwadocs:p-0">
                  {column.links.map((item) => (
                    <li key={item.id}>
                      <a href={item.href} target="_blank" rel="noopener noreferrer" className={columnLinkClassName}>
                        {labels?.links?.[item.id] ?? item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <nav aria-label={labels?.policiesAriaLabel ?? 'Policies'} className="tuwa-footer-policies">
              <p className={capsHeadingClassName}>
                {labels?.groups?.policies ?? labels?.policiesAriaLabel ?? 'Policies'}
              </p>
              <ul className="tuwadocs:m-0 tuwadocs:mt-2.5 tuwadocs:list-none tuwadocs:p-0">
                {footerPolicies.map((policy) => (
                  <li key={policy.slug}>
                    <a
                      href={getPolicyPageUrl(policy.slug, undefined, policyLanguage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={columnLinkClassName}
                    >
                      {labels?.policyTitles?.[policy.slug] ?? policy.title}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={POLICIES_INDEX_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(columnLinkClassName, 'tuwa-footer-link--all tuwadocs:font-bold')}
                  >
                    {labels?.allPolicies ?? 'All policies'}
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <p className="tuwa-footer-tagline">{labels?.tagline ?? "From the buyer's wallet to the seller's receipt."}</p>

          <div className="tuwadocs:flex tuwadocs:flex-wrap tuwadocs:items-center tuwadocs:justify-start tuwadocs:gap-3 tuwadocs:mt-4 tuwadocs:pt-4 tuwa-footer-border">
            {/* The year is read on render: a page prerendered in one year and hydrated in the next keeps the year of
                its HTML instead of failing hydration (one text node, so React accepts the difference) */}
            <div className="tuwa-footer-copyright" suppressHydrationWarning>
              {`© 2025 - ${new Date().getFullYear()} TUWA. ${labels?.copyright ?? 'All rights reserved.'}`}
            </div>
          </div>
        </div>
      </div>
    </NextraFooter>
  );
}
