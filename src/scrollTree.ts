import type { Axis } from "./types";

/**
 * Elements that advertise themselves as self-scrolling bands. A document-level
 * band must leave their gestures alone even when they are at an edge, because
 * scroll chaining would otherwise pull two bands at once.
 */
const selfScrollers = new Set<HTMLElement>();

/** Registers a `scroller: "self"` target and returns its cleanup function. */
export function registerScroller(element: HTMLElement): () => void {
  selfScrollers.add(element);
  return () => {
    selfScrollers.delete(element);
  };
}

/**
 * True when the gesture starts inside a self-scrolling band other than `own`.
 * The nearest registered scroller wins, so nested galleries do not fight.
 */
export function hasForeignScroller(origin: EventTarget | null, own: HTMLElement): boolean {
  if (!(origin instanceof Element)) return false;

  let node: Element | null = origin;
  while (node && node !== own) {
    if (selfScrollers.has(node as HTMLElement)) return true;
    node = node.parentElement;
  }
  return false;
}

/**
 * True when an ancestor between the event target and the root can still scroll
 * in the gesture direction. Those gestures belong to that scroller, not to us.
 *
 * The size check runs first because `scrollHeight` is a layout read (already
 * clean inside a passive wheel handler), while `getComputedStyle` forces a style
 * recalculation. Most ancestors have no scroll range, so the common case never
 * pays for the recalculation.
 */
export function hasScrollableAncestor(
  origin: EventTarget | null,
  axis: Axis,
  delta: number,
): boolean {
  if (!(origin instanceof Element)) return false;

  const sizeKey = axis === "y" ? "scrollHeight" : "scrollWidth";
  const clientKey = axis === "y" ? "clientHeight" : "clientWidth";
  const posKey = axis === "y" ? "scrollTop" : "scrollLeft";

  let node: Element | null = origin;
  while (node && node !== document.body && node !== document.documentElement) {
    const max = node[sizeKey] - node[clientKey];

    if (max > 1) {
      const style = getComputedStyle(node);
      const value = axis === "y" ? style.overflowY : style.overflowX;

      if (value === "auto" || value === "scroll") {
        const scrollPos = node[posKey];
        if (delta > 0 && scrollPos < max - 1) return true;
        if (delta < 0 && scrollPos > 1) return true;
      }
    }
    node = node.parentElement;
  }
  return false;
}
