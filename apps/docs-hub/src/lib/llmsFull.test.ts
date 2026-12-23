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
const { formatCheckDate, formatCost, fullNameOf, productScores, productsOf, sumsOf, verifiedAsOf } =
  await import('./comparisons');
const { PACKAGES } = await import('./comparisons/packages');
const { PAYMENTS } = await import('./comparisons/payments');
const { en } = await import('../i18n');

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

// The same facts as on the page, from the same data: an agent answers a question on a product with its words
describe.each([
  ['/comparisons', PACKAGES],
  ['/comparisons/payments', PAYMENTS],
] as const)('the comparison at %s in that text', (route, comparison) => {
  const text = pages.get(route)!;
  const lines = text.split('\n');

  it('has the score of every product on every axis', () => {
    const rows = lines.filter((line) => line.startsWith('| ')).map((line) => line.slice(2, -2).split(' | '));
    expect(rows).toContainEqual(['Axis', ...productsOf(comparison).map(fullNameOf)]);
    comparison.axes.forEach(({ label }, index) =>
      expect(rows).toContainEqual([
        label,
        ...productsOf(comparison).map((product) => String(productScores(comparison, product)[index])),
      ]),
    );
  });

  it('has every fact with its mark, its note and its source, and says once that nothing is documented', () => {
    const names = { yes: 'Yes. ', partial: 'Partial. ', no: 'No. ', undocumented: '' };
    for (const product of productsOf(comparison)) {
      const start = lines.indexOf(`### ${fullNameOf(product)}`);
      expect(start, product.id).toBeGreaterThan(-1);
      const own = lines.slice(start, start + comparison.criteria.length + 12);
      for (const { id, label } of comparison.criteria) {
        const { mark, note, sourceUrl } = product.facts[id]!;
        expect(own, `${product.id}: ${id}`).toContain(`- ${label}: ${names[mark]}${note} (${sourceUrl})`);
      }
    }
    expect(text).toContain(': Not documented');
    expect(text).toContain('"Not documented" counts as 0.');
  });

  it('says who wrote it, when the facts were checked and where to correct them', () => {
    const { title, part1, issueLink, part2, email, part3 } = en.comparisons.disclaimer;
    const told = `${part1.replace('{date}', formatCheckDate(verifiedAsOf(comparison)))}[${issueLink}](https://github.com/TuwaIO/docs/issues/new)${part2}${email}${part3}`;
    expect(text.trimEnd().endsWith(`## ${title}\n\n${told}`)).toBe(true);
    expect(told).toContain('December 23, 2026');
  });
});

describe('the comparison of Quasar Payments in that text', () => {
  const text = pages.get('/comparisons/payments')!;

  it('says before anything else that Payments is not live', () => {
    const [title, notice] = text.trim().split('\n\n');
    expect(title).toMatch(/^# /);
    expect(notice).toMatch(/^> .*not live in production/);
  });

  it('has the costs, with how each of them was counted', () => {
    expect(text).toContain('\n| Product | Where it runs | $20 | $100 | $1,000 | How it was counted |\n');
    for (const row of PAYMENTS.costs!) {
      const sums = sumsOf(row)?.map(formatCost).join(' | ') ?? 'Not published | Not published | Not published';
      const where = row.group === 'own-server' ? 'On your own server' : 'Hosted';
      expect(text, row.id).toContain(`| ${row.name} | ${where} | ${sums} | ${row.how} (${row.sourceUrl}) |`);
    }
  });

  it('defines what counts as met and as partial for every criterion', () => {
    for (const { label, description, marks } of PAYMENTS.criteria)
      expect(text).toContain(
        `\n- ${label}: ${description} Met: ${marks!.yes} Partial: ${marks!.partial} Not met: ${marks!.no}\n`,
      );
  });
});
