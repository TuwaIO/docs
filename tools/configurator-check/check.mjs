// Type-checks every stack of the Stack Configurator (apps/docs-hub/src/lib/configurator/generate.ts) against the
// published TUWA packages installed here, with the TypeScript settings of a new app (templates.mjs takes them from
// create-vite and create-next-app on npm), and checks its install command: every imported package is installed, and
// every required peer of a TUWA package is installed or brought by another installed package. Then it type-checks
// every variant of the Nova customization of the Playground (apps/docs-hub/src/lib/playground/customization.ts).
//
//   pnpm install --ignore-workspace   (once, in this folder)
//   node check.mjs [filter]           (a filter keeps the stacks whose key contains it, for example `vite-evm`;
//                                     `customization` checks only the Playground customization)
//
// Node runs the generator with its built-in type stripping (Node 22.18 or newer).
//
// Code that compiles can still show an empty page: pages.mjs builds one stack of each kind and opens it.

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { builtinModules } from 'node:module';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { allStackOptions, generateStack, stackKey } from '../../apps/docs-hub/src/lib/configurator/generate.ts';
import {
  allCustomizations,
  CUSTOMIZATION_SOURCES,
  customizationCode,
} from '../../apps/docs-hub/src/lib/playground/customization.ts';
import { freshTemplates, tsconfigsOf } from './templates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '.out');
// The TypeScript each template installs
const TYPESCRIPT = { next: 'typescript-next', vite: 'typescript', vanilla: 'typescript' };
// The Prettier of the docs repository, with its config: the generated code must come out formatted
const prettier = path.join(here, '../../node_modules/.bin/prettier');
const filter = process.argv[2];

const npmData = JSON.parse(
  await readFile(path.join(here, '../../apps/docs-hub/src/generated/npm-packages.json'), 'utf8'),
).packages;

// Installed by create-next-app or create-vite, not by the configurator's command
const FRAMEWORK_PACKAGES = {
  next: ['next', 'react', 'react-dom', 'tailwindcss'],
  vite: ['react', 'react-dom', 'vite', '@vitejs/plugin-react'],
  vanilla: ['vite'],
};

const templates = await freshTemplates(path.join(outDir, 'templates'));
const tsconfigs = {};
for (const framework of Object.keys(FRAMEWORK_PACKAGES))
  tsconfigs[framework] = await tsconfigsOf(templates[framework], framework);

/** The major version of a range, as in `~7.1.2` */
const major = (range) => Number(range.match(/\d+/)?.[0]);
for (const [framework, name] of Object.entries(TYPESCRIPT)) {
  const { from, typescript } = templates[framework];
  const { version } = JSON.parse(await readFile(path.join(here, 'node_modules', name, 'package.json'), 'utf8'));
  if (major(version) !== major(typescript))
    throw new Error(`${from} installs TypeScript ${typescript}, and ${name} here is ${version}: update package.json`);
  console.log(`${framework}: the settings of ${from}, TypeScript ${version}`);
}

const packageOf = (specifier) =>
  specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];

/** The chain packages `@tuwaio/siwx-server` loads to verify a signature, by the stack option of the chain */
const SIWX_CHAIN_VERIFIERS = { evm: '@tuwaio/siwx-evm', solana: '@tuwaio/siwx-solana' };

/** The bare module specifiers a file imports */
function importsOf(code) {
  const specifiers = new Set();
  for (const match of code.matchAll(/(?:from|import)\s+'([^'.][^']*)'/g)) specifiers.add(match[1]);
  return [...specifiers].filter((specifier) => !specifier.startsWith('@/'));
}

/** Problems with the install command of a stack */
function checkPackages(stack) {
  const problems = [];
  const installed = new Set([...stack.packages, ...stack.devPackages, ...FRAMEWORK_PACKAGES[stack.options.framework]]);
  const builtins = new Set(builtinModules.flatMap((name) => [name, `node:${name}`]));

  for (const file of stack.files) {
    for (const specifier of importsOf(file.code)) {
      const name = packageOf(specifier);
      if (!builtins.has(specifier) && !installed.has(name))
        problems.push(`${file.path} imports ${name}, which is not installed`);
    }
  }

  // Packages brought by an installed TUWA package as regular dependencies (the SDK brings the projects)
  const brought = new Set(stack.packages.flatMap((name) => Object.keys(npmData[name]?.dependencies ?? {})));

  // `@tuwaio/siwx-server` imports the verifier of a chain at runtime, as an optional peer: without it, sign-ins on that
  // chain fail on the server, and nothing here would notice, because the generated files never import it
  const siwxServer = installed.has('@tuwaio/siwx-server') || brought.has('@tuwaio/siwx-server');
  if (stack.options.siwx && siwxServer) {
    for (const [chain, verifier] of Object.entries(SIWX_CHAIN_VERIFIERS)) {
      if (stack.options[chain] && !installed.has(verifier) && !brought.has(verifier))
        problems.push(`@tuwaio/siwx-server needs ${verifier} to verify ${chain} sign-ins`);
    }
  }
  for (const name of stack.packages) {
    const optional = npmData[name]?.peerDependenciesMeta ?? {};
    for (const peer of Object.keys(npmData[name]?.peerDependencies ?? {})) {
      if (optional[peer]?.optional) continue;
      if (!installed.has(peer) && !brought.has(peer)) problems.push(`${name} needs its peer ${peer}`);
    }
  }
  return problems;
}

const SERVER_TSCONFIG = 'tsconfig.server.json';

