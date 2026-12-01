---
description: Add elastixbend to a Next.js App Router page with a correct client boundary.
---

# Next.js App Router

Keep the server component free of the binding. `<Bend>` uses `useRef` and
`useEffect`, so it lives in a client component. The server renders only its
wrapper `<div>`, which hydrates without a mismatch.

## Code

```tsx
// app/page.tsx, server component
import { Stage } from "./stage";

export default function Page() {
  return (
    <main>
      <h1>Elastic stage</h1>
      <Stage />
    </main>
  );
}
```

```tsx
// app/stage.tsx, client component
"use client";

import { Bend, useBendPhase } from "elastixbend/react";

export function Stage() {
  return (
    <Bend preset="edge" className="stage">
      <Content />
    </Bend>
  );
}

function Content() {
  return <span data-phase={useBendPhase()}>Scroll to the edge</span>;
}
```

`useBendPhase` re-renders only when the phase changes. For the pull itself, use
`useBendRef` inside a frame callback and keep it out of React state.

## Options and remounting

Options are read once, on mount. Give `<Bend>` a `key` when a breakpoint or a
user setting changes the configuration:

```tsx
<Bend key={preset} preset={preset} />
```

## Verified

Two tests cover this boundary:

- A Node-environment test calls `renderToString` on `<Bend>` and checks that
  the wrapper and children render without a transform or a browser API.
- A jsdom test mounts `<Bend>` under `StrictMode`, sends a wheel event, and
  checks that children hold a live instance whose pull changes. It also checks
  that unmount restores the target styles.

The full explanation is in the [React guide](/guide/react#ssr).

## Next

- [React without re-renders](/how-to/react-without-re-renders)
- [Limitations](/guide/limitations)
