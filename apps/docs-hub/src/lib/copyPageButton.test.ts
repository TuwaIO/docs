import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NextraPageWrapper } from '../components/NextraLocalizedShell';
import { I18nProvider } from '../i18n';

// The Nextra theme draws a copy button at the top of an article with English texts in every language, and has no
// setting for them: the hub gives the theme no source to copy and draws the button itself

interface MenuProps {
  title?: string;
  options: { id: string; name: ReactNode }[];
  onChange: (id: string) => void;
}
interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
}
const { menus, presses } = vi.hoisted(() => ({ menus: [] as MenuProps[], presses: [] as ButtonProps['onClick'][] }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock('nextra-theme-docs', () => ({
  // As the theme does it: a button of its own wherever there is a source
  useMDXComponents: () => ({
    wrapper: ({ sourceCode, children }: { sourceCode: string; children: ReactNode }) =>
      createElement('article', null, sourceCode && createElement('button', null, 'Copy page'), children),
  }),
}));
vi.mock('nextra/components', async (original) => ({
  ...(await original<object>()),
  Button: ({ children, onClick }: ButtonProps) => {
    presses.push(onClick);
    return createElement('button', null, children);
  },
  Select: (props: MenuProps) => {
    menus.push(props);
    return createElement(
      'ul',
      { title: props.title },
      props.options.map(({ id, name }) => createElement('li', { key: id }, name)),
    );
  },
}));

const render = (locale: 'en' | 'uk' | 'zh-CN', props: { translated?: boolean; sourceCode?: string } = {}) => {
  const children = createElement('p', null, 'text');
  return renderToStaticMarkup(
    createElement(I18nProvider, {
      initialLocale: locale,
      children: createElement(NextraPageWrapper, {
        toc: [],
        metadata: { title: '', filePath: '' },
        sourceCode: '# A page',
        routeKey: 'quasar/api',
        ...props,
        children,
      }),
    }),
  );
};
const textsOf = (html: string) => [...html.matchAll(/>([^<]+)</g)].map(([, text]) => text);

afterEach(() => {
  menus.length = 0;
  presses.length = 0;
  vi.unstubAllGlobals();
});

describe('the copy button of an article', () => {
  it.each([
    [
      'en',
      ['Copy page', 'Copy page', 'Copy page as Markdown for LLMs', 'Open in ChatGPT', 'Open in Claude'],
      'Ask questions about this page',
    ],
    [
      'uk',
      [
        'Скопіювати сторінку',
        'Скопіювати сторінку',
        'Англійський текст сторінки в Markdown для ШІ',
        'Відкрити в ChatGPT',
        'Відкрити в Claude',
      ],
      'Поставити запитання про цю сторінку',
    ],
    [
      'zh-CN',
      ['复制页面', '复制页面', '复制页面英文原文的 Markdown 文本，供 AI 使用', '在 ChatGPT 中打开', '在 Claude 中打开'],
      '就本页内容提问',
    ],
  ] as const)('speaks the language of the page, and stands there once: %s', (locale, texts, ask) => {
    const html = render(locale);
    const [button, copy, note, chatgpt, claude] = texts;
    expect(textsOf(html)).toEqual([button, copy, note, chatgpt, ask, claude, ask, 'text']);
    expect(html.match(/<button/g)).toHaveLength(1);
  });

  // A section with translations of its own gives the Markdown in the language of the page
  it('says that the text is English only where it is', () => {
    expect(textsOf(render('uk', { translated: true }))).toContain('Текст сторінки в Markdown для ШІ');
  });

  it('is not there without a text to copy', () => {
    expect(textsOf(render('uk', { sourceCode: '' }))).toEqual(['text']);
  });

  it.each([
    ['the button', () => presses[0]!()],
    ['its place in the menu', () => menus[0]!.onChange('copy')],
  ])('copies the text of the page by %s, and opens nothing', (_, press) => {
    const writeText = vi.fn(async () => undefined);
    const open = vi.fn();
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    vi.stubGlobal('window', { location: { href: 'https://docs.tuwa.io/quasar/api' }, open });
    render('uk', { sourceCode: '# Quasar API' });
    press();
    expect(writeText).toHaveBeenCalledExactlyOnceWith('# Quasar API');
    expect(open).not.toHaveBeenCalled();
  });

  it.each([
    ['chatgpt', 'https://chatgpt.com/?hints=search&prompt='],
    ['claude', 'https://claude.ai/new?q='],
  ])('asks %s about the address of the page, in the language of the page', (id, address) => {
    const open = vi.fn();
    vi.stubGlobal('window', { location: { href: 'https://docs.tuwa.io/uk/quasar?a=$&b' }, open });
    render('uk');
    menus[0]!.onChange(id);
    const question = 'Прочитай https://docs.tuwa.io/uk/quasar?a=$&b: у мене будуть запитання про цю сторінку.';
    expect(open).toHaveBeenCalledExactlyOnceWith(`${address}${encodeURIComponent(question)}`, '_blank', 'noopener');
  });

  // Its classes are those of the button of the theme: only the stylesheet of the theme has them
  it('wears classes that the theme still has', () => {
    const source = readFileSync(path.resolve(__dirname, '../components/CopyPageButton.tsx'), 'utf8');
    const css = readFileSync(path.resolve(__dirname, '../../node_modules/nextra-theme-docs/dist/style.css'), 'utf8');
    const classes = [...new Set(source.match(/\bx:[\w:/.-]+/g))];
    expect(classes.length).toBeGreaterThan(20);
    expect(classes.filter((name) => !css.includes(`.${name.replace(/[:/.]/g, '\\$&')}`))).toEqual([]);
  });
});
