---
description: The debug entry point and what its overlay reports.
---

# Debug overlay

A small read-only panel that shows `pull`, `velocity`, and `phase` while you
develop. It lives in its own entry point, so importing the core never pulls it
into a production bundle.

```ts
import { createBend } from "elastixbend";

const bend = createBend(element, { preset: "edge" });

if (import.meta.env.DEV) {
  const { attachDebugOverlay } = await import("elastixbend/debug");
  const overlay = attachDebugOverlay(bend);

  // later
  overlay.destroy();
}
```

The dynamic import is the important part in a bundler: a production build never
needs to download the module. If your setup does not support conditional
imports, guard the call instead.

## API

```ts
function attachDebugOverlay(
  bend: BendInstance,
  options?: { container?: HTMLElement; label?: string },
): DebugOverlay;

interface DebugOverlay {
  destroy(): void;
}
```

| Option | Default | Meaning |
|---|---|---|
| `container` | `document.body` | Where the panel is appended |
| `label` | `"elastixbend"` | Text above the three values |

`destroy()` unsubscribes and removes the panel. Calling it on a server, or
without a DOM, is a no-op.

## What it does not do

The overlay reads the instance snapshot and writes its own DOM text. It never
reads or writes scroll position, never calls `preventDefault`, and never touches
the bent element's styles. The values are the same ones a `subscribe` listener
sees, so it cannot change the motion it is showing.

`velocity` is in pixels per second and updates only while the instance is
running. `phase` is `idle`, `pulling`, or `settling`.

## Next

- [Instance & state](/reference/instance)
- [Device measurement](/guide/device-measurement)
