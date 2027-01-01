import { readFileSync } from 'node:fs';
import path from 'node:path';

import { type ComponentProps, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  link: vi.fn(),
  setLocale: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  pathname: '/uk/quasar/quotas-limits',
}));
vi.mock('next/navigation', () => ({
  usePathname: () => h.pathname,
  useRouter: () => ({ push: h.push, replace: h.replace }),
}));
vi.mock('@/i18n', () => ({ useI18n: () => ({ locale: 'uk', setLocale: h.setLocale, resolved: true }) }));
vi.mock('nextra-theme-docs', () => ({
  Link: (props: ComponentProps<'a'>) => {
    h.link(props);
    return createElement('a', { href: props.href, hrefLang: props.hrefLang }, props.children);
  },
}));

import { LanguageLink } from '@/components/LanguageLink';

// A reader of a Ukrainian page who followed a link to the English one came back to the Ukrainian: the English address
// takes a reader to the language saved in the browser, and a link saved none. The link changes the language as the
// switch of the header does
describe('a link to the page in another language', () => {
  const stored = new Map<string, string>();
  const render = () =>
    renderToStaticMarkup(createElement(LanguageLink, { to: 'en', children: 'англійській версії цієї сторінки' }));
  /** Presses the link, and says whether the browser was left to follow it. */
  const press = (over: Partial<MouseEvent> = {}, kind: 'onClick' | 'onAuxClick' = 'onClick') => {
    render();
    const preventDefault = vi.fn();
    (h.link.mock.lastCall![0] as Record<string, (event: object) => void>)[kind]({ button: 0, ...over, preventDefault });
    return preventDefault.mock.calls.length === 0;
  };

  beforeEach(() => {
    stored.clear();
    vi.stubGlobal('window', {
      location: { search: '?from=mail' },
      matchMedia: () => ({ matches: true }),
      localStorage: { setItem: (key: string, value: string) => stored.set(key, value) },
    });
    vi.stubGlobal('document', { documentElement: {} });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('leads to the same page in that language, for a search engine and a copied address too', () => {
    expect(render()).toBe('<a href="/quasar/quotas-limits" hrefLang="en">англійській версії цієї сторінки</a>');
  });

  it('changes the language as the switch of the header does', () => {
    expect(press()).toBe(false);
    expect(h.setLocale).toHaveBeenCalledExactlyOnceWith('en');
    expect(h.push).toHaveBeenCalledExactlyOnceWith('/quasar/quotas-limits?from=mail');
  });

  it.each([
    ['Cmd', { metaKey: true }, 'onClick'],
    ['Ctrl', { ctrlKey: true }, 'onClick'],
    ['Shift', { shiftKey: true }, 'onClick'],
    ['the middle button', { button: 1 }, 'onAuxClick'],
  ] as const)('saves the language for the tab it opens with %s, and leaves this one as it is', (_, over, kind) => {
    expect(press(over, kind)).toBe(true);
    expect(stored.get('tuwa-locale')).toBe('en');
    expect(h.setLocale).not.toHaveBeenCalled();
    expect(h.push).not.toHaveBeenCalled();
  });

  it('works where the browser keeps nothing', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('blocked');
      },
    });
    expect(press({ metaKey: true })).toBe(true);
  });

  it('is the one the Ukrainian page of the limits offers its English version with', () => {
    const page = readFileSync(
      path.resolve(__dirname, '../components/localized/quasar/QuotasLimitsLocalized.tsx'),
      'utf8',
    );
    expect(page.replace(/\s+/g, ' ')).toContain(
      'описано в <LanguageLink to="en">англійській версії цієї сторінки</LanguageLink>.',
    );
  });
});
