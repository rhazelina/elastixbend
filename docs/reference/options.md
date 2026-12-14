---
description: All createBend options, defaults, types, and units.
---

# Options

```ts
createBend(element, options?: BendOptions): BendInstance;
```

All options are optional. They are read **once** at creation; there is no
`setOptions`. Destroy and recreate to change the feel.

## Top-level

| Option | Type | Default | Notes |
|---|---|---|---|
| `preset` | `"edge" \| "surface" \| "drag"` | `"edge"` | What drives the displacement |
| `axis` | `"x" \| "y"` | `"y"` | Axis for geometry, input, and rendering |
| `resistance` | `number \| { wheel?, touch? }` | `{ wheel: 5, touch: 3 }` | Divisor on cumulative gesture distance |
| `curve` | `"linear" \| "ease"` | `"linear"` | Shape applied after resistance |
| `max` | `{ px?, ratio? }` | `{ px: 120, ratio: 0.18 }` | Pull ceiling |
| `spring` | `{ stiffness?, damping?, mass? }` | `{ stiffness: 200, damping: 25, mass: 1 }` | Integrator configuration |
| `render` | `"transform" \| "cssVar"` | `"transform"` | How displacement reaches the DOM |
| `lagFactor` | `number` | `0.04` | `surface` only; seconds of lag |
| `drag` | `"element"` | `"element"` | `drag` only; what the pointer is bound to |
| `dragMaxRatio` | `number` | `0.22` | `drag` only; ceiling as a fraction of the target's size |
| `autoTouchAction` | `boolean` | `false` | `drag` only; set and restore `touch-action: none` for the instance's lifetime |
| `scroller` | `"document" \| "self"` | `"document"` | What supplies the scroll range |
| `threshold` | `{ ratio?, velocity? }` | off | Arm a gesture past a distance or release velocity |
| `onArm` | `(state: BendState) => void` | — | Fired once when `threshold` is crossed |
| `onRelease` | `(state: BendState) => void` | — | Fired at gesture end while `armed` is still true |
| `ignore` | `(element: Element) => boolean` | — | Leave matching gesture origins alone |
| `releaseDelay` | `number` | `140` | `edge` only; ms of quiet before release |
| `respectReducedMotion` | `boolean` | `true` | Make the effect inert under reduced motion |
| `debug` | `boolean` | `false` | Log contract violations once |

## `resistance`

A plain number applies to every input class. The object form tunes wheel and
touch apart; a key that is not named keeps its default.

```ts
createBend(el, { resistance: 4 });                 // both classes
createBend(el, { resistance: { touch: 6 } });      // wheel keeps 5
createBend(el, { resistance: { wheel: 8, touch: 4 } });
```

Resistance is a divisor, so a higher number means a heavier band. It applies to
the cumulative gesture distance, never to a single event. Switching input class
mid-gesture starts a new gesture rather than reusing the running sum.

## `curve`

| Value | Formula |
|---|---|
| `"linear"` | `d / resistance` |
| `"ease"` | `limit × (1 − exp(−|d / resistance| / limit))`, with the sign preserved |

`ease` starts with the same slope as `linear` and saturates toward the pull
limit, so long gestures keep moving the band a little instead of pinning it.

## `max`

The effective ceiling is `min(px, ratio × viewport)`, so a phone does not get a
desktop-sized pull.

| Key | Type | Default | Meaning |
|---|---|---|---|
| `px` | `number` | `120` | Absolute ceiling in CSS pixels |
| `ratio` | `number` | `0.18` | Ceiling as a fraction of the viewport |

## `spring`

| Key | Type | Default | Meaning |
|---|---|---|---|
| `stiffness` | `number` | `200` | Restoring force, in s⁻² |
| `damping` | `number` | `25` | Energy loss, in s⁻¹ |
| `mass` | `number` | `1` | Inertia |

Critical damping is `2 × sqrt(stiffness × mass)`. The default ratio is about
`0.88`, so the band overshoots slightly before settling.

## `lagFactor`

