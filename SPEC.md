# elastixbend: specification

Version: `0.5.0`. This document is the contract. Anything not written here is
not promised, including internals, file layout, and the exact numbers behind the
defaults.

## 1. What it is

A scroll **displacement** effect. While the page scrolls normally, the target
element is moved by a small elastic offset and springs back.

It is not a scroll library. It does not own scroll position, does not smooth
scroll, and does not replace a native scrollbar. The optional
`elastixbend/scroll-indicator` entry (§4.6) is a passive companion to the
native scrollbar: it reads scroll position and shows a transient elastic pill,
and it never controls, hides, or replaces the native bar.

## 2. Hard constraints

These are invariants, not defaults. Code that breaks one is a bug.

| # | Constraint |
|---|---|
| C1 | Never call `preventDefault` on `wheel`, `touchstart`, `touchmove`, `touchend`, or `pointerdown`. Every listener the library installs for input is registered `{ passive: true }`. |
| C2 | Never write scroll position. No `scrollTo`, `scrollBy`, `scrollIntoView`, `scrollTop`, or `scrollLeft` assignment. |
| C3 | Never set `touch-action` or `overscroll-behavior` by default. An explicit `autoTouchAction: true` may set and restore `touch-action: none` on the target; `overscroll-behavior` is always the page's. |
| C4 | Never assume it is the only scroll effect on the page. A smooth-scroll library may run alongside it. |
| C5 | Zero runtime dependencies. React is an optional peer, only for the `elastixbend/react` subpath. |
| C6 | No layout read inside a frame tick. Layout is measured on resize, never polled. |
| C7 | The animation loop must stop. When nothing is animating, no `requestAnimationFrame` is pending. |
| C8 | `prefers-reduced-motion: reduce` makes the effect **inert**, not slower. |

## 3. Entry points

```
elastixbend                 → core, framework-agnostic
elastixbend/react           → optional React binding
elastixbend/scroll-indicator → optional passive scroll indicator
```

Both are ESM with `.d.ts`. There is no CommonJS build.

## 4. Public API

### 4.1 `createBend(element, options?)`

```ts
function createBend(element: HTMLElement, options?: BendOptions): BendInstance;
```

Creates an instance bound to `element`. Safe to call more than once on different
elements. Calling it on the same element twice is allowed but the two instances
will fight over `style.transform`; nothing detects that for you.

The instance does not touch the DOM until the first gesture.

If `window` or `document` is unavailable, the call returns an inert instance
instead of throwing. Its state stays idle, `subscribe` never fires, and every
method is a no-op. The check happens before option resolution and before any
function that reads a browser global.

### 4.2 `BendOptions`

```ts
interface BendOptions {
  preset?: "edge" | "surface" | "drag";  // default "edge"
  axis?: "x" | "y";                   // default "y", both presets
  resistance?: number | { wheel?: number; touch?: number };
                                      // default { wheel: 5, touch: 3 }
  curve?: "linear" | "ease";          // default "linear"
  max?: { px?: number; ratio?: number };  // default { px: 120, ratio: 0.18 }
  spring?: { stiffness?: number; damping?: number; mass?: number };
  render?: "transform" | "cssVar";    // default "transform"
  lagFactor?: number;                 // default 0.04, `surface` only
  drag?: "element";                   // default "element", `drag` only
  dragMaxRatio?: number;              // default 0.22, `drag` only
  autoTouchAction?: boolean;          // default false, `drag` only, set and restore
  scroller?: "document" | "self";     // default "document"
  threshold?: { ratio?: number; velocity?: number }; // off when both are absent
  onArm?: (state: BendState) => void;
  onRelease?: (state: BendState) => void;
  ignore?: (element: Element) => boolean;
  releaseDelay?: number;              // default 140 ms, `edge` only
  respectReducedMotion?: boolean;     // default true
  debug?: boolean;                    // default false
}
```

