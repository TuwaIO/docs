import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Footer as DocsUiFooter } from '../../../../packages/docs-ui/src/components/Footer';
import { Navbar } from '../../../../packages/docs-ui/src/components/NavBar';
import { docsLabels } from '../../../../packages/docs-ui/src/docsLabels';
import { baseFooterColumns, baseFooterLinks, baseNavLinks, siteNavLinks } from '../../../../packages/docs-ui/src/utils';
import { Footer as HubFooter } from '../components/Footer';
import { I18nProvider } from '../i18n';

vi.mock('nextra-theme-docs', () => ({
  Navbar: ({ logo, className, children }: { logo: ReactNode; className?: string; children?: ReactNode }) =>
    createElement('nav', { className }, createElement('a', { href: '/' }, logo), children),
  Footer: ({ children }: { children: ReactNode }) => createElement('footer', null, children),
}));

const hubSrc = path.resolve(__dirname, '..');

function walkSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return entry === 'generated' ? [] : walkSourceFiles(full);
    return /\.tsx?$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : [];
  });
}

describe('Payments-first navigation links in @tuwaio/docs-ui', () => {
  it('exports siteNavLinks in Payments-first order (Payments · Quasar · Pricing · Services · Docs)', () => {
    expect(siteNavLinks.map((item) => item.title)).toEqual(['Payments', 'Quasar', 'Pricing', 'Services', 'Docs']);
    expect(siteNavLinks.map((item) => item.href)).toEqual([
      'https://tuwa.io/payments',
      'https://tuwa.io/quasar',
      'https://tuwa.io/pricing',
      'https://tuwa.io/services',
      'https://docs.tuwa.io',
    ]);
  });

  it('places Payments first in baseNavLinks while preserving NPM for sub-repo docs apps', () => {
    expect(baseNavLinks.map((link) => link.title)).toEqual(['Payments', 'NPM']);
    expect(baseNavLinks[0]?.href).toBe('https://tuwa.io/payments');
    expect(baseNavLinks[1]?.href).toBe('https://npmjs.com/org/tuwaio');
  });

  it('renders optional siteLinks in Navbar without breaking existing links prop', () => {
    const html = renderToStaticMarkup(createElement(Navbar, { siteLinks: siteNavLinks }));
    for (const item of siteNavLinks) {
      expect(html).toContain(`href="${item.href}"`);
      expect(html).toContain(item.title);
    }
  });
});

