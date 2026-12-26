import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hubRoot = resolve(srcDir, '..');
const normalizeWhitespace = (text: string) => text.replace(/\s+/g, ' ');

describe('Quasar webhooks documentation limits', () => {
  const webhooksMdx = normalizeWhitespace(readFileSync(resolve(srcDir, 'content/quasar/webhooks.mdx'), 'utf8'));
  const webhooksLocalized = normalizeWhitespace(
    readFileSync(resolve(srcDir, 'components/localized/quasar/WebhooksLocalized.tsx'), 'utf8'),
  );
  const quotasMdx = readFileSync(resolve(srcDir, 'content/quasar/quotas-and-limits.mdx'), 'utf8');

  // Enforced in Quasar by MAX_WEBHOOK_ENDPOINTS_PER_APP = 20; all localized docs must match quotas-and-limits.mdx.
  it('documents the 20-endpoint per-app limit consistently in en, uk, and zh-CN', () => {
    expect(quotasMdx).toMatch(/Webhook endpoints per app\s*\|\s*20\b/);

    expect(webhooksMdx).toContain('An app can have up to 20 endpoints.');
    expect(webhooksMdx).not.toMatch(/500\s+endpoints/i);

    expect(webhooksLocalized).toContain('до 20 ендпоінтів.');
    expect(webhooksLocalized).not.toMatch(/500\s+ендпоінтів/);

    expect(webhooksLocalized).toContain('最多可创建 20 个接收节点。');
    expect(webhooksLocalized).not.toMatch(/500\s*个接收节点/);
  });

  it('distinguishes the automatic retries, with their backoff, from a manual resend, tried once, in en, uk, and zh-CN', () => {
    expect(webhooksMdx).toContain('starts at 1 minute');
    expect(webhooksMdx).toContain('A manual resend is tried once');

    expect(webhooksLocalized).toContain('від 1 хвилини');
    expect(webhooksLocalized).toContain('Ручний повтор має одну спробу');

    expect(webhooksLocalized).toContain('起始间隔 1 分钟');
    expect(webhooksLocalized).toContain('手动重发只尝试一次');
  });
});

describe('Quasar organization export and self-hosting docs', () => {
  const migrateMdx = normalizeWhitespace(
    readFileSync(resolve(srcDir, 'content/quasar/migrate-to-community.mdx'), 'utf8'),
  );
  const migrateLocalized = normalizeWhitespace(
    readFileSync(resolve(srcDir, 'components/localized/quasar/MigrateCommunityLocalized.tsx'), 'utf8'),
  );
  const selfHostingMdx = readFileSync(resolve(srcDir, 'content/quasar/self-hosting.mdx'), 'utf8');

  it('documents the 3-exports-per-day limit across en, uk, and zh-CN', () => {
    expect(migrateMdx).toContain('up to 3 times a day');
    expect(migrateLocalized).toContain('до 3 разів на добу');
    expect(migrateLocalized).toContain('每天最多 3 次');
  });

  // Switched on in both places, a Payments App gives two invoices one number, and both services work on the open ones
  it.each([
    ['en', migrateMdx, 'Switch the app off in Quasar Cloud.', 'Export the organization and import it into your node.'],
    ['uk', migrateLocalized, 'Вимкніть застосунок у Quasar Cloud.', 'Експортуйте організацію та імпортуйте її у вашу'],
    ['zh-CN', migrateLocalized, '在 Quasar Cloud 中关闭该应用。', '导出组织并导入您的节点。'],
  ])('tells to switch a Payments App off there before its export (%s)', (_locale, page, off, exported) => {
    expect(page).toContain(off);
    expect(page.indexOf(exported)).toBeGreaterThan(page.indexOf(off));
  });

  // The sentence is the same in every language: what TUWA has to do with a node somebody runs, and the one exception
  it('says that TUWA neither runs a node of somebody else nor reaches it, but under a contract', () => {
    expect(normalizeWhitespace(selfHostingMdx)).toContain(
      'TUWA does not run your node and has no access to it, unless you hire TUWA to work on it under a separate contract. The node sends no data to TUWA.',
    );
    const localized = normalizeWhitespace(
      readFileSync(resolve(srcDir, 'components/localized/quasar/SelfHostingLocalized.tsx'), 'utf8'),
    );
    expect(localized).toContain(
      'TUWA не експлуатує вашу ноду й не має до неї доступу, хіба що ви замовите в TUWA роботи з нею за окремим договором. Нода не надсилає TUWA жодних даних.',
    );
    expect(localized).toContain(
      'TUWA 不运行您的节点，也无法访问它，除非您另行签订合同，委托 TUWA 为该节点提供服务。节点不会向 TUWA 发送任何数据。',
    );
  });

  // The words of the README of Community Edition
  it('says that who is responsible is general information, not legal advice', () => {
    expect(selfHostingMdx).toContain('_This section is general information, not legal advice._');
    const localized = readFileSync(resolve(srcDir, 'components/localized/quasar/SelfHostingLocalized.tsx'), 'utf8');
    expect(localized).toContain('<em>Цей розділ — загальна інформація, а не юридична консультація.</em>');
    expect(localized).toContain('<em>本节是一般信息，不是法律意见。</em>');
  });
});

describe('Quasar OpenAPI specification', () => {
  const openApiYaml = readFileSync(resolve(hubRoot, 'public/quasar-openapi.yaml'), 'utf8');

  // Quasar ignores the former PAYMENTS_ENABLED variable and reads PAYMENTS_MODE (on | admin | off).
  it('documents PAYMENTS_MODE instead of the ignored PAYMENTS_ENABLED variable', () => {
    expect(openApiYaml.includes('PAYMENTS_ENABLED')).toBe(false);
    expect(openApiYaml).toContain('PAYMENTS_MODE=on');
    expect(openApiYaml).toContain('PAYMENTS_MODE=admin');
  });

  // Live integration and checkout /v1/ routes must stay published in quasar-openapi.yaml.
  it('includes the live sync retry, test-ping, webhook relay listen, and checkout RPC routes', () => {
    for (const routePath of [
      '/v1/engine/pulsar/sync/retry/{txKey}:',
      '/v1/engine/test-ping:',
      '/v1/engine/webhooks/listen:',
      '/v1/payments/checkout/{token}/rpc/{chain}:',
    ]) {
      expect(openApiYaml.includes(routePath), routePath).toBe(true);
    }
  });

  // The API answers 400 to an invoice in any other currency: the file offered hryvnia too
  it('offers an invoice only the currencies the API takes', () => {
    const currency = openApiYaml.match(/^ {4}PaymentsCurrency:\n((?: {6}.*\n)+)/m)?.[1] ?? '';
    expect([...currency.matchAll(/^ {8}- (\w+)$/gm)].map(([, code]) => code)).toEqual(['USD', 'EUR']);
  });
});
