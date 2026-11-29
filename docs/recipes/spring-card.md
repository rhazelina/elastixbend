---
description: Make a card follow the pointer and spring back, with touch handled by the library.
---

# Spring card

A draggable card that works with mouse, finger, and pen. It follows the pointer
1:1, then hands the motion to the same spring the other presets use.

## Code

```html
<div class="card" id="card">Drag me</div>
```

```ts
import { createBend } from "elastixbend";

const card = document.querySelector<HTMLElement>("#card")!;

const bend = createBend(card, {
  preset: "drag",
  dragMaxRatio: 0.3,
  spring: { stiffness: 260, damping: 24 },
  autoTouchAction: true,
});
```

`autoTouchAction` saves the element's inline `touch-action`, sets it to `none`
for the instance's lifetime, and restores it on `destroy`. Leave it out if your
stylesheet already declares `touch-action: none`.

## React version

```tsx
import { Bend, useBendRef } from "elastixbend/react";

function Card() {
  return (
    <Bend preset="drag" dragMaxRatio={0.3} autoTouchAction>
      <div className="card">Drag me</div>
    </Bend>
  );
}
```

Use `useBendRef` for any per-frame work. Do not put the pull into React state.

## Notes

Displacement is capped by the smaller of `max` and `dragMaxRatio × card size`.
A flick keeps travelling on the band's own velocity before the spring turns it
around. Pointers starting on links, buttons, inputs, and editable text are
ignored, as is a right click.

The trade is local: while a finger is on the card, that card does not scroll the
page. Everywhere else scrolling is native.

## Next

- [Swipe to dismiss](/recipes/swipe-to-dismiss)
- [Drag preset reference](/guide/drag)
