import { URL_LOCALES } from '@tuwaio/docs-ui/locale';

/** On `<html>` while the texts of a page wait for the language of its address: globals.css draws none of them. */
export const TEXTS_PENDING = 'data-texts-pending';

/** How long they wait at most, in milliseconds: then they are drawn in English, as they came. */
const PATIENCE_MS = 3_000;

/**
 * Holds the texts of a page that was prerendered in English for every address (the 404), at an address that names
 * another language: the page is put in that language once its scripts have run, and over a slow connection the English
 * stood on the screen for seconds before it. Runs as an inline script, before the page is drawn; it is serialised with
 * `toString()`, so it uses nothing of this file.
 */
function holdTexts(attribute: string, languages: readonly string[], patience: number): void {
  if (!languages.includes(window.location.pathname.split('/')[1] ?? '')) return;
  const root = document.documentElement;
  root.setAttribute(attribute, '');
  setTimeout(() => root.removeAttribute(attribute), patience);
}

/** The inline script that holds the texts of the page at an address in another language, for 3 seconds at most. */
export const HOLD_TEXTS = `(${holdTexts.toString()})(${JSON.stringify(TEXTS_PENDING)}, ${JSON.stringify(URL_LOCALES)}, ${PATIENCE_MS})`;

/** Draws the texts of the page: they are in the language of its address now. Side effect: changes `<html>`. */
export const drawTexts = () => document.documentElement.removeAttribute(TEXTS_PENDING);