`surface` only. The target is `-velocity × lagFactor`, so the value is the
number of seconds the band behaves as if it were behind the scroll. Larger is
heavier.

## `ignore`

Receives the wheel or touch origin and returns `true` to leave that gesture
alone. A registered `scroller: "self"` band already claims its own gestures, so
use `ignore` for widgets that are not bands, such as a map or a slider.

```ts
createBend(el, {
  ignore: (origin) => origin.closest("[data-own-scroll]") !== null,
});
```

## `releaseDelay`

`edge` only. Milliseconds of wheel quiet before the band releases and springs
back. Touch releases on `touchend` regardless.

## `autoTouchAction`

`drag` only. When `true`, the instance saves the element's inline
`touch-action`, sets it to `none`, and restores the saved value on `destroy`.
The default stays `false`, so the stylesheet remains the owner of the gesture
unless you explicitly hand that job to the library. `debug` does not warn when
this option is on.

```ts
createBend(card, { preset: "drag", autoTouchAction: true });
```

Use this when a phone build keeps losing the drag to native scrolling. The
trade is unchanged: while a finger is on the element, that element does not
scroll the page.

## `scroller`

By default the `edge` preset measures the document's scroll range. Set
`scroller: "self"` to measure the target element's own range instead, which is
what a horizontal gallery, a carousel, or a chat list needs.

```ts
createBend(gallery, { preset: "edge", axis: "x", scroller: "self" });
```

The transform renderer writes to the target itself. With `scroller: "self"`
that means the scroll container moves, not the content inside it. This matters:
transforming the content would enlarge the element's own `scrollWidth`, so the
edge would move while the gesture was running.

A document-level band ignores gestures whose origin lies inside another
`scroller: "self"` instance. The nearest instance owns the gesture, even when
its scroller is already at an edge. See
[Scrolling containers](/guide/scrolling-containers).

## `threshold`

A threshold adds intent detection on top of the existing motion. It does not
change the spring or the input handling.

| Key | Type | Meaning |
|---|---|---|
| `ratio` | `number` | Fraction of the band's reachable ceiling |
| `velocity` | `number` | Absolute release velocity in px/s |

`ratio` uses the ceiling the preset can actually reach. For `drag`, that is the
smaller of `max` and `dragMaxRatio × target size`, so `0.5` means half of the
card's own travel, not half of the viewport.

```ts
createBend(card, {
  preset: "drag",
  threshold: { ratio: 0.5, velocity: 600 },
  onArm: (state) => card.classList.add("armed"),
  onRelease: (state) => {
    if (state.armed) dismiss(card);
  },
});
```

`state.progress` is the absolute pull as a fraction of the same ceiling,
clamped to `0..1`. `state.armed` is true from the crossing until release, and
turns off again if the gesture comes back below the threshold. The object passed
to `onRelease` is a copy, so its `armed` flag stays true after the callback.

Omit both keys to keep the feature off. Setting either key to `0` is valid and
arms on any movement.

## `respectReducedMotion`

When `true` and the user prefers reduced motion, the instance is inert: state
stays `idle`, no listener is installed, and the DOM is untouched. The preference
is watched, so changing it takes effect on the same instance without a remount.
Going inert tears down the effect and restores the target's styles; subscribers
and the paused flag survive the switch.

When `false`, no media query listener is installed at all.

## `debug`

Logs contract violations once: an element that already has a transform, or a
`position: fixed` descendant that will move with the band. It does not change
behaviour.

## Full type

```ts
interface BendOptions {
  preset?: "edge" | "surface";
  axis?: "x" | "y";
  resistance?: number | { wheel?: number; touch?: number };
  curve?: "linear" | "ease";
  max?: { px?: number; ratio?: number };
  spring?: { stiffness?: number; damping?: number; mass?: number };
  render?: "transform" | "cssVar";
  lagFactor?: number;
  ignore?: (element: Element) => boolean;
  releaseDelay?: number;
  respectReducedMotion?: boolean;
  debug?: boolean;
}
```
