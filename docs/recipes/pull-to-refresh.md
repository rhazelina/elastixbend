---
description: Drive a refresh spinner from an edge pull without cancelling the browser's scroll gesture.
---

# Pull to refresh

A custom refresh action triggered by a deliberate downward pull at the top of
the page. The band draws the movement; a threshold decides when to refresh.

## Code

```css
html {
  overscroll-behavior-y: contain;
}

.refresh-indicator {
  opacity: calc(var(--pull, 0) / 60);
  transform: translateY(calc(var(--pull, 0) * 0.5 - 20px));
}
```

```ts
import { createBend } from "elastixbend";

const indicator = document.querySelector<HTMLElement>("#indicator")!;

const bend = createBend(document.querySelector<HTMLElement>("#content")!, {
  preset: "edge",
  render: "cssVar",
  max: { px: 80, ratio: 0.1 },
  threshold: { ratio: 0.6 },
  onArm: () => indicator.classList.add("ready"),
  onRelease: (state) => {
    indicator.classList.remove("ready");
    if (!state.armed) return;
    indicator.textContent = "Refreshing";
    refresh().finally(() => {
      indicator.textContent = "";
    });
  },
});

bend.subscribe((state) => {
  indicator.style.setProperty("--pull", String(state.progress * 60));
});

function refresh(): Promise<void> {
  return fetch("/api/fresh").then(() => undefined);
}
```

`render: "cssVar"` leaves the content's own transforms alone and writes only
`--bend-pull`. The subscription uses `state.progress`, so the indicator scales
with the band rather than with the raw gesture distance.

## Why it works

`overscroll-behavior-y: contain` suppresses the browser's own refresh, which we
cannot do from JavaScript without cancelling a gesture. The threshold turns a
visual pull into an intent: `onArm` marks the ready state, and `onRelease` fires
only once with `state.armed` preserved in a copied snapshot.

Because the threshold `ratio` is relative to the band's reachable ceiling, the
same `0.6` works on a phone and on a desktop.

## Try it

<PlaygroundEmbed demo="edge" title="Pull-to-refresh threshold demo" />

Change a slider, then repeat the gesture. The code above uses the same options.

## Next

- [Threshold reference](/reference/options#threshold)
- [Limitations](/guide/limitations#native-pull-to-refresh)
