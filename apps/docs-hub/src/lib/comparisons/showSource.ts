/** The part of a page that {@link showSource} asks for a source: its document. */
type SourcePage = Pick<Document, 'getElementById' | 'querySelector'>;

/**
 * Opens the group that holds the source an address names (`#source-12`), and marks that source: the browser would find
 * nothing to scroll to in a closed group, a group has up to eighteen sources, and `:target` stays empty after a click on
 * a link of the page. The newest browsers open the group on their own, the others do not.
 *
 * Side effects: sets `open` on the group, and moves `data-cited` to the source.
 *
 * @param hash - The anchor of the address, with its `#`; any other anchor than that of a source changes nothing.
 * @param page - The document of the page.
 */
export function showSource(hash: string, page: SourcePage): void {
  const source = /^#source-\d+$/.test(hash) ? page.getElementById(hash.slice(1)) : null;
  const group = source?.closest('details');
  if (!source || !group) return;
  group.open = true;
  page.querySelector('[data-cited]')?.removeAttribute('data-cited');
  source.setAttribute('data-cited', '');
}
