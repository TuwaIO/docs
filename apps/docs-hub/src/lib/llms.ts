import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { getPolicyPageUrl, publishedPolicies } from '@tuwaio/docs-ui';
import { formatLabel } from '@tuwaio/docs-ui/locale';

import packageReadmes from '../generated/package-readmes.json';
import { en } from '../i18n/locales/en';
import { paymentsComparisonTexts } from '../i18n/paymentsComparison';
import {
  axisScore,
  type Comparison,
  formatCheckDate,
  formatCost,
  fullNameOf,
  type Mark,
  productsOf,
  sumsOf,
  verifiedAsOf,
} from './comparisons';
import { PACKAGES } from './comparisons/packages';
import { PAYMENTS } from './comparisons/payments';
import { CREATE_APP_COMMAND, CREATE_APP_PACKAGE } from './createApp';
import { layers, productsInOrder } from './ecosystem';
import { getHubPages, type HubPage, readPageSource } from './hubPages';
import { getPackageDetails, type PackageDetails } from './packages';
import { SITE_NAME, SITE_URL, TUWA_AGENTS_URL, TUWA_SUMMARY } from './site';

// llms.txt (https://llmstxt.org) and llms-full.txt of the hub, built once at build time by their route handlers

const OPENAPI_URL = `${SITE_URL}/quasar-openapi.yaml`;

/** What the component `PaymentsNotLive` says on a page, as Markdown: an agent must not offer Payments as a product to use yet */
const PAYMENTS_NOT_LIVE =
  '> **Docs only, not live in production.** TUWA Quasar Payments is still being built: what these pages describe is not available yet and may change.';

const absolute = (url: string) => (url.startsWith('/') ? `${SITE_URL}${url}` : url);

function installLine(details: PackageDetails): string {
  if (details.name === CREATE_APP_PACKAGE) return `Run: \`${CREATE_APP_COMMAND}\``;
  const command = `\`pnpm add ${details.install.packages.join(' ')}\``;
  const framework = details.install.frameworkPeers.map((peer) => `${peer.name} ${peer.range}`).join(' and ');
  const lighter = details.lighterEntries.map(
    ({ entry, description, withoutPeers }) =>
      `; \`${entry}\` (${description}) does not import ${withoutPeers.join(' and ')}`,
  );
  return `Install: ${framework ? `${command} (and ${framework} in the app)` : command}${lighter.join('')}`;
}

function pageLine(page: HubPage): string {
  return `- [${page.title}](${SITE_URL}${page.route})${page.description ? `: ${page.description}` : ''}`;
}

// A `## <section>` list of the pages of each section
function sectionLists(pages: HubPage[]): string {
  const sections = new Map<string, HubPage[]>();
  for (const page of pages) sections.set(page.section.title, [...(sections.get(page.section.title) ?? []), page]);
  return [...sections]
    .map(([title, sectionPages]) => `## ${title}\n\n${sectionPages.map(pageLine).join('\n')}`)
    .join('\n\n');
}

const MARK_TEXT: Record<Mark, string> = {
  yes: 'Yes',
  partial: 'Partial',
  no: 'No',
  undocumented: 'Not documented',
};

const productNames = ({ competitors }: Comparison) => competitors.map(fullNameOf).join(', ');

/** Who wrote a comparison and how to correct it, in the words of the page. */
function disclaimerMarkdown(comparison: Comparison): string {
  const { title, part1, issueLink, part2, email, part3 } = en.comparisons.disclaimer;
  const checked = formatLabel(part1, { date: formatCheckDate(verifiedAsOf(comparison)) });
  return `## ${title}\n\n${checked}[${issueLink}](https://github.com/TuwaIO/docs/issues/new)${part2}${email}${part3}`;
}

/** What one payment costs with each product, as the table of the page, with how the sums were counted. */
function costsMarkdown(comparison: Comparison): string[] {
  const texts = paymentsComparisonTexts.en.costs;
  if (!comparison.costs || !texts) return [];
  const note = formatLabel(texts.note, { date: formatCheckDate(verifiedAsOf(comparison)) });
  const rows = comparison.costs.map((row) => {
    const sums = sumsOf(row)?.map(formatCost) ?? texts.sums.map(() => texts.notPublished);
    const where = row.group === 'own-server' ? texts.ownServer : texts.hosted;
    return `| ${[row.name, where, ...sums, `${row.how} (${row.sourceUrl})`].join(' | ')} |`;
  });
  return [
    `## ${texts.title}`,
    `${texts.lead} ${note}`,
    [
      `| ${texts.product} | Where it runs | ${texts.sums.join(' | ')} | How it was counted |`,
      '| --- | --- | --- | --- | --- | --- |',
      ...rows,
    ].join('\n'),
  ];
}

