// The files a reader starts from: the templates of create-vite and create-next-app, as npm has them now. The check used
// to have TypeScript settings of its own, and `enum` passed in all of them while every new Vite app refused it.
//
// The packages are unpacked and read, never run. They are a week old at least, as every package TUWA installs.

import { execFile } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// What create-next-app writes into next.config.ts with Turbopack and Tailwind CSS, its defaults
const NEXT_CONFIG = `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } } },
};

export default nextConfig;
`;

/** JSON with comments, as the tsconfig files of the templates are */
const parseJsonc = (text) =>
  JSON.parse(
    text
      .replace(/("(?:[^"\\]|\\.)*")|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (_, string) => string ?? '')
      .replace(/,(\s*[}\]])/g, '$1'),
  );

/**
 * Downloads the templates into `dir` and resolves with their folders and settings by the framework of a stack.
 *
 * Side effects: replaces `dir`; reads the npm registry.
 */
export async function freshTemplates(dir) {
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const before = new Date(Date.now() - WEEK_MS).toISOString();
  const unpack = async (name) => {
    const { stdout } = await exec('npm', ['pack', `${name}@latest`, `--before=${before}`, '--json'], { cwd: dir });
    // An array in npm 11, an object by the name of the package in npm 12
    const packed = Object.values(JSON.parse(stdout))[0];
    const target = path.join(dir, name);
    await mkdir(target);
    await exec('tar', ['xzf', path.join(dir, packed.filename), '-C', target, '--strip-components=1']);
    return { target, version: packed.version };
  };
  const [vite, next] = await Promise.all([unpack('create-vite'), unpack('create-next-app')]);

  const viteTemplate = async (name) => {
    const folder = path.join(vite.target, name);
    const { devDependencies, scripts } = JSON.parse(await readFile(path.join(folder, 'package.json'), 'utf8'));
    return {
      from: `create-vite ${vite.version}`,
      folder,
      typescript: devDependencies.typescript,
      build: scripts.build,
    };
  };
  // create-next-app writes package.json and next.config.ts, drops the config of PostCSS and moves the files under `src`
  // in its code: this does what its flags do
  const nextFolder = path.join(next.target, 'dist/templates/app-tw/ts');
  const nextApp = path.join(dir, 'next');
  await cp(nextFolder, nextApp, { recursive: true });
  await mkdir(path.join(nextApp, 'src'));
  await cp(path.join(nextApp, 'app'), path.join(nextApp, 'src/app'), { recursive: true });
  await rm(path.join(nextApp, 'app'), { recursive: true });
  await rm(path.join(nextApp, 'postcss.config.mjs'));
  await writeFile(path.join(nextApp, 'next.config.ts'), NEXT_CONFIG);

  return {
    next: { from: `create-next-app ${next.version}`, folder: nextApp, typescript: '^5', build: 'next build' },
    vite: await viteTemplate('template-react-ts'),
    vanilla: await viteTemplate('template-vanilla-ts'),
  };
}

/** The tsconfig files of a template by their names, with the alias the generated Next.js files import through */
export async function tsconfigsOf(template, framework) {
  const names = framework === 'vite' ? ['tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json'] : ['tsconfig.json'];
  const files = {};
  for (const name of names) files[name] = parseJsonc(await readFile(path.join(template.folder, name), 'utf8'));
  if (framework === 'next') files['tsconfig.json'].compilerOptions.paths = { '@/*': ['./src/*'] };
  return files;
}
