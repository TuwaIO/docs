import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { uk, zhCN } from '../i18n';
import { headingTranslation } from './headingTranslation';

// A section added to a translated page kept its English name in the list of the page's contents: the list is translated
// by the dictionaries, apart from the page
const content = path.resolve(__dirname, '../content');
const pages = ['quasar', 'guides'].flatMap((section) =>
  readdirSync(path.join(content, section))
    .filter((file) => file.endsWith('.mdx') && file !== 'api.mdx')
    .map((file) => ({ route: `${section}/${file.replace(/\.mdx$/, '')}`, file: path.join(content, section, file) })),
);

/** The ids of the headings of a page: every one has its own, which its list of contents links to. */
const headingsOf = (file: string) =>
  [
    ...readFileSync(file, 'utf8')
      .replace(/^(```|~~~)[^]*?^\1/gm, '')
      .matchAll(/^#{2,6} +(.+?)(?: *\[#([^\]]+)\])? *$/gm),
  ].map(([, text, id]) => ({ text, id }));

describe('the list of contents of a translated page', () => {
  it.each(pages)('has every heading of $route in both languages', ({ route, file }) => {
    const headings = headingsOf(file);
    expect(headings.length).toBeGreaterThan(0);
    for (const [language, dictionary] of Object.entries({ uk, 'zh-CN': zhCN })) {
      const missing = headings.filter(({ id }) => !id || !headingTranslation(dictionary.nextra.headings, route, id));
      expect({ language, missing: missing.map(({ text }) => text) }).toEqual({ language, missing: [] });
    }
  });
});

/** The translated pages, each a component that holds the Ukrainian page and, after the mark `// zh-CN`, the Chinese one. */
const COMPONENTS: Readonly<Record<string, string>> = {
  'guides/erc-4337-sovereign-account-abstraction': 'guides/Erc4337Localized',
  'guides/full-stack-react': 'guides/FullStackReactLocalized',
  'guides/multi-chain-auth-siwx-caip122': 'guides/MultiChainAuthLocalized',
  'guides/quasar-transaction-sync': 'guides/QuasarTxSyncLocalized',
  'guides/react-transaction-tracking': 'guides/ReactTxTrackingLocalized',
  'guides/siwx-jwt-external-auth': 'guides/SiwxJwtLocalized',
  'guides/siwx-supabase': 'guides/SiwxSupabaseLocalized',
  'guides/starter-templates': 'guides/StarterTemplatesLocalized',
  'guides/why-web3-transaction-state-is-broken': 'guides/WhyWeb3StateBrokenLocalized',
  'quasar/apps-and-keys': 'quasar/AppsKeysLocalized',
  'quasar/fincen-special-measures': 'quasar/SpecialMeasuresLocalized',
  'quasar/migrate-to-community': 'quasar/MigrateCommunityLocalized',
  'quasar/quotas-and-limits': 'quasar/QuotasLimitsLocalized',
  'quasar/self-hosting': 'quasar/SelfHostingLocalized',
  'quasar/webhooks': 'quasar/WebhooksLocalized',
};

const plainText = (jsx: string) =>
  jsx
    .replace(/\{(['"])(.*?)\1\}/g, '$2')
    .replace(/<[^>]+>/g, '')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

// The list and the page are written apart, and 147 of their lines had come to differ: a reader looked for a section
// under a name the page does not have
describe('a line of the list of contents', () => {
  it.each(Object.entries(COMPONENTS))('repeats the heading of %s', (route, component) => {
    const source = readFileSync(path.resolve(__dirname, `../components/localized/${component}.tsx`), 'utf8');
    const chinese = source.indexOf('// zh-CN');
    expect(chinese).toBeGreaterThan(0);
    for (const [part, dictionary] of [
      [source.slice(0, chinese), uk],
      [source.slice(chinese), zhCN],
    ] as const) {
      const headings = [...part.matchAll(/<(H[2-6])\s+id="([^"]+)"\s*>([^]*?)<\/\1>/g)];
      expect(headings.length).toBeGreaterThan(0);
      expect(headings.map(([, , id]) => headingTranslation(dictionary.nextra.headings, route, id))).toEqual(
        headings.map(([, , , text]) => plainText(text)),
      );
    }
  });
});