/**
 * A comparison as Markdown, from the same data as its page: the scores of every product on every axis, what a payment
 * costs where the page says it, then each product with its pricing, when to choose it and every fact with its source, and
 * who wrote the page.
 *
 * @param comparison - The comparison.
 * @param title - The title of the document.
 * @param intro - What the comparison is of, and how its scores are counted.
 */
function comparisonMarkdown(comparison: Comparison, title: string, intro: string[]): string {
  const products = productsOf(comparison);
  const line = (cells: (string | number)[]) => `| ${cells.join(' | ')} |`;
  const scores = [
    line(['Axis', ...products.map(fullNameOf)]),
    line(['---', ...products.map(() => '---')]),
    ...comparison.axes.map((axis) =>
      line([axis.label, ...products.map((product) => axisScore(comparison, product, axis.id))]),
    ),
  ];

  const profiles = products.map((product) => {
    const name = fullNameOf(product);
    const segment = comparison.segments.find((item) => item.id === product.segment);
    const facts = comparison.criteria.map((criterion) => {
      const { mark, note, sourceUrl } = product.facts[criterion.id]!;
      // The note of an undocumented fact begins with the name of its mark
      return `- ${criterion.label}: ${mark === 'undocumented' ? '' : `${MARK_TEXT[mark]}. `}${note} (${sourceUrl})`;
    });
    return [
      `### ${name}`,
      '',
      `${product.summary} License: ${product.license.replace(/\.$/, '')}. Pricing: ${product.pricing.text} (${product.pricing.sourceUrl})`,
      ...(segment ? ['', `Segment: ${segment.label}. TUWA counterpart: ${segment.counterpart}.`] : []),
      ...(product.chooseWhen ? ['', `Choose ${name} when: ${product.chooseWhen}`] : []),
      ...(product.tuwaDifference ? ['', `How TUWA differs: ${product.tuwaDifference}`] : []),
      '',
      ...facts,
    ].join('\n');
  });

  const defined = comparison.criteria.filter((criterion) => criterion.marks);
  const definitions = defined.map(
    ({ label, description, marks }) =>
      `- ${label}: ${description} Met: ${marks!.yes} Partial: ${marks!.partial} Not met: ${marks!.no}`,
  );

  return [
    `# ${title}`,
    ...intro,
    '## Scores',
    scores.join('\n'),
    ...costsMarkdown(comparison),
    ...(definitions.length > 0 ? ['## Criteria', definitions.join('\n')] : []),
    '## Products',
    ...profiles,
    disclaimerMarkdown(comparison),
  ].join('\n\n');
}

/** How the scores of a comparison are counted: the number of criteria of an axis stands in the text twice. */
const perAxis = ({ criteria, axes }: Comparison) => criteria.length / axes.length;

/** `/comparisons` as Markdown. */
const packagesMarkdown = () =>
  comparisonMarkdown(PACKAGES, 'Why TUWA: Comparisons & Ecosystem Radar', [
    `TUWA compared with ${productNames(PACKAGES)}, verified on ${verifiedAsOf(PACKAGES)} against vendor documentation, licenses and pricing pages. TUWA is a set of packages, not a wallet provider: each product faces the TUWA projects that do the same job. Each axis has ${perAxis(PACKAGES)} criteria; a score is (met + 0.5 × partial) ÷ ${perAxis(PACKAGES)} × 100. "Not documented" counts as 0. Onboarding and Chain Coverage favor hosted platforms by design.`,
  ]);

/** `/comparisons/payments` as Markdown, with the notice that Payments is not live. */
const paymentsMarkdown = () => {
  const { title, description, radar } = paymentsComparisonTexts.en;
  const count = perAxis(PAYMENTS);
  return comparisonMarkdown(PAYMENTS, title, [
    '> **Docs only, not live in production:** TUWA Quasar Payments is still being built, and what this page says of it is not available yet and may change.',
    description,
    radar.lead,
    `Each axis has ${count} criteria; a score is (met + 0.5 × partial) ÷ ${count} × 100. "Not documented" counts as 0. Networks and Ordinary Money favor other products.`,
  ]);
};

