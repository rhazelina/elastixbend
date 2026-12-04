---
description: Copy a short edge setup that gives a page the rubber-band feel without owning the scroll.
---

# iOS-style overscroll

A page that pushes back at the top and bottom, while the scrollbar, keyboard,
trackpad, and screen reader all keep working.

## Code

```ts
import { createBend } from "elastixbend";

const bend = createBend(document.querySelector<HTMLElement>("#content")!, {
  preset: "edge",
  resistance: { wheel: 5, touch: 3 },
  curve: "ease",
  max: { px: 100, ratio: 0.14 },
  spring: { stiffness: 220, damping: 26 },
});
```

```css
html {
  overscroll-behavior-y: contain;
}
```

## Why it works

`edge` only reads native scroll position. It pulls when the document is already
at an edge and releases after a quiet period, so the browser still performs the
real scroll. `curve: "ease"` gives long gestures diminishing returns, which is
closer to a rubber band than a hard clamp.

The CSS line contains the browser's own bounce and refresh gesture. Without it,
some mobile browsers draw a second rubber band on top of this one.

## Tune it

Raise `resistance.touch` for a heavier finger feel. Lower `damping` for a longer
settle. Keep `max.ratio` below `0.2` so a phone does not get a desktop-sized
pull.

## Try it

<PlaygroundEmbed demo="edge" title="Overscroll demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [Pull to refresh](/recipes/pull-to-refresh)
- [How the edge preset reads edges](/guide/edge)
