# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.6.0] - 2026-12-14

### Added

- `elastixbend/scroll-indicator`: a transient elastic pill (track, thumb, and
  an inner dot) that mirrors scroll position beside the native scrollbar and
  fades at rest. It is passive by design — it reads scroll position, writes
  only transforms on its own DOM, never writes scroll position, and never
  hides or replaces the native scrollbar. Scroll velocity stretches the pill
  and lags the dot; a linked bend adds an outward stretch while it pulls at
  an edge. See SPEC §4.6 and DECISIONS D26/D27.
- Playground copy is bilingual. A language toggle in the demo chrome switches
  between Indonesian and English, remembers the choice, and accepts `?lang=en`.
- The playground follows `prefers-color-scheme`, with checked contrast in both
  appearances and no app-specific appearance switch.
- Docs can run any playground demo inline through a `PlaygroundEmbed` component
  that loads `?embed=1`. The Playground nav item and end-of-page link point at
  the same configurable `PLAYGROUND_URL`.
- Device benchmark now records `fpsMedian`, `fpsP95`, `longFrames`, and
  `dropRatio` alongside frame times. `bench:compare` compares the new metrics
  across versions, and the device measurement guide has a template ready for
  real iOS Safari and low-end Android results.
- First Android Chromium result recorded for the `edge` preset on a Pixel 10.
  It is one run with synthetic touch events, so it is published as a directional
  signal and not as iOS Safari evidence. The iOS rows remain unmeasured.
- The docs site is now bilingual: a full Indonesian edition lives under `/id/`
  with per-locale navigation, sidebar, search, and metadata. The English
  edition stays at the root; `SPEC.md` remains the contract in English.
- Playground slider configuration is encoded in the page URL (the control
  keys, e.g. `?stiffness=260&curve=1`), so a tuned setup is a shareable link.
  Invalid values fall back to the demo defaults, and moving a slider updates
  the URL in place.
- The home hero carries a live preset stage: the edge, surface, and drag
  tabs run the exact snippets they display on a real bend surface.

### Changed

- Docs pages now carry feature-status labels (`New`, `Updated`, `Re-Working`,
  `Experimental`, `Deprecated`; no label means stable) in the sidebar, at the
  top of the page, and in a "New and in progress" home section. The docs site
  also runs the scroll indicator itself, so the feature can be felt on the
  pages that describe it.
- Readout and controls now share one dock, so they no longer overlap on narrow
  screens. Keyboard focus, control heights, and small type sizes were improved.
- A polite live region announces phase changes without reading every frame.
- Docs and playground now share one `package.json` and one lock file. VitePress
  is a root dev dependency, `docs/package.json` and `docs/package-lock.json` are
  gone, and the docs scripts run from the repository root.
- Vercel, the docs CI job, Dependabot, and contributor docs now point at the
  root package. `npm run verify` includes the docs build and link check.
- Docs layout spacing rebuilt on fluid gap tokens (`--eb-gap-section`,
  `--eb-gap-block`, `--eb-gap-stack`) with one shared divider rule, and the
  playground dock no longer overlaps demo content on narrow screens.

### Fixed

- The hub page now actually calls `initI18n`, so its language toggle is present
  and pinned to the corner instead of missing entirely.
- The docs link checker now resolves absolute links to files in `public/`, so a
  published raw benchmark result can be linked from a guide.
- The horizontal edge e2e test now waits for the first WebKit frame and sends a
  short burst of wheel events, removing a CI-only timing flake.
- Docs build the playground into `/play`, so embedded demos and the Playground
  link stay on the deployed origin instead of pointing to localhost.

## [0.5.0] - 2026-12-02

### Added

- `scroller: "self"` makes the `edge` preset read an element's own scroll range,
  so galleries, carousels, kanban columns, and modal lists get the same band.
  The transform renderer moves the scroll container itself, which keeps its
  `scrollWidth` and `scrollHeight` stable during a pull.