Options are read **once**, at creation. There is no `setOptions`. Changing the
feel at runtime means destroying the instance and creating a new one. This is
deliberate: it keeps the runtime free of reconciliation and makes the cost of a
change visible.

`max` is the smaller of `px` and `ratio × viewport`, so a phone does not get a
desktop-sized pull.

`resistance` is a divisor applied to the cumulative gesture distance. A plain
number applies to every input class. The object form tunes wheel and touch
apart, because one wheel notch and one finger swipe cover very different
distances; a key that is not named keeps its default. Switching input class
mid-gesture starts a new gesture rather than reusing the running sum.

`curve: "ease"` divides by the resistance and then saturates:
`limit × (1 − exp(−|d| / limit))`. It starts with the same slope as `linear`, so
short pulls feel unchanged, and long gestures approach the pull limit instead of
pinning it.

`scroller: "self"` reads the target element's `scrollTop`/`scrollLeft` and its
own scroll range instead of the document's. The transform renderer writes to the
target itself, which is the scroll container, so the pull cannot enlarge the
scroll range it is measuring. A registered self-scrolling band claims gestures
whose origin lies inside it. The nearest registered element wins.

`threshold` arms a gesture when the absolute pull crosses `ratio` of the
ceiling the preset can reach, or when release velocity reaches `velocity` in
px/s. `onArm` fires once per arming. `onRelease` fires at gesture end with a
copied state whose `armed` flag is still true, then the flag clears. `progress`
is absolute pull over the same ceiling, clamped to `0..1`. Omitting both keys
keeps the feature off; an explicit zero is a valid threshold.

`autoTouchAction: true` saves inline `touch-action`, sets `none` for the
instance's lifetime, and restores the saved value on teardown. It applies to
`drag` only and never touches `overscroll-behavior`.

### 4.3 `BendState`

```ts
interface BendState {
  readonly pull: number;      // CSS pixels; positive = down/right
  readonly velocity: number;  // px per second
  readonly phase: "idle" | "pulling" | "settling";
  readonly progress: number;  // absolute pull / ceiling, clamped to 0..1
  readonly armed: boolean;    // true while past `threshold`
}
```

The object is **reused**. Read its fields; do not store the object and expect
fresh values. `instance.state` always returns the same reference.

### 4.4 `BendInstance`

```ts
interface BendInstance {
  readonly state: BendState;
  subscribe(listener: (state: BendState) => void): () => void;
  settle(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
}
```

- `subscribe` fires **once per animation frame that changes the pull**, not once
  per input event. It is for per-frame consumers.
- `settle()` starts the spring back immediately, carrying current velocity.
- `pause()` drops the pull to rest and stops the loop. `resume()` re-arms.
- `destroy()` removes listeners, restores `style.transform` and
  `style.willChange` to what they were at creation, and resets state to idle.
  Idempotent.

### 4.5 Re-exports

For building custom presets and for testing:

```ts
resolveOptions, dampingRatio, pullLimit, resist, clampToEdge,
normalizeWheel, createVelocityTracker, createGeometry, edgeAt,
DEFAULT_* constants, and all public types.
```

The preset host interface (`PresetHost`, `PresetModule`) is internal. It is
typed but not exported, so a custom preset is not supported.

### 4.6 Scroll indicator

```ts
function attachScrollIndicator(options?: ScrollIndicatorOptions): ScrollIndicatorHandle;
```

```ts
interface ScrollIndicatorOptions {
  scroller?: HTMLElement;               // absent = document
  axis?: "x" | "y";                     // default "y"
  bend?: BendInstance;                  // same axis; enables the edge cue
  stretch?: number;                     // default 0.35
  dotLag?: number;                      // seconds, default 0.05
  idleFadeMs?: number | null;           // default 1200; null = always visible
  inset?: number;                       // px from the edge, default 10
  thickness?: number;                   // px across the axis, default 14
  spring?: { stiffness?: number; damping?: number; mass?: number };
  respectReducedMotion?: boolean;       // default true
}
interface ScrollIndicatorHandle { refresh(): void; destroy(): void; }
```

