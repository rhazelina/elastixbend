import type { Axis } from "../types";
import type { ScrollIndicatorMetrics } from "./metrics";

/** Padding between the track edge and the thumb, in CSS pixels. */
const THUMB_INSET = 2;

export interface ScrollPill {
  readonly root: HTMLElement;
  readonly thumb: HTMLElement;
  readonly dot: HTMLElement;
  /** Size the track for the current viewport length. Call on creation and on resize only. */
  setSize(trackLengthPx: number, thicknessPx: number, dotDiameterPx: number): void;
  /** Write this frame's thumb and dot transforms. Transforms only; no layout is read here. */
  paint(axis: Axis, metrics: ScrollIndicatorMetrics): void;
  /** Move the whole pill. Used by the element mode, whose pill rides inside the scroller. */
  place(xPx: number, yPx: number): void;
  show(): void;
  hide(instant: boolean): void;
  /** Toggle the fade transition. Reduced motion turns it off so hiding is immediate. */
  setTransitionEnabled(enabled: boolean): void;
  destroy(): void;
}

function px(value: number): string {
  return `${value.toFixed(2)}px`;
}

/**
 * Builds track → thumb → dot.
 *
 * The pill is a visual companion only: `pointer-events: none` everywhere, no
 * focus, no handlers. The thumb's own box fills the inner track and its
 * length comes from a `scale` transform anchored at the start edge, so a
 * frame writes transforms and nothing else. The dot is counter-scaled by the
 * inverse of the thumb scale so it stays a circle of the size it was drawn at,
 * squashed only by the deliberate amount the metrics ask for.
 *
 * Colours come from CSS custom properties so a page can theme the pill from
 * its own stylesheet; the values here are fallbacks.
 */
export function createScrollPill(axis: Axis): ScrollPill {
  const root = document.createElement("div");
  root.setAttribute("data-elastixbend-scroll-indicator", "");
  root.setAttribute("data-axis", axis);
  root.setAttribute("aria-hidden", "true");
  root.style.cssText =
    "box-sizing:border-box;pointer-events:none;overflow:visible;border-radius:999px;" +
    "background:var(--bend-scrollbar-track, rgba(23,21,15,.16));" +
    "opacity:0;visibility:hidden;z-index:2147483647;transition:opacity 160ms ease;";

  const thumb = document.createElement("div");
  thumb.setAttribute("data-elastixbend-scroll-thumb", "");
  thumb.style.cssText =
    `position:absolute;inset:${THUMB_INSET}px;border-radius:999px;` +
    "background:var(--bend-scrollbar-thumb, rgba(23,21,15,.55));will-change:transform;";

  const dot = document.createElement("div");
  dot.setAttribute("data-elastixbend-scroll-dot", "");
  dot.style.cssText =
    "position:absolute;left:50%;top:50%;border-radius:50%;" +
    "background:var(--bend-scrollbar-dot, #f4f1ea);";

  thumb.append(dot);
  root.append(thumb);

  let innerLengthPx = 0;
  let transitionEnabled = true;
  let shown = false;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;

  const cancelHide = (): void => {
    if (hideTimer === null) return;
    clearTimeout(hideTimer);
    hideTimer = null;
  };

  return {
    root,
    thumb,
    dot,

    setSize(trackLengthPx, thicknessPx, dotDiameterPx) {
      const length = Math.max(0, trackLengthPx);
      const thickness = Math.max(0, thicknessPx);
      innerLengthPx = Math.max(0, length - THUMB_INSET * 2);
      if (axis === "y") {
        root.style.width = px(thickness);
        root.style.height = px(length);
      } else {
        root.style.width = px(length);
        root.style.height = px(thickness);
      }
      dot.style.width = px(dotDiameterPx);
      dot.style.height = px(dotDiameterPx);
    },

    paint(paintAxis, metrics) {
      const lengthFrac = Math.max(0.0001, metrics.thumbLengthFrac);
      const startPx = metrics.thumbStartFrac * innerLengthPx;
      const dotLocalPx = (metrics.dotOffsetFrac * innerLengthPx) / lengthFrac;
      const dotCounterScale = metrics.dotSquash / lengthFrac;

      if (paintAxis === "y") {
        thumb.style.transformOrigin = "50% 0";
        thumb.style.transform = `translate3d(0, ${px(startPx)}, 0) scaleY(${lengthFrac.toFixed(4)})`;
        dot.style.transform =
          `translate(-50%, -50%) translate3d(0, ${px(dotLocalPx)}, 0) ` +
          `scale(1, ${dotCounterScale.toFixed(4)})`;
      } else {
        thumb.style.transformOrigin = "0 50%";
        thumb.style.transform = `translate3d(${px(startPx)}, 0, 0) scaleX(${lengthFrac.toFixed(4)})`;
        dot.style.transform =
          `translate(-50%, -50%) translate3d(${px(dotLocalPx)}, 0, 0) ` +
          `scale(${dotCounterScale.toFixed(4)}, 1)`;
      }
    },

    place(xPx, yPx) {
      root.style.transform = `translate3d(${px(xPx)}, ${px(yPx)}, 0)`;
    },

    show() {
      cancelHide();
      shown = true;
      root.style.visibility = "visible";
      root.style.opacity = "1";
    },

    hide(instant) {
      shown = false;
      root.style.opacity = "0";
      cancelHide();
      if (instant || !transitionEnabled) {
        root.style.visibility = "hidden";
        return;
      }
      hideTimer = setTimeout(() => {
        hideTimer = null;
        if (!shown) root.style.visibility = "hidden";
      }, 180);
    },

    setTransitionEnabled(enabled) {
      transitionEnabled = enabled;
      root.style.transition = enabled ? "opacity 160ms ease" : "none";
    },

    destroy() {
      cancelHide();
      root.remove();
    },
  };
}