- Gesture ownership between bands. A registered self-scroller claims the wheel
  and touch gestures that start inside it, even at an edge, so scroll chaining
  cannot pull two bands at once. The nearest instance wins.
- `threshold` with `ratio` and `velocity`, plus `state.progress`, `state.armed`,
  `onArm`, and `onRelease`. These are the primitives for pull to refresh and
  swipe to dismiss. The spring and input handling are unchanged.
- `autoTouchAction` for `drag`, an opt-in that sets and restores
  `touch-action: none`. The default still leaves the declaration to your CSS.
- Five copy-paste recipes and guides for scrolling containers and limitations.
- A server-safe `createBend`: without `window` or `document` it returns an inert
  instance with the same public shape and no DOM work. A Next.js App Router
  example shows where the client boundary belongs.
- A Lenis coexistence recipe that stays documentation only. It explains when
  `surface` is the right preset, when a local `scroller: "self"` band is safe,
  and why `edge` on the same document is not.
- A device measurement protocol with a results table waiting for real iOS Safari
  and low-end Android data. No device numbers are claimed yet.
- `measure/harness.mjs` and `measure/browser-harness.js`, a device benchmark
  that works without CDP. The browser script can be pasted into Safari's remote
  console, and `measure/compare.mjs` compares result directories across versions.
- Tested interop recipes for Lenis, Framer Motion, GSAP ScrollTrigger, and
  Next.js App Router. Three playground fixtures and an e2e spec prove that each
  combination leaves the other library's transform or scroll position alone.
  A Node test also renders `<Bend>` with `renderToString`.
- An `elastixbend/debug` entry point with `attachDebugOverlay`, a read-only panel
  for pull, velocity, and phase. It is a separate ESM file with its own `.d.ts`,
  and `size:react` now guards against it leaking into the core entry.
- `npm run lint:package` runs `publint` and `attw` against the packed package and
  is part of `verify`. `attw` uses the `esm-only` profile because CommonJS is a
  non-goal.

### Changed

- Lint and the package/typing audit now run as part of `npm run verify`, so they
  also gate `prepublishOnly`.
- Updated size figures to 4.53 kB brotli for the core and 4.99 kB for the React
  binding plus core. The React bundle stays under the 5 kB budget by 10 B.

### Fixed

- Pointer capture failures no longer abort a drag. This showed up with
  synthetic pen pointers, where there is no capture target.
- Dev warnings now name the element involved and point to the actual fix. The
  missing `touch-action` warning mentions `autoTouchAction`, and the transform
  warning mentions `render: "cssVar"`.
- An empty computed transform is treated as no transform, which stops a false
  warning in DOM shims that report an empty string.
- Added `typesVersions` for the `react` subpath, so TypeScript's legacy `node10`
  resolver finds `dist/react.d.ts` instead of reporting no resolution. The
  package stays ESM-only.
- Caveats about containing blocks, `touch-action`, and Lenis now appear at the
  top of Getting started instead of deep in the reference. The C3 wording in
  How it works and the drag guide matches the amended spec.
- A stale claim in How it works said the `drag` preset did not exist because it
  needed `preventDefault`. The preset has shipped since 0.3.0 and uses CSS
  `touch-action`. The drag warning example now matches the text the library
  actually prints.
- SSR wording now matches the inert instance in Getting started, How it works,
  and Limitations. `edge` and `edgeAt` are described in terms of a scroll edge
  rather than only the document, and `ignore` no longer suggests replacing
  `scroller: "self"` ownership.

### Tests

- Added e2e coverage for a horizontal drag, a pen pointer, and a synthetic
  finger drag that runs on every browser instead of only Chromium.
- Added StrictMode and unmount coverage for the React binding, server-side
  creation tests in a Node environment, and assertions for the dev warnings.
- React tests unmount before clearing the DOM, so a running engine cannot leak
  a scheduled frame into the next test.