describe('Payments-first footer in @tuwaio/docs-ui', () => {
  it('preserves GitHub and NPM in baseFooterLinks so sub-repo docs lookups keep working', () => {
    expect(baseFooterLinks.find((link) => link.title === 'GitHub')?.href).toBe('https://github.com/TuwaIO');
    expect(baseFooterLinks.find((link) => link.title === 'NPM')?.href).toBe('https://npmjs.com/org/tuwaio');
  });

  // One group has one name on every TUWA site: this is the one of the footer of tuwa.io. The law asks the owner of a site
  // to name themself on it: the last link leads to the page that does, from every documentation site
  it.each([
    ['en', 'About', 'Business details'],
    ['uk', 'Про TUWA', 'Реквізити'],
    ['zh-CN', '关于 TUWA', '经营者信息'],
  ] as const)(
    'names the group of the company and its business details as tuwa.io does: %s',
    (locale, about, details) => {
      const labels = docsLabels[locale].footer;
      const footers = [
        renderToStaticMarkup(createElement(DocsUiFooter, { logo: null, labels })),
        renderToStaticMarkup(
          createElement(I18nProvider, { initialLocale: locale, children: createElement(HubFooter, { framed: true }) }),
        ),
      ];
      for (const html of footers) {
        const group = html.slice(html.indexOf(`<nav aria-label="${about}">`)).split('</nav>')[0];
        expect(group).toContain(`>${about}</p>`);
        expect([...group!.matchAll(/ href="([^"]+)"/g)].map(([, href]) => href)).toEqual([
          'https://tuwa.io/services',
          'https://tuwa.io/brand',
          'https://tuwa.io/status',
          'https://tuwa.io/business-details',
        ]);
        expect(group).toMatch(new RegExp(`href="https://tuwa\\.io/business-details"[^>]*>${details}</a>`));
      }
    },
  );

  // The footer under the articles is the one every documentation site shares, that of the React pages is of the hub itself
  it('leads to the comparisons at one address from both footers', () => {
    const shared = renderToStaticMarkup(createElement(DocsUiFooter, { logo: null }));
    const own = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'en', children: createElement(HubFooter, { framed: true }) }),
    );
    const addressIn = (html: string) => html.match(/<a [^>]*href="([^"]+)"[^>]*>Comparisons</)?.[1];
    expect(addressIn(shared)).toBe('https://docs.tuwa.io/comparisons/payments');
    expect(addressIn(own)).toBe('/comparisons/payments');
  });

  it('defines Payments-first footer groups (Payments, Ecosystem, About)', () => {
    expect(baseFooterColumns.map((col) => col.id)).toEqual(['payments', 'ecosystem', 'company']);
    expect(baseFooterColumns.map((col) => col.title)).toEqual(['Payments', 'Ecosystem', 'About']);
    expect(baseFooterColumns[0]?.links.map((link) => link.href)).toEqual([
      'https://tuwa.io/payments',
      'https://docs.tuwa.io/payments',
      'https://tuwa.io/#demo',
    ]);
  });

  it('renders the Payments-first groups and payment path tagline in EN, UK, and ZH-CN', () => {
    const enHtml = renderToStaticMarkup(createElement(DocsUiFooter, { logo: null }));
    expect(enHtml).toContain('From the buyer&#x27;s wallet to the seller&#x27;s receipt.');
    expect(enHtml).toContain('https://tuwa.io/payments');
    expect(enHtml).toContain('https://tuwa.io/pricing');
    expect(enHtml).toContain('https://tuwa.io/services');
    expect(enHtml).toContain('https://tuwa.io/brand');
    expect(enHtml).toContain('https://tuwa.io/status');

    const ukHtml = renderToStaticMarkup(
      createElement(DocsUiFooter, { logo: null, labels: docsLabels.uk.footer, policyLanguage: 'uk' }),
    );
    expect(ukHtml).toContain('Від гаманця покупця до квитанції продавця.');
    expect(ukHtml).not.toMatch(/руші|обрати|оберіть/i);

    const zhHtml = renderToStaticMarkup(
      createElement(DocsUiFooter, { logo: null, labels: docsLabels['zh-CN'].footer }),
    );
    expect(zhHtml).toContain('从买方的钱包到卖方的收据。');
  });

  it('links all six published policies including Refund Policy and excludes GDPR annexes', () => {
    const enHtml = renderToStaticMarkup(createElement(DocsUiFooter, { logo: null }));
    for (const slug of ['terms', 'privacy', 'cookie', 'refund', 'security', 'dpa']) {
      expect(enHtml).toContain(`href="https://tuwa.io/${slug}"`);
    }
    expect(enHtml).toContain('Refund Policy');
    for (const annex of ['scc-module-2', 'scc-module-3', 'transfer-assessment']) {
      expect(enHtml).not.toContain(annex);
    }

    const ukHtml = renderToStaticMarkup(
      createElement(DocsUiFooter, { logo: null, labels: docsLabels.uk.footer, policyLanguage: 'uk' }),
    );
    expect(ukHtml).toContain('href="https://tuwa.io/refund?lang=uk"');
    expect(ukHtml).toContain(docsLabels.uk.footer.policyTitles.refund);

    const zhHtml = renderToStaticMarkup(
      createElement(DocsUiFooter, { logo: null, labels: docsLabels['zh-CN'].footer }),
    );
    expect(zhHtml).toContain('href="https://tuwa.io/refund"');
    expect(zhHtml).toContain(docsLabels['zh-CN'].footer.policyTitles.refund);
  });
});

describe('Payments-first footer and cookie policy in apps/docs-hub', () => {
  it('renders Payments-first groups and path tagline in docs-hub Footer', () => {
    const enHtml = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'en', children: createElement(HubFooter, { framed: true }) }),
    );
    expect(enHtml).toContain('From the buyer&#x27;s wallet to the seller&#x27;s receipt.');
    expect(enHtml).toContain('https://tuwa.io/payments');
    expect(enHtml).toContain('href="/payments"');
    expect(enHtml).toContain('https://tuwa.io/services');
    expect(enHtml).toContain('href="https://tuwa.io/refund"');
    expect(enHtml).toContain('Refund Policy');
    for (const annex of ['scc-module-2', 'scc-module-3', 'transfer-assessment']) {
      expect(enHtml).not.toContain(annex);
    }

    const ukHtml = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'uk', children: createElement(HubFooter, { framed: false }) }),
    );
    expect(ukHtml).toContain('Від гаманця покупця до квитанції продавця.');
    expect(ukHtml).toContain('href="/uk/payments"');
    expect(ukHtml).toContain('href="https://tuwa.io/refund?lang=uk"');

    const zhHtml = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'zh-CN', children: createElement(HubFooter, { framed: false }) }),
    );
    expect(zhHtml).toContain('从买方的钱包到卖方的收据。');
    expect(zhHtml).toContain('href="/zh-CN/payments"');
    expect(zhHtml).toContain('href="https://tuwa.io/refund"');
  });

  it('never writes a tuwa-locale cookie in docs-hub', () => {
    const offenders = walkSourceFiles(hubSrc).filter((file) =>
      /document\.cookie|tuwa-locale[^;\n]*cookie|cookies\(\)\.set\(['"]tuwa-locale/i.test(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