The indicator is a read-only companion to the native scrollbar. It listens
passively to scroll, reads the scroll offset through its own cached geometry,
and writes only `transform` and `opacity` on its own pill DOM. It never writes
scroll position (C2 applies unchanged), never calls `preventDefault`, never
sets `scrollbar-width`/`scrollbar-color` or any `::-webkit-scrollbar` rule,
and keeps `pointer-events: none`, so it captures no pointer or keyboard input
and a click lands on the page beneath it. It is `aria-hidden`: the native
scrollbar remains the accessible position control, so the pill adds nothing
for assistive technology to announce twice.

The pill is transient by default: it appears while scrolling (or while a
linked bend pulls at an edge) and fades after `idleFadeMs` of quiet. Its thumb
length is the visible fraction of the content and its centre tracks
`offset / limit`; scroll velocity stretches the thumb around that centre and
lags the dot inside it, both on springs. A linked `bend` adds an outward
stretch while it pulls at the start or end edge. Under
`prefers-reduced-motion: reduce` (when `respectReducedMotion` is on) stretch,
dot lag, and the fade transition are disabled; the thumb still follows scroll
position because that movement is the user's own.

With `scroller`, the pill is absolutely positioned inside that element and
translated by the scroll offset each frame, staying inside the visible box so
it does not enlarge the scroll range it measures. A static scroller is
promoted to `position: relative` for the instance's lifetime and restored on
`destroy()`. Options are read once, as in §4.2. The pure metric kernel
(`computeScrollIndicatorMetrics`, `scrollVelocityNorm`) is exported from the
entry for testing and for consumers building their own read-only rendering.

## 5. Presets

A preset is a configuration of one kernel, not a separate code path. Both share
the same scheduler, spring integrator, clamp, and renderer.

### 5.1 `edge`

Displacement at the document edges, or at the edges of a `scroller: "self"`
element, driven by wheel and touch.

- At the **start** edge (top, or left on `axis: "x"`), a wheel/touch gesture
  directed further outward produces a **positive** pull (content moves down or
  right, revealing space).
- At the **end** edge, a gesture directed further outward produces a **negative**
  pull.
- Any gesture pointing **into** the page scrolls normally and produces no pull.
- Resistance is applied to the **cumulative** gesture distance, never to a single
  event. The same gesture produces the same target whether it arrives as one
  wheel tick or twenty touch moves.
- The band never jumps to that target: the spring chases it, so the rendered
  displacement comes from the integrator rather than from event timing. A
  coarse device and a precise one settle in the same place.
- After `releaseDelay` of quiet, the preset releases and springs to zero, carrying
  the band's own velocity.
- A `pointerdown` while displaced snaps to rest immediately, so a click cannot
  land on a shifted target.
- If the page scrolls off the edge by any means (keyboard, scrollbar,
  programmatic), the pull releases.
- A gesture over a nested scrollable ancestor that still has room in that
  direction belongs to that ancestor, not to the preset.

### 5.2 `surface`

Displacement driven by scroll velocity, independent of input method.

- `pull` targets `-velocity × lagFactor`, clamped to `max`.
- Positive scroll velocity (content moving up) leans the content **negative**.
- Stops leaning after `SURFACE_HOLD` of no scroll, then returns to zero.
- A velocity above the anchor-jump threshold is treated as navigation, not a
  gesture, and produces no lean. (Threshold is internal.)
- Works for wheel, touch, keyboard, scrollbar, and programmatic scroll alike,
  because it reads position, not events.

### 5.3 `drag`

Displacement driven by a pointer inside the target itself.

- Follows the pointer 1:1 on the configured axis. Resistance does not apply,
  because a pointer needs no cross-device normalisation.
