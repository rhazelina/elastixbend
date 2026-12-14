---
description: Browsers and runtimes verified by CI, and what verified means here.
---

# Browser support

## Verified in CI

| Environment | Coverage | Status |
|---|---|---|
| Chromium (current) | Full e2e suite: edge, drag, horizontal, embed, i18n, ready, interop, scroll indicator | Verified on every push and pull request |
| Firefox (current) | The same e2e suite | Verified on every push and pull request |
| WebKit (current) | The same e2e suite | Verified on every push and pull request |
| Node 18 to 24 | Package exports, safe server import, build, type surface | Verified on every push and pull request |

CI installs Chromium, Firefox, and WebKit with their system dependencies and
runs all three projects with `E2E_ALL_BROWSERS=1`. The same job runs
`npm run verify`, which covers unit tests, typecheck, build, package shape, and
bundle budgets.

## Runtime requirements

- Node `>=18 <25` for developing the package.
- React `>=18` is an optional peer dependency. The core has no runtime
  dependencies; React is only imported through `elastixbend/react`.
- ES modules only. There is no CommonJS `require` entry.
- No polyfills are shipped. The core uses passive event listeners,
  `requestAnimationFrame`, and CSS transforms. `ResizeObserver` and
  `IntersectionObserver` are used by the documentation's demo chrome, not by
  the library's core loop.

## What verified does not mean

CI runs headless engines on Linux. That is not the same as testing on a phone
or a tablet in a user's hand. The only published device result is one Pixel 10
Chromium run with synthetic touch events, recorded as a directional signal in
the [device measurement guide](/guide/device-measurement). iOS Safari and
low-end Android rows remain unmeasured there, and this page does not claim
otherwise.

## Known quirks

- The WebKit horizontal-edge e2e test was once flaky. It now waits for the
  first frame and sends a short burst of wheel events; see the 0.5.0 entry in
  `CHANGELOG.md`.
- A browser without `ResizeObserver` or `IntersectionObserver` can still run
  the core. Those observers only drive the docs wordmark and the demo chrome.
- `prefers-reduced-motion` is honored by the library's loops and by the
  documentation's live stage.

## Reporting a gap

Open an issue with the browser name and version, operating system, preset, and
gesture. A link to a tuned playground configuration is the fastest way to
reproduce: slider values are encoded in the page URL, so the shared link
recreates the exact setup.
