---
description: Cases where elastixbend deliberately does nothing because behaviour belongs to the browser or stylesheet.
---

# Limitations

Some behaviour belongs to the browser or the stylesheet. This page collects the
cases where `elastixbend` deliberately does nothing.

## Fixed descendants move with the band

The `transform` renderer writes a transform on the target. A transformed
ancestor becomes the containing block for `position: fixed` descendants, so a
navbar or a floating button inside the target shifts with the band. This is CSS
behaviour, not something the library can compensate for without moving your
elements around.

Three fixes work:

1. Put fixed elements outside the transformed target, as a sibling.
2. Use `position: sticky` inside a naturally scrolling parent.
3. Use `render: "cssVar"` and apply `--bend-pull` to the one element you want to
   move, leaving the rest of the subtree out of the transform.

With `debug: true`, a fixed descendant is reported once at creation. The scan
is capped and skips large document roots, so treat it as a hint rather than a
guarantee.

## Native pull to refresh

On mobile Chrome and Safari, a downward pull at the top of the page can trigger
the browser's own refresh gesture. The library never calls `preventDefault`, so
it does not suppress that. If your app owns the refresh action, contain the
native behaviour in CSS:

```css
html {
  overscroll-behavior-y: contain;
}
```

Then use a `threshold` on the `edge` preset to drive your own refresh state.
See [Pull to refresh](/recipes/pull-to-refresh).

## Nested drag targets

The ownership registry covers wheel and touch gestures on self-scrolling bands.
Two `drag` instances on nested elements are not reconciled: both see the same
pointer. Avoid nesting drag targets, or pass `ignore` on the outer instance.

## Smooth-scroll libraries

There is no Lenis or Locomotive adapter. `surface` reads native scroll velocity
and `edge` reads native scroll position, so neither writes to the same state a
smooth-scroll library animates. Combining `edge` with a smooth-scroll library on
the same document gives both libraries the same gesture and two ideas of where
the edge is. Use `surface` for the document, or bind `edge` to a local scroller
with `scroller: "self"`. See
[Smooth-scroll coexistence](/recipes/smooth-scroll-coexistence).

## Change of options

Options are read once. There is no `setOptions`. Destroy and recreate the
instance to change the spring, the axis, or the preset. The React binding keeps
the same rule: pass a new `key` to `<Bend>` when options change.

## Environment support

The effect needs `requestAnimationFrame`, `matchMedia`, and modern CSS. CommonJS
and pre-2020 browsers are not targets. Importing on a server is safe, and
`createBend` there returns an inert instance with an idle state. The effect only
starts once the call has a browser element to bind to.
