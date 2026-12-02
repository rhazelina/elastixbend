# Contributing

Thanks for helping improve elastixbend. This file covers how to work on the
repository, not how to use the library. For the public contract, read
[SPEC.md](SPEC.md). For the reasoning behind decisions that are easy to
second-guess, read [DECISIONS.md](DECISIONS.md). When a page and the spec
disagree, the spec wins.

## The rules you cannot negotiate

These are invariants, not defaults. A change that breaks one is a bug, even if
it makes an individual demo look better.

- Never call `preventDefault` on `wheel`, `touchstart`, `touchmove`, `touchend`,
  or `pointerdown`. Input listeners are registered `{ passive: true }`.
- Never write scroll position. No `scrollTo`, `scrollBy`, `scrollIntoView`, or
  assignment to `scrollTop` and `scrollLeft`.
- `touch-action` belongs to the page's stylesheet. The library may set and
  restore it only when the caller opts into `autoTouchAction: true`.
- `overscroll-behavior` is always the page's. The library never writes it.
- Zero runtime dependencies. React is an optional peer for `elastixbend/react`.
- `prefers-reduced-motion: reduce` makes the effect inert, not slower.
- The frame loop stops when nothing is moving.
- Core stays below 5 kB brotli. The React binding plus core stays below 5 kB
  brotli, and the binding alone below 1.5 kB gzip.

The non-goals in `SPEC.md` section 10 are out of scope for a pull request:
smooth scrolling, a Lenis adapter, custom presets from outside the package,
CommonJS, and pre-2020 browsers. Open an issue to discuss one rather than
shipping it in a patch.

## Set up the workspace

Use Node 22 or 24 for development. The published package declares `>=18`, but
the local tooling and CI do not test against Node 18. Use the npm version in
`packageManager` from `package.json`.

```bash
npm ci
npm run dev        # playground at :5173
```

The docs site is a separate package so the published manifest stays free of
docs dependencies:

```bash
npm --prefix docs install
npm run docs:dev
```

Playwright installs Chromium by default. Firefox and WebKit need system
libraries:

```bash
npx playwright install --with-deps chromium firefox webkit
```

The CI workflow already does this and runs all three browsers. Locally, add
`E2E_ALL_BROWSERS=1` to opt in.

## Working on a change

Branch from `main` and keep one topic per pull request. Commit subjects are
short imperative sentences, with a lowercase first word, matching the existing
history:

```text
Add gesture ownership between bands
Fix stale warning text in the drag guide
```

Language rules matter for review:

- Docs, README, CHANGELOG, SPEC, and DECISIONS are written in English.
- Playground copy is written in Indonesian.
- Do not use em dashes in prose. Use a comma, a colon, a semicolon, or a
  parenthetical instead.
- No Tailwind. No React migration of the docs site. VitePress stays.

Do not commit generated output: `dist`, `playground-dist`, `test-results`,
`docs/.vitepress/dist`, or `measure/results` are ignored on purpose.

## Before you open a pull request

Everything below must pass. `verify` already includes lint, typecheck, unit
tests, build, the package audit, and both size gates.

```bash
npm run verify
npm run test:e2e
E2E_ALL_BROWSERS=1 npm run test:e2e
npm --prefix docs run build
npm --prefix docs run check:links
npm pack --dry-run
```

If a change affects motion, run the benchmark harness as well and include the
result in the pull request description:

```bash
npm run bench -- --version local --device local --cdp --samples 3
npm run bench -- --version local --device local --browser webkit --pages edge
```

The harness guide in `docs/guide/device-measurement.md` explains how to collect
data from a real phone and compare versions. Do not claim device performance
from headless numbers alone.

## Where tests go and how to write them

Unit tests live in `test/` and run under Vitest. The default environment is
jsdom. An SSR test uses a file-level `// @vitest-environment node` comment so
an accidental browser global read fails loudly.

End-to-end tests live in `e2e/` and use Playwright. Always open a page through
the helper:

```ts
import { open } from "./helpers";

await open(page, "/edge.html");
```

`open()` brings the page to the front and waits for `data-bend-ready`. Without
it, headless WebKit and Firefox can throttle `requestAnimationFrame` and the
test sees a gesture land before the listeners exist. The suite runs with one
worker for the same reason.

Playground pages accept two query flags used by the measurement scripts:
`?bare=1` hides the readout and controls, and `?off=1` skips creating the
instance for a baseline row.

Visual regression and composited layer size are not automated. The layer API
emits no events in headless Chromium, which `measure/layer-probe.mjs` records.
For changes to painting, follow the manual DevTools Layers check and document
what you observed rather than inventing an assertion.

## Adding a feature

Order matters. It keeps the contract, the reasoning, the code, and the docs
from drifting apart.

1. Update `SPEC.md` first if the public contract changes.
2. Add an entry to `DECISIONS.md` if there is a tradeoff, an exception, or a
   rejected alternative worth remembering.
3. Implement the code and its tests.
4. Add an entry under `[Unreleased]` in `CHANGELOG.md`.
5. Write the docs. A how-to or a recipe comes first, then the guide and the
   reference page.

Feature-specific rules:

- The React binding never uses `useState(pull)`. Use `useBend`, `useBendPhase`,
  and `useBendRef`. A 60 Hz React render is the cost this library exists to
  avoid.
- If a change exceeds a size budget, stop and report it. Raise the limit only
  in an explicit decision with the new measurement, as in D23.
- A new subpath needs an entry in `tsup.config.ts`, `exports` and
  `typesVersions` in `package.json`, and a docs reference page. The audit in
  `npm run lint:package` will catch a half-wired entry point.
- New warnings should name the element and point at the fix. Warnings are
  shortened when the bundle is close to its limit.

## Issues and feedback

Use the three GitHub issue forms:

- **Bug report** for a broken contract, with version, preset, browser, and a
  minimal reproduction.
- **Feature request** for a new capability, described as a use case first and
  an API sketch second.
- **Show your use case** for where the library ships. This is the strongest
  signal for what gets built next.

Do not report a vulnerability in a public issue. See
[SECURITY.md](SECURITY.md) for private reporting and supported versions.

## Releasing

This section is for maintainers. Contributors do not publish.

1. Bump `version` in `package.json`, close `[Unreleased]` in `CHANGELOG.md`
   with a date, and set `SPEC.md` to the same version.
2. Commit, then tag that commit as `vX.Y.Z`.
3. Publish a GitHub Release from the tag. `publish.yml` checks that the tag
   matches `package.json`, runs `verify`, and publishes with provenance.
4. Confirm `npm view elastixbend dist-tags` and the attestation URL on the
   published version.

Trusted Publishing uses GitHub Actions OIDC. There is no long-lived npm token
in the repository. Do not run `npm publish` from a laptop, because that path
does not produce the provenance the workflow is configured to emit.

## License

By contributing you agree that your work is licensed under the BSD 3-Clause
License, the same terms as the rest of the repository.