- Clamped to `min(max, dragMaxRatio × target size along the axis)`.
- `pointerdown` starts a gesture on the primary pointer only. A right-click, or
  a pointer that starts inside `a`, `button`, `input`, `select`, `textarea`,
  `label`, or `contenteditable`, does not start one.
- The pointer is captured for the duration so the gesture survives leaving the
  element. Capture is not cancellation.
- `pointerup` and `pointercancel` both release into the spring with the band's
  own velocity.
- Requires `touch-action: none` on the target, declared by the consumer by
  default. The library does not write it unless `autoTouchAction` is on, and
  never calls `preventDefault` (C1). With `debug`, a missing declaration is
  reported at creation.

## 6. Renderers

### 6.1 `transform` (default)

Writes `translate3d(...)` on the target and sets `will-change: transform` while
moving.

Documented consequences, both real and both surfaced by `debug`:

1. It takes over `transform`. Any other transform on that element is replaced
   while the effect runs and restored when it stops.
2. A transformed element becomes a containing block. Any `position: fixed`
   descendant moves with the band instead of staying pinned.

Use `cssVar` if either is unacceptable.

### 6.2 `cssVar`

Writes `--bend-pull: <px>` on the target and nothing else. The consumer opts in:

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

Composes with any transform the page already applies. Preserves a
consumer-provided `--bend-pull` across `destroy()`.

## 7. React binding

```tsx
import { Bend, useBend, useBendPhase, useBendRef } from "elastixbend/react";
```

- `<Bend>` creates the instance on mount and destroys it on unmount. Options are
  read once; changing them does not remount (remount with `key` if you need to).
- `useBend()` returns the instance, or `null` outside a `<Bend>`.
- `useBendPhase()` re-renders **only** when `phase` changes.
- `useBendRef()` returns a mutable ref updated every frame, and **never**
  re-renders.

The binding never exposes the pull through `useState`. Reading the pull is a
per-frame concern and belongs in a ref or a rAF callback.

## 8. State machine

```
        gesture at edge / scroll velocity
idle ─────────────────────────────────────▶ pull
  ▲                                          │
  │                                          │ release / quiet period
  │        settled                           ▼
  └──────────────────────────────────── spring ◀── settle()
```

- `idle`: no work scheduled. The rAF loop is not running.
- `pull`: a preset is writing displacement each frame.
- `spring`: the integrator is moving toward a target.

The loop is scheduled on demand and unscheduled the frame it goes idle (C7).

## 9. Reduced motion

With `prefers-reduced-motion: reduce` and `respectReducedMotion: true` (default),
the instance is inert: state stays idle, no listener is installed, and the DOM is
not touched. The public shape is the same in both modes.

The media query is watched for the lifetime of the instance. Switching from
`reduce` to `no-preference` installs the preset, geometry, renderer, and frame
loop; switching back tears them down, restores the target's styles, resets the
state to idle, and notifies subscribers once. The `subscribe` set and the paused
flag belong to the instance and survive either switch.

Setting `respectReducedMotion: false` opts out: no media query listener is
installed and the effect runs regardless of the preference.

## 10. Non-goals

Not implemented:

- Smooth scrolling / scroll hijacking, in any form.
- An interactive custom scrollbar. The scroll indicator (§4.6) is a passive
  companion only: it cannot be dragged, clicked, or focused, and it never
  hides the native scrollbar. Consumers who want a controllable scrollbar
  write their own — the library will not write scroll position for them.
- A Lenis adapter or any scroll-library compatibility layer.
- Custom presets from outside the package.
- Server rendering of the effect itself. Importing is SSR-safe, and calling
  `createBend` without a DOM returns an inert instance with an idle state. No
  listener, layout read, or DOM write happens on the server.
- CommonJS.
- IE or pre-2020 browser support.

## 11. Measurement

Bundle size and frame cost come from scripts in `measure/`. See `README.md` for
the numbers from the last run and `DECISIONS.md` for how they were taken.
