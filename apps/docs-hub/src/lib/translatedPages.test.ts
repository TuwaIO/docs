import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '../i18n';

vi.mock('next/navigation', () => ({ usePathname: () => '/quasar', useRouter: () => ({ push: () => {} }) }));
// The components of the MDX pages come from Nextra, which runs in Next.js only: here an element is an element
vi.mock('../mdx-components', () => ({ useMDXComponents: () => ({}) }));
vi.mock('nextra-theme-docs', () => ({
  Link: ({ href, children }: { href: string; children: ReactNode }) => createElement('a', { href }, children),
}));
vi.mock('@tuwaio/docs-ui/nextra', () => ({ NextraDocsLayout: () => null }));
vi.mock('nextra/components', () => {
  const Part = ({ children }: { children?: ReactNode }) => createElement('div', null, children);
  return { Callout: Part, Mermaid: () => null, Tabs: Object.assign(Part, { Tab: Part }) };
});
vi.mock('../components/localized/CodeSnippet', () => ({
  CodeSnippet: () => null,
  MdxCodeBlocksProvider: ({ children }: { children: ReactNode }) => children,
}));

const { NextraLocalizedPage } = await import('../components/NextraLocalizedShell');

// The pages of the documentation, written in MDX in English and from the dictionaries or components in the other languages

const content = path.resolve(__dirname, '../content');
const read = (route: string) => readFileSync(path.join(content, `${route}.mdx`), 'utf8');
const translated = (route: string, locale: 'uk' | 'zh-CN') =>
  renderToStaticMarkup(
    createElement(I18nProvider, {
      initialLocale: locale,
      children: createElement(NextraLocalizedPage, { routeKey: route, children: null }),
    }),
  ).replaceAll('&nbsp;', ' ');

// The reference of the API is English in every language
const routes = ['quasar', 'guides'].flatMap((section) =>
  readdirSync(path.join(content, section))
    .filter((file) => file.endsWith('.mdx') && file !== 'api.mdx')
    .map((file) => `${section}/${file.replace(/\.mdx$/, '')}`),
);

// The list of contents of a translated page is that of the English one: its line led nowhere where the translated
// heading had no id, or another one
describe.each(routes)('the translated page of %s', (route) => {
  it.each(['uk', 'zh-CN'] as const)(
    'has every section that its list of contents and its links lead to, in %s',
    (locale) => {
      const html = translated(route, locale);
      const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
      const contents = [...read(route).matchAll(/^#{2,6} .*\[#([^\]]+)\] *$/gm)].map(([, id]) => id!);
      const links = [...html.matchAll(/ href="#([^"]+)"/g)].map(([, id]) => id!);
      expect(contents.length).toBeGreaterThan(0);
      expect([...new Set([...contents, ...links])].filter((id) => !ids.has(id))).toEqual([]);
    },
  );
});

describe('the first page of the Quasar docs', () => {
  const english = read('quasar/index');
  const uk = translated('quasar/index', 'uk');
  const zh = translated('quasar/index', 'zh-CN');

  // The docs of Payments are on this page's neighbours, and the page itself speaks of transactions only
  it('leads to the Payments page before its first section', () => {
    expect(english.split('\n---\n')[1]).toContain(' [Payments](/payments)');
    for (const html of [uk, zh]) expect(html.split('<hr/>')[0]).toContain(' <a href="/payments">Payments</a>');
  });

  // The Terms of Service take businesses only: a consumer must read it before they sign up
  it('says right under the two editions whom Quasar Cloud is for', () => {
    const afterTable = english.split('| **Emails** ')[1]!.split('\n').slice(1, 5);
    expect(afterTable).toEqual([
      '',
      'Quasar Cloud is for businesses only: companies and other organizations, and people acting for their trade, business or profession ([Terms of Service](https://tuwa.io/terms), Section 1). The Community Edition is open to everyone.',
      '',
      expect.stringMatching(/^Every new organization in Quasar Cloud gets/),
    ]);
    expect(uk.split('</table>').at(-1)).toMatch(
      /^<p>Quasar Cloud призначений лише для бізнес-користувачів: компаній та інших організацій, а також людей, які діють у межах своєї підприємницької чи професійної діяльності \(<a href="https:\/\/tuwa\.io\/terms\?lang=uk">Умови надання послуг<\/a>, розділ 1\)\. Community Edition доступна всім\.<\/p><p>Кожна нова організація/,
    );
    expect(zh.split('</table>').at(-1)).toMatch(
      /^<p>Quasar Cloud 仅面向企业：公司及其他组织，以及为自身经营或职业活动行事的个人（<a href="https:\/\/tuwa\.io\/terms">服务条款第 1 条<\/a>，英文）。Community Edition 向所有人开放。<\/p><p>Quasar Cloud 的每个新组织/,
    );
  });
});

describe('the quotas page', () => {
  // Asking is no promise: TUWA adds units on request, or does not
  it('does not promise more units to whoever asks', () => {
    const units = (page: string, from: string, to: string) => page.split(from)[1]!.split(to)[0]!;
    expect(units(read('quasar/quotas-and-limits'), '[#free-units]', '\n---\n')).toContain(
      'Until then, Quasar Cloud is free of charge. If you need more units before that, ask for them at [admin@tuwa.io](mailto:admin@tuwa.io) from the email address of your account: TUWA decides on each request.\n',
    );
    expect(units(translated('quasar/quotas-and-limits', 'uk'), 'id="free-units"', '<hr/>')).toContain(
      'Доти Quasar Cloud надається безоплатно. Якщо більше одиниць потрібно раніше, попросіть про них на <a href="mailto:admin@tuwa.io">admin@tuwa.io</a> з пошти свого облікового запису: TUWA розглядає кожен запит окремо.</li>',
    );
    expect(units(translated('quasar/quotas-and-limits', 'zh-CN'), 'id="free-units"', '<hr/>')).toContain(
      '在此之前，Quasar Cloud 免费。如果您在此之前需要更多单位，请用您账户的邮箱写信至 <a href="mailto:admin@tuwa.io">admin@tuwa.io</a> 申请，TUWA 会逐一审核。</li>',
    );
  });
});
