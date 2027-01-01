import { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, LOCALE_TIMEZONES, URL_LOCALES } from './locale';

/** On `<html>` while the texts of a page wait for the language of its reader: `site.css` draws none of them. */
export const TEXTS_PENDING = 'data-texts-pending';

/** How long they wait at most, in milliseconds: then they are drawn in English, as they came. */
const PATIENCE_MS = 3_000;

/**
 * Holds the texts of a page that was prerendered in English for every address, a 404, where its reader may get another
 * language. The page is put in that language once its scripts have run: until then the English stood on the screen, for
 * seconds over a slow connection, and the texts that took its place had other lines and moved the page.
 *
 * It goes by what `resolveClientLocale` goes by, but asks less: a page it holds may stay in English (a browser in
 * Traditional Chinese), and is then drawn as soon as that is known. Runs as an inline script, before the page is drawn;
 * it is serialised with `toString()`, so it uses only its arguments.
 */
function holdTexts(
  attribute: string,
  languages: readonly string[],
  english: string,
  storageKey: string,
  timeZones: readonly string[],
  patience: number,
): void {
  const mayReadAnother = () => {
    if (languages.includes(window.location.pathname.split('/')[1] ?? '')) return true;
    const tags: (string | null)[] = [];
    try {
      const picked = window.localStorage.getItem(storageKey);
      if (picked === english) return false;
      tags.push(picked);
    } catch {
      // Storage blocked: nothing was picked
    }
    try {
      tags.push(...(navigator.languages ?? []), navigator.language);
    } catch {
      // No navigator
    }
    try {
      const { locale, timeZone } = Intl.DateTimeFormat().resolvedOptions();
      if (timeZones.includes(timeZone.toLowerCase())) return true;
      tags.push(locale);
    } catch {
      // No Intl
    }
    // Ukrainian, Chinese, a region of Ukraine, and Russian, which may be read there
    return tags.some((tag) => /^(uk|ua|zh|ru)(?![a-z])|[-_]ua(?![a-z])/i.test(tag ?? ''));
  };
  if (!mayReadAnother()) return;
  const root = document.documentElement;
  root.setAttribute(attribute, '');
  setTimeout(() => root.removeAttribute(attribute), patience);
}

/**
 * The inline script that holds the texts of a 404 for a reader of another language than English, for 3 seconds at most.
 * Render it in the `<body>` of the document before anything that is drawn, and call {@link drawTexts} once the language
 * is known.
 *
 * @example
 * ```tsx
 * <script dangerouslySetInnerHTML={{ __html: HOLD_TEXTS }} />
 * ```
 */
export const HOLD_TEXTS = `(${holdTexts.toString()})(${[
  TEXTS_PENDING,
  URL_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  LOCALE_TIMEZONES,
  PATIENCE_MS,
]
  .map((value) => JSON.stringify(value))
  .join(', ')})`;

/**
 * Draws the texts a page holds: they are in the language of the reader now. Call it in a layout effect, once the page is
 * in that language. They wait for their font as well: its letters come in a file of their own, and drawn before it the
 * texts stood in another font first and moved the page as they got theirs. Side effect: changes `<html>`.
 */
export const drawTexts = () => {
  const root = document.documentElement;
  if (!root.hasAttribute(TEXTS_PENDING)) return;
  // The browser asks for a font as it lays out the first text in it, and only then has one to wait for
  void root.offsetHeight;
  void document.fonts.ready.then(() => root.removeAttribute(TEXTS_PENDING));
};
