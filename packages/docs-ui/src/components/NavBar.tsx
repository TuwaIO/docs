import { Navbar as NextraNavbar } from 'nextra-theme-docs';
import { ReactNode } from 'react';

import { cn } from '../cn';
import { baseNavLinks, type SiteNavLink, type SocialLink } from '../utils';
import { NavbarScrollArrows } from './NavbarScrollArrows';

/**
 * Props of {@link Navbar} and {@link Footer}.
 */
export interface NavProps {
  /** Links rendered next to the logo (default: {@link baseNavLinks} in the navbar, {@link baseFooterLinks} in the footer) */
  links?: SocialLink[];
  /** Optional text-only site navigation links (for example {@link siteNavLinks}: Payments · Quasar · Pricing · Services · Docs) */
  siteLinks?: readonly SiteNavLink[];
  /** Logo of the site, for example `SiteLogo` */
  logo?: ReactNode;
  /** Where the logo of the navbar leads (default: `/`), for a site with languages in its URLs. The footer ignores it. */
  logoLink?: string;
  /** Extra elements rendered in the navbar next to the links, for example {@link LocaleSwitcher} */
  children?: ReactNode;
}

/**
 * The navbar of a TUWA documentation site: the `Navbar` of `nextra-theme-docs` with the logo and a row of external
 * links. Render it in the `navbar` prop of the Nextra `Layout`.
 *
 * The row stays on one line of the 64px Nextra header from 320px wide: the links are hidden below 640px and show only
 * their icons below 1440px, the full width of that header, so the Nextra search, the top-level pages and `children`
 * such as {@link LocaleSwitcher} keep their room. The logo never shrinks; the top-level pages of Nextra scroll instead, with an arrow over the end
 * of their row that has more (`NavbarScrollArrows`). The stylesheet
 * (`dist/index.css`) makes the header opaque paper with faint scanlines and a line of 1px below it at every width, and
 * sets the links in mono caps, so the page never shows through it.
 *
 * @param props - See {@link NavProps}.
 * @returns The navbar.
 */
export function Navbar({ links, siteLinks, logo, logoLink, children }: NavProps) {
  return (
    <NextraNavbar logo={logo} {...(logoLink && { logoLink })} className="tuwadocs:[&>:first-child]:shrink-0">
      <div className="tuwadocs:flex tuwadocs:shrink-0 tuwadocs:items-center tuwadocs:gap-3">
        {siteLinks && siteLinks.length > 0 && (
          <div className="tuwadocs:hidden tuwadocs:lg:flex tuwadocs:items-center tuwadocs:gap-1">
            {siteLinks.map(({ id, title, href }) => (
              <a
                key={id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="tuwadocs:px-2.5 tuwadocs:py-1.5 tuwadocs:font-mono tuwadocs:text-xs tuwadocs:font-medium tuwadocs:uppercase tuwadocs:tracking-[0.12em] tuwadocs:whitespace-nowrap tuwadocs:transition-colors tuwadocs:text-[var(--tuwa-text-secondary)] tuwadocs:hover:text-[var(--tuwa-text-primary)]"
              >
                {title}
              </a>
            ))}
          </div>
        )}
        {(links ?? baseNavLinks).map(({ title, href, image, className }) => (
          <a
            key={title}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            title={title}
            className={cn(
              // Mono caps, as the labels of paper and ink: secondary ink, full ink under the pointer
              'tuwadocs:hidden tuwadocs:sm:flex tuwadocs:items-center tuwadocs:gap-1.5 tuwadocs:px-1.5 tuwadocs:min-[90rem]:px-3 tuwadocs:py-1.5 tuwadocs:font-mono tuwadocs:text-xs tuwadocs:font-medium tuwadocs:uppercase tuwadocs:tracking-[0.12em] tuwadocs:whitespace-nowrap tuwadocs:transition-colors tuwadocs:text-[var(--tuwa-text-secondary)] tuwadocs:hover:text-[var(--tuwa-text-primary)]',
              className,
            )}
          >
            {image}
            <span className="tuwadocs:sr-only tuwadocs:min-[90rem]:not-sr-only">{title}</span>
          </a>
        ))}
        {children}
        <NavbarScrollArrows />
      </div>
    </NextraNavbar>
  );
}
