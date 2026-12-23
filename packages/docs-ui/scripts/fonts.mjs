/**
 * Puts the fonts of Nova Core next to `dist/index.css`, which inlines its stylesheet. Tailwind writes their `url()` as paths of
 * this package's build, and a site that imports the file would fail to build on them.
 *
 * The font of the text goes inside both stylesheets. In a file of its own it came after the first paint: a page broke its
 * lines in the font of the system, then again in Geist, and what stood under them jumped. `dist/site.css` gets its faces as
 * Nova Core declares them, so that they take the place of those in the stylesheet of Nova Core a site loads before it.
 */
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The files of Geist the text of a page is drawn with: its Latin letters, and its Cyrillic ones. */
const TEXT_FONTS = ['geist-latin-100-900.woff2', 'geist-cyrillic-100-900.woff2'];

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const stylesheet = createRequire(import.meta.url).resolve('@tuwaio/nova-core/dist/index.css');
const fonts = join(dirname(stylesheet), 'fonts');

cpSync(fonts, join(dist, 'fonts'), { recursive: true });

const whole = (name) => `url(data:font/woff2;base64,${readFileSync(join(fonts, name)).toString('base64')})`;

const file = join(dist, 'index.css');
let moved = 0;
const css = readFileSync(file, 'utf8').replace(
  /url\((['"]?)[^)'"]*\/fonts\/([\w.-]+\.woff2)\1\)/g,
  (_, _quote, name) => {
    moved += 1;
    return TEXT_FONTS.includes(name) ? whole(name) : `url(./fonts/${name})`;
  },
);
if (moved === 0)
  throw new Error('[docs-ui] dist/index.css names no fonts of Nova Core: read how its stylesheet names them now');
writeFileSync(file, css);

const declared = readFileSync(stylesheet, 'utf8').match(/@font-face\s*\{[^}]*\}/g) ?? [];
const faces = TEXT_FONTS.map((name) => {
  const face = declared.find((rule) => rule.includes(`/fonts/${name}`));
  if (!face) throw new Error(`[docs-ui] Nova Core declares no ${name}: read which files its text is in now`);
  return face.replace(/url\([^)]*\)/, () => whole(name));
});
const site = join(dist, 'site.css');
writeFileSync(site, `${readFileSync(site, 'utf8').trimEnd()}\n${faces.join('\n')}\n`);
