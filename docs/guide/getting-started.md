---
description: Install elastixbend and add an elastic offset while the page keeps scrolling natively.
status: updated
---

# Getting started

`elastixbend` adds an elastic offset to an element while the page keeps
scrolling natively. It is not a scroll library: it never owns scroll position,
never smooths it, and never replaces the scrollbar.

## Read these first

Three consequences of the design are worth knowing before you wire anything up.

1. **The target becomes a containing block.** With the default `transform`
   renderer, a `position: fixed` child inside the target moves with the band.
   Put fixed elements outside the wrapper, or use `render: "cssVar"`.
2. **`drag` needs `touch-action: none` on the target.** The declaration belongs
   to your CSS by default. Without it, a touch drag works on desktop and dies on
   a phone. Pass `autoTouchAction: true` if you want the instance to set and
   restore it.
3. **There is no Lenis adapter.** `surface` works next to a smooth-scroll
   library because it reads scroll position. `edge` reads wheel and touch at
   native edges, so a smooth-scroll library can pull the same band twice. See
   [Smooth-scroll coexistence](/recipes/smooth-scroll-coexistence).

Each one is a trade the library makes on purpose, not a missing feature.
Details live in [Limitations](/guide/limitations).

## Install

```bash
npm install elastixbend
```

The package is ESM-only and has zero runtime dependencies. React is an optional
peer, needed only if you import `elastixbend/react`.

```ts
import { createBend } from "elastixbend";
```

There is no stylesheet to import. The library writes inline styles and restores
them on `destroy()`.

## Your first bend

```ts
import { createBend } from "elastixbend";

const stage = document.querySelector<HTMLElement>("#stage");

if (stage) {
  const bend = createBend(stage, { preset: "edge" });

  // When the component unmounts or the page is torn down:
  bend.destroy();
}
```

Call it in the browser, after the element exists. Importing the module is
SSR-safe. Calling `createBend` on the server is also safe now: it returns an
inert instance with an idle state and no DOM work, so a hook can hold it through
hydration. See [React and SSR](/guide/react#ssr).

::: tip Choose the moving element deliberately
The target is the element that moves. Wrapping your page content in a `<div>`
and bending that wrapper keeps `position: fixed` children out of the containing
block. See [Renderers](/reference/renderers).
:::

The instance does nothing until the first gesture. Creating it does not start a
`requestAnimationFrame` loop.

## Presets at a glance

| Preset | Input | Behaviour |
|---|---|---|
| `edge` (default) | Wheel and touch at a scroll edge, document or `scroller: "self"` | Content pulls outward, then springs back after `releaseDelay` of quiet |
| `surface` | Any scroll source | Content trails behind scroll velocity by `lagFactor` seconds |

```ts
createBend(el, { preset: "surface", lagFactor: 0.04 });
```

Read [Edge preset](/guide/edge) and [Surface preset](/guide/surface) for the full
behaviour of each.

## React

```tsx
import { Bend } from "elastixbend/react";

export function Page() {
  return (
    <Bend preset="edge" className="stage">
      <Content />
    </Bend>
  );
}
```

`<Bend>` renders a wrapper `<div>`, creates the instance on mount, and destroys
it on unmount. Options are read once; remount with a `key` if they need to
change. See [React](/guide/react).

## Entry points

The core is the only entry a bending page needs. Three optional entries sit
beside it and are imported only if you use them:

| Entry point | What it adds |
|---|---|
| `elastixbend/react` | The `<Bend>` component and hooks |
| `elastixbend/debug` | A read-only overlay showing pull, velocity, and phase |
| `elastixbend/scroll-indicator` | A transient elastic pill that mirrors scroll position beside the native scrollbar |

The scroll indicator never writes scroll position or replaces the native
scrollbar — it is a companion cue, and this site runs one. See
[Show a scroll cue beside the scrollbar](/how-to/scroll-cue).

## Reduced motion

If the user prefers reduced motion, the effect is inert rather than slower:
no listeners are installed, `subscribe` never fires, and the DOM is untouched.
That is the default. Opt out only if you have a reason:

```ts
createBend(el, { respectReducedMotion: false });
```

## Next steps

- [How it works](/guide/how-it-works) — the eight invariants and the state machine.
- [Tuning](/guide/tuning) — resistance, curve, spring, and limits.
- [Options reference](/reference/options) — every option, type, and default.
