import { cn } from '@tuwaio/nova-core/utils';
import { Footer as NextraFooter } from 'nextra-theme-docs';

import {
  footerPolicies,
  getPolicyPageUrl,
  POLICIES_INDEX_URL,
  type PolicyLanguage,
  type PolicySlug,
} from '../policies';
import { baseFooterLinks } from '../utils';
import { NavProps } from './NavBar';

/**
 * Optional localized strings for {@link Footer}.
 */
export interface FooterLabels {
  /** Description of TUWA */
  description?: string;
  /** License notice */
  license?: string;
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
}

/**
 * The footer of a TUWA documentation site, in paper and ink: the `Footer` of `nextra-theme-docs` on the paper with a
 * line of 1px above, the logo and external links (mono caps, pixel marks), the TUWA description and the license on
 * the left, links to the policies in force on tuwa.io (`footerPolicies`) and to the list of all policies on the docs
 * hub on the right, in mono caps (Chinese as written), and the copyright line in mono below (the current year is read
 * on render; while a prerendered page hydrates, the year of its HTML stays without a hydration error); on narrow
 * screens everything is centered. Render it in the `footer` prop of the Nextra `Layout`.
 *
 * @param props - See {@link FooterProps}.
 * @returns The footer.
 */
export function Footer({ links, logo, labels, policyLanguage = 'en' }: FooterProps) {
  return (
    <NextraFooter>
      <div className="tuwadocs:flex tuwadocs:w-full tuwadocs:flex-col tuwadocs:items-center tuwadocs:sm:items-start">
        <div className="tuwadocs:mb-6 tuwadocs:flex tuwadocs:items-center tuwadocs:gap-4 tuwadocs:w-full tuwadocs:justify-between">
          <div className="tuwadocs:flex tuwadocs:items-center">{logo}</div>

          <div className="tuwadocs:flex tuwadocs:items-center tuwadocs:gap-4 tuwadocs:font-mono tuwadocs:text-xs tuwadocs:uppercase tuwadocs:tracking-[0.12em]">
            {(links ?? baseFooterLinks).map(({ title, href, image, className }) => (
              <a
                key={title}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={cn('tuwa-footer-link tuwadocs:flex tuwadocs:items-center tuwadocs:gap-1', className)}
              >
                {image}
                <span className="tuwadocs:hidden tuwadocs:sm:inline">{title}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="tuwadocs:w-full tuwa-footer-border tuwadocs:pt-4">
          <div className="tuwadocs:flex tuwadocs:flex-col tuwadocs:sm:flex-row tuwadocs:justify-between tuwadocs:items-center tuwadocs:sm:items-start tuwadocs:gap-4">
            <div className="tuwadocs:flex-1 tuwadocs:text-center tuwadocs:sm:text-left">
              <p className="tuwa-footer-description">
                {labels?.description ??
                  'Open-source TypeScript packages and backend software for self-custodial apps and direct-to-wallet crypto payments on EVM and Solana.'}
              </p>
              <p className="tuwa-footer-license">
                {labels?.license ?? 'Licensed under Apache 2.0. Open source and free to use.'}
              </p>
            </div>

            <nav
              aria-label={labels?.policiesAriaLabel ?? 'Policies'}
              className="tuwa-footer-policies tuwadocs:flex tuwadocs:flex-wrap tuwadocs:items-center tuwadocs:justify-center tuwadocs:sm:justify-end tuwadocs:gap-x-4 tuwadocs:gap-y-2 tuwadocs:font-mono tuwadocs:text-[11px] tuwadocs:uppercase tuwadocs:tracking-[0.12em]"
            >
              {footerPolicies.map((policy) => (
                <a
                  key={policy.slug}
                  href={getPolicyPageUrl(policy.slug, undefined, policyLanguage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tuwa-footer-link"
                >
                  {labels?.policyTitles?.[policy.slug] ?? policy.title}
                </a>
              ))}
              <a
                href={POLICIES_INDEX_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="tuwa-footer-link tuwa-footer-link--all tuwadocs:font-bold"
              >
                {labels?.allPolicies ?? 'All policies'}
              </a>
            </nav>
          </div>

          <div className="tuwadocs:flex tuwadocs:flex-wrap tuwadocs:items-center tuwadocs:justify-center tuwadocs:sm:justify-start tuwadocs:gap-3 tuwadocs:mt-4 tuwadocs:pt-4 tuwa-footer-border">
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
