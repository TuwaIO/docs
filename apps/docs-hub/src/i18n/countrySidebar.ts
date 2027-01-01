// Apart from the loaders of the translated pages (`./countries`): the dictionaries load in the browser

/**
 * The titles of the country pages for the sidebar of a language, from the `_meta` of its pages: keyed by route
 * (`countries/ukraine`), as the sidebar of the hub matches them, so no country takes the title of a page of another section.
 *
 * @param meta - The titles of the pages by name, as the `_meta.tsx` of the countries of that language lists them.
 * @returns The titles by route.
 */
export const countrySidebar = (meta: Readonly<Record<string, string>>): Record<string, string> =>
  Object.fromEntries(Object.entries(meta).map(([page, title]) => [`countries/${page}`, title]));
