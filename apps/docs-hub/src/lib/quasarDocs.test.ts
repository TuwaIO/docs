import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hubRoot = resolve(srcDir, '..');

describe('Quasar webhooks documentation limits', () => {
  const webhooksMdx = readFileSync(resolve(srcDir, 'content/quasar/webhooks.mdx'), 'utf8');
  const webhooksLocalized = readFileSync(resolve(srcDir, 'components/localized/quasar/WebhooksLocalized.tsx'), 'utf8');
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
});
