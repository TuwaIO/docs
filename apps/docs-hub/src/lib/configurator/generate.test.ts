import { describe, expect, it } from 'vitest';

import { en, uk, zhCN } from '../../i18n';
import { allStackOptions, generateStack, parseStackOptions, stackKey, type StackOptions, stackQuery } from './generate';

const stacks = allStackOptions().map((options) => ({
  key: stackKey(options),
  options,
  stack: generateStack(options),
}));
const codeOf = (options: Partial<StackOptions>, path: string) =>
  generateStack({
    framework: 'next',
    evm: true,
    solana: true,
    ui: 'nova',
    siwx: false,
    quasar: false,
    payments: true,
    ...options,
  }).files.find((file) => file.path === path)?.code ?? '';

describe('the stacks of the Stack Configurator', () => {
  // Pulsar keeps no RPC URL on a transaction, the rpcUrls of the adapter are the one source, so this key fails the type
  // check of the app a reader builds. tools/configurator-check compiles every stack, but it is not part of CI.
  it('pass no rpcUrl along with a transaction', () => {
    const withRpcUrl = stacks
      .filter(({ stack }) => stack.files.some(({ code }) => /^\s*rpcUrl\s*[,:]|\brpcUrl: string\b/m.test(code)))
      .map(({ key }) => key);

    expect(withRpcUrl).toEqual([]);
  });

  // `erasableSyntaxOnly` of a new Vite app refuses them, and its build stops. tools/configurator-check has the settings
  // of the templates, but it is not part of CI
  it('have no enum, no namespace and no parameter properties', () => {
    const withThem = stacks
      .filter(({ stack }) =>
        stack.files.some(({ code }) =>
          /^\s*(export )?(const )?(enum|namespace) \w+ \{|constructor\([^)]*\b(private|public|readonly) /m.test(code),
        ),
      )
      .map(({ key }) => key);

    expect(withThem).toEqual([]);
  });

  it('come back whole from the link that shares them', () => {
    for (const { key, options } of stacks)
      expect(parseStackOptions(new URLSearchParams(stackQuery(options))), key).toEqual(options);
  });

  // The page reads them by their English words and shows the English ones where it finds none
  it.each([
    ['English', en],
    ['Ukrainian', uk],
    ['Chinese', zhCN],
  ])('have %s words for every template note, command and guide', (_language, { configurator }) => {
    const missing = new Set<string>();
    for (const { stack } of stacks) {
      if (!configurator.templateNotes[stack.template.note]) missing.add(stack.template.note);
      for (const { label } of stack.commands) if (!configurator.commandLabels[label]) missing.add(label);
      for (const { title } of stack.guides) if (!configurator.guideTitles[title]) missing.add(title);
    }
    expect([...missing]).toEqual([]);
  });

  // The secret key issues invoices and writes history in the name of the app
  it('use the secret key on the server only', () => {
    for (const { key, stack } of stacks)
      for (const { path, language, code } of stack.files)
        if (language !== 'dotenv' && /QUASAR_SECRET_KEY|new Quasar\(/.test(code))
          expect(path, key).toMatch(/^server\/|^src\/app\/\w+Actions\.ts$|^src\/lib\/quasar\.ts$/);
  });

  // The signature alone lets a copy of an earlier delivery through
  // The message of an error of the SDK names the address of the Quasar node, and a refusal speaks to the seller
  it('keep the reason of a failed request in the log of the server', () => {
    let answers = 0;
    for (const { key, stack } of stacks)
      for (const { path, code } of stack.files) {
        // The webhook answers Quasar, not a browser
        if (!/^server\/|Actions\.ts$/.test(path) || /webhook/i.test(path)) continue;
        for (const [, caught] of code.matchAll(/catch \(error\) \{\n([\s\S]*?)\n {2}\}/g)) {
          answers += 1;
          expect(caught, `${key} ${path}`).toMatch(/console\.error\('[^']+:', error\);/);
          expect(caught.replace(/console\.error\(.*\);/, ''), `${key} ${path}`).not.toMatch(/\berror\b(?!:)/);
        }
      }
    expect(answers).toBeGreaterThan(0);
  });

  it('check the signature of a webhook and when it was sent', () => {
    for (const { key, options, stack } of stacks) {
      const webhook = stack.files.find(({ path }) => /webhooks/.test(path));
      expect(Boolean(webhook), key).toBe(options.quasar || options.payments);
      if (webhook) expect(webhook.code, key).toContain('await verifyWebhook({');
    }
  });
});

describe('a stack with Payments', () => {
  const payments = stacks.filter(({ options }) => options.payments);

  it('is there for every framework, chain and UI, with SIWX and sync and without', () => {
    expect(payments).toHaveLength(stacks.length / 2);
    // Unlike sync, a payment needs no signed-in wallet
    expect(payments.some(({ options }) => !options.siwx)).toBe(true);
  });

  it('starts from TUWA Store in Next.js', () => {
    for (const { key, options, stack } of payments)
      if (options.framework === 'next') expect(stack.template.name, key).toBe('nextjs-tuwa-payments');
    for (const { key, options, stack } of stacks)
      if (!options.payments) expect(stack.template.name, key).not.toBe('nextjs-tuwa-payments');
  });

  // A price the browser sends could be any
  it('takes the ID of a product from the browser, and its price from the server', () => {
    for (const { key, stack } of payments) {
      const priced = stack.files.filter(({ code }) => code.includes('unitPrice')).map(({ path }) => path);
      expect(priced, key).toEqual([
        stack.options.framework === 'next' ? 'src/app/checkoutActions.ts' : 'server/checkout.ts',
      ]);
    }
  });

  it('opens the checkout of Nova in the app, or the payment page of Quasar with a UI of your own', () => {
    const nova = codeOf({}, 'src/components/PayButton.tsx');
    expect(nova).toContain('<PaymentCheckout');
    expect(nova).not.toContain('window.location');
    for (const options of [{ ui: 'headless' as const }, { ui: 'headless' as const, framework: 'vite' as const }]) {
      const headless = codeOf(options, 'src/components/PayButton.tsx');
      expect(headless).toContain('window.location.assign(result.payUrl)');
      expect(headless).not.toContain('PaymentCheckout');
    }
    expect(codeOf({ framework: 'vanilla' }, 'src/main.ts')).toContain('window.location.assign(result.payUrl)');
  });

  it('installs the checkout only where the app shows it', () => {
    for (const { key, options, stack } of payments) {
      expect(stack.packages, key).toContain('@tuwaio/quasar-sdk');
      expect(stack.packages.includes('@tuwaio/payments-sdk'), key).toBe(options.ui === 'nova');
      expect(stack.packages.includes('@solana-program/token'), key).toBe(options.ui === 'nova' && options.solana);
    }
  });

  it('fulfils an order from the webhook of a paid invoice', () => {
    for (const { key, stack } of payments)
      expect(stack.files.find(({ path }) => /webhooks/.test(path))?.code, key).toContain(
        "isPaymentWebhookEvent(event) && event.type === 'invoice.paid'",
      );
  });

  // The order ID alone does not say how much was paid
  it('compares the paid invoice with the order the checkout saved', () => {
    for (const { key, options, stack } of payments) {
      const next = options.framework === 'next';
      const code = (path: string) => stack.files.find((file) => file.path === path)?.code;
      const checkout = code(next ? 'src/app/checkoutActions.ts' : 'server/checkout.ts');
      const webhook = stack.files.find(({ path }) => /webhooks/.test(path))?.code;
      expect(code(next ? 'src/lib/orders.ts' : 'server/orders.ts'), key).toContain('export const orders');
      for (const field of ['total', 'currency', 'environment'])
        expect(checkout, key).toContain(`${field}: invoice.${field},`);
      expect(webhook, key).toContain('invoice?.total === order.total &&');
      expect(webhook, key).toContain('invoice.currency === order.currency &&');
      expect(webhook, key).toContain('event.environment === order.environment &&');
      // Beside them, never instead, and never `=== 'api'`: Quasar leaves the field out where it does not know
      expect(webhook, key).toContain("invoice.issuedBy !== 'dashboard'");
    }
  });

  // Vite and Vanilla had a server with SIWX only
  it('has its server without SIWX too', () => {
    for (const framework of ['vite', 'vanilla'] as const) {
      const stack = generateStack({
        framework,
        evm: true,
        solana: false,
        ui: 'headless',
        siwx: false,
        quasar: false,
        payments: true,
      });
      const server = stack.files.find(({ path }) => path === 'server/index.ts')?.code;
      expect(server).toContain("if (pathname === '/api/checkout' && request.method === 'POST')");
      expect(server).not.toContain('siwx');
      expect(stack.files.map(({ path }) => path)).toContain('server/serve.ts');
      expect(stack.files.find(({ path }) => path === 'vite.config.ts')?.code).toContain("proxy: { '/api'");
      expect(stack.packages).toContain('@hono/node-server');
      expect(stack.commands.map(({ label }) => label)).toContain('Run the API next to Vite');
    }
  });

  // The line of the .env file is there and empty for Quasar Cloud: the checkout would ask the app itself
  it('reads an empty address of a node as Quasar Cloud', () => {
    expect(codeOf({}, 'src/providers/Providers.tsx')).toContain('process.env.NEXT_PUBLIC_QUASAR_BASE_URL || undefined');
    expect(codeOf({ framework: 'vite' }, 'src/providers/Providers.tsx')).toContain(
      'import.meta.env.VITE_QUASAR_BASE_URL || undefined',
    );
  });

  // A payment may be on another network than the sign-in: asked to sign in again, the buyer loses the checkout
  it('keeps the buyer signed in when the checkout switches the network', () => {
    expect(codeOf({ siwx: true }, 'src/providers/Providers.tsx')).toContain("sessionScope: 'account',");
    expect(codeOf({ siwx: true, quasar: true }, 'src/app/quasarActions.ts')).toContain(
      'isSessionMatchingTarget(session, tx.from)',
    );
    expect(codeOf({ siwx: true, payments: false }, 'src/providers/Providers.tsx')).not.toContain('sessionScope');
  });

  it('has one Quasar client where two files of the server need it', () => {
    for (const { key, stack } of stacks) {
      const clients = stack.files.filter(({ code }) => code.includes('new Quasar({')).length;
      expect(clients, key).toBe(stack.options.quasar || stack.options.payments ? 1 : 0);
    }
  });
});
