// Builds one stack of each kind as a reader does and opens it in Chrome: the page of `dev` and the built one must show
// something and throw nothing. check.mjs cannot see an empty page: a Vanilla TS app compiled and built, and its page
// stayed empty, because a package asked for React.
//
//   node pages.mjs [filter]   (after `pnpm install --ignore-workspace`; CHROME names another Chrome)
//
// Each app installs only what its command names, with the versions of package.json here, and lives in a folder of its own
// among the temporary ones: inside this one it would find the packages installed here, React too.

import { spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { generateStack, stackKey } from '../../apps/docs-hub/src/lib/configurator/generate.ts';
import { freshTemplates } from './templates.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = await mkdtemp(path.join(tmpdir(), 'configurator-pages-'));
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 3470;

const all = { evm: true, solana: true, siwx: true, quasar: true, payments: true };
const plain = { evm: true, solana: false, siwx: false, quasar: false, payments: false };
const KINDS = [
  { framework: 'next', ui: 'nova', ...all },
  { framework: 'next', ui: 'nova', ...plain, payments: true },
  { framework: 'next', ui: 'headless', ...plain, solana: true },
  { framework: 'vite', ui: 'nova', ...all },
  { framework: 'vite', ui: 'headless', ...plain, payments: true },
  { framework: 'vanilla', ui: 'headless', ...plain },
  { framework: 'vanilla', ui: 'headless', ...all },
];

const own = JSON.parse(await readFile(path.join(here, 'package.json'), 'utf8'));
const versions = { ...own.dependencies, ...own.devDependencies };
const versioned = (names) => Object.fromEntries(names.map((name) => [name, versions[name] ?? 'latest']));

function run(command, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => resolve({ ok: code === 0, output }));
  });
}

/** What Chrome shows at an address: the text of the page, and the errors nothing caught */
async function look(url) {
  const profile = await mkdtemp(path.join(tmpdir(), 'configurator-check-'));
  const args = ['--headless=new', '--no-first-run', `--user-data-dir=${profile}`, '--enable-logging=stderr'];
  const child = spawn(CHROME, [...args, '--virtual-time-budget=10000', '--dump-dom', url]);
  let dom = '';
  let log = '';
  child.stdout.on('data', (chunk) => (dom += chunk));
  child.stderr.on('data', (chunk) => (log += chunk));
  await new Promise((resolve) => child.on('close', resolve));
  await rm(profile, { recursive: true, force: true });
  const text = dom
    .replace(/<head[\s\S]*?<\/head>|<(script|style|svg|template)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { text, errors: [...log.matchAll(/CONSOLE[^\n]*?"(Uncaught[\s\S]*?)", source:/g)].map(([, error]) => error) };
}

/** Starts a server of the app, looks at its page and stops it */
async function lookAt(dir, args) {
  const child = spawn(path.join(dir, 'node_modules/.bin', args[0]), args.slice(1), { cwd: dir, stdio: 'ignore' });
  const url = `http://localhost:${PORT}/`;
  try {
    for (let i = 0; i < 60; i += 1) {
      if (
        await fetch(url).then(
          () => true,
          () => false,
        )
      )
        return await look(url);
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    return { text: '', errors: [`nothing answered at ${url}`] };
  } finally {
    child.kill();
    await new Promise((resolve) => child.on('close', resolve));
  }
}

const SERVERS = {
  next: { dev: ['next', 'dev', '-p', `${PORT}`], built: ['next', 'start', '-p', `${PORT}`] },
  vite: { dev: ['vite', '--port', `${PORT}`], built: ['vite', 'preview', '--port', `${PORT}`] },
};
SERVERS.vanilla = SERVERS.vite;

const templates = await freshTemplates(path.join(outDir, 'templates'));

/** The app of a stack: the template, the files of the Configurator over it, and the packages of its command */
async function createApp(stack, dir) {
  const { framework } = stack.options;
  const { folder, build } = templates[framework];
  await rm(dir, { recursive: true, force: true });
  await cp(folder, dir, { recursive: true });
  for (const file of stack.files) {
    await mkdir(path.dirname(path.join(dir, file.path)), { recursive: true });
    await writeFile(path.join(dir, file.path), file.code);
  }
  const app =
    framework === 'next'
      ? {
          dependencies: versioned(['next', 'react', 'react-dom']),
          devDependencies: {
            ...versioned(['tailwindcss', '@types/node', '@types/react', '@types/react-dom']),
            '@tailwindcss/turbopack': 'latest',
            typescript: templates.next.typescript,
          },
        }
      : JSON.parse(await readFile(path.join(dir, 'package.json'), 'utf8'));
  if (framework === 'next') {
    const file = path.join(dir, 'tsconfig.json');
    await writeFile(file, (await readFile(file, 'utf8')).replace(/"@\/\*": \[[^\]]*\]/, '"@/*": ["./src/*"]'));
  }
  Object.assign(app, { name: 'my-app', private: true, scripts: { build } });
  app.dependencies = { ...app.dependencies, ...versioned(stack.packages) };
  app.devDependencies = { ...app.devDependencies, ...versioned(stack.devPackages) };
  await writeFile(path.join(dir, 'package.json'), JSON.stringify(app, null, 2));
  await writeFile(path.join(dir, 'pnpm-workspace.yaml'), "packages: ['.']\nminimumReleaseAgeExclude: ['@tuwaio/*']\n");
}

let failed = 0;
const kinds = KINDS.map((options) => ({ key: stackKey(options), stack: generateStack(options) })).filter(
  ({ key }) => !process.argv[2] || key.includes(process.argv[2]),
);
for (const { key, stack } of kinds) {
  const dir = path.join(outDir, key);
  await createApp(stack, dir);
  const problems = [];
  const install = await run('pnpm', ['install', '--ignore-scripts', '--no-frozen-lockfile'], dir);
  if (!install.ok) problems.push(`install:\n${install.output.trim()}`);
  else {
    const servers = SERVERS[stack.options.framework];
    const dev = await lookAt(dir, servers.dev);
    if (!dev.text || dev.errors.length) problems.push(`dev: ${dev.errors.join('\n') || 'an empty page'}`);
    const build = await run('pnpm', ['run', 'build'], dir);
    // The stores of the sign-in keep sessions in memory and stop a production build of Next.js on purpose
    if (stack.options.framework === 'next' && stack.options.siwx) {
      if (!build.output.includes('must not be used in production')) problems.push('build: the stores in memory passed');
      else if (problems.length === 0) console.log(`✓ ${key} (dev): ${dev.text.slice(0, 90)}`);
    } else if (!build.ok) problems.push(`build:\n${build.output.trim().split('\n').slice(-15).join('\n')}`);
    else {
      const built = await lookAt(dir, servers.built);
      if (!built.text || built.errors.length) problems.push(`built: ${built.errors.join('\n') || 'an empty page'}`);
      else if (problems.length === 0) console.log(`✓ ${key}: ${built.text.slice(0, 90)}`);
    }
  }
  if (problems.length) {
    failed += 1;
    console.log(`✗ ${key}\n${problems.join('\n')}\n`);
  }
}
await rm(outDir, { recursive: true, force: true });
console.log(failed ? `${failed} of ${kinds.length} pages failed` : `All ${kinds.length} pages open`);
process.exitCode = failed ? 1 : 0;