async function writeStack(stack, dir) {
  await rm(dir, { recursive: true, force: true });
  for (const file of stack.files) {
    const target = path.join(dir, file.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, file.code);
  }
  const next = stack.options.framework === 'next';
  // The ambient types the frameworks generate in a new project
  if (next) {
    await writeFile(
      path.join(dir, 'next-env.d.ts'),
      '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n',
    );
  } else {
    await mkdir(path.join(dir, 'src'), { recursive: true });
    await writeFile(path.join(dir, 'src', 'vite-env.d.ts'), '/// <reference types="vite/client" />\n');
  }
  const configs = { ...tsconfigs[stack.options.framework] };
  // The build of a Vite app leaves out the folder of its server, which the reader runs with Node
  if (stack.files.some((file) => file.path.startsWith('server/'))) {
    const { compilerOptions } = configs['tsconfig.app.json'] ?? configs['tsconfig.json'];
    const { tsBuildInfoFile: _, ...options } = compilerOptions;
    configs[SERVER_TSCONFIG] = {
      compilerOptions: { ...options, types: ['node', 'vite/client'] },
      include: ['server', 'vite.config.ts'],
    };
  }
  for (const [name, config] of Object.entries(configs))
    await writeFile(path.join(dir, name), JSON.stringify(config, null, 2));
}

/** Runs a command in this folder and resolves with its exit status and output */
function run(command, args) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: here });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => resolve({ ok: code === 0, output }));
  });
}

/** The generated files Prettier would change (the files the frameworks generate are not checked) */
async function formatCheck(stack, dir) {
  const files = stack.files.filter((file) => file.language !== 'dotenv').map((file) => path.join(dir, file.path));
  // No ignore file: the .gitignore of this folder ignores .out, and Prettier reads it by default
  const { ok, output } = await run(prettier, ['--list-different', '--ignore-path', 'no-ignore-file', ...files]);
  return ok
    ? []
    : output
        .trim()
        .split('\n')
        .map((file) => `${path.relative(dir, file)} is not formatted`);
}

/** Type-checks a folder as the `build` script of its template does, and the server of a Vite app beside it */
async function typeCheck(dir, framework) {
  const tsc = path.join(here, 'node_modules', TYPESCRIPT[framework], 'bin/tsc');
  const runs = [
    await run(process.execPath, [tsc, framework === 'vite' ? '-b' : '-p', path.join(dir, 'tsconfig.json')]),
  ];
  const server = path.join(dir, SERVER_TSCONFIG);
  if (existsSync(server)) runs.push(await run(process.execPath, [tsc, '-p', server]));
  return {
    ok: runs.every(({ ok }) => ok),
    output: runs
      .map(({ output }) => output.replaceAll(`${path.relative(here, dir)}/`, '').replaceAll(`${dir}/`, ''))
      .join(''),
  };
}

// The copyable Nova customization files of the Playground, shown in its Code tab
const novaDir = path.join(here, '../../apps/docs-hub/src/components/playground/nova');

/**
 * Writes every variant of `customization.tsx` next to the copyable files it imports, then checks that the variants
 * are formatted and that all files compile without unused imports. Resolves with whether the check passed.
 */
async function checkCustomizations() {
  const dir = path.join(outDir, 'playground-customization');
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  for (const file of CUSTOMIZATION_SOURCES) {
    await writeFile(path.join(dir, file), await readFile(path.join(novaDir, file), 'utf8'));
  }
  const variants = allCustomizations();
  await Promise.all(
    variants.map((variant, index) => writeFile(path.join(dir, `variant-${index}.tsx`), customizationCode(variant))),
  );
  await writeFile(
    path.join(dir, 'tsconfig.json'),
    JSON.stringify({ ...tsconfigs.vite['tsconfig.app.json'], include: ['*.ts', '*.tsx'] }, null, 2),
  );
  const format = await run(prettier, ['--list-different', '--ignore-path', 'no-ignore-file', `${dir}/variant-*.tsx`]);
  const types = await typeCheck(dir, 'vanilla');
  const problems = [
    format.ok ? '' : `Not formatted:\n${format.output.trim()}`,
    types.ok ? '' : types.output.trim(),
  ].filter(Boolean);
  console.log(
    problems.length > 0
      ? `✗ Playground customization\n${problems.join('\n')}\n`
      : `✓ Playground customization: ${variants.length} variants compile`,
  );
  return problems.length === 0;
}

const onlyCustomization = filter === 'customization';
const stacks = (onlyCustomization ? [] : allStackOptions())
  .filter((options) => !filter || stackKey(options).includes(filter))
  .map((options) => generateStack(options));

if (!onlyCustomization) console.log(`Checking ${stacks.length} stacks…`);
let failed = 0;
const queue = [...stacks];

async function worker() {
  for (let stack = queue.shift(); stack; stack = queue.shift()) {
    const key = stackKey(stack.options);
    const dir = path.join(outDir, key);
    await writeStack(stack, dir);
    const problems = [...checkPackages(stack), ...(await formatCheck(stack, dir))];
    const { ok, output } = await typeCheck(dir, stack.options.framework);
    if (ok && problems.length === 0) {
      console.log(`✓ ${key}`);
    } else {
      failed++;
      console.log(`✗ ${key}\n${[...problems, output.trim()].filter(Boolean).join('\n')}\n`);
    }
  }
}

await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, worker));
if (!onlyCustomization) {
  console.log(failed ? `${failed} of ${stacks.length} stacks failed` : `All ${stacks.length} stacks compile`);
}
const customizationsPass = !filter || onlyCustomization ? await checkCustomizations() : true;
process.exitCode = failed || !customizationsPass ? 1 : 0;
