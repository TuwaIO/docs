import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { drawTexts, HOLD_TEXTS, TEXTS_PENDING } from './addressLanguage';

// The 404 is prerendered once, in English, for every address. At `/uk/nowhere` its English texts are not drawn: they
// wait for the language of the address, which the browser gives them once the scripts of the page have run

const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');

const attributes = new Set<string>();
const root = {
  setAttribute: (name: string) => attributes.add(name),
  removeAttribute: (name: string) => attributes.delete(name),
};
/** Runs the script as the head of the page does, at an address. */
const openAt = (pathname: string) => {
  vi.stubGlobal('window', { location: { pathname } });
  new Function(HOLD_TEXTS)();
};

describe('the texts of a 404 at an address that names a language', () => {
  beforeEach(() => {
    attributes.clear();
    vi.useFakeTimers();
    vi.stubGlobal('document', { documentElement: root });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each(['/uk/nowhere', '/zh-CN/quasar/nowhere', '/uk'])('wait for that language: %s', (address) => {
    openAt(address);
    expect(attributes).toEqual(new Set([TEXTS_PENDING]));
    drawTexts();
    expect(attributes.size).toBe(0);
  });

  it.each(['/nowhere', '/de/quasar', '/ukraine', '/countries/uk', '/'])(
    'are drawn at once elsewhere: %s',
    (address) => {
      openAt(address);
      expect(attributes.size).toBe(0);
    },
  );

  it('are drawn in English after 3 seconds, if the scripts of the page never came', () => {
    openAt('/uk/nowhere');
    vi.advanceTimersByTime(2_999);
    expect(attributes.size).toBe(1);
    vi.advanceTimersByTime(1);
    expect(attributes.size).toBe(0);
  });

  it('are held before the page is drawn, and drawn once it has its language', () => {
    const document = read('app/global-not-found.tsx');
    expect(document.indexOf('__html: HOLD_TEXTS')).toBeGreaterThan(document.indexOf('<RootDocument'));
    expect(document.indexOf('__html: HOLD_TEXTS')).toBeLessThan(document.indexOf('<PageBackground'));
    expect(read('components/NotFoundContent.tsx')).toMatch(
      /useLayoutEffect\(\(\) => \{\s*if \(resolved\) drawTexts\(\);\s*\}, \[resolved\]\);/,
    );
    const css = read('app/globals.css');
    // Texts of another length take other lines: the page under the header would move as it gets its language
    expect(css).toMatch(new RegExp(`:root\\[${TEXTS_PENDING}\\] :is\\(main, footer\\) \\{\\s*visibility: hidden;`));
    // Of the header the letters only: an icon is drawn in the color of its text, not in the fill of its letters
    expect(css).toMatch(
      new RegExp(`:root\\[${TEXTS_PENDING}\\] body \\* \\{\\s*-webkit-text-fill-color: transparent !important;`),
    );
  });
});