/**
 * The text of `/llms.txt`: what TUWA is, where to start, every page of the hub with its description, every package
 * (by stage) with its version, reference and install command, and the documentation sites.
 *
 * @returns Markdown in the llms.txt format.
 */
export async function getLlmsIndex(): Promise<string> {
  const pages = await getHubPages();
  const packages = getPackageDetails();

  const packageSections = layers.map((layer) => {
    const lines = layer.entries.flatMap((entry) =>
      (entry.packages ?? [])
        .map((badge) => packages[badge.name])
        .filter((details): details is PackageDetails => Boolean(details) && !details.deprecated)
        .map(
          (details) =>
            `- [${details.name}](${details.docsUrl ?? `https://www.npmjs.com/package/${details.name}`}): v${details.version}${details.layer ? `, layer ${details.layer}` : ''}. ${details.description} ${installLine(details)}`,
        ),
    );
    return lines.length > 0 ? `### ${layer.label}\n\n${lines.join('\n')}` : null;
  });

  const sites = productsInOrder().map((entry) => `- [${entry.name}](${absolute(entry.docsUrl)}): ${entry.tagline}`);

  return `# TUWA

> ${TUWA_SUMMARY}

This is the index of the ${SITE_NAME} (${SITE_URL}): guides that combine several TUWA projects, the Quasar documentation, notes on accepting crypto payments country by country and every TUWA package. Each project also has a reference site generated from its source.

- Start a new app from the TUWA SDK (\`@tuwaio/sdk\` with \`@tuwaio/evm-sdk\` or \`@tuwaio/solana-sdk\`) or from a template: \`npx @tuwaio/create-cosmos-playground\`.
- Coding agents: read TUWA_AGENTS.md first. Its stack, install commands and code are checked against the current packages.
- The full text of every page below and the README of every package are in ${SITE_URL}/llms-full.txt.

## Start here

- [Payments](${SITE_URL}/payments): Quasar Payments, documented ahead of its launch and not live in production yet: how a payment works and where to start (the payment link, the Nova Payments component, the server SDK, webhooks)
- [TUWA_AGENTS.md](${TUWA_AGENTS_URL}): Stack, install commands, setup code and rules for AI coding agents that build apps with TUWA
- [Stack Configurator](${SITE_URL}/configurator): Install command and setup files for Next.js, Vite or Vanilla TS, EVM and/or Solana, Nova UI or headless, SIWX, Quasar sync and Quasar Payments (documented ahead of its launch and not live in production yet); each stack is type-checked against the published packages
- [Interactive Web3 Playground](${SITE_URL}/playground): The TUWA stores and Nova UI Kit on simulated wallets and a simulated chain: connect, sign in with SIWX, send transactions that succeed, revert or get replaced, sync them to Quasar, customize Nova (theme, class names, components, texts, options); nothing is signed or sent
- [Full text of the hub](${SITE_URL}/llms-full.txt): Every page of the hub and the README of every package, in one file
${pages
  .filter((page) => page.route === '/guides/starter-templates' || page.route === '/guides/full-stack-react')
  .map(pageLine)
  .join('\n')}

${sectionLists(pages)}

## Comparisons

- [Quasar Payments and the Alternatives](${SITE_URL}/comparisons/payments): Quasar Payments, documented ahead of its launch and not live in production yet, beside ${productNames(PAYMENTS)}: direct payment, openness, price model, documents, checkout, after payment, networks and ordinary money, with the cost of a payment and a source for every fact
- [Why TUWA: Comparisons & Ecosystem Radar](${SITE_URL}/comparisons): TUWA against ${productNames(PACKAGES)} on self-custody, openness, cost at scale, transaction lifecycle, onboarding and chain coverage, with a source for every fact

## Policies

- [All policies](${SITE_URL}/policies): The TUWA policies in force, with their PDFs
${publishedPolicies.map((policy) => `- [${policy.title}](${getPolicyPageUrl(policy.slug)}): ${policy.description}`).join('\n')}

## Packages

Install commands include the required peer dependencies.

${packageSections.filter(Boolean).join('\n\n')}

## Documentation sites

${sites.join('\n')}

## Optional

- [Quasar API (OpenAPI)](${OPENAPI_URL}): The endpoints that \`@tuwaio/quasar-sdk\` calls, as an OpenAPI 3 document
- [Nova UI Kit Storybook](https://stories.tuwa.io/): Live examples of the Nova components
- [Cosmos Playground](https://github.com/TuwaIO/cosmos-playground): Source of the starter templates
- [Quasar Community Edition](https://github.com/TuwaIO/quasar-community): The self-hosted Quasar
- [TUWA website](https://tuwa.io): Product overview and Quasar Cloud
- [GitHub](https://github.com/TuwaIO): Source code of every package
`;
}

