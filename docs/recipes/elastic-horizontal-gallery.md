---
description: Add an elastic edge to a horizontal gallery without changing its scroll width.
---

# Elastic horizontal gallery

A gallery that scrolls natively and stretches when the user reaches either end.
The band lives on the gallery itself, so it does not fight the page's vertical
band.

## Code

```html
<div class="gallery" id="gallery">
  <div class="track">
    <article>01</article>
    <article>02</article>
    <article>03</article>
    <article>04</article>
  </div>
</div>
```

```css
.gallery {
  display: flex;
  width: min(46rem, 88vw);
  overflow-x: auto;
  overscroll-behavior-x: contain;
}

.track {
  display: flex;
  width: max-content;
}

.track article {
  width: 22rem;
  flex: none;
}
```

```ts
import { createBend } from "elastixbend";

const gallery = document.querySelector<HTMLElement>("#gallery")!;

createBend(gallery, {
  preset: "edge",
  axis: "x",
  scroller: "self",
  resistance: { wheel: 4, touch: 2.5 },
});
```

## Why the target is the gallery

The transform renderer writes to the element you pass. Passing the gallery
means the viewport moves and its `scrollWidth` stays fixed. Passing the track
would add the pull distance to `scrollWidth`, moving the end edge while the
gesture is still running.

`overscroll-behavior-x: contain` stops the browser from chaining the gesture to
the page. Ownership is separate: a document-level band ignores gestures that
start inside this gallery, even when the gallery is at an edge.

## Try it

<PlaygroundEmbed demo="nested" title="Nested gallery demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [Scrolling containers](/guide/scrolling-containers)
- [Use a horizontal axis](/how-to/horizontal-scroll)
