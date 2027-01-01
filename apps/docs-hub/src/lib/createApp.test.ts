import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it, vi } from 'vitest';

// What npm answers about the CLI of the templates, beside another package
vi.mock('../generated/npm-packages.json', () => ({
  default: {
    packages: {
      '@tuwaio/sdk': { version: '1.0.0', description: 'L8 client SDK (TUWA): one package.', license: 'Apache-2.0' },
      '@tuwaio/create-cosmos-playground': {
        version: '1.0.0',
        description: 'L8 CLI of the TUWA SDK: scaffolds an app.',
        license: 'Apache-2.0',
        dependencies: { prompts: '^2.4.2' },
      },
    },
  },
}));

const { CREATE_APP_PACKAGE } = await import('./createApp');
const { packageCommand, PACKAGE_MANAGERS } = await import('./packageManager');
const { getPackageDetails } = await import('./packages');

describe('the CLI that creates an app from a template', () => {
  // The window of the package said to add it to a project, where it does nothing
  it('is run with every package manager, never installed', () => {
    const { install } = getPackageDetails()[CREATE_APP_PACKAGE]!;
    expect(PACKAGE_MANAGERS.map(({ id }) => packageCommand(id, CREATE_APP_PACKAGE, install.packages))).toEqual([
      'pnpm create @tuwaio/cosmos-playground',
      'npm create @tuwaio/cosmos-playground',
      'yarn create @tuwaio/cosmos-playground',
      'bun create @tuwaio/cosmos-playground',
    ]);
    expect(packageCommand('pnpm', '@tuwaio/sdk', ['@tuwaio/sdk'])).toBe('pnpm add @tuwaio/sdk');
    const llms = readFileSync(path.resolve(__dirname, 'llms.ts'), 'utf8');
    expect(llms).toContain('if (details.name === CREATE_APP_PACKAGE) return `Run: \\`${CREATE_APP_COMMAND}\\``;');
    const dialog = readFileSync(path.resolve(__dirname, '../components/PackageDialog.tsx'), 'utf8');
    expect(dialog).toContain('packageCommand(packageManager, details.name, install.packages)');
  });

  // It is in the repository of the templates, and the site of the SDK has no page about it: both links led nowhere
  it('leads to its own repository, and to no reference that does not exist', () => {
    const details = getPackageDetails()[CREATE_APP_PACKAGE]!;
    expect(details.sourceUrl).toBe(
      'https://github.com/TuwaIO/cosmos-playground/tree/main/packages/create-cosmos-playground',
    );
    expect(details.docsUrl).toBeUndefined();
    expect(getPackageDetails()['@tuwaio/sdk']!.sourceUrl).toBe('https://github.com/TuwaIO/sdk/tree/main/packages/sdk');
  });
});
