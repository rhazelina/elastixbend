---
description: Use scroller self so the band works inside a gallery, carousel, modal list, or chat panel.
---

# Scrolling containers

The `edge` preset normally reads the document's scroll range. With
`scroller: "self"` it reads the target element's range instead, so the same
band works on a horizontal gallery, a carousel, a kanban column, a modal list,
or a chat panel.

## Where the transform goes

Set the instance on the element that scrolls.

```html
<div class="gallery" id="gallery">
  <div class="track">
    <article>One</article>
    <article>Two</article>
    <article>Three</article>
  </div>
</div>
```

```css
.gallery {
  display: flex;
  overflow-x: auto;
  overscroll-behavior-x: contain;
}
```

```ts
import { createBend } from "elastixbend";

const gallery = document.querySelector<HTMLElement>("#gallery")!;
const bend = createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
});
```

With the `transform` renderer, the band writes to the target itself. That is
the scroll container here, not the track inside it. This distinction is not
stylistic. A transform on the track contributes to the container's scrollable
overflow, so `scrollWidth` grows by exactly the pull distance and the edge
moves while the gesture is running. A transform on the container leaves its own
scroll range untouched.

The same rule holds on the vertical axis: bind to the panel with
`overflow-y: auto`, not to the list inside it.

## Who owns a gesture

A document-level band and a `scroller: "self"` band can live on the same page.
Each registered self-scroller claims the gestures that start inside it, even
when it is already at an edge where scroll chaining would otherwise hand the
event to the document. The nearest registered element wins, so nested galleries
do not pull two bands at once.

This is ownership of the visual band only. Native scrolling is untouched, and
no listener calls `preventDefault`.

## Reading the range

The geometry reads `scrollLeft` or `scrollTop` and the matching `scrollWidth`
or `scrollHeight` at creation, then invalidates the maximum on resize or
`ResizeObserver` events. It never writes scroll position. Layout reads are kept
out of the animation frame.

A container with no scroll range reports a limit of zero and never pulls. If
you build the content after creating the instance, call the exported geometry
utilities or recreate the instance once the list has settled.

## Recipes

See [Elastic horizontal gallery](/recipes/elastic-horizontal-gallery) for a
complete example, and [Limitations](/guide/limitations) for the CSS behaviour
that still belongs to the page.
