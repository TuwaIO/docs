import { readFileSync } from 'node:fs';
import path from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { codeToHtml } from 'shiki';
import { describe, expect, it } from 'vitest';

import { CodeSnippet } from '../components/localized/CodeSnippet';
import { highlightedLines } from './highlightedLines';

// The copy button of Nextra copies the text of the block. The translated pages highlight their code themselves: without
// the line breaks between its lines the button gave a whole file in one line, and an empty line without a space in it
// lost its height, so the block shrank under the reader once it was highlighted
const CODE = ["import { a } from 'a';", '', '// Check it', 'const b = a();', '', '', 'export { b };'].join('\n');

const textOf = (markup: string) =>
  markup
    .replace(/<[^>]+>/g, '')
    .replace(/&#(?:x27|39);/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const linesOf = (markup: string) => textOf(markup).split('\n');
const codeOf = (markup: string) => /<code[^>]*>([\s\S]*)<\/code>/.exec(markup)![1]!;

describe('a code block of a translated page', () => {
  it('keeps every line of the code when it is highlighted, an empty one with a space', async () => {
    const html = await codeToHtml(CODE, {
      lang: 'typescript',
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    });
    const lines = highlightedLines(html)!;
    expect(linesOf(lines)).toEqual(CODE.split('\n').map((line) => line || ' '));
    expect(lines).not.toContain('<span class="line"></span>');
  });

  it('has the same lines before it is highlighted', () => {
    const shown = renderToStaticMarkup(createElement(CodeSnippet, { code: CODE, language: 'typescript' }));
    expect(linesOf(codeOf(shown))).toEqual(CODE.split('\n').map((line) => line || ' '));
  });

  it('shows nothing highlighted when there is no code in the answer', () => {
    expect(highlightedLines('<pre></pre>')).toBeNull();
  });

  it('is highlighted by that function alone', () => {
    const component = readFileSync(path.resolve(__dirname, '../components/localized/CodeSnippet.tsx'), 'utf8');
    expect(component).toContain('highlightedLines(');
    expect(component).not.toContain('class="line"');
  });
});
