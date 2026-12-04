---
description: Run a scrubbed ScrollTrigger animation next to a surface band on the same scroll.
---

# GSAP ScrollTrigger

ScrollTrigger reads scroll position and animates elements. `surface` also reads
scroll position, so the two can share the page. Keep their writes separate: GSAP
animates the content, and the band writes a CSS variable on the wrapper.

## Code

```ts
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createBend } from "elastixbend";

gsap.registerPlugin(ScrollTrigger);

const stage = document.querySelector<HTMLElement>("#stage")!;
const panel = document.querySelector<HTMLElement>("#panel")!;

createBend(stage, {
  preset: "surface",
  render: "cssVar",
});

gsap.to(panel, {
  rotation: 180,
  opacity: 1,
  scrollTrigger: {
    trigger: panel,
    start: "top 85%",
    end: "top 25%",
    scrub: true,
  },
});
ScrollTrigger.refresh();
```

```css
.stage {
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

If GSAP animates the same element that carries the band, use `cssVar` there too
and compose both values in one CSS `transform`. With the default renderer, the
library would take over `transform` and GSAP would fight it every frame.

## Verified

`e2e/interop.spec.ts` opens `playground/interop-gsap.html`, scrolls in small
steps so the scroll velocity is a gesture rather than an anchor jump, then
checks that the ScrollTrigger transform changed and that the stage transform
comes from `--bend-pull`.

## Try it

<PlaygroundEmbed demo="interop-gsap" title="GSAP ScrollTrigger demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [Surface preset](/guide/surface)
- [Smooth-scroll coexistence](/recipes/smooth-scroll-coexistence)
