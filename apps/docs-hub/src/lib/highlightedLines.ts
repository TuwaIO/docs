/**
 * The lines of a highlighted code, as Nextra marks them up on the pages it compiles: a line break between them, because
 * its copy button copies the text of the block, and a space in an empty line, which has no height without it.
 *
 * @param html - What `codeToHtml` of Shiki returned.
 * @returns The contents of the `<code>` element, or `null` when there is none.
 */
export function highlightedLines(html: string): string | null {
  const code = /<code[^>]*>([\s\S]*)<\/code>/.exec(html)?.[1];
  return code?.replaceAll('<span class="line"></span>', '<span class="line"> </span>') ?? null;
}
