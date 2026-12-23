import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { drawTexts, HOLD_TEXTS, TEXTS_PENDING } from '../../../../packages/docs-ui/src/heldTexts';
import { LOCALE_STORAGE_KEY, resolveClientLocale } from '../../../../packages/docs-ui/src/locale';

// The 404 is prerendered once, in English, for every address. For a reader of another language, whom its address or
// their browser names, its English texts are not drawn: they wait until the scripts of the page have put them in that
// language. Drawn before that, they take other lines and the page moves under the reader

const attributes = new Set<string>();
/** The fonts the page needs, as its browser tells of them: here already, unless a test says otherwise. */
let fonts: { ready: Promise<unknown> };
const root = {
  setAttribute: (name: string) => attributes.add(name),
  removeAttribute: (name: string) => attributes.delete(name),
  hasAttribute: (name: string) => attributes.has(name),
  // The browser lays the page out to say how high it is, and asks for the fonts of its texts as it does
  get offsetHeight() {
    fonts = neededFonts;
    return 0;
  },
};
let neededFonts: typeof fonts;

/** What a browser says of its reader. */
interface Browser {
  pathname?: string;
  stored?: string | null;
  languages?: string[];
  timeZone?: string;
  systemLocale?: string;
}
/** The page in a browser: of a reader of English in New York, unless told otherwise. */
const openIn = ({ pathname = '/nowhere', stored = null, languages, timeZone, systemLocale }: Browser) => {
  const localStorage = { getItem: (key: string) => (key === LOCALE_STORAGE_KEY ? stored : null) };
  const said = languages ?? ['en-US'];
  vi.stubGlobal('window', { location: { pathname }, localStorage });
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('navigator', { languages: said, language: said[0] ?? '' });
  vi.stubGlobal('Intl', {
    DateTimeFormat: () => ({
      resolvedOptions: () => ({ timeZone: timeZone ?? 'America/New_York', locale: systemLocale ?? 'en-US' }),
    }),
  });
};
/** Whether the script in the head of the page holds its texts. */
const holds = () => {
  attributes.clear();
  new Function(HOLD_TEXTS)();
  return attributes.has(TEXTS_PENDING);
};

