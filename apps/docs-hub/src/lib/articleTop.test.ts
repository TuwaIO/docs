import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// The top of an article on a phone. The theme floats the button that copies a page beside the heading, which then flows
// around it: the first word of the heading, too long for what was left of the line, was broken in two («Синх» and
// «ронізація»), at every width of a phone. The path above it was cut by the edge of the screen in the middle of a
// letter, with nothing to say that it goes on.

const docsUi = path.resolve(__dirname, '../../../../packages/docs-ui');
const styles = (file: string) =>
  readFileSync(path.join(docsUi, file), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ');

const STYLESHEETS = [
  ['source', 'src/styles/site.css'],
  ['build', 'dist/index.css'],
];

describe('the top of an article', () => {
  it.each(STYLESHEETS)('gives the copy button a line of its own on a phone (%s)', (_, file) => {
    expect(styles(file)).toMatch(
      /@media \(max-width: ?639\.98px\) ?\{ ?main ?> ?\.x\\:float-end ?\{[^}]*float: ?none[^}]*\}/,
    );
  });

  it.each(STYLESHEETS)('ends the path with an ellipsis where the screen cuts it (%s)', (_, file) => {
    const last = /\.nextra-breadcrumb ?> ?:last-child ?\{([^}]*)\}/.exec(styles(file))?.[1];
    expect(last).toMatch(/min-width: ?0/);
    expect(last).toMatch(/overflow: ?hidden/);
    expect(last).toMatch(/text-overflow: ?ellipsis/);
  });

  // The rule finds the button by a class of the theme: that of the hub, and that of the theme on the other sites
  it.each([
    ['the hub', path.resolve(__dirname, '../components/CopyPageButton.tsx')],
    ['the theme', path.resolve(__dirname, '../../node_modules/nextra-theme-docs/dist/components/copy-page.js')],
  ])('finds the button of %s by its class', (_, file) => {
    expect(readFileSync(file, 'utf8')).toMatch(/x:float-end/);
  });
});