/**
 * Turns the MDX source of a hub page into plain Markdown: no front matter and imports, the tabs of `<Tabs>` labeled
 * (`**EVM:**`) and their text unindented (indented text would be a code block in Markdown), the API reference
 * component replaced by the OpenAPI document, the notice that Payments is not live by its words, custom heading ids
 * (`## Title [#id]`) removed and links to the hub made absolute. Code blocks are kept as they are.
 */
function mdxToMarkdown(source: string, openapi: string): string {
  const output: string[] = [];
  let fence: string | null = null;
  let tabs: string[] | null = null;
  let tab = 0;

  for (const line of source.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n')) {
    const trimmed = line.trim();
    const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmed);
    if (fence) {
      output.push(line);
      if (fenceMatch && fenceMatch[1].startsWith(fence) && trimmed === fenceMatch[1]) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      output.push(line);
      continue;
    }

    const tabsMatch = /^<Tabs items=\{\[(.*?)\]\}/.exec(trimmed);
    if (/^import .+ from '.+';?$/.test(trimmed)) continue;
    if (tabsMatch) {
      tabs = [...tabsMatch[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
      tab = 0;
    } else if (trimmed === '<Tabs.Tab>') {
      output.push('', `**${tabs?.[tab++] ?? 'Option'}:**`, '');
    } else if (trimmed === '</Tabs>') {
      tabs = null;
    } else if (trimmed === '</Tabs.Tab>') {
      continue;
    } else if (trimmed === '<QuasarApiReference />') {
      output.push(`OpenAPI document (${OPENAPI_URL}):`, '', '```yaml', openapi.trim(), '```');
    } else if (trimmed === '<PaymentsNotLive />') {
      output.push(PAYMENTS_NOT_LIVE);
    } else {
      output.push(
        (tabs ? trimmed : line).replace(/^(#{1,6} .*?) \[#[\w-]+\]$/, '$1').replace(/\]\(\//g, `](${SITE_URL}/`),
      );
    }
  }

  return output
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function readmeToMarkdown(readme: string): string {
  // Badges are images of links: of no use as text
  return readme
    .split('\n')
    .filter((line) => !/^\s*\[!\[/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * The text of `/llms-full.txt`: every page of the hub as Markdown, then the README of every package at its latest npm
 * version (saved by `scripts/build-data.mjs`).
 *
 * @returns Markdown, one document after another, each with its source URL.
 */
export async function getLlmsFull(): Promise<string> {
  const pages = await getHubPages();
  const packages = getPackageDetails();
  const readmes = (packageReadmes as { readmes: Record<string, string> }).readmes;
  const openapi = await readFile(path.join(process.cwd(), 'public', 'quasar-openapi.yaml'), 'utf8');

  const pageDocuments = await Promise.all(
    pages.map(
      async (page) => `Source: ${SITE_URL}${page.route}\n\n${mdxToMarkdown(await readPageSource(page.route), openapi)}`,
    ),
  );

  const packageDocuments = layers.flatMap((layer) =>
    layer.entries.flatMap((entry) =>
      (entry.packages ?? [])
        .map((badge) => packages[badge.name])
        .filter((details): details is PackageDetails => Boolean(details) && !details.deprecated)
        .filter((details) => readmes[details.name])
        .map(
          (details) =>
            `Source: README of ${details.name} ${details.version} (https://www.npmjs.com/package/${details.name})${details.docsUrl ? `, reference: ${details.docsUrl}` : ''}\n\n${readmeToMarkdown(readmes[details.name])}`,
        ),
    ),
  );

  return `# ${SITE_NAME}: full text

> ${TUWA_SUMMARY}

This file holds every page of ${SITE_URL} (guides, the Quasar documentation, the country notes and the comparisons), then the README of every TUWA package at its latest npm version. The index is ${SITE_URL}/llms.txt. Coding agents that build apps with TUWA should also read ${TUWA_AGENTS_URL}.

${[...pageDocuments, `Source: ${SITE_URL}/comparisons/payments\n\n${paymentsMarkdown()}`, `Source: ${SITE_URL}/comparisons\n\n${packagesMarkdown()}`, ...packageDocuments].map((document) => `---\n\n${document}`).join('\n\n')}
`;
}
