import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import * as buttons from '../components/buttonStyles';
import { PaymentsStartCard } from '../components/home/PaymentsStartCard';
import { en, I18nProvider, uk, zhCN } from '../i18n';

const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const homePage = read('app/(default)/(home)/page.tsx');
const actionButtonsSource = read('components/playground/ActionButtons.tsx');

const BANNED_SLOP = /\b(seamless|comprehensive|powerful|effortless|robust|revolutionary|cutting-edge)\b|!/i;
const BANNED_PAYMENTS_WORDING = /\b(gateway|processor)\b|TUWA accepts payments/i;
const BANNED_UK_WORDS = /руші|обрати|оберіть/i;

describe('Payments-first home card on the docs hub', () => {
  it('places PaymentsStartCard as the first card right after HeroSection and before the ecosystem stages', () => {
    const heroIndex = homePage.indexOf('<HeroSection />');
    const cardIndex = homePage.indexOf('<PaymentsStartCard />');
    const boardIndex = homePage.indexOf('<EcosystemBoard />');
    const ledgersIndex = homePage.indexOf('<StageLedgers');
    expect(heroIndex).toBeGreaterThan(-1);
    expect(cardIndex).toBeGreaterThan(heroIndex);
    expect(cardIndex).toBeLessThan(boardIndex);
    expect(boardIndex).toBeLessThan(ledgersIndex);
  });

  // On a phone of 320px the longest texts are wider than the card: in English the reference, in Ukrainian both
  it.each(['en', 'uk', 'zh-CN'] as const)('lets its buttons take two lines on the narrowest phones: %s', (locale) => {
    const html = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: locale, children: createElement(PaymentsStartCard) }),
    );
    const links = [...html.matchAll(/<a [^>]*class="([^"]*)"[^>]*>(.*?)<\/a>/g)];
    expect(links).toHaveLength(2);
    for (const [, classes, inside] of links) {
      expect(classes).toContain(buttons.wrappingButtonClassName);
      // The icon keeps its size beside two lines
      expect(inside!.match(/<svg[^>]* class="([^"]*)"/)![1]!.split(' ')).toContain('shrink-0');
    }
    expect(read('components/NotFoundContent.tsx')).toContain('${wrappingButtonClassName}');
  });

  it('renders "Set up Payments" leading to the Payments page in EN, UK, and ZH-CN', () => {
    const visibleText = (html: string) =>
      html
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const enHtml = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'en', children: createElement(PaymentsStartCard) }),
    );
    expect(enHtml).toContain('Set up Payments');
    expect(enHtml).toContain('href="/payments"');
    expect(visibleText(enHtml)).not.toMatch(BANNED_PAYMENTS_WORDING);
    expect(visibleText(enHtml)).not.toMatch(BANNED_SLOP);

    const ukHtml = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'uk', children: createElement(PaymentsStartCard) }),
    );
    expect(ukHtml).toContain(uk.home.paymentsCard.title);
    expect(ukHtml).toContain('href="/uk/payments"');
    expect(visibleText(ukHtml)).not.toMatch(BANNED_UK_WORDS);
    expect(visibleText(ukHtml)).not.toContain('!');

    const zhHtml = renderToStaticMarkup(
      createElement(I18nProvider, { initialLocale: 'zh-CN', children: createElement(PaymentsStartCard) }),
    );
    expect(zhHtml).toContain(zhCN.home.paymentsCard.title);
    expect(zhHtml).toContain('href="/zh-CN/payments"');
    expect(visibleText(zhHtml)).not.toContain('!');
  });

  it('keeps home hero wording in sentence case without AI slop or banned payment words', () => {
    expect(en.home.hero.badge).not.toMatch(/Interactive Web3 Documentation/);
    expect(en.home.hero.explorePackages).toBe('Explore packages');
    expect(en.home.hero.description).not.toMatch(BANNED_PAYMENTS_WORDING);
    expect(en.home.hero.description).not.toMatch(BANNED_SLOP);
  });
});

describe('Playground action guide descriptions', () => {
  it('provides plain-text action guides for MINT, SWAP, and STAKE across en, uk, and zh-CN', () => {
    for (const [locale, dict] of [
      ['en', en],
      ['uk', uk],
      ['zh-CN', zhCN],
    ] as const) {
      expect(dict.playground.stage.actionGuide.length, `${locale} actionGuide`).toBeGreaterThan(20);
      expect(dict.playground.stage.connectToRunHint.length, `${locale} connectToRunHint`).toBeGreaterThan(10);
      if (locale === 'en') {
        expect(dict.playground.stage.actionGuide).not.toMatch(BANNED_SLOP);
        expect(dict.playground.stage.connectToRunHint).not.toMatch(BANNED_SLOP);
      }
      if (locale === 'uk') {
        expect(dict.playground.stage.actionGuide).not.toMatch(BANNED_UK_WORDS);
        expect(dict.playground.stage.connectToRunHint).not.toMatch(BANNED_UK_WORDS);
      }
      for (const actionType of ['MINT', 'SWAP', 'STAKE'] as const) {
        const action = dict.playground.stage.actions[actionType];
        expect(action.guide.length, `${locale}.${actionType}.guide`).toBeGreaterThan(20);
        // The action guide explains what clicking the button does in the playground rather than repeating the toast title
        expect(action.guide, `${locale}.${actionType}.guide`).not.toBe(action.description[0]);
        if (locale === 'en') {
          expect(action.guide, `${locale}.${actionType}`).not.toMatch(BANNED_SLOP);
        }
        if (locale === 'uk') {
          expect(action.guide, `${locale}.${actionType}`).not.toMatch(BANNED_UK_WORDS);
        }
      }
    }
  });

  it('renders localized action guides and the stage action summary in ActionButtons', () => {
    expect(actionButtonsSource).toContain('localized.guide');
    expect(actionButtonsSource).toContain('{t.playground.stage.actionGuide}');
    expect(actionButtonsSource).not.toContain('localized.description[0]');
  });

  // What an action does is read before a wallet is connected, while the actions still wait for one: at half the
  // opacity its words stood on the paper at 2:1
  it('keeps the words of an action readable while it waits for a wallet', () => {
    expect(actionButtonsSource).not.toMatch(/disabled:opacity/);
    expect(actionButtonsSource).toMatch(/disabled:cursor-not-allowed disabled:bg-transparent/);
    expect(actionButtonsSource).toMatch(
      /group-disabled:text-\[var\(--tuwa-text-secondary\)\]">\s*\{localized\.label\}/,
    );
  });

  // Nova's stage asks for a wallet under its heading, and the line under the actions asked for one again
  it('asks for a wallet once on each stage', () => {
    expect(actionButtonsSource).not.toContain('connectToRunHint');
    expect(read('components/playground/NovaStage.tsx')).toContain('t.playground.stage.novaConnectHint');
    expect(read('components/playground/NovaStage.tsx')).not.toContain('connectToRunHint');
    const headless = read('components/playground/HeadlessStage.tsx');
    expect(headless.indexOf('{t.playground.stage.connectToRunHint}')).toBeGreaterThan(headless.indexOf('<Wallets />'));
  });
});
