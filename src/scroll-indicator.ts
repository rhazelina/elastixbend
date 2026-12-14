import { DEFAULT_SPRING, MAX_SURFACE_VELOCITY, SURFACE_HOLD, clamp } from "./constants";
import { createGeometry, edgeAt } from "./geometry";
import { createVelocityTracker, smooth } from "./input";
import { stepSpring } from "./kernels/spring";
import { schedule, unschedule } from "./scheduler";
import { createScrollPill, type ScrollPill } from "./scroll-indicator/pill";
import {
  computeScrollIndicatorMetrics,
  scrollVelocityNorm,
  type ScrollIndicatorMetrics,
} from "./scroll-indicator/metrics";
import type { Axis, BendInstance, SpringConfig } from "./types";

export interface ScrollIndicatorOptions {
  /** Element whose overflow is indicated. Absent means the document, in a fixed pill. */
  scroller?: HTMLElement;
  /** Which axis to indicate. Defaults to `"y"`. */
  axis?: Axis;
  /**
   * Optional bend instance on the same axis. While it pulls at an edge, the
   * pill stretches outward as a cue that the band is engaged. The indicator
   * works without one; it only loses that cue.
   */
  bend?: BendInstance;
  /** Extra thumb length at full scroll speed, as a fraction. `0` disables velocity stretch. */
  stretch?: number;
  /** How long the dot trails behind scroll velocity, in seconds. */
  dotLag?: number;
  /** How long the pill stays after scrolling stops, in ms. `null` keeps it always visible. */
  idleFadeMs?: number | null;
  /** Distance from the indicated edge, in CSS pixels. */
  inset?: number;
  /** Pill thickness across the axis, in CSS pixels. */
  thickness?: number;
  /** Spring for the stretch and the dot lag. Defaults to the bend spring. */
  spring?: SpringConfig;
  /** When true (default) stretch, dot lag, and fade are disabled under reduced motion. */
  respectReducedMotion?: boolean;
}

export interface ScrollIndicatorHandle {
  /** Re-measure sizes and repaint. Scroll reachability may have changed. */
  refresh(): void;
  destroy(): void;
}

export type { ScrollIndicatorMetrics };

const DEFAULT_IDLE_FADE_MS = 1200;
const DEFAULT_INSET = 10;
const DEFAULT_THICKNESS = 14;
const DEFAULT_STRETCH = 0.35;
const DEFAULT_DOT_LAG_SECONDS = 0.05;
const MIN_THUMB_PX = 28;

/** How far past an edge a bend pull can stretch the pill, relative to `stretch`. */
const EDGE_STRETCH_SHARE = 0.6;
/** Dot travel toward the pulled edge, as a fraction of the inner track. */
const EDGE_DOT_SHARE = 0.06;

interface SpringState {
  pull: number;
  velocity: number;
}

function settledNear(state: SpringState, target: number, pullEps: number, velocityEps: number): boolean {
  return Math.abs(state.pull - target) < pullEps && Math.abs(state.velocity) < velocityEps;
}

/**
 * Attach a transient elastic pill that mirrors scroll progress.
 *
 * This is a companion to the native scrollbar, never a replacement for one:
 * the pill only reads scroll position, writes transforms on its own DOM, and
 * fades away while the page is idle. It never writes scroll position, never
 * calls `preventDefault`, never hides or replaces the native scrollbar, and
 * captures no pointer or keyboard input — `pointer-events: none` lets every
 * gesture pass through to the page.
 *
 * Safe to call on the server: it returns an inert handle.
 */