- Interop e2e coverage runs in all three browsers and covers Lenis scroll
  ownership, Framer Motion transform composition, and GSAP ScrollTrigger scrub
  alongside `surface`.

## [0.4.0] - 2026-11-28

### Added

- Reactive `prefers-reduced-motion`: toggling the preference starts or tears
  down the effect on the existing instance. Subscriptions and `pause()` survive
  the switch; the target's styles are restored when going inert.
- Firefox and WebKit Playwright projects, opt-in with `E2E_ALL_BROWSERS=1`.
- GitHub Actions workflow running typecheck, unit tests, build, size budgets,
  and the three-browser e2e suite.

### Fixed

- A slow first frame no longer swallows a gesture. The `edge` release timer
  now waits for the band to actually move instead of resetting the target to
  zero before the integrator's first frame. Headless WebKit and Firefox can
  hold a frame longer than the 140 ms release delay.
- E2E tests wait for the playground to signal readiness before sending input,
  and bring each page to the front so `requestAnimationFrame` is not throttled.
  The suite runs with one worker for the same reason. Two regression tests
  cover module load delay and a deliberately delayed first frame.

### Security

- Added `SECURITY.md` with supported versions and private vulnerability
  reporting. The file ships in the published package.
- Added Dependabot for root, docs, and GitHub Actions dependencies.
- Added a release-triggered publish workflow with provenance, a pinned npm
  version, a tag/version check, and no persisted checkout credentials.

### Documentation

- Six how-to guides lead the site: edge pull, scroll lean, draggable card,
  horizontal axis, feel tuning, and React without per-frame renders.
- The docs theme extends VitePress with layout slots and six small Vue
  components: a live drag demo, the spring-driven wordmark, a hero info block,
  a static contract strip, a preset comparison, and a contextual playground
  link. Navigation puts How-to first.
- Redesigned the landing page around one signature element: the `elastixbend`
  wordmark. A pointer sets a target pressure per letter, and a spring with the
  library's default kernel chases it, so the visible motion comes from the
  integrator. `wght`, `wdth`, and `ital` stand for resistance, `edge`, and
  `surface`. There is no idle animation, clicking sends a spring-chased ripple,
  and reduced motion switches the whole effect off in place. The feature list is
  one surface with dividers and the contract strip is static text.
- How-to pages use numbered steps, a callout for Result and Caveat, and a
  contextual next step. Touch targets reach 44 px, and the one motion on the
  page is disabled under reduced motion.
- Fixed stale landing-page claims: core size is 4.04 kB brotli and there are
  three presets.
- The draggable-card how-to has a live `BendDemo` component that imports the
  public entry through a Vite alias to source. The docs build no longer needs a
  prior library build, and the example cannot drift from the shipped API.
- Internal Markdown links are checked in CI after the docs build. No runtime
  code changed in this pass.

## [0.3.0] - 2026-11-26

### Added

- `preset: "drag"`: the element follows a pointer inside itself and springs
  back on release. Needs `touch-action: none` on the target, declared by the
  consumer; the library never sets it and never calls `preventDefault`.
- `dragMaxRatio` (default `0.22`) caps a drag against the target's own size.

## [0.2.0] - 2026-11-20

### Added

- `resistance` accepts `{ wheel, touch }` so the two input classes can be tuned
  apart. Defaults are `{ wheel: 5, touch: 3 }`.
- `curve: "linear" | "ease"`, default `"linear"`. `ease` saturates toward the
  pull limit after the resistance is applied.
- `axis: "x"` works in every preset. Geometry, the edge clamp, and touch input
  all follow the configured axis instead of reading the vertical document.
- A VitePress documentation site with local search, canonical URLs, and a
  sitemap, deployed through Vercel.
- Public exports added: `DEFAULT_RESISTANCE_TOUCH`, `DEFAULT_RESISTANCE_WHEEL`,
  `resistEase`, `Curve`, `Resistance`, and `ResistanceConfig`.

### Changed

