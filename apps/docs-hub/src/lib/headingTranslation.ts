/**
 * The text of a heading in the table of contents of a translated page.
 *
 * @param headings - `nextra.headings` of the dictionary of the language: the texts by the id of the heading, with the
 * route of the page before it (`quasar/quotas-and-limits#payments`) where another page has a section of that id.
 * @param routeKey - The route of the page, as the dictionaries write it.
 * @param id - The id of the heading.
 * @returns The translated text, or `undefined` when the dictionary has none.
 */
export function headingTranslation(
  headings: Readonly<Record<string, string>>,
  routeKey: string,
  id: string,
): string | undefined {
  return headings[`${routeKey}#${id}`] ?? headings[id];
}