export function attachScrollIndicator(options: ScrollIndicatorOptions = {}): ScrollIndicatorHandle {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return {
      refresh() {},
      destroy() {},
    };
  }

  const axis: Axis = options.axis ?? "y";
  const scroller = options.scroller ?? null;
  const bend = options.bend ?? null;
  const stretchOption = Math.max(0, options.stretch ?? DEFAULT_STRETCH);
  const dotLagSeconds = Math.max(0, options.dotLag ?? DEFAULT_DOT_LAG_SECONDS);
  const idleFadeMs = options.idleFadeMs === undefined ? DEFAULT_IDLE_FADE_MS : options.idleFadeMs;
  const inset = Math.max(0, options.inset ?? DEFAULT_INSET);
  const thickness = Math.max(4, options.thickness ?? DEFAULT_THICKNESS);
  const spring: Required<SpringConfig> = {
    stiffness: options.spring?.stiffness ?? DEFAULT_SPRING.stiffness,
    damping: options.spring?.damping ?? DEFAULT_SPRING.damping,
    mass: options.spring?.mass ?? DEFAULT_SPRING.mass,
  };
  const respectReducedMotion = options.respectReducedMotion ?? true;

  const geometry = createGeometry(axis, scroller);
  const pill: ScrollPill = createScrollPill(axis);
  const tracker = createVelocityTracker();

  // An element-mode pill is absolutely positioned inside the scroller and
  // translated by the scroll offset each frame, so it rides the visible edge
  // without contributing to the scroll range: its box stays inside the
  // visible rectangle, which is inside the content box. That needs the
  // scroller to be a positioned ancestor; a static one is promoted for the
  // instance's lifetime and restored on destroy.
  const previousPosition = scroller?.style.position ?? "";
  let restorePosition = false;
  if (scroller) {
    const computed = getComputedStyle(scroller).position;
    if (computed === "" || computed === "static") {
      scroller.style.position = "relative";
      restorePosition = true;
    }
    pill.root.style.position = "absolute";
    pill.root.style.top = "0";
    pill.root.style.left = "0";
    scroller.append(pill.root);
  } else {
    pill.root.style.position = "fixed";
    if (axis === "y") {
      pill.root.style.top = `${inset}px`;
      pill.root.style.right = `${inset}px`;
    } else {
      pill.root.style.bottom = `${inset}px`;
      pill.root.style.left = `${inset}px`;
    }
    document.body.append(pill.root);
  }

  const dotDiameterPx = Math.max(4, thickness - 8);

  let destroyed = false;
  let shown = false;
  let reducedMotion = false;
  let primed = false;
  let lastScrollAt = 0;
  let smoothedVelocity = 0;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;
  let crossSize = measureCross();
  let clientSize = 0;
  let scrollSize = 0;

  const stretchSpring: SpringState = { pull: 1, velocity: 0 };
  const dotSpring: SpringState = { pull: 0, velocity: 0 };

  function measureCross(): number {
    if (!scroller) return 0;
    return Math.max(0, axis === "y" ? scroller.clientWidth : scroller.clientHeight);
  }

  // Sizes are cached here, in this entry, and re-measured only on creation,
  // resize, and geometry changes. The core geometry stays unchanged so its
  // bundle does not grow; the frame tick below reads only the cached numbers
  // and the live scroll offset, which does not force layout.
  function measureSizes(): void {
    const root = scroller ?? document.scrollingElement ?? document.documentElement;
    if (axis === "y") {
      clientSize = Math.max(0, root.clientHeight);
      scrollSize = Math.max(0, root.scrollHeight);
    } else {
      clientSize = Math.max(0, root.clientWidth);
      scrollSize = Math.max(0, root.scrollWidth);
    }
  }

  function innerLengthPx(): number {
    return Math.max(0, clientSize - inset * 2 - 4);
  }

  function trackLengthPx(): number {
    return Math.max(0, clientSize - inset * 2);
  }

  function relayout(): void {
    measureSizes();
    crossSize = measureCross();
    pill.setSize(trackLengthPx(), thickness, dotDiameterPx);
  }

  function currentTargets(): { stretchTarget: number; dotTarget: number } {
    if (reducedMotion) return { stretchTarget: 1, dotTarget: 0 };

    const inner = innerLengthPx();
    const edge = edgeAt(geometry.offset, geometry.limit);
    const edgeBoost = bend && edge ? clamp(0, bend.state.progress, 1) : 0;

    const stretchTarget = Math.min(
      1.85,
      1 + stretchOption * scrollVelocityNorm(smoothedVelocity) + EDGE_STRETCH_SHARE * stretchOption * edgeBoost,
    );

    let dotTarget = inner > 0 ? clamp(-0.45, (-smoothedVelocity * dotLagSeconds) / inner, 0.45) : 0;
    if (edge === "start") dotTarget -= EDGE_DOT_SHARE * edgeBoost;
    if (edge === "end") dotTarget += EDGE_DOT_SHARE * edgeBoost;

    return { stretchTarget, dotTarget: clamp(-0.45, dotTarget, 0.45) };
  }

  function paintCurrent(): void {
    if (destroyed) return;
    const inner = innerLengthPx();
    const metrics = computeScrollIndicatorMetrics({
      offset: geometry.offset,
      limit: geometry.limit,
      clientSize,
      scrollSize,
      stretch: stretchSpring.pull,
      dotOffset: dotSpring.pull,
      dotDiameterFrac: inner > 0 ? dotDiameterPx / inner : 0,
      minThumbLengthFrac: inner > 0 ? Math.min(0.5, MIN_THUMB_PX / inner) : 0,
    });
    pill.paint(axis, metrics);

    if (scroller) {
      const otherOffset = axis === "y" ? scroller.scrollLeft : scroller.scrollTop;
      const x = axis === "y" ? otherOffset + crossSize - inset - thickness : geometry.offset + inset;
      const y = axis === "y" ? geometry.offset + inset : otherOffset + crossSize - inset - thickness;
      pill.place(x, y);
    }
  }

  function cancelHide(): void {
    if (hideTimer === null) return;
    clearTimeout(hideTimer);
    hideTimer = null;
  }

  function scheduleHide(): void {
    cancelHide();
    if (idleFadeMs === null) return;
    hideTimer = setTimeout(() => {
      hideTimer = null;
      hideNow();
    }, Math.max(0, idleFadeMs));
  }

  function hideNow(): void {
    if (!shown) return;
    shown = false;
    pill.hide(reducedMotion);
  }

  function show(): void {
    if (destroyed || geometry.limit <= 0) return;
    if (!shown) {
      shown = true;
      pill.show();
    }
    scheduleHide();
  }

  function tick(dt: number, now: number): boolean {
    if (destroyed) return false;

    // Once scrolling stops the velocity decays to rest, so the stretch and
    // dot targets return to neutral and their springs can settle. After that
    // the loop sleeps: nothing here polls.
    if (now - lastScrollAt > SURFACE_HOLD && primed) {
      const decay = dt > 0 ? 1 - Math.exp(-dt * 6) : 0.16;
      smoothedVelocity = smooth(smoothedVelocity, 0, decay);
      if (Math.abs(smoothedVelocity) < 1) smoothedVelocity = 0;
    }

    const { stretchTarget, dotTarget } = currentTargets();

    if (reducedMotion) {
      stretchSpring.pull = stretchTarget;
      stretchSpring.velocity = 0;
      dotSpring.pull = dotTarget;
      dotSpring.velocity = 0;
    } else {
      stepSpring(stretchSpring, stretchTarget, spring, dt);
      stepSpring(dotSpring, dotTarget, spring, dt);
    }

    paintCurrent();

    if (reducedMotion) return false;
    const settled =
      settledNear(stretchSpring, stretchTarget, 0.002, 0.02) &&
      settledNear(dotSpring, dotTarget, 0.0008, 0.004) &&
      Math.abs(smoothedVelocity) < 1;
    if (settled) {
      stretchSpring.pull = stretchTarget;
      stretchSpring.velocity = 0;
      dotSpring.pull = dotTarget;
      dotSpring.velocity = 0;
      paintCurrent();
    }
    return !settled;
  }

  function requestTick(): void {
    schedule(tick);
  }

  function onScroll(): void {
    if (destroyed) return;
    const now = performance.now();
    const raw = tracker.push(geometry.offset, now);
    lastScrollAt = now;

    if (!primed) {
      primed = true;
      show();
      requestTick();
      return;
    }

    // Anchor jumps are navigation, not a gesture: stretching on one would
    // read as a glitch, so the elastic targets drop to neutral for that frame.
    if (Math.abs(raw) > MAX_SURFACE_VELOCITY || !Number.isFinite(raw)) {
      smoothedVelocity = 0;
    } else {
      smoothedVelocity = smooth(smoothedVelocity, raw);
    }
    show();
    requestTick();
  }

  const onResize = (): void => {
    relayout();
    paintCurrent();
  };

  const detachGeometry = geometry.watch(() => {
    relayout();
    if (geometry.limit <= 0) {
      cancelHide();
      hideNow();
      pill.hide(true);
      shown = false;
    }
    paintCurrent();
  });

  const unsubscribeBend = bend
    ? bend.subscribe(() => {
        if (destroyed) return;
        // A pull at the edge produces no scroll event, so the bend is the
        // cue's trigger there. Idle schedules the same fade as scrolling.
        if (bend.state.phase !== "idle") show();
        else if (shown) scheduleHide();
        requestTick();
      })
    : null;

  const scrollTarget: Window | HTMLElement = scroller ?? window;
  scrollTarget.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  // An element can resize without the window moving, and without its scroll
  // limit changing (content and viewport growing together). Observe it
  // directly so the cached sizes and the pill length follow.
  const resizeObserver =
    scroller && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => {
          relayout();
          paintCurrent();
        })
      : null;
  resizeObserver?.observe(scroller!);

  const query =
    respectReducedMotion && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;

  function applyReducedMotion(): void {
    reducedMotion = query !== null && query.matches;
    if (reducedMotion) {
      // Neutral targets are enforced in tick; snap now so no frame animates.
      stretchSpring.pull = 1;
      stretchSpring.velocity = 0;
      dotSpring.pull = 0;
      dotSpring.velocity = 0;
    }
    pill.setTransitionEnabled(!reducedMotion);
    paintCurrent();
  }

  const onPreferenceChange = (): void => applyReducedMotion();
  query?.addEventListener?.("change", onPreferenceChange);
  applyReducedMotion();

  relayout();
  paintCurrent();

  return {
    refresh() {
      if (destroyed) return;
      geometry.refresh();
      relayout();
      if (geometry.limit <= 0) {
        cancelHide();
        pill.hide(true);
        shown = false;
      }
      paintCurrent();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelHide();
      scrollTarget.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      query?.removeEventListener?.("change", onPreferenceChange);
      unsubscribeBend?.();
      detachGeometry();
      unschedule(tick);
      geometry.destroy();
      pill.destroy();
      if (restorePosition && scroller) scroller.style.position = previousPosition;
    },
  };
}

export { computeScrollIndicatorMetrics, scrollVelocityNorm } from "./scroll-indicator/metrics";
export type { EdgeSide } from "./geometry";
