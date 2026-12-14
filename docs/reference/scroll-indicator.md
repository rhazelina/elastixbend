---
description: The scroll indicator entry point, its passive contract, and how the pill maps to scroll.
status: new
---

# Scroll indicator

A transient elastic pill — track, thumb, and a dot inside the thumb — that
mirrors scroll position beside the native scrollbar. It lives in its own entry
point, so importing the core never pulls it into a production bundle.

```ts
import { attachScrollIndicator } from "elastixbend/scroll-indicator";

const indicator = attachScrollIndicator({ idleFadeMs: 1200 });

// a local scroller, horizontal:
// attachScrollIndicator({ scroller: gallery, axis: "x" });

// later
indicator.destroy();
```

## API

```ts
function attachScrollIndicator(options?: ScrollIndicatorOptions): ScrollIndicatorHandle;

interface ScrollIndicatorOptions {
  scroller?: HTMLElement;               // absent = the document
  axis?: "x" | "y";                     // default "y"
  bend?: BendInstance;                  // same axis; enables the edge cue
  stretch?: number;                     // default 0.35
  dotLag?: number;                      // seconds, default 0.05
  idleFadeMs?: number | null;           // default 1200; null = always visible
  inset?: number;                       // px from the edge, default 10
  thickness?: number;                   // px, default 14
  spring?: { stiffness?: number; damping?: number; mass?: number };
  respectReducedMotion?: boolean;       // default true
}

interface ScrollIndicatorHandle {
  refresh(): void;
  destroy(): void;
}
```

`refresh()` re-measures the scroller after content or viewport changes.
`destroy()` removes the pill, its listeners, and any style it promoted to
position a local scroller. Calling it on the server is a no-op.

## How the pill moves

- The thumb's length is the visible fraction of the content, and its centre
  tracks scroll progress. Stretch grows the thumb around that centre, so the
  reported position never moves when the pill lengthens.
- Scroll velocity stretches the thumb and makes the dot trail behind the
  direction of travel; both settle on springs and the frame loop then sleeps.
- A linked `bend` adds an outward stretch while the band pulls past an edge.
- The pill shows while scrolling or pulling, then fades after `idleFadeMs`
  of quiet. Set `idleFadeMs: null` to keep it visible.

Theme the pill from your stylesheet:

```css
.indicator-host {
  --bend-scrollbar-track: rgba(23, 21, 15, 0.16);
  --bend-scrollbar-thumb: rgba(23, 21, 15, 0.55);
  --bend-scrollbar-dot: #f4f1ea;
}
```

## What it does not do

The indicator is a companion to the native scrollbar, never a replacement:

- It never writes scroll position. It reads the offset and writes transforms
  on its own DOM.
- It never hides, styles, or intercepts the native scrollbar. It does not set
  `scrollbar-width`, `scrollbar-color`, or any `::-webkit-scrollbar` rule.
- It captures no input: `pointer-events: none`, no focus, no handlers. Clicks
  pass through to the page beneath it.
- It is `aria-hidden`. The native scrollbar already exposes position and
  control to assistive technology; the pill adds a second announcement of the
  same thing, so by design it announces nothing.
- Under `prefers-reduced-motion: reduce` the stretch, dot lag, and fade are
  disabled. The thumb still follows scroll position, because that movement is
  the user's own scrolling, not an autonomous animation.

The pure metric kernel is exported for testing and for read-only custom
renderings:

```ts
import { computeScrollIndicatorMetrics, scrollVelocityNorm } from "elastixbend/scroll-indicator";
```

## Next

- [Instance & state](/reference/instance)
- [Debug overlay](/reference/debug-overlay)
