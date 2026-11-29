import type { Axis } from "./types";

export interface Geometry {
  /** Document scroll offset on the instance's axis. Reading it does not force layout. */
  readonly offset: number;
  /** Maximum scroll offset on the instance's axis. Cached until something invalidates it. */
  readonly limit: number;
  /** Re-measure now, then notify watchers. */
  refresh(): void;
  /** Subscribe to limit changes. Returns an unsubscribe function. */
  watch(onChange: () => void): () => void;
  destroy(): void;
}

export type EdgeSide = "start" | "end";

/**
 * Which document edge the offset sits on, if any.
 *
 * The one-pixel tolerance absorbs the fractional scroll offsets produced by
 * display scaling and browser zoom.
 */
export function edgeAt(offset: number, limit: number, tolerance = 1): EdgeSide | null {
  if (offset <= tolerance) return "start";
  if (offset >= limit - tolerance) return "end";
  return null;
}

function scrollRoot(): Element {
  return document.scrollingElement ?? document.documentElement;
}

/**
 * Layout reads are expensive and must never happen inside a frame tick, so the
 * limit is measured once and invalidated by observers instead of polled.
 *
 * The observers belong to the geometry, not to whoever happens to be watching,
 * so a watcher that triggers a re-measure can never re-enter itself: `refresh`
 * only runs the subscriber list after the new limit is already stored.
 *
 * The axis is fixed at creation for the same reason the options are: a
 * horizontal page and a vertical page measure different scroll ranges, and one
 * geometry cannot report both without a second layout read per watcher.
 *
 * `scroller` selects what to measure. Null means the document, which is the
 * default and keeps `createGeometry(axis)` behaving exactly as before. Passing
 * an element reads that element's own scroll range, which is what
 * `scroller: "self"` needs for a gallery or a kanban column.
 */
export function createGeometry(axis: Axis = "y", scroller: HTMLElement | null = null): Geometry {
  const sizeKey = axis === "y" ? "scrollHeight" : "scrollWidth";
  const clientKey = axis === "y" ? "clientHeight" : "clientWidth";
  const positionKey = axis === "y" ? "scrollTop" : "scrollLeft";
  const root = scroller ?? scrollRoot();

  let limit = measureLimit();
  const watchers = new Set<() => void>();
  let observer: ResizeObserver | null = null;

  function measureLimit(): number {
    return Math.max(0, root[sizeKey] - root[clientKey]);
  }

  function refresh(): void {
    const next = measureLimit();
    if (next === limit) return;
    limit = next;
    for (const watcher of watchers) watcher();
  }

  const onViewport = (): void => refresh();
  window.addEventListener("resize", onViewport);
  window.visualViewport?.addEventListener("resize", onViewport);

  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => refresh());
    observer.observe(root);
  }

  return {
    get offset() {
      if (scroller) return scroller[positionKey];
      return axis === "y" ? window.scrollY : window.scrollX;
    },
    get limit() {
      return limit;
    },
    refresh,
    watch(onChange) {
      watchers.add(onChange);
      return () => {
        watchers.delete(onChange);
      };
    },
    destroy() {
      watchers.clear();
      observer?.disconnect();
      observer = null;
      window.removeEventListener("resize", onViewport);
      window.visualViewport?.removeEventListener("resize", onViewport);
    },
  };
}
