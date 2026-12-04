---
description: Dismiss a sheet on a deliberate swipe using velocity and distance thresholds.
---

# Swipe to dismiss

A bottom sheet that follows a finger and leaves the screen when the gesture is
long enough or fast enough. A short, slow drag springs back.

## Code

```ts
import { createBend } from "elastixbend";

const sheet = document.querySelector<HTMLElement>("#sheet")!;

createBend(sheet, {
  preset: "drag",
  dragMaxRatio: 0.6,
  autoTouchAction: true,
  threshold: { ratio: 0.45, velocity: 900 },
  onArm: () => sheet.classList.add("will-dismiss"),
  onRelease: (state) => {
    sheet.classList.remove("will-dismiss");
    if (state.armed) dismiss(sheet);
  },
});

function dismiss(node: HTMLElement): void {
  node.classList.add("dismissed");
  node.addEventListener("transitionend", () => node.remove(), { once: true });
}
```

```css
.sheet {
  touch-action: none;
  transition: opacity 180ms ease;
}

.sheet.dismissed {
  opacity: 0;
}
```

## Why two thresholds

`ratio` catches a slow, deliberate pull past 45 percent of the sheet's own
travel. `velocity` catches a flick that never got that far. Either one arms the
gesture, so `state.armed` is a single decision at release.

The ceiling is the smaller of `max` and `dragMaxRatio × sheet height`. That
means the same `0.45` keeps its meaning on a phone and on a tablet.

## Notes

Remove the `touch-action` declaration from the CSS when you pass
`autoTouchAction: true`; keeping both is harmless but redundant. Keep the
sheet's own transition on opacity rather than transform, because the `transform`
renderer owns the transform property while the instance lives.

## Try it

<PlaygroundEmbed demo="drag" title="Swipe-to-dismiss demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [Spring card](/recipes/spring-card)
- [Threshold reference](/reference/options#threshold)