describe('the texts of a 404', () => {
  beforeEach(() => {
    attributes.clear();
    fonts = neededFonts = { ready: Promise.resolve() };
    vi.useFakeTimers();
    vi.stubGlobal('document', {
      documentElement: root,
      get fonts() {
        return fonts;
      },
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([
    ['an address that names it', { pathname: '/uk/nowhere' }],
    ['a longer address that names it', { pathname: '/zh-CN/quasar/nowhere' }],
    ['the address of its main page', { pathname: '/uk' }],
    ['the language the reader picked', { stored: 'uk' }],
    ['the first language of the browser', { languages: ['zh-CN', 'en'] }],
    ['a later language of the browser', { languages: ['fr-FR', 'uk'] }],
    ['the place of the reader', { timeZone: 'Europe/Kyiv' }],
    ['the system of the reader', { systemLocale: 'uk-UA' }],
  ] as [string, Browser][])('wait for the language of the reader, known from %s', async (_, browser) => {
    openIn(browser);
    expect(resolveClientLocale()).not.toBe('en');
    expect(holds()).toBe(true);
    drawTexts();
    await fonts.ready;
    expect(attributes.size).toBe(0);
  });

  // The letters of another language are in a font file of their own, which a browser asks for once they stand on the
  // page. Drawn before it came, the texts stood in another font first and moved the page as they got theirs
  it('wait for the font of that language too', async () => {
    let arrive: (value?: unknown) => void = () => undefined;
    neededFonts = { ready: new Promise((done) => (arrive = done)) };
    openIn({ pathname: '/uk/nowhere' });
    expect(holds()).toBe(true);
    drawTexts();
    await Promise.resolve();
    expect(attributes.size).toBe(1);
    arrive();
    await fonts.ready;
    expect(attributes.size).toBe(0);
  });

  it('are drawn after 3 seconds in any font, if theirs never came', () => {
    neededFonts = { ready: new Promise(() => undefined) };
    openIn({ pathname: '/uk/nowhere' });
    expect(holds()).toBe(true);
    vi.advanceTimersByTime(1_000);
    drawTexts();
    vi.advanceTimersByTime(1_999);
    expect(attributes.size).toBe(1);
    vi.advanceTimersByTime(1);
    expect(attributes.size).toBe(0);
  });

  it.each([
    ['in New York', {}],
    ['at an address that only looks like one of a language', { pathname: '/ukraine' }],
    ['at an address with a language further on', { pathname: '/countries/uk' }],
    ['at an address of a language the site has not', { pathname: '/de/quasar' }],
    ['who picked English in Kyiv', { stored: 'en', languages: ['uk-UA'], timeZone: 'Europe/Kyiv' }],
    [
      'whose own language the site has not',
      { languages: ['fr-FR', 'fr'], timeZone: 'Europe/Paris', systemLocale: 'fr-FR' },
    ],
  ] as [string, Browser][])('are drawn at once for a reader of English %s', (_, browser) => {
    openIn(browser);
    expect(resolveClientLocale()).toBe('en');
    expect(holds()).toBe(false);
  });

  // The script stands in the head of the page, before any module: it cannot ask the function that picks the language.
  // So the two are held to each other here, in every browser they can meet
  it('wait in every browser whose reader gets another language than English', () => {
    vi.stubEnv('TZ', 'Europe/Kyiv');
    const zones = [
      ...['Europe/Kyiv', 'Europe/Kiev', 'Europe/Uzhgorod', 'Europe/Zaporozhye', 'Europe/Simferopol'],
      ...['Asia/Shanghai', 'Asia/Chongqing', 'Asia/Harbin', 'Asia/Urumqi', 'Asia/Beijing', 'PRC'],
      ...['America/New_York', 'Asia/Taipei', 'UTC', 'Etc/GMT', ''],
    ];
    const tags = [
      'en-US',
      'en-UA',
      'uk',
      'uk-UA',
      'ua',
      'ru-RU',
      'ru-UA',
      'ru',
      'zh',
      'zh-CN',
      'zh-Hans-SG',
      'zh-TW',
      'fr-FR',
    ];
    const languages = [[], ...tags.flatMap((tag) => [[tag], ['en-US', tag], [tag, 'en-US'], ['fr-FR', tag]])];
    const said = new Set<string>();
    for (const pathname of ['/nowhere', '/uk/nowhere', '/zh-CN'])
      for (const stored of [null, 'en', 'uk', 'zh-CN', 'fr'])
        for (const timeZone of zones)
          for (const systemLocale of ['en-US', 'uk-UA', 'en-UA', 'zh-CN', 'zh-TW'])
            for (const list of languages) {
              const browser = { pathname, stored, timeZone, systemLocale, languages: list };
              openIn(browser);
              const locale = resolveClientLocale();
              said.add(locale);
              if (locale !== 'en' && !holds()) expect.fail(`English is drawn first: ${JSON.stringify(browser)}`);
            }
    expect([...said].sort()).toEqual(['en', 'uk', 'zh-CN']);
  });

  it('go by what is left where the browser refuses to say something', () => {
    const refused = () => {
      throw new Error('refused');
    };
    openIn({ timeZone: 'Europe/Kyiv' });
    vi.stubGlobal('localStorage', { getItem: refused });
    vi.stubGlobal('window', { location: { pathname: '/nowhere' }, localStorage: { getItem: refused } });
    expect(resolveClientLocale()).toBe('uk');
    expect(holds()).toBe(true);

    openIn({ stored: 'uk' });
    vi.stubGlobal('navigator', undefined);
    vi.stubGlobal('Intl', { DateTimeFormat: refused });
    expect(resolveClientLocale()).toBe('uk');
    expect(holds()).toBe(true);

    openIn({});
    vi.stubGlobal('navigator', undefined);
    vi.stubGlobal('Intl', { DateTimeFormat: refused });
    expect(resolveClientLocale()).toBe('en');
    expect(holds()).toBe(false);
  });

  it('are drawn in English after 3 seconds, if the scripts of the page never came', () => {
    openIn({ pathname: '/uk/nowhere' });
    expect(holds()).toBe(true);
    vi.advanceTimersByTime(2_999);
    expect(attributes.size).toBe(1);
    vi.advanceTimersByTime(1);
    expect(attributes.size).toBe(0);
  });
});

describe('the 404 of the hub', () => {
  const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');

  it('holds its texts before the page is drawn, and draws them once they have their language', () => {
    const document = read('app/global-not-found.tsx');
    expect(document.indexOf('__html: HOLD_TEXTS')).toBeGreaterThan(document.indexOf('<RootDocument'));
    expect(document.indexOf('__html: HOLD_TEXTS')).toBeLessThan(document.indexOf('<PageBackground'));
    expect(read('components/NotFoundContent.tsx')).toMatch(
      /useLayoutEffect\(\(\) => \{\s*if \(resolved\) drawTexts\(\);\s*\}, \[resolved\]\);/,
    );
  });

  it.each([
    ['source', 'src/styles/site.css'],
    ['build', 'dist/site.css'],
  ])('hides the page under the header and the row of its links, and of the rest the letters only (%s)', (_, file) => {
    const css = readFileSync(path.resolve(__dirname, '../../../../packages/docs-ui', file), 'utf8');
    // Texts of another length take other lines, or push the next link along: these parts move as they get their language
    expect(css).toMatch(
      new RegExp(`:root\\[${TEXTS_PENDING}\\] :is\\(main, ?footer, ?header nav\\) \\{\\s*visibility: hidden;`),
    );
    // An icon is drawn in the color of its text, not in the fill of its letters
    expect(css).toMatch(
      new RegExp(`:root\\[${TEXTS_PENDING}\\] body \\* \\{\\s*-webkit-text-fill-color: transparent !important;`),
    );
    expect(read('app/globals.css')).not.toContain(TEXTS_PENDING);
  });
});
