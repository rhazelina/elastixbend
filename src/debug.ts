import type { BendInstance } from "./types";

export interface DebugOverlayOptions {
  /** Where to mount the panel. Defaults to `document.body`. */
  container?: HTMLElement;
  /** Text shown above the values. Defaults to `elastixbend`. */
  label?: string;
}

export interface DebugOverlay {
  destroy(): void;
}

/**
 * A small read-only panel for development. It is a separate entry point, so
 * importing `createBend` never pulls this code into a production bundle.
 *
 * The overlay writes DOM text only. It never reads scroll position, never
 * changes styles on the bent element, and does not participate in the spring.
 */
export function attachDebugOverlay(
  bend: BendInstance,
  options: DebugOverlayOptions = {},
): DebugOverlay {
  // Safe to call during server rendering. Nothing is stored on the instance.
  if (typeof document === "undefined") return { destroy() {} };

  const panel = document.createElement("div");
  panel.setAttribute("data-elastixbend-debug", "");
  panel.setAttribute("role", "status");
  panel.setAttribute("aria-live", "off");
  panel.style.cssText =
    "position:fixed;right:12px;bottom:12px;z-index:2147483647;pointer-events:none;" +
    "padding:8px 10px;border:1px solid #d5cfc2;border-radius:6px;" +
    "background:rgba(244,241,234,.94);color:#17150f;" +
    'font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre;';
  panel.style.pointerEvents = "none";

  const heading = document.createElement("div");
  heading.textContent = options.label ?? "elastixbend";
  heading.style.opacity = "0.55";
  panel.append(heading);

  function field(name: string): HTMLElement {
    const row = document.createElement("div");
    const key = document.createElement("span");
    key.textContent = `${name}: `;
    key.style.opacity = "0.65";
    const value = document.createElement("b");
    value.textContent = "-";
    row.append(key, value);
    panel.append(row);
    return value;
  }

  const pull = field("pull");
  const velocity = field("velocity");
  const phase = field("phase");

  function paint(): void {
    const state = bend.state;
    pull.textContent = state.pull.toFixed(2);
    velocity.textContent = state.velocity.toFixed(0);
    phase.textContent = state.phase;
  }

  (options.container ?? document.body).append(panel);
  paint();
  const unsubscribe = bend.subscribe(paint);

  return {
    destroy() {
      unsubscribe();
      panel.remove();
    },
  };
}
