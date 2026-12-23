import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { openTextFonts, PreferenceExpiry } from '../../../../packages/docs-ui/src/preferences';

// The documentation sites read in Geist and Geist Mono only, in every language, with the generic fonts of the system
// behind them: Chinese falls to the CJK font of the system, as Geist has none. Nova lists more monospace fonts after
// Geist Mono and puts JetBrains Mono first for Ukrainian, so docs-ui sets the stacks again over the copy it inlines.
// Nextra's chrome and code blocks and the `font-mono` class of the hub were in the fonts of the system until docs-ui and
// the hub pointed them at these stacks.
//
// The font of the text comes inside the styles. In a file of its own it came after the first paint: a page broke its lines
// in the font of the system, then again in Geist, and what stood under them moved by a line of text, on a phone over a
// slow connection on one page in three.

const docsUi = path.resolve(__dirname, '../../../../packages/docs-ui');
const globalsFile = path.resolve(__dirname, '../app/globals.css');
const read = (file: string) => readFileSync(file, 'utf8');
const base64Of = (file: string) => readFileSync(file).toString('base64');

const stylesheets = [
  ['docs-ui dist/index.css', path.join(docsUi, 'dist/index.css')],
  ['docs-ui dist/site.css', path.join(docsUi, 'dist/site.css')],
  ['hub globals.css', globalsFile],
] as const;

/** Nova Core's own stylesheet, the one docs-ui inlines into `dist/index.css`. */
const novaFile = createRequire(path.join(docsUi, 'package.json')).resolve('@tuwaio/nova-core/dist/index.css');
const novaCss = read(novaFile);

/** The files the text of a page is drawn with: the Latin letters of Geist, and its Cyrillic ones. */
const TEXT_FONTS = ['geist-latin-100-900.woff2', 'geist-cyrillic-100-900.woff2'];
/** The same files whole, as a stylesheet carries them. */
const TEXT_SOURCES = TEXT_FONTS.map(
  (name) => `data:font/woff2;base64,${base64Of(path.join(path.dirname(novaFile), 'fonts', name))}`,
);
/** How wide a letter is, in parts of its size: any of Geist Mono, and any of the fonts that hold its place. */
const GEIST_MONO_WIDTH = 600 / 1000;
const HOLDER_WIDTHS = { Consolas: 1126 / 2048, Menlo: 1233 / 2048 };

const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const squeeze = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Every rule without nested rules, with its selector (or `@font-face`), its body and where it starts. A statement before it
 * (`@import …;`) ends with a semicolon, which no selector has. */
function rulesOf(css: string) {
  return [...withoutComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((match) => ({
    selector: squeeze((match[1] as string).split(';').at(-1) as string),
    body: match[2] as string,
    index: match.index ?? 0,
  }));
}

/** The declarations of a rule body, by property, with their values squeezed to one line; a font inside a rule has a
 * semicolon of its own (`url(data:font/woff2;base64,…)`). */
function declarationsOf(body: string) {
  return [...body.matchAll(/(--[\w-]+|[a-z-]+)\s*:\s*((?:url\([^)]*\)|[^;])+);?/g)].map((match) => ({
    property: match[1] as string,
    value: squeeze(match[2] as string),
  }));
}

/** The `@font-face` rules of a stylesheet, each as its declarations by name. */
const facesOf = (css: string) =>
  rulesOf(css)
    .filter((rule) => rule.selector === '@font-face')
    .map((rule) => Object.fromEntries(declarationsOf(rule.body).map(({ property, value }) => [property, value])));

/** The value of a property in the rules of a selector, the last one of the stylesheet. */
function lastValue(css: string, selector: string, property: string) {
  const values = rulesOf(css)
    .filter((rule) => rule.selector === selector)
    .flatMap((rule) =>
      declarationsOf(rule.body)
        .filter((declaration) => declaration.property === property)
        .map((declaration) => ({ value: declaration.value, index: rule.index })),
    );
  return values.at(-1);
}

