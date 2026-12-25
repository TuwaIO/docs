import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { docsLabels } from '../../../../packages/docs-ui/src/docsLabels';
import {
  footerPolicies,
  getPolicyFileUrl,
  getPolicyPageUrl,
  publishedPolicies,
} from '../../../../packages/docs-ui/src/policies';
import { PoliciesContent } from '../components/PoliciesContent';
import { en, I18nProvider, uk, zhCN } from '../i18n';

// The policies page in paper and ink, on the frame of the main page: the published policies as a ledger, a row each,
// with small buttons to the page and the PDF of each, and the contacts on a shared line

const source = readFileSync(path.resolve(__dirname, '../components/PoliciesContent.tsx'), 'utf8');
// Written out, as the policies state them: as text, December comes before October
const dates = [
  'October 14, 2026',
  'November 29, 2026',
  'December 3, 2026',
  'October 14, 2026',
  'October 16, 2026',
  'October 17, 2026',
];
const render = (locale: 'en' | 'uk' | 'zh-CN' = 'en', versions: (string | undefined)[] = dates) =>
  renderToStaticMarkup(
    createElement(I18nProvider, {
      initialLocale: locale,
      children: createElement(PoliciesContent, { dates: versions }),
    }),
  );
const kickerOf = (html: string) => html.slice(0, html.indexOf('<h1'));
const markup = render();

