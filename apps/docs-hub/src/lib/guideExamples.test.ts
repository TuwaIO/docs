import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { extractMdxCodeBlocks } from './mdxCodeBlocks';

// The code examples of a guide are copied into apps together, and nothing compiles them here: these rules hold what a
// reader would find out only from a refused sign-in or a page that does not open. The translated pages show the same
// blocks
const guidesDir = path.resolve(__dirname, '../content/guides');
const guides = readdirSync(guidesDir)
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => ({
    guide: file.replace(/\.mdx$/, ''),
    blocks: extractMdxCodeBlocks(readFileSync(path.join(guidesDir, file), 'utf8')).map(({ code }) => code),
  }));

/** The arguments of every call of `name` in the code, up to the bracket that closes the call. */
function callsOf(name: string, code: string): string[] {
  return [...code.matchAll(new RegExp(`\\b${name}\\(`, 'g'))].map(({ index, 0: opening }) => {
    const start = index + opening.length;
    let depth = 1;
    let end = start;
    while (depth > 0 && end < code.length) {
      if (code[end] === '(') depth += 1;
      if (code[end] === ')') depth -= 1;
      end += 1;
    }
    return code.slice(start, end - 1);
  });
}

const matchesOf = (pattern: RegExp, texts: string[]) =>
  texts.flatMap((text) => [...text.matchAll(pattern)].map(([, value]) => value!));

/** The guides with a call of the function, with the calls. */
const guidesCalling = (name: string) =>
  guides
    .map(({ guide, blocks }) => ({ guide, blocks, calls: blocks.flatMap((code) => callsOf(name, code)) }))
    .filter(({ calls }) => calls.length > 0);

describe('the sign-in examples of a guide', () => {
  // With neither a store nor a secret there is nothing to check the cookie against, and nobody has a session
  it.each(guidesCalling('getSiwxServerSession'))('read the session from somewhere: $guide', ({ calls }) => {
    for (const call of calls) expect(call).toMatch(/\b(sessionStore|signingSecret)\b/);
  });

  // The handler names the cookie and the reader looks for it by name: two names, and every visitor is signed out
  it.each(guidesCalling('getSiwxServerSession'))('read the cookie the handler sets: $guide', ({ blocks, calls }) => {
    const set = matchesOf(/cookieOptions: \{[^}]*?\bname: '([^']+)'/g, blocks);
    const read = matchesOf(/\bcookieName: '([^']+)'/g, calls);
    expect(new Set([...set, ...read]).size).toBeLessThanOrEqual(1);
    expect(read.length > 0).toBe(set.length > 0);
  });

  // A message that lives longer than the handler allows is refused after the wallet has signed it
  it.each(guidesCalling('getSatelliteSiwxFields'))(
    'ask for a session no longer than allowed: $guide',
    ({ blocks, calls }) => {
      const allowed = matchesOf(/maxSessionLifetimeSeconds: (\d+),/g, blocks).map(Number);
      for (const call of calls) {
        const asked = Number(/\bexpirationSeconds: (\d+)/.exec(call)?.[1] ?? 24 * 60 * 60);
        expect(asked).toBeLessThanOrEqual(Math.min(...allowed, Infinity));
      }
    },
  );
});

describe('the Pulsar examples of a guide', () => {
  // The selectors of lists build a new array on every call, which React takes for a change and renders without end
  it.each(guidesCalling('usePulsarStore'))('keep the list a selector returns: $guide', ({ calls }) => {
    for (const call of calls.filter((text) => /\bselect\w+Transactions\w*\(/.test(text)))
      expect(call.trim()).toMatch(/^useShallow\(/);
  });

  // Only a record of an EVM transaction has the hash, so a union with Solana does not compile without the check
  it.each(guides.filter(({ blocks }) => blocks.some((code) => code.includes('.replacedTxHash'))))(
    'read the hash of a replacement from an EVM record: $guide',
    ({ blocks }) => {
      for (const code of blocks)
        for (const [, record, before] of [...code.matchAll(/\b(\w+)\.replacedTxHash\b/g)].map(
          (match) => [match[0], match[1]!, code.slice(0, match.index)] as const,
        ))
          expect(before).toContain(`${record}.adapter === OrbitAdapter.EVM`);
    },
  );
});
