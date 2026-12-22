import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('nextra/components', () => ({
  Callout: ({ children }: { children: ReactNode }) => createElement('aside', null, children),
}));
// The page map of Nextra is there in Next.js only: here the pages come from their files
vi.mock('./hubPages', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { join, resolve } = await import('node:path');
  const content = resolve(__dirname, '../content');
  const files = readdirSync(content, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.mdx'));
  const routeOf = (file: string) => `/${file.replace(/(\/index)?\.mdx$/, '')}`;
  return {
    getHubPages: async () => files.map((file) => ({ route: routeOf(file), title: file, section: { title: 'Pages' } })),
    readPageSource: async (route: string) =>
      readFileSync(
        join(
          content,
          files.find((file) => routeOf(file) === route)!,
        ),
        'utf8',
      ),
  };
});

const { getLlmsFull } = await import('./llms');
const { getHubPages, readPageSource } = await import('./hubPages');
const { PaymentsNotLive } = await import('../components/PaymentsNotLive');

/** The pages of the hub in the full text, by their address, without the code in them. */
const pages = new Map(
  (await getLlmsFull())
    .split('\n---\n\nSource: ')
    .slice(1)
    .filter((document) => document.startsWith('https://docs.tuwa.io/'))
    .map((document) => {
      const [address, ...lines] = document.split('\n');
      const text = lines.join('\n').replace(/^(`{3,}|~{3,})[\s\S]*?^\1$/gm, '');
      return [address!.replace('https://docs.tuwa.io', ''), text.replace(/`[^`\n]*`/g, '')];
    }),
);

describe('the full text of the hub for AI agents', () => {
  // A component means nothing in Markdown: a page that said something in one lost it
  it('has no component of a page as a bare tag', () => {
    expect(pages.size).toBeGreaterThan(50);
    const tags = [...pages].flatMap(([page, text]) =>
      (text.match(/<\/?[A-Z][^>\n]*>/g) ?? []).map((tag) => [page, tag]),
    );
    expect(tags).toEqual([]);
  });

  it('says that Payments is not live wherever the page says it, in the same words', async () => {
    const words = renderToStaticMarkup(createElement(PaymentsNotLive)).replace(/<[^>]+>/g, '');
    expect(words).toContain('not live in production');
    const told = [...pages].filter(([, text]) => text.replace(/\*\*/g, '').includes(`\n> ${words}\n`));
    const sources = await Promise.all(
      (await getHubPages()).map(async ({ route }) => ({ route, source: await readPageSource(route) })),
    );
    const saying = sources.filter(({ source }) => source.includes('<PaymentsNotLive />')).map(({ route }) => route);
    expect(saying).toContain('/quasar/webhooks');
    expect(told.map(([page]) => page).sort()).toEqual(saying.sort());
  });
});
