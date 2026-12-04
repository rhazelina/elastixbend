---
description: Let Framer Motion own transforms while the band writes a CSS variable.
---

# Framer Motion

Both libraries can animate the same card as long as they do not write the same
property. Give the transform to Framer Motion and let the band write
`--bend-pull` instead.

## Code

```ts
import { animate } from "framer-motion";
import { createBend } from "elastixbend";

const card = document.querySelector<HTMLElement>("#card")!;
const child = document.querySelector<HTMLElement>("#child")!;

createBend(card, {
  preset: "drag",
  autoTouchAction: true,
  render: "cssVar",
});

animate(child, { y: 32, opacity: 1 }, { duration: 0.4 });
```

```css
.card {
  touch-action: none;
  transform: translate3d(0, var(--bend-pull, 0px), 0);
}
```

`render: "cssVar"` writes only `--bend-pull` on the card. The CSS rule turns it
into a transform, and Framer Motion animates a different element with its own
transform. Neither overwrites the other.

## Verified

`e2e/interop.spec.ts` opens `playground/interop-framer.html`, waits for the
Framer animation to reach its final offset, then drags the card. The test
checks that the child transform changed, that the card has no inline transform
from the library, and that `--bend-pull` carries the live pull.

## When to use the default renderer

If Framer Motion does not touch the target or any ancestor of the target, the
default `transform` renderer is fine and costs one less CSS rule. Use
`cssVar` when another animation library writes `transform` on the same element
or one of its ancestors.

## Try it

<PlaygroundEmbed demo="interop-framer" title="Framer Motion demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [CSS variable renderer](/reference/renderers)
- [Spring card](/recipes/spring-card)
