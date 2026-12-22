import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const config = readFileSync(path.resolve(__dirname, '../../next.config.ts'), 'utf8');

describe('the Next.js configuration of the hub', () => {
  // `next dev` writes an AGENTS.md of its own beside the app, and the repository keeps one for all of it at its root
  it('lets the dev server write no file for coding agents', () => {
    expect(config).toMatch(/^ {2}agentRules: false,$/m);
    expect(config).toMatch(/experimental: \{[^}]*agentUpgrade: false/);
  });
});