describe('the policies page', () => {
  // The texts carry their own spaces: one put after the address in the page stood before a comma of a translation
  it.each([
    ['en', 'Email security@tuwa.io with the affected package', 'Email admin@tuwa.io, including requests'],
    ['uk', 'Напишіть на security@tuwa.io, вказавши пакет', 'Напишіть на admin@tuwa.io, зокрема щодо запитів'],
    ['zh-CN', '请发送邮件至 security@tuwa.io，附上受影响的包', '请发送邮件至 admin@tuwa.io，包括访问或删除'],
  ] as const)('sets the two addresses into their sentences: %s', (locale, vulnerability, legal) => {
    const contacts = render(locale).split('<h2 id="contacts"')[1]!;
    const [first, second] = [...contacts.matchAll(/<p class="m-0 mt-2\.5[^"]*">(.*?)<\/p>/g)].map(([, text]) =>
      text!.replace(/<[^>]+>/g, ''),
    );
    expect(first!.startsWith(vulnerability), first).toBe(true);
    expect(second!.startsWith(legal), second).toBe(true);
  });

  it('has no text in its dictionary that the page does not show', () => {
    for (const key of Object.keys(en.policies)) expect(source, key).toMatch(new RegExp(`t\\.policies\\.${key}\\b`));
  });

  it('stands on the frame of the main page, and the footer takes the sides of that frame', () => {
    expect(source).toContain('<div className={`${homeContentClassName} ${homeFrameClassName}`}>');
    const shell = readFileSync(path.resolve(__dirname, '../components/HubShell.tsx'), 'utf8');
    expect(shell).toMatch(/const FRAMED_PAGES = \[[^\]]*'\/policies'[^\]]*\];/);
  });

  it('has one title in ink, with no gradient text and no card in a blur', () => {
    expect(markup.match(/<h1/g)).toHaveLength(1);
    expect(markup).toContain(`>${en.policies.title}</h1>`);
    expect(source).not.toMatch(/bg-clip-text|text-transparent|--tuwa-hero-gradient|bg-gradient|backdrop-blur|rounded-/);
  });

  // The kicker dates the page by the latest version among the policies
  it('says when the latest policy was updated', () => {
    expect(dates).toHaveLength(publishedPolicies.length);
    expect(kickerOf(markup)).toContain(en.policies.badge.replace(/&/g, '&amp;'));
    expect(kickerOf(markup)).toContain('December 3, 2026');
    // The next year comes after December, and the first of a month before its ninth
    expect(kickerOf(render('en', ['December 9, 2026', 'January 2, 2027', 'January 12, 2027']))).toContain(
      'January 12, 2027',
    );
  });

  it('passes over a policy whose date could not be read, and names no date where none could', () => {
    expect(kickerOf(render('en', [undefined, 'November 29, 2026', undefined]))).toContain('November 29, 2026');
    expect(kickerOf(render('en', []))).not.toMatch(/20\d\d/);
  });

  it('lists every published policy as a row of a ledger, with its number, date, page and PDF', () => {
    const rows = markup.match(/<li class="grid grid-cols-\[34px_minmax\(0,1fr\)\][^"]*"/g) ?? [];
    expect(rows).toHaveLength(publishedPolicies.length);
    const numbers = [
      ...markup.matchAll(/<span aria-hidden="true" class="grid h-\[34px\] w-\[34px\][^"]*">(\d\d)<\/span>/g),
    ];
    expect(numbers.map((match) => match[1])).toEqual(
      publishedPolicies.map((_, index) => String(index + 1).padStart(2, '0')),
    );
    for (const policy of publishedPolicies) {
      expect(markup).toContain(`href="${getPolicyPageUrl(policy.slug)}"`);
      expect(markup).toContain(`href="${getPolicyFileUrl(policy.slug, 'pdf')}"`);
    }
    expect(markup.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(publishedPolicies.length * 2);
  });

  it('takes its icons from Nova, none from heroicons', () => {
    expect(source).not.toContain('@heroicons');
    expect(source).toMatch(/import \{ ArrowDownTrayIcon \} from '@tuwaio\/sdk\/nova-icons\/24\/outline'/);
    expect(source).toMatch(/<ArrowDownTrayIcon className="h-4 w-4 /);
  });

  it('says where to report a vulnerability and where to ask legal questions', () => {
    expect(markup).toContain('href="mailto:security@tuwa.io"');
    expect(markup).toContain('href="mailto:admin@tuwa.io"');
    expect(markup).toContain(en.ui.policiesExtra.vulnTitle);
    expect(markup).toContain(en.ui.policiesExtra.legalTitle);
  });

  it('reads in every language of the hub', () => {
    expect(render('uk').match(/<li class="grid /g)).toHaveLength(publishedPolicies.length);
    expect(render('uk').match(/<h1/g)).toHaveLength(1);
    expect(render('zh-CN').match(/<li class="grid /g)).toHaveLength(publishedPolicies.length);
  });

  // The page had names of its own: the footer under it called the same documents otherwise
  it.each(['en', 'uk', 'zh-CN'] as const)('calls every policy as the footer under it does, in %s', (locale) => {
    const names = [...render(locale).matchAll(/<h2 class="m-0 [^"]*">([^<]+)<\/h2>/g)].map((match) => match[1]);
    expect(names).toEqual(publishedPolicies.map((policy) => docsLabels[locale].footer.policyTitles[policy.slug]));
  });

  it('uses no other name of a policy in its lead, on the 404 and in the rest of the texts', () => {
    expect(uk.policies.description).toMatch(
      /^Умови надання послуг, Політика конфіденційності, Додаток про обробку даних і Політика безпеки для /,
    );
    expect(zhCN.policies.description).toMatch(
      /^适用于 tuwa\.io 与 TUWA Quasar Cloud 的服务条款、隐私政策、数据处理协议及安全政策。/,
    );
    const texts = JSON.stringify([uk, zhCN]);
    for (const name of [
      /умов\S* використання/i,
      /повідомлення про конфіденційність/i,
      /угод\S* про обробку даних/i,
      /доповнення щодо обробки/i,
      /політик\S* файлів cookie/i,
      /隐私声明/,
      /数据处理附录/,
    ]) {
      expect(texts).not.toMatch(name);
    }
  });

  // Refund Policy is in force alongside Terms, Privacy, Cookie, Security and DPA; GDPR transfer annexes stay linked
  // from the DPA rather than appearing in the top-level policy registry or site footers
  it('publishes all six core policies including Refund Policy in publishedPolicies and footerPolicies', () => {
    const expectedSlugs = ['terms', 'privacy', 'cookie', 'refund', 'security', 'dpa'];
    expect(publishedPolicies.map((policy) => policy.slug)).toEqual(expectedSlugs);
    expect(footerPolicies.map((policy) => policy.slug)).toEqual(expectedSlugs);
    for (const annex of ['scc-module-2', 'scc-module-3', 'transfer-assessment']) {
      expect(footerPolicies.map((policy) => policy.slug)).not.toContain(annex);
    }
    expect(markup).toContain('Refund Policy');
    expect(markup).toContain(`href="${getPolicyPageUrl('refund')}"`);
    expect(markup).toContain(`href="${getPolicyFileUrl('refund', 'pdf')}"`);
  });
});
