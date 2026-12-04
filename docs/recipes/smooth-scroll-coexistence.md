---
description: Run elastixbend next to Lenis without a compatibility layer or double bounce.
---

# Smooth-scroll coexistence

There is no Lenis adapter. The library never writes scroll position and never
cancels an input event, so it does not need to coordinate with whoever does. What
it does need is a preset that reads the same scroll source Lenis animates.

## Verified

`e2e/interop.spec.ts` opens `playground/interop-lenis.html`, asks Lenis to scroll
to a target, and checks that `surface` produces a non-zero pull while Lenis is
still animating. It then waits for idle, confirms Lenis reached the target, and
checks that the band restored the target's inline transform.

## Pick the right preset

| Setup | Use | Why |
|---|---|---|
| Lenis scrolling the document | `surface` | It reads scroll position, which Lenis updates every frame |
| Lenis scrolling a wrapped element | `surface` on the root that actually scrolls | The wrapper may be the scroll source, not `window` |
| A gallery that Lenis does not own | `edge` with `scroller: "self"` | The band reads the gallery's own range |
| A document band plus Lenis on the document | Avoid | Both react to the same native wheel events |

`surface` is the safe default when Lenis owns the page. Unlike `edge`, it does
not need to know where an edge is, so a smoothed scroll position cannot
contradict it.

```ts
import Lenis from "lenis";
import { createBend } from "elastixbend";

const lenis = new Lenis({ duration: 1.1 });

function frame(time: number): void {
  lenis.raf(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const bend = createBend(document.querySelector<HTMLElement>("#stage")!, {
  preset: "surface",
  lagFactor: 0.04,
});
```

If a separate gallery should rubber-band, bind it to the gallery itself. The
ownership registry keeps the document band away from gestures that start inside
that gallery.

```ts
createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
});
```

## Why not `edge` on the document

`edge` listens to native `wheel` and `touch` events, which Lenis also sees. Both
then act on the same gesture: Lenis animates the scroll position while `edge`
reads that moving position and decides it is at an edge. The result is two
different notions of where the page ends, so the band can appear late, hold too
long, or bounce twice.

This is not fixed by cancelling events. C1 forbids `preventDefault`, and the
page owns the scroll decision. Choosing `surface` or a local scroller keeps that
contract intact.

## Transform stacking

If Lenis runs in wrapper and content mode, it applies its own transform to the
content. Do not put the band target inside that transformed content with the
default renderer. The two transforms will not compose, and the target becomes a
containing block for any fixed descendants.

Use `render: "cssVar"` in that case and apply `--bend-pull` to a wrapper that
Lenis does not transform:

```ts
createBend(stage, { preset: "surface", render: "cssVar" });
```

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

## Try it

<PlaygroundEmbed demo="interop-lenis" title="Lenis coexistence demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [Surface preset](/guide/surface)
- [Scrolling containers](/guide/scrolling-containers)
- [Limitations](/guide/limitations#smooth-scroll-libraries)