const otherFonts =
  /JetBrains Mono|Cascadia|Fira (?:Code|Mono|Sans)|(?:^|[\s,'"])Inter['"]?\s*(?:,|$)|fonts\.googleapis/;
const geistOnly = (stack: string) => /^'Geist( Mono)?',/.test(stack) && !otherFonts.test(stack);

describe('the fonts of the documentation sites', () => {
  it.each(stylesheets)('%s declares only Geist and Geist Mono, from files published next to it', (_, file) => {
    for (const face of facesOf(read(file))) {
      const family = face['font-family']?.replace(/['"]/g, '');
      if (family === 'Geist Mono Fallback') continue;
      expect(family).toMatch(/^Geist( Mono)?$/);
      const urls = [...(face.src ?? '').matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map((match) => match[2] as string);
      expect(urls.length).toBeGreaterThan(0);
      for (const url of urls) {
        if (url.startsWith('data:')) expect(TEXT_SOURCES).toContain(url);
        else expect(url).toMatch(/^\.\/fonts\/[\w.-]+\.woff2$/);
      }
    }
  });

  // A page loads `dist/index.css`, or the stylesheet of Nova Core and then `dist/site.css`, whose faces take the place of
  // those Nova Core reads from files: they do only where they are declared alike
  it.each([
    ['docs-ui dist/index.css', path.join(docsUi, 'dist/index.css')],
    ['docs-ui dist/site.css', path.join(docsUi, 'dist/site.css')],
  ])('%s brings the font of the text inside it, declared as Nova Core does', (_, file) => {
    const css = read(file);
    for (const [index, name] of TEXT_FONTS.entries()) {
      const nova = facesOf(novaCss).find((face) => face.src?.includes(name));
      expect(nova, name).toBeDefined();
      const whole = `url(${TEXT_SOURCES[index]}) format('woff2')`;
      expect(facesOf(css).filter((face) => face.src?.includes(TEXT_SOURCES[index] as string))).toEqual([
        { ...nova, src: whole },
      ]);
      // Asked for as a file as well, it would come late again
      expect(css).not.toContain(`fonts/${name}`);
    }
  });

  // Inside the styles it still came a frame late: a browser opens a font once it has laid out a text in it. Asked for by
  // its name, it brought the files of Nova Core from the network too, whose faces no letter is drawn in
  it.each([
    ['docs-ui dist/index.css', read(path.join(docsUi, 'dist/index.css'))],
    ['Nova Core, then docs-ui dist/site.css', novaCss + read(path.join(docsUi, 'dist/site.css'))],
  ])('is opened before the page is laid out, and no other font: %s', async (_, css) => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    const opened: string[] = [];
    const faces = facesOf(css).map((face) => ({
      family: face['font-family'] ?? '',
      unicodeRange: face['unicode-range'] ?? 'U+0-10FFFF',
      // Not a mock, which handles the refusals of its own
      load: () => {
        opened.push(face.src ?? '');
        return Promise.reject<FontFace>(new Error('Not a font'));
      },
    }));
    const mono = faces.filter(({ family }) => family === "'Geist Mono'");
    expect(mono).not.toHaveLength(0);
    openTextFonts([...faces, ...mono]);
    // A browser without the fonts of a document
    openTextFonts(undefined);
    await new Promise((resolve) => setTimeout(resolve, 20));
    process.off('unhandledRejection', unhandled);
    expect(unhandled).not.toHaveBeenCalled();
    expect(opened).toEqual(TEXT_SOURCES.map((source) => `url(${source}) format('woff2')`));
  });

  it('is opened by the head script of every site', () => {
    expect(renderToStaticMarkup(createElement(PreferenceExpiry))).toContain(
      `(${openTextFonts.toString()})(document.fonts)`,
    );
  });

  it('puts the styles of docs-ui after those of Nova Core on the hub, so that its faces win', () => {
    const imports = [...read(globalsFile).matchAll(/@import '([^']+)'/g)].map((match) => match[1]);
    expect(imports).toContain('@tuwaio/nova-core/dist/index.css');
    expect(imports.indexOf('@tuwaio/docs-ui/dist/site.css')).toBeGreaterThan(
      imports.indexOf('@tuwaio/nova-core/dist/index.css'),
    );
  });

  // Geist Mono comes in files of its own, after the first paint: a heading keeps its lines only if the font it stands in
  // until then is as wide. SF Mono, the `ui-monospace` of Safari, is 3% wider, and headings took other lines in it. They
  // did in Menlo as well, by a third of a percent, where a line just fits
  it('holds the place of Geist Mono with fonts as wide as it', () => {
    const css = read(path.join(docsUi, 'dist/site.css'));
    for (const property of ['--tuwa-font-mono', '--tuwa-font-mono-uk']) {
      const stack = (lastValue(css, ':root', property)?.value ?? '').split(',').map((font) => font.trim());
      expect(stack.slice(0, 3), property).toEqual(["'Geist Mono'", "'Geist Mono Fallback'", 'Menlo']);
    }
    const fallback = facesOf(css).filter((face) => face['font-family'] === "'Geist Mono Fallback'");
    expect(fallback.map((face) => [face['font-weight'] ?? '400', face.src])).toEqual([
      ['400', "local('Consolas')"],
      ['700', "local('Consolas Bold')"],
      ['400', "local('Menlo Regular'), local('Menlo-Regular')"],
      ['700', "local('Menlo Bold'), local('Menlo-Bold')"],
    ]);
    for (const face of fallback) {
      const width = face.src?.includes('Menlo') ? HOLDER_WIDTHS.Menlo : HOLDER_WIDTHS.Consolas;
      const scale = Number.parseFloat(face['size-adjust'] ?? '') / 100;
      expect(width * scale).toBeCloseTo(GEIST_MONO_WIDTH, 4);
    }
  });

  it('carries the faces of Nova Core in the stylesheet that inlines it', () => {
    expect(rulesOf(read(path.join(docsUi, 'dist/index.css'))).some((rule) => rule.selector === '@font-face')).toBe(
      true,
    );
  });

  // Nova's stacks name other fonts after Geist; they may stay in the copy of Nova, where docs-ui overrides them
  it.each(stylesheets)('%s names no other font outside the inlined Nova Core', (_, file) => {
    const novaDeclarations = new Set(
      rulesOf(novaCss).flatMap((rule) =>
        declarationsOf(rule.body).map((declaration) => `${declaration.property}:${declaration.value}`),
      ),
    );
    const outsideNova = rulesOf(read(file))
      .flatMap((rule) => declarationsOf(rule.body).map((declaration) => ({ ...declaration, selector: rule.selector })))
      .filter((declaration) => otherFonts.test(declaration.value))
      .filter((declaration) => !novaDeclarations.has(`${declaration.property}:${declaration.value}`));
    expect(outsideNova).toEqual([]);
    expect(withoutComments(read(file))).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });

  it('sets the stacks of docs-ui after those of the inlined Nova Core, so they win at the root', () => {
    const css = read(path.join(docsUi, 'dist/index.css'));
    for (const property of ['--tuwa-font-sans', '--tuwa-font-mono']) {
      const nova = lastValue(novaCss, ':root', property);
      const docs = lastValue(css, ':root', property);
      expect(nova).toBeDefined();
      expect(docs && geistOnly(docs.value)).toBe(true);
      expect(docs!.value).not.toBe(nova!.value);
      // The copy of Nova's root rule in the inlined stylesheet comes first
      const novaInIndex = rulesOf(css).find(
        (rule) =>
          rule.selector === ':root' &&
          declarationsOf(rule.body).some(
            (declaration) => declaration.property === property && declaration.value === nova!.value,
          ),
      );
      expect(novaInIndex).toBeDefined();
      expect(docs!.index).toBeGreaterThan(novaInIndex!.index);
    }
  });

  it.each([
    ['source', path.join(docsUi, 'src/styles/site.css')],
    ['build', path.join(docsUi, 'dist/site.css')],
  ])('maps the fonts of Nextra and the Ukrainian monospace of Nova to Geist (%s)', (_, file) => {
    const css = read(file);
    expect(lastValue(css, ':root', '--x-font-sans')?.value).toBe('var(--tuwa-font-sans)');
    expect(lastValue(css, ':root', '--x-font-mono')?.value).toBe('var(--tuwa-font-mono)');
    for (const property of ['--tuwa-font-sans', '--tuwa-font-mono', '--tuwa-font-mono-uk']) {
      const stack = lastValue(css, ':root', property)?.value ?? '';
      expect(geistOnly(stack), `${property}: ${stack}`).toBe(true);
    }
    // Nova reads the Ukrainian stack to build its monospace for Ukrainian: pointing back at that would be a cycle
    expect(lastValue(css, ':root', '--tuwa-font-mono-uk')?.value).not.toContain('var(--tuwa-font-mono)');
  });

  it('keeps Nova reading the Ukrainian stack that docs-ui overrides', () => {
    expect(squeeze(novaCss)).toMatch(/--tuwa-font-mono: var\( --tuwa-font-mono-uk,/);
  });

  it('gives the font classes of the hub the stacks of docs-ui', () => {
    const css = read(globalsFile);
    const theme = rulesOf(css).find((rule) => rule.selector === '@theme inline');
    expect(theme).toBeDefined();
    const declarations = declarationsOf(theme!.body);
    expect(declarations).toEqual(
      expect.arrayContaining([
        { property: '--font-sans', value: 'var(--tuwa-font-sans)' },
        { property: '--font-mono', value: 'var(--tuwa-font-mono)' },
      ]),
    );
    expect(lastValue(css, '.font-geist-mono', 'font-family')?.value).toBe('var(--tuwa-font-mono) !important');
  });

  // Every heading of TUWA is in Geist Mono: the headings of the articles of every docs site (docs-ui) and the headings
  // of the hub pages; the body reads in Geist
  it.each([
    ['source', path.join(docsUi, 'src/styles/site.css')],
    ['build', path.join(docsUi, 'dist/site.css')],
  ])('sets the headings of an article in Geist Mono (%s)', (_, file) => {
    const rule = rulesOf(read(file)).find((candidate) => candidate.selector.startsWith('article h1,'));
    expect(rule?.selector).toBe('article h1, article h2, article h3, article h4, article h5, article h6');
    expect(declarationsOf(rule!.body)).toContainEqual({
      property: 'font-family',
      value: 'var(--tuwa-font-mono) !important',
    });
  });

  it('sets every heading of the hub in Geist Mono, and no heading of the main page back in sans', () => {
    const rule = rulesOf(read(globalsFile)).find((candidate) => candidate.selector.startsWith(':is(h1, h2, h3'));
    expect(rule).toBeDefined();
    expect(declarationsOf(rule!.body)).toContainEqual({ property: 'font-family', value: 'var(--tuwa-font-mono)' });
    for (const file of ['../components/HeroSection.tsx', '../components/home/SectionHead.tsx']) {
      const source = read(path.resolve(__dirname, file));
      const headings = [...source.matchAll(/<h[1-6][\s\S]*?>/g)].map(([tag]) => tag);
      expect(headings.length, file).toBeGreaterThan(0);
      for (const heading of headings) expect(heading, file).not.toContain('font-sans');
    }
  });

  // The sizes of paper and ink are drawn on the browser's 16px root: a smaller root shrank every rem of the pages
  it.each([
    ['docs-ui site.css', path.join(docsUi, 'src/styles/site.css')],
    ['hub globals.css', globalsFile],
  ])('%s keeps the root font size of the browser', (_, file) => {
    const sized = rulesOf(read(file)).filter(
      (rule) =>
        /(^|,\s*)(html|:root)(\s*,|$)/.test(rule.selector) &&
        declarationsOf(rule.body).some((declaration) => declaration.property === 'font-size'),
    );
    expect(sized).toEqual([]);
  });
});
