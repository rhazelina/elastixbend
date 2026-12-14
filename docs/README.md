# elastixbend docs

VitePress site for the library. It lives in `docs/` but shares the root
`package.json` and lock file with the library and playground. VitePress is a dev
dependency, so it never enters the published package.

## Local

Run these from the repository root:

```bash
npm ci
npm run docs:dev          # http://localhost:5173
npm run docs:build        # static output in docs/.vitepress/dist
npm run docs:preview
npm run docs:check:links
```

There is no separate install step for the docs site. `npm run verify` also
builds the docs and checks internal links.

`docs:dev` rebuilds the playground into `docs/public/play` once at startup.
When iterating on playground code, run the two dev servers instead so edits
live-reload without a rebuild: `npm run playground:dev` (standalone
playground at http://localhost:5173) in one terminal, and
`PLAYGROUND_URL=http://localhost:5173 npm run docs:dev` in another. The docs
embeds and the Playground nav item then point at the dev server.

Playground slider state travels in the page URL (the control keys, for
example `?stiffness=260&curve=1`), so a tuned configuration is a link.
Invalid or out-of-range values fall back to the demo defaults, and unknown
parameters (`lang`, `embed`, `bare`) are preserved untouched.

## Vercel

| Setting | Value |
|---|---|
| Root Directory | repository root, leave blank |
| Framework Preset | VitePress |
| Install Command | `npm ci` |
| Build Command | `npm run docs:build` |
| Output Directory | `docs/.vitepress/dist` |
| Node.js Version | `22.x` |

The settings live in the root `vercel.json`. The root `package-lock.json` must
stay committed so `npm ci` is deterministic.

`npm run docs:build` builds the playground into `docs/public/play` first, so the
Playground nav item, the end-of-page link, and embedded demos all work on the
same origin at `/play`. Set `PLAYGROUND_URL` only when the playground is hosted
separately.

## Changing the domain

The production origin is defined once in `.vitepress/config.mts`:

```ts
const hostname = process.env.DOCS_HOSTNAME ?? "https://elastixbend.vercel.app";
```

Set `DOCS_HOSTNAME` in the Vercel project, or change the fallback. Also update
the `Sitemap:` line in `public/robots.txt` and the documentation link in the
root `README.md`.

## Content

- `index.md`: landing page.
- `how-to/`: short task pages, first in the navigation.
- `recipes/`: copy-paste integrations, including Lenis and device measurement.
- `guide/`: task-oriented explanation pages.
- `reference/`: the API, derived from `../SPEC.md`.
- `../SPEC.md` remains the contract. If a page and the spec disagree, fix the
  page.

## Feature status labels

Pages carry a `status` frontmatter field when their feature is not yet in a
stable release: `new`, `updated`, `reworking`, `experimental`, or
`deprecated`. No field means stable. The same assignment lives in the
`featureStatus` map in `.vitepress/config.mts` for the sidebar badge, and
`npm run docs:check:links` fails when frontmatter (either locale) and the map
disagree. Graduate labels when the release lands: `new` is removed for the
release that ships it, `updated` lasts one release cycle, and a finished
`reworking` page becomes `updated` for one cycle before going stable.
`statusNote` adds one page-specific sentence to the callout (for example,
which measurements are still missing).
