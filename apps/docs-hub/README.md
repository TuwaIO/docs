# TUWA Docs Hub — Documentation Gateway

[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](./LICENSE)

> 🟢 **Public Repository:** This app is the source for the official **TUWA Documentation Hub**, available at **[docs.tuwa.io](https://docs.tuwa.io)**.

## About This Project

**Docs Hub** is the central landing page for the entire **TUWA Web3 ecosystem**. From this single entry point, developers can jump into the documentation of every TUWA project — `SIWX`, `Orbit`, `Satellite`, `Pulsar`, `Nova`, `Quasar` (managed cloud and the self-hosted Community Edition), and the shared **TUWA SDK** — without hunting across separate sites.

The app has three surfaces:

- **Main screen (`/`)** — a hand-crafted React page: a gradient hero, a layered ecosystem timeline, doc cards linking out to each project, and a Cosmos Playground quick start.
- **Guides (`/guides`)** — MDX pages rendered by **Nextra 4** with the docs theme, sidebar, and full-text search: architecture deep dives, and step-by-step setups that combine several TUWA projects (for example the [React transaction tracking guide](https://docs.tuwa.io/guides/react-transaction-tracking), the [Full-Stack React guide](https://docs.tuwa.io/guides/full-stack-react) and the [Starter Templates](https://docs.tuwa.io/guides/starter-templates)).
- **Quasar (`/quasar`)** — the documentation of Quasar, the TUWA backend (Quasar Cloud and the self-hosted Community Edition): overview, apps and keys, quotas, webhooks, self-hosting and the API reference (Scalar). The client, `@tuwaio/quasar-sdk`, is documented on [payments.docs.tuwa.io](https://payments.docs.tuwa.io/?path=/docs/packages-quasar-sdk-overview--docs).

Both consume shared UI primitives and design tokens from [`@tuwaio/docs-ui`](../../packages/docs-ui) and [`@tuwaio/nova-core`](https://www.npmjs.com/package/@tuwaio/nova-core), so the visual identity stays consistent with the rest of the ecosystem. Individual TUWA project docs (Orbit, Satellite, etc.) live in their own repositories on the same Nextra stack: an Introduction, the package READMEs and a generated reference. Content that combines several projects lives here, content about one package lives on its site.

---

## 🛠 Tech Stack

- **Framework:** Next.js 16+ (App Router, Server Components)
- **UI Runtime:** React 19+
- **Guides and Quasar docs:** Nextra 4 (`nextra`, `nextra-theme-docs`) — MDX pages, `_meta.tsx` navigation, Mermaid diagrams, GitHub-style callouts
- **API reference:** `@scalar/api-reference-react`, rendered in the browser from `public/quasar-openapi.yaml`
- **Search:** Pagefind, indexed after every production build, with an index for each language
- **Languages:** English, Ukrainian and Simplified Chinese at their own URLs: English without a prefix, `/uk/...` and `/zh-CN/...`
- **Styling:** Tailwind CSS 4+ with PostCSS, plus TUWA design tokens from `@tuwaio/nova-core` and `@tuwaio/docs-ui`
- **Icons:** the pixel icons of Nova (`@tuwaio/sdk/nova-icons`); `@heroicons/react` only for the Heroicons set the Playground can hand to Nova (`@tuwaio/sdk/nova-core/heroicons`)
- **Theme:** `next-themes` for dark/light mode
- **Utilities:** `clsx`, `tailwind-merge`, `nextjs-toploader`
- **Deployment:** Vercel

---

## 🚀 Getting Started

### 1. Prerequisites

Install all workspace dependencies from the **root of the monorepo** using `pnpm`:

```bash
# Run from the monorepo root, not from apps/docs-hub/
pnpm install
```

This installs dependencies for every workspace package, builds `packages/docs-ui`, and installs it into the app as an injected dependency (a copy that uses the app's `next` and `nextra-theme-docs`). After changing `docs-ui`, run `pnpm build` from the root: it rebuilds the package and refreshes the copy.

### 2. Environment Variables

Copy `.env.example` to `.env.local`. The variable is optional:

| Variable                           | Purpose                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `NEXT_PUBLIC_QUASAR_DASHBOARD_URL` | Link to the Quasar Cloud dashboard. Defaults to `https://quasar.tuwa.io/`. |

### 3. Running the Dev Server

Start the Next.js dev server for the hub from the monorepo root:

```bash
pnpm dev:hub
```

_(A shortcut for `pnpm --filter @tuwaio/docs-hub dev`, which targets this app via its `name` in `apps/docs-hub/package.json`.)_

The site will be available at **[http://localhost:3000](http://localhost:3000)**.

### 4. Production Build

```bash
pnpm build:hub
pnpm start:hub
```

`build` first runs `scripts/build-data.mjs` (see [Build-Time Data](#build-time-data)), then `next build`, then `postbuild` indexes the rendered pages with Pagefind into `public/_pagefind`. That folder is generated and git-ignored, so run a production build at least once to get search in `/guides` locally.

Keep `next` at 16.3.7: with the Vercel build adapter, 16.3.8 writes the prerendered pages outside `.next/server/app`, and Pagefind then finds no HTML and fails the deployment.

### Package Details

Hovering an npm package of the timeline (or focusing it with the keyboard) shows `PackagePreview` over the rows around it after a short delay: version, description, required peers and the packages that use it. A click opens `PackageDialog`:

- version and description, and the SDK packages that include it (`@tuwaio/sdk`, `evm-sdk`, `solana-sdk`): apps on the SDK import it from there;
- the install command for pnpm, npm, yarn or bun (the choice is saved to `localStorage` for 30 days), with the required peers the app needs: the package's own and those of its TUWA peers, without what an installed SDK package already brings, and without `react`/`react-dom`, which the dialog names below the command. Ranges become arguments that need no shell quoting (`5.x.x` → `zustand@5`, `>=0.3` → the bare name);
- required and optional peers, the TUWA packages it includes and the ones that use it (TUWA packages open in the same dialog);
- up to three hub pages that mention the package, and links to its reference, npm and source.

### Build-Time Data

`scripts/build-data.mjs` runs before `pnpm dev` and `pnpm build` and saves to `src/generated/` (git-ignored), so the pages make no requests and the data is as fresh as the last deployment:

| File                   | Content                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `npm-packages.json`    | The latest npm manifests of the `@tuwaio/` packages listed in `src/lib/ecosystem.ts`                                           |
| `package-readmes.json` | The README of each of these versions, from jsDelivr (for `llms-full.txt`)                                                      |
| `releases.json`        | The latest `vX.Y.Z` tag of each repository in `RELEASES` of the script, listed with `git ls-remote` (no GitHub API rate limit) |
| `package-guides.json`  | The pages of `src/content/guides` and `src/content/quasar` that mention each package, most mentions first                      |

A step that fails (registry, jsDelivr or GitHub unreachable) keeps its last saved file, or saves an empty one: the rows then link to npm and the release badge is hidden. The main page is still revalidated once a day; the data does not change between builds.

### Search Engines and LLMs

- Every MDX page gets its canonical URL, Open Graph and Twitter card (`withPageMetadata` in `src/lib/site.ts`) and `TechArticle` and `BreadcrumbList` structured data; the main page has `WebSite` and `Organization` data. Keep the front matter `description` under about 160 characters: it is the search snippet.
- `/sitemap.xml` lists the main page and every MDX page, `/robots.txt` allows everything and points to the sitemap.
- `/llms.txt` ([llmstxt.org](https://llmstxt.org)) lists every page with its description, every package by stage with its version, reference and install command, and the documentation sites. `/llms-full.txt` holds every page as Markdown (tabs labeled, the API reference as the OpenAPI document) and the README of every package. Both are built at build time from the page map of Nextra, the MDX sources and the build-time data (`src/lib/llms.ts`).

### Comparisons

`/comparisons/payments` sets Quasar Payments beside other ways to take a payment in stablecoins, `/comparisons` the packages beside other tools. Each is one `Comparison` (`src/lib/comparisons/types.ts`): the radar axes, their criteria, and for every product a fact per criterion with its mark, note, source URL and check date; that of Payments also has what a payment costs. The data is in `payments.ts` and `packages.ts` of that folder, and the components of `src/components/comparisons` draw both pages. Scores are computed from the facts. Recheck the facts every quarter and update `checkedAt`; the page shows the oldest date.

- A mark is `yes`, `partial`, `no` or `undocumented`: the last one for what the public pages of the product do not mention. Its note begins with "Not documented", in the words of each language.
- The texts of the packages are in the dictionaries. Those of Payments are in `src/i18n/paymentsComparison`, as the browser gets the dictionaries with every page.
- The picture of a link to `/comparisons/payments` is drawn by tuwa.io from the scores of TUWA and BTCPay Server, kept in `og-comparison.json`. When a score or an axis changes, `linkPictures.test.ts` fails until the picture is drawn again.

### Stack Configurator

`/configurator` (and its compact version in Quick Start) generates the install command, the setup files and the closest starter template of a TUWA app with `src/lib/configurator/generate.ts`; with Payments (`payments=1` in the query) these are the files of a shop on Quasar Payments, and the template is TUWA Store. Its code follows `TUWA_AGENTS.md`. After changing the generator or releasing TUWA packages, check every stack it can generate:

```bash
cd ../../tools/configurator-check
pnpm install --ignore-workspace   # once, and after bumping the versions in its package.json
pnpm check                        # type-checks the 90 stacks with the settings of a new Vite or Next.js app,
                                  # their install commands and their formatting, and the variants of the
                                  # Playground customization
pnpm pages                        # builds one stack of each kind and opens it in Chrome
```

The generator has no runtime imports and uses only erasable TypeScript, because the check runs it with Node's type stripping.

### Playground

`/playground` runs the TUWA stores (`@tuwaio/sdk`) and Nova UI Kit on simulated adapters from `src/lib/playground/`: fictional wallets, an in-memory chain that ends each transaction as the Scenario panel says, and the SIWX and Quasar backends in the browser. Nothing is signed or sent, and no RPC is contacted. The page loads the packages in the browser only (`PlaygroundLoader`, `ssr: false`). The settings use the query parameters of the Stack Configurator plus `theme`. The simulation and the copyable Nova files have unit tests:

```bash
pnpm --filter @tuwaio/docs-hub test
```

The Customize tab goes through the layers of Nova customization: theme variables, class names (the TUWA Mono kit), replaced components, texts and provider options. The Code tab shows the same objects as `customization.tsx` (`customizationCode` in `src/lib/playground/customization.ts`) with the copyable files of `src/components/playground/nova/`; `scripts/build-data.mjs` saves their text to `src/generated/playground-sources.json`, so restart `next dev` after editing them. Those files import only `@tuwaio/sdk` and `react`, and `tools/configurator-check` compiles every variant of `customization.tsx` (`node check.mjs customization`).

`@tuwaio/satellite-react` is a direct dependency only for the `AllConnectors` augmentation in `src/lib/playground/types.ts`. Keep it on the version `@tuwaio/sdk` depends on: one copy of every TUWA package in `node_modules/.pnpm`.

---

## ✍️ How to Edit Content

### Project Structure

```
apps/docs-hub/
├── public/
│   ├── manifest.json                # PWA manifest
│   └── quasar-openapi.yaml          # GENERATED by `pnpm openapi:gen` in TuwaIO/quasar-client — do not edit
├── src/
│   ├── app/
│   │   ├── (home)/
│   │   │   ├── layout.tsx           # Header + Footer shell of the main screen
│   │   │   ├── page.tsx             # Main screen: hero, timeline, quick start
│   │   │   ├── payments/page.tsx    # Quasar Payments: how a payment goes, the ways to start, what to read next
│   │   │   ├── comparisons/         # The packages beside other tools; payments/: Quasar Payments (page.ts, out of Nextra's page map)
│   │   │   ├── configurator/page.tsx # Stack Configurator
│   │   │   └── playground/page.tsx  # Interactive Web3 Playground
│   │   ├── guides/
│   │   │   ├── [[...mdxPath]]/
│   │   │   │   └── page.tsx         # Renders MDX pages from src/content/guides
│   │   │   └── layout.tsx           # Nextra docs layout (navbar, sidebar, footer)
│   │   ├── quasar/                  # Same for src/content/quasar
│   │   │   ├── [[...mdxPath]]/page.tsx
│   │   │   └── layout.tsx
│   │   ├── llms.txt/route.ts        # llms.txt, built at build time
│   │   ├── llms-full.txt/route.ts   # llms-full.txt, built at build time
│   │   ├── sitemap.ts               # /sitemap.xml
│   │   ├── robots.ts                # /robots.txt
│   │   ├── globals.css              # Tailwind, Nextra and design-token imports
│   │   ├── layout.tsx               # Root layout, <Metadata> (metadataBase), fonts, Providers
│   │   └── providers.tsx            # next-themes ThemeProvider
│   ├── components/
│   │   ├── CommandLine.tsx          # Terminal command with copy, package manager switch
│   │   ├── comparisons/             # Radar, costs, criteria matrix and methodology of both comparisons
│   │   ├── configurator/            # Options, code blocks (Shiki), file tabs, full and compact Stack Configurator
│   │   ├── DocCard.tsx              # Card linking to a project's Docs + GitHub
│   │   ├── Footer.tsx               # Footer of the hub pages: logo, description, policies in mono caps, copyright
│   │   ├── Header.tsx               # Fixed paper header: logo, links, language and theme cells; links-only menu below 1024px
│   │   ├── HeroSection.tsx          # Hero: kicker, mono title, lead, licence, buttons, the plate
│   │   ├── home/                    # Parts of the main page: HeroPlate (the counts over the nine projects), EcosystemBoard (what builds on what, solid and optional links), assemblyInSight (the icons of the board assemble as their node comes into sight), HomeFlightPlan (the waypoints of the page for `FlightPlan` of docs-ui), SectionHead (head, sticky SectionBar, CrossMark), homeLayout (column, frame)
│   │   ├── HubShell.tsx             # Frame of the hub pages: skip link, header, main, footer
│   │   ├── JsonLd.tsx               # Structured data script
│   │   ├── LayerTimeline.tsx        # Vertical timeline of ecosystem layers
│   │   ├── PackageDialog.tsx        # Details of an npm package (Dialog of @tuwaio/nova-core)
│   │   ├── PackagePreview.tsx       # Hover preview of an npm package
│   │   ├── PageBackground.tsx       # Paper with Nova's scanlines under the hub pages
│   │   ├── PaymentsContent.tsx      # Content of /payments
│   │   ├── playground/              # Studio: controls, stage, inspector; nova/: copyable Nova customization
│   │   ├── QuickStartSection.tsx    # Cosmos Playground CLI quick start, compact Stack Configurator
│   │   ├── QuasarApiReference.tsx   # Scalar reference of the Quasar API (client only, not in the barrel)
│   │   └── index.ts                 # Barrel export
│   ├── content/
│   │   ├── _meta.tsx                # Top-level Nextra navigation
│   │   ├── guides/
│   │   │   ├── _meta.tsx            # Guides sidebar order and titles
│   │   │   ├── index.mdx            # Guides overview page (a card per guide)
│   │   │   ├── multi-chain-auth-siwx-caip122.mdx          # Deep dive: SIWX and CAIP-122
│   │   │   ├── why-web3-transaction-state-is-broken.mdx   # Deep dive: transaction state (Pulsar)
│   │   │   ├── erc-4337-sovereign-account-abstraction.mdx # Deep dive: ERC-4337 (Orbit EVM, Pulsar, Quasar)
│   │   │   ├── react-transaction-tracking.mdx             # Setup: Pulsar in a React app, EVM and Solana tabs
│   │   │   ├── full-stack-react.mdx                       # Setup: a Next.js app on the TUWA SDK (Nova, SIWX, Pulsar)
│   │   │   ├── quasar-transaction-sync.mdx                # Setup: sync transactions to Quasar, history in Nova
│   │   │   └── starter-templates.mdx                      # Setup: Cosmos Playground templates and CLI
│   │   └── quasar/
│   │       ├── _meta.tsx            # Quasar sidebar (the API page uses the full-width layout)
│   │       ├── index.mdx            # Overview: Quasar Cloud and Community Edition
│   │       ├── apps-and-keys.mdx
│   │       ├── quotas-and-limits.mdx
│   │       ├── webhooks.mdx
│   │       ├── self-hosting.mdx     # Links to the guides of TuwaIO/quasar-community
│   │       └── api.mdx              # API reference (QuasarApiReference)
│   ├── generated/                   # GENERATED by scripts/build-data.mjs (git-ignored)
│   ├── lib/
│   │   ├── comparisons/             # Facts, sources and scores: packages.ts, payments.ts
│   │   ├── configurator/generate.ts # Setup files of every stack (checked by tools/configurator-check)
│   │   ├── ecosystem.ts             # Stages, projects and packages of the main page
│   │   ├── github.ts                # Saved release tags
│   │   ├── hubPages.ts              # MDX pages in sidebar order (sitemap, llms.txt)
│   │   ├── llms.ts                  # Text of llms.txt and llms-full.txt
│   │   ├── packages.ts              # Package details and install commands from the saved npm data
│   │   ├── packageManager.ts        # The package manager of the install commands (saved in localStorage for 30 days)
│   │   ├── playground/              # Simulated wallets, chain, adapters, SIWX and Quasar; settings, themes, Nova customization
│   │   ├── queryState.ts            # Query-string state of the hub tools
│   │   ├── site.ts                  # Site URL, page metadata, structured data ids
│   │   └── nextraSection.tsx        # Route, metadata and layout of an MDX section (guides, quasar)
│   └── mdx-components.ts            # MDX component map for Nextra
├── scripts/build-data.mjs           # Saves npm data, READMEs, release tags, guide mentions and Playground sources before dev and build
├── next.config.ts                   # Nextra plugin setup
├── postcss.config.mjs
├── tsconfig.json
└── package.json
```

### Adding or Updating an Ecosystem Entry

The stages and projects of the main page are defined in `src/lib/ecosystem.ts` as a `layers` array, outside the client components, so `llms.txt` reads the same data. The hero plate, the board of the architecture and the stage ledgers all read it. To add a new project:

1. Open `src/lib/ecosystem.ts`.
2. Add a new object to the appropriate layer (or introduce a new layer) with its `id`, `name`, `tagline`, links (`docsUrl`, `githubUrl`) and `packages` with their layers; `plateName` gives it a shorter name on the hero plate.
3. Its pixel icon comes from `projectIcons` of `@tuwaio/docs-ui` by `id`. A project without an icon of its own sets `orb` to another project or `pixelIcon` to an icon of `projectIconArt` (the Quasar Community entry uses `pixelIcon: 'server'`).
4. Place it on the board: its cell in `boardPlaces` and what it builds on in `boardEdges`, by project id, never by package name (`build-data.mjs` would fetch it). `ecosystem.test.ts` fails until it has a place. A new edge takes a default route; give it its own in `routes` of `src/lib/ecosystemBoard.ts` when it should turn elsewhere. The plate of the hero lists every project three in a row under the counts, so a tenth starts a new row. A project that is a service or a server without npm packages of its own sets `hosting` (`managed` or `self-hosted`), which the board shows where the others count their packages.
5. Add its tagline to `home.entries` in the three dictionaries of `src/i18n/locales`, and a description of each of its packages to `home.packageDialog.packageDescriptions` there (`ecosystem.test.ts` fails without them).
6. Add its id to `productOrder`: the order of the projects on the plate and in the lists of their sites (the order they build on one another, Quasar Client last).

An `@tuwaio/` package added to `packages` gets its details, preview and `llms.txt` entry on the next build. To show a project's latest `vX.Y.Z` tag, add its entry id and repository to `RELEASES` in `scripts/build-data.mjs`.

### Writing a Guide

1. Create `src/content/guides/<slug>.mdx` with `title` and `description` in the frontmatter — they become the page's `<title>`, meta description (keep it under about 160 characters) and its line in `llms.txt`.
2. Register the page in `src/content/guides/_meta.tsx`. The key is the slug, the value is the sidebar title. Order in the object is order in the sidebar.
3. Add a short card for it to `src/content/guides/index.mdx`.

Guides support Mermaid code blocks (` ```mermaid `) and GitHub-style callouts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`, `> [!CAUTION]`).

Rules for guides:

- **One place per topic.** A guide here combines several TUWA projects. A scenario of one package belongs on the site of that package, and the reference of an API belongs to its package page: link to it (`https://<project>.docs.tuwa.io/packages/<package>`) instead of repeating it.
- **Plain MDX.** Code examples are fenced code blocks with a `filename` (` ```ts filename="src/hooks/txTrackingHooks.ts" `), not strings inside React components. Variants of one step go into `<Tabs>` from `nextra/components`; give every `Tabs` group of a page the same `storageKey` (for example `tuwa-guide-network`), so one choice switches all steps.
- **Examples compile.** Every TypeScript example must compile against the published packages it imports. Check a guide after writing it and after a release of a package it uses, for example by copying its code blocks into a project with those packages and running `tsc`.
- **No redirects.** When a page moves or is removed, update every link to it in all TUWA repositories instead of adding a redirect.

### Quasar Pages

- Every fact about Quasar (limits, quotas, headers, webhook payloads) comes from the code of `TuwaIO/quasar` (the Community Edition is generated from it). Check it there when Quasar changes.
- The Community Edition is single-tenant, with email, password and TOTP in the Payload admin: it has no SIWX sign-in, passkeys, transactional email or billing. Setup guides stay in `TuwaIO/quasar-community`; `self-hosting.mdx` links to them.
- `public/quasar-openapi.yaml` is written by `pnpm openapi:gen` in the `TuwaIO/quasar-client` checkout next to this repository, from Zod schemas checked against the Pulsar types. Regenerate it when the Quasar endpoints or the Pulsar transaction types change.

### Design Tokens

Rounded corners, colors, gradients, and other visual tokens are provided as CSS custom properties by `@tuwaio/nova-core` and `@tuwaio/docs-ui` (see `src/app/globals.css` for the imports). Always prefer the token — e.g. `rounded-[var(--tuwa-rounded-corners)]`, `text-[var(--tuwa-text-primary)]` — over hard-coded Tailwind values, so the hub stays visually aligned with every other TUWA doc site.

### Metadata, Favicon, and Manifest

- SEO metadata (OpenGraph, Twitter, icons, manifest) for the main screen is declared via the Next.js **Metadata API** in `src/app/layout.tsx`. Guides and Quasar pages take their title and description from MDX frontmatter, with the `%s – TUWA Guides` and `%s – Quasar` templates of their layouts.
- Favicon assets are served from the shared CDN (`cdn.jsdelivr.net/gh/TuwaIO/workflows@main/favicon/…`), so there are no binary favicons committed to this app.
- The web app manifest lives at `public/manifest.json`.

---

## 🚀 Deployment

The hub is deployed to **Vercel**.

- **Production URL:** [**https://docs.tuwa.io**](https://docs.tuwa.io)
- Automatic deploys on push to `main`; preview deploys per PR.

## 🔗 Quick Links

| Resource                     | Link                                                   |
| ---------------------------- | ------------------------------------------------------ |
| **Live Docs Hub**            | [**docs.tuwa.io**](https://docs.tuwa.io)               |
| **Shared UI (`docs-ui`)**    | [`../../packages/docs-ui`](../../packages/docs-ui)     |
| **TUWA GitHub Organization** | [`github.com/TuwaIO`](https://github.com/TuwaIO)       |
| **Next.js App Router Docs**  | [`nextjs.org/docs/app`](https://nextjs.org/docs/app)   |
| **Nextra Docs**              | [`nextra.site`](https://nextra.site)                   |
| **Tailwind CSS Docs**        | [`tailwindcss.com/docs`](https://tailwindcss.com/docs) |

## 📄 License

This project is licensed under the **Apache-2.0 License** — see the [LICENSE](./LICENSE) file for details.