- **Breaking for direct callers:** `clampToEdge` takes `"start"` / `"end"`
  instead of `"top"` / `"bottom"`, matching `edgeAt`.
- `DEFAULT_RESISTANCE` is replaced by `DEFAULT_RESISTANCE_WHEEL` and
  `DEFAULT_RESISTANCE_TOUCH`.
- **Feel change:** the default wheel resistance is 5, where `resistance` was
  previously one number at 3. Same resistance on wheel now needs
  `resistance: 3`.
- Docs rewritten for a consistent voice; no runtime change.

## [0.1.2] - 2026-11-20

### Changed

- `edge` no longer jumps the band to the displaced position on each event. It
  keeps a cumulative gesture distance and lets the spring chase the target, so
  the rendered motion comes from the integrator instead of the input's event
  cadence. A wheel tick and a stream of touch moves now produce the same visible
  movement instead of the same total in a different shape.
- The velocity carry is sampled from the band's rendered position at release,
  including when the frame loop has already gone idle.

### Fixed

- A `pointerdown` during an active pull now clears the accumulated gesture as
  well as the displacement, so the band cannot resume from a stale total.

### Notes

- The settled displacement for a given gesture is unchanged: `resist()` still
  divides the cumulative distance and the same `max` clamp applies.
- `0.1.0`, `0.1.1`, and `0.1.2` are not feel-identical. The spring-chase is
  visible on the first gesture.

## [0.1.1] - 2026-11-05

### Added

- `CHANGELOG.md` now ships inside the published package and is linked from the
  README's API section.

No runtime change. `0.1.0` and `0.1.1` behave identically.

## [0.1.0] - 2026-11-05

First public release.

### Added

- `createBend(element, options)` core: a scroll **displacement** effect that
  never calls `preventDefault` and never writes scroll position.
- `edge` preset: rubber-band pull at the top and bottom of the document, driven
  by wheel and touch. Excludes gestures over nested scrollers that still have
  room in that direction.
- `surface` preset (`lean`): content trails behind scroll velocity and catches
  up. Reads scroll position, so it works for wheel, touch, keyboard, scrollbar,
  and programmatic scroll alike.
- Renderers: `transform` (default, writes `translate3d`) and `cssVar` (writes
  `--bend-pull` for the consumer to compose with their own transform).
- `BendInstance`: `state`, `subscribe`, `settle`, `pause`, `resume`, `destroy`.
- React binding at `elastixbend/react`: `<Bend>`, `useBend`, `useBendPhase`,
  `useBendRef`. The pull is never exposed through `useState`.
- `prefers-reduced-motion: reduce` makes the effect inert, not slower.
- On-demand animation loop: no `requestAnimationFrame` is pending while idle.

### Notes

- Options are read once at creation. There is no `setOptions`; destroy and
  recreate instead.
- The default `transform` renderer takes over `style.transform` and makes the
  target a containing block, so `position: fixed` descendants move with it.
- `axis: "x"` is wired but no preset listens to horizontal input yet.
- No Lenis adapter. Scroll ownership stays with whoever owns it.

[Unreleased]: https://github.com/rhazelina/elastixbend/compare/v0.6.0...HEAD
[0.6.0]: https://github.com/rhazelina/elastixbend/releases/tag/v0.6.0
[0.5.0]: https://github.com/rhazelina/elastixbend/releases/tag/v0.5.0
[0.4.0]: https://github.com/rhazelina/elastixbend/releases/tag/v0.4.0
[0.3.0]: https://github.com/rhazelina/elastixbend/releases/tag/v0.3.0
[0.2.0]: https://github.com/rhazelina/elastixbend/releases/tag/v0.2.0
[0.1.2]: https://github.com/rhazelina/elastixbend/releases/tag/v0.1.2
[0.1.1]: https://github.com/rhazelina/elastixbend/releases/tag/v0.1.1
[0.1.0]: https://github.com/rhazelina/elastixbend/releases/tag/v0.1.0
