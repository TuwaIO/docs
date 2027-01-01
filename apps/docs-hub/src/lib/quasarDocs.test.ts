import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hubRoot = resolve(srcDir, '..');
const normalizeWhitespace = (text: string) => text.replace(/\s+/g, ' ');

describe('The guides', () => {
  // It left pulsar-core in 1.0, so that the core runs without React
  it('take the React hook of the store from pulsar-react or from the SDK', () => {
    const guides = readdirSync(resolve(srcDir, 'content/guides')).filter((name) => name.endsWith('.mdx'));
    const imports = guides.flatMap((name) =>
      [
        ...readFileSync(resolve(srcDir, 'content/guides', name), 'utf8').matchAll(
          /import \{[^}]*\b(?:createBoundedUseStore|ExtractState)\b[^}]*\} from '([^']+)'/g,
        ),
      ].map(([, from]) => `${name}: ${from}`),
    );
    expect(imports.length).toBeGreaterThan(5);
    expect(imports.filter((line) => !/: @tuwaio\/(pulsar-react|sdk\/pulsar)$/.test(line))).toEqual([]);
  });

  // The message of the SDK names the address of the reader's own Quasar node, and a refusal speaks to its operator
  it('send no message of an error to the browser', () => {
    const guides = readdirSync(resolve(srcDir, 'content/guides')).filter((name) => name.endsWith('.mdx'));
    expect(guides.length).toBeGreaterThan(5);
    for (const name of guides)
      expect(readFileSync(resolve(srcDir, 'content/guides', name), 'utf8'), name).not.toMatch(
        /\berror: [^\n]*(error\.message|String\(error\))/,
      );
  });
});

// TEXT_LABEL_MAX_LENGTH and PAYLOAD_MAX_BYTES of the sync in Quasar. Pulsar has limits of its own, and they are others
describe('The size limits of a synced transaction', () => {
  const read = (path: string) => normalizeWhitespace(readFileSync(resolve(srcDir, path), 'utf8'));

  it('are those of Quasar in every language', () => {
    const localized = read('components/localized/quasar/QuotasLimitsLocalized.tsx');
    expect(read('content/quasar/quotas-and-limits.mdx')).toContain(
      '`title` and `description` up to 256 characters each, `payload` up to 4 KB',
    );
    expect(localized).toMatch(/<Code>description<\/Code> до 256 символів кожне, <Code>payload<\/Code> до 4 КБ/);
    expect(localized).toMatch(/<Code>description<\/Code> 各最多 256 个字符， ?<Code>payload<\/Code> 最大 4 KB/);
  });

  it('are named beside those of Pulsar in the guide', () => {
    expect(read('content/guides/react-transaction-tracking.mdx')).toContain(
      'TUWA Quasar accepts less: a `description` up to 256 characters and a `payload` up to 4 KB',
    );
  });
});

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

  // The table named the payment methods and the invoices alone, while the file holds the email addresses of the members too
  it.each([
    [
      'en',
      migrateMdx,
      [
        'payment settings and methods',
        'signed payout records',
        'the email addresses of the members',
        'transfers without an invoice',
      ],
    ],
    [
      'uk',
      migrateLocalized,
      [
        'налаштування платежів і способи оплати',
        'підписані записи виплат',
        'адресами електронної пошти учасників',
        'перекази без рахунку',
      ],
    ],
    ['zh-CN', migrateLocalized, ['支付设置与付款方式', '已签名的收款地址记录', '成员的电子邮件地址', '无发票转账']],
  ])('names what goes to the node with a Payments App (%s)', (_locale, page, held) => {
    for (const words of held) expect(page, words).toContain(words);
  });

  // With public endpoints alone an invoice paid in the coin of a network often waits for the merchant, and no page said so
  it.each([
    [
      'en',
      '.mdx',
      ['a free one is enough on most main networks', "public endpoints usually don't show who paid"],
      ['but not on base sepolia', "can't be refunded through quasar"],
      ['`unverified_arrival`', '`data.review.reason`'],
    ],
    [
      'uk',
      'uk',
      ['у більшості основних мереж досить безкоштовного', 'публічні ендпоінти зазвичай не показують, хто заплатив'],
      ['але не в base sepolia', 'повернути його через quasar не можна'],
      ['unverified_arrival', 'data.review.reason'],
    ],
    [
      'zh-CN',
      'zh-CN',
      ['在大多数主网上，免费密钥就已足够', '公共端点通常不显示付款方是谁'],
      ['但在 base sepolia 上不行', '无法通过 quasar 退款'],
      ['unverified_arrival', 'data.review.reason'],
    ],
  ])(
    'says when a payment in the coin of a network waits for the merchant (%s)',
    (_locale, part, hosting, provider, event) => {
      const read = (mdx: string, component: string) => {
        const source = readFileSync(
          resolve(
            srcDir,
            part === '.mdx' ? `content/quasar/${mdx}.mdx` : `components/localized/quasar/${component}.tsx`,
          ),
          'utf8',
        );
        const chinese = source.indexOf('// zh-CN');
        const language = part === '.mdx' ? source : part === 'uk' ? source.slice(0, chinese) : source.slice(chinese);
        return normalizeWhitespace(language).toLowerCase();
      };
      const link = '/quasar/apps-and-keys#networks-a-payment-method-needs';
      for (const words of [...hosting, link])
        expect(read('self-hosting', 'SelfHostingLocalized'), words).toContain(words);
      for (const words of provider) expect(read('apps-and-keys', 'AppsKeysLocalized'), words).toContain(words);
      for (const words of [...event, link]) expect(read('webhooks', 'WebhooksLocalized'), words).toContain(words);
    },
  );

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
