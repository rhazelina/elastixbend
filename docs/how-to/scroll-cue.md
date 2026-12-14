---
pageClass: how-to
description: Attach a transient elastic pill that mirrors scroll position beside the native scrollbar, without replacing it.
status: new
---

# Show a scroll cue beside the scrollbar

Use the scroll indicator when readers should feel where they are in a long
page, without losing the native scrollbar they already know how to drive. This
site runs one — scroll it and watch the pill at the right edge.

## Goal

A pill that appears while scrolling, stretches with your speed, then fades
when you stop. It never writes scroll position and never hides the native bar.

## Steps

1. Attach it for the document. One call, no element to pick.

   ```ts
   import { attachScrollIndicator } from "elastixbend/scroll-indicator";

   const indicator = attachScrollIndicator({ idleFadeMs: 900 });
   ```

2. For a local scroller, pass the element. Pass your bend too if you want the
   pill to stretch outward while the band pulls at its edge.

   ```ts
   const cue = attachScrollIndicator({ scroller: gallery, axis: "x", bend });
   ```

3. Theme it from your stylesheet instead of forking styles.

   ```css
   :root {
     --bend-scrollbar-track: rgba(23, 21, 15, 0.16);
     --bend-scrollbar-thumb: rgba(23, 21, 15, 0.55);
     --bend-scrollbar-dot: #f4f1ea;
   }
   ```

4. Destroy it with the view that owns it.

   ```ts
   cue.destroy();
   ```

## Result

The thumb's length is the visible fraction of the content and its centre
tracks scroll progress. Velocity stretches the thumb around that centre and
lags the dot inside it; both settle on springs and the frame loop sleeps.
After `idleFadeMs` of quiet the pill fades — it is a cue, not a second
permanent scrollbar.

## Caveat

The pill captures no input: `pointer-events: none`, no focus, no handlers, and
it is `aria-hidden`. The native scrollbar stays the only control, including
for assistive technology. It also never writes scroll position — if your
thumb needs to be draggable, that control is yours to build on the exported
metric kernel. See the [reference](/reference/scroll-indicator).

## Try it

<PlaygroundEmbed demo="scroll-indicator" title="Scroll indicator demo" />

Scroll the demo page fast, then stop. The code above uses the same options.

## Next

- [Scroll indicator reference](/reference/scroll-indicator)
- [Lean behind the scroll](/how-to/lean-behind-scroll)
- [Rubber band at the page edges](/how-to/rubber-band-at-the-edge)
