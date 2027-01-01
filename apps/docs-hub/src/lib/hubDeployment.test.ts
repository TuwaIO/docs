import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const hub = path.resolve(import.meta.dirname, '../..');

interface VercelConfig {
  git?: { deploymentEnabled?: boolean | Record<string, boolean> };
}

// docs-ui is released from main, and the merge that releases it brings the pages of the hub along. Vercel deploys main by
// itself, so without the line in vercel.json the hub would open with pages that say Payments is not live, and with a
// footer that leads to pages tuwa.io does not have yet. The line goes together with the badge.
describe('the deployment of the hub', () => {
  it('opens from main only when no page says that Payments is not live yet', () => {
    const { git } = JSON.parse(readFileSync(path.join(hub, 'vercel.json'), 'utf8')) as VercelConfig;
    const enabled = git?.deploymentEnabled ?? true;
    const opensFromMain = typeof enabled === 'boolean' ? enabled : enabled.main !== false;
    const saysNotLive = existsSync(path.join(hub, 'src/components/PaymentsNotLive.tsx'));

    expect(opensFromMain).toBe(!saysNotLive);
  });
});
