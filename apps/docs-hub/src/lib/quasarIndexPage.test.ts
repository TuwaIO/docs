import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '../i18n';

// The components of the MDX pages come from Nextra, which runs in Next.js only: here an element is an element
vi.mock('../mdx-components', () => ({ useMDXComponents: () => ({}) }));
vi.mock('nextra-theme-docs', () => ({}));
vi.mock('@tuwaio/docs-ui/nextra', () => ({ NextraDocsLayout: () => null }));
vi.mock('nextra/components', () => ({
  Callout: ({ children }: { children: ReactNode }) => createElement('aside', null, children),
}));
vi.mock('../components/localized/CodeSnippet', () => ({
  CodeSnippet: () => null,
  MdxCodeBlocksProvider: ({ children }: { children: ReactNode }) => children,
}));

const { NextraLocalizedPage } = await import('../components/NextraLocalizedShell');

// The first page of the Quasar docs, written in MDX in English and from the dictionaries in the other languages

const english = readFileSync(path.resolve(__dirname, '../content/quasar/index.mdx'), 'utf8');
const translated = (locale: 'uk' | 'zh-CN') =>
  renderToStaticMarkup(
    createElement(I18nProvider, {
      initialLocale: locale,
      children: createElement(NextraLocalizedPage, { routeKey: 'quasar/index', children: null }),
    }),
  );

describe('the first page of the Quasar docs', () => {
  // The docs of Payments are on this page's neighbours, and the page itself speaks of transactions only
  it('leads to the Payments page before its first section', () => {
    expect(english.split('\n---\n')[1]).toContain(' [Payments](/payments)');
    for (const locale of ['uk', 'zh-CN'] as const)
      expect(translated(locale).split('<hr/>')[0], locale).toContain(' <a href="/payments">Payments</a>');
  });
});
