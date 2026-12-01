import { createGeometry } from "./geometry";
import { isSettled, stepSpring } from "./kernels/spring";
import { clampToEdge, pullLimit as computePullLimit } from "./kernels/resistance";
import { resolveOptions, type ResolvedOptions } from "./options";
import { createDragPreset } from "./presets/drag";
import { createEdgePreset } from "./presets/edge";
import { createSurfacePreset } from "./presets/surface";
import type { EdgeSide } from "./geometry";
import type { PresetHost, PresetModule } from "./presets/types";
import { createCssVarRenderer, createTransformRenderer, type Renderer } from "./renderers/index";
import { schedule, unschedule } from "./scheduler";
import { isScrollLocked } from "./scrollLock";
import { hasForeignScroller, hasScrollableAncestor, registerScroller } from "./scrollTree";
import type { BendInstance, BendOptions, BendState, Phase } from "./types";

type Mode = "idle" | "pull" | "spring";

/** The public snapshot is typed readonly; the engine needs to write it. */
type MutableState = { -readonly [K in keyof BendState]: BendState[K] };

type Listener = (state: BendState) => void;

/** The parts of an active engine the public instance delegates to. */
interface Engine {
  settle(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
}

/**
 * `createBend` keeps one shape for the whole life of the instance, even when
 * the media query flips. Subscribers and the snapshot object belong to the
 * public instance, so they survive an engine swap; only the engine's listeners,
 * scheduler task, preset, geometry, and renderer come and go.
 */
export function createBend(element: HTMLElement, options: BendOptions = {}): BendInstance {
  // Server rendering has no layout, no event target, and no frame clock. The
  // public shape still exists so a hook can hold it during hydration, but no
  // DOM API may be touched here. This check has to stay above `resolveOptions`
  // and above any module that reads `window` on first use.
  if (typeof window === "undefined" || typeof document === "undefined") {
    return createInertInstance();
  }

  const resolved = resolveOptions(options);
  const state: MutableState = { pull: 0, velocity: 0, phase: "idle", progress: 0, armed: false };
  const listeners = new Set<Listener>();

  let destroyed = false;
  let paused = false;
  let engine: Engine | null = null;

  const query = resolved.respectReducedMotion ? reducedMotionQuery() : null;

  const notify = (): void => {
    for (const listener of listeners) listener(state);
  };

  function sync(): void {
    if (destroyed) return;

    const inert = query !== null && query.matches;
    if (inert && engine) {
      // Tearing down the engine restores the target's styles and clears the
      // scheduler. It does not clear `listeners`, which belong to the caller.
      engine.destroy();
      engine = null;
      notify();
      return;
    }

    if (!inert && !engine) {
      engine = createEngine(element, resolved, state, listeners, () => paused);
      return;
    }
  }

  const onPreferenceChange = (): void => sync();
  query?.addEventListener?.("change", onPreferenceChange);
  sync();

  return {
    state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    settle() {
      engine?.settle();
    },
    pause() {
      paused = true;
      engine?.pause();
    },
    resume() {
      paused = false;
      engine?.resume();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      query?.removeEventListener?.("change", onPreferenceChange);
      engine?.destroy();
      engine = null;
      listeners.clear();
    },
  };
}

/** Builds the running effect. Nothing here knows about reduced motion. */
function createEngine(
  element: HTMLElement,
  resolved: ResolvedOptions,
  state: MutableState,
  listeners: Set<Listener>,
  isPaused: () => boolean,
): Engine {
  const axis = resolved.axis;
  const geometry = createGeometry(axis, resolved.scroller === "self" ? element : null);
  const unregisterScroller = resolved.scroller === "self" ? registerScroller(element) : () => {};

  if (resolved.render === "transform") {
    warnContractViolations(element, resolved);
  }
  if (resolved.preset === "drag" && resolved.debug && !resolved.autoTouchAction) {
    warnMissingTouchAction(element);
  }

  // Opt-in only. The default stays with the page, so the original contract is
  // untouched for existing users. Store the inline value, not the computed one,
  // so destroy restores exactly what the author wrote.
  const previousTouchAction = element.style.touchAction;
  if (resolved.preset === "drag" && resolved.autoTouchAction) {
    element.style.touchAction = "none";
  }

  const renderer: Renderer =
    resolved.render === "transform"
      ? createTransformRenderer(element, axis)
      : createCssVarRenderer(element);

  let destroyed = false;
  let mode: Mode = "idle";
  let springTarget = 0;
  let pull = 0;
  let velocity = 0;
  let phase: Phase = "idle";

  const limitForViewport = (): number =>
    computePullLimit(
      resolved.max.px,
      resolved.max.ratio,
      axis === "y" ? window.innerHeight : window.innerWidth,
    );

  /**
   * The ceiling each preset can actually reach. `drag` is capped by the size
   * of its target as well as by the viewport, so a ratio threshold has to use
   * the smaller number to mean what a reader expects.
   */
  const ceilingForThreshold = (): number => {
    const viewportLimit = limitForViewport();
    if (resolved.preset !== "drag") return viewportLimit;
    const size = axis === "y" ? element.clientHeight : element.clientWidth;
    return Math.max(0, Math.min(viewportLimit, size * resolved.dragMaxRatio));
  };

  let armed = false;

  const merge = (): BendState => {
    state.pull = pull;
    state.velocity = velocity;
    state.phase = phase;
    const limit = ceilingForThreshold();
    state.progress = limit > 0 ? Math.min(1, Math.abs(pull) / limit) : 0;
    state.armed = armed;
    return state;
  };

  /** Arm on the distance threshold and disarm if the gesture comes back. */
  function updateArm(): void {
    const ratio = resolved.threshold.ratio;
    if (ratio === null) return;
    const crossed = Math.abs(pull) >= ratio * ceilingForThreshold();
    if (crossed && !armed) {
      armed = true;
      resolved.onArm?.({ ...merge() });
    } else if (!crossed && armed) {
      armed = false;
    }
  }

  const notify = (): void => {
    updateArm();
    const snapshot = merge();
    for (const listener of listeners) listener(snapshot);
  };

  const host: PresetHost = {
    options: resolved,
    axis,
    geometry,
    get viewport() {
      return { width: window.innerWidth, height: window.innerHeight };
    },
    get pull() {
      return pull;
    },
    pullLimit: limitForViewport,
    clampPull(value: number, edge: EdgeSide) {
      return clampToEdge(value, limitForViewport(), edge);
    },
    setPull(value: number) {
      pull = value;
      velocity = 0;
      mode = "pull";
      phase = "pulling";
    },
    release(carried: number) {
      velocity = carried;
      updateArm();
      const velocityArmed =
        resolved.threshold.velocity !== null && Math.abs(carried) >= resolved.threshold.velocity;
      if (velocityArmed && !armed) {
        armed = true;
        resolved.onArm?.({ ...merge() });
      }

      // The release callback gets a copy: the live snapshot is reused every
      // frame, so handing it out here would flip `armed` a frame later.
      if (armed) {
        resolved.onRelease?.({ ...merge() });
        armed = false;
        state.armed = false;
      }

      springTarget = 0;
      mode = "spring";
      phase = "settling";
      host.requestFrame();
    },
    springTo(target: number) {
      springTarget = target;
      mode = "spring";
      phase = "settling";
    },
    snapToRest() {
      armed = false;
      if (pull === 0 && velocity === 0) return;
      pull = 0;
      velocity = 0;
      mode = "idle";
      phase = "idle";
      renderer.write(0, false);
      notify();
    },
    requestFrame() {
      schedule(tick);
    },
    isBlocked(origin: EventTarget | null) {
      if (isPaused()) return true;
      if (isScrollLocked()) return true;
      if (origin instanceof Element && resolved.ignore?.(origin) === true) return true;
      return false;
    },
    isNested(origin: EventTarget | null, targetAxis, delta) {
      // A registered self-scrolling band owns its gestures even at an edge,
      // where the old ancestor check alone would hand them to this instance.
      if (hasForeignScroller(origin, element)) return true;
      return hasScrollableAncestor(origin, targetAxis, delta);
    },
  };

  const preset: PresetModule = createPreset(resolved.preset);

  function createPreset(name: ResolvedOptions["preset"]): PresetModule {
    if (name === "surface") return createSurfacePreset(host);
    if (name === "drag") return createDragPreset(host, element);
    return createEdgePreset(host);
  }

  function tick(dt: number): boolean {
    if (destroyed || isPaused()) return false;

    // The preset drives the machine: it may call `setPull` (mode "pull") or
    // `release`/`springTo` (mode "spring") from inside this frame.
    preset.frame(dt);

    if (mode === "spring") {
      const spring = { pull, velocity };
      stepSpring(spring, springTarget, resolved.spring, dt);
      pull = spring.pull;
      velocity = spring.velocity;

      if (isSettled(spring, springTarget)) {
        pull = springTarget;
        velocity = 0;

        // Only a zero target means rest. A non-zero target is a sustained lean
        // (`surface`) or a pin that a preset still owns: stopping the loop here
        // would strand the content at that offset, because the preset only gets
        // to retire the lean from inside a frame.
        if (springTarget === 0) {
          mode = "idle";
          phase = "idle";
          renderer.write(0, false);
          notify();
          return false;
        }
      }
    }

    if (mode === "idle") {
      phase = "idle";
      renderer.write(0, false);
      return false;
    }

    // `surface` holds a lean for the length of the gesture, so an engaged preset
    // is still "pulling" even though the spring is chasing a moving target.
    phase = mode === "pull" || preset.isEngaged() ? "pulling" : "settling";
    renderer.write(pull, mode === "pull" || preset.isEngaged());
    notify();
    return true;
  }

  return {
    settle() {
      if (mode === "idle") return;
      host.release(velocity);
    },
    pause() {
      unschedule(tick);
      host.snapToRest();
    },
    resume() {},
    destroy() {
      if (destroyed) return;
      destroyed = true;
      unschedule(tick);
      preset.destroy();
      geometry.destroy();
      renderer.destroy();
      unregisterScroller();
      if (resolved.preset === "drag" && resolved.autoTouchAction) {
        element.style.touchAction = previousTouchAction;
      }
      pull = 0;
      velocity = 0;
      armed = false;
      mode = "idle";
      phase = "idle";
      state.pull = 0;
      state.velocity = 0;
      state.phase = "idle";
      state.progress = 0;
      state.armed = false;
    },
  };
}

/**
 * The server-side shape. It is deliberately not an engine with no work: an
 * engine would still read `window.innerHeight`, `matchMedia`, or computed style
 * the moment it was created. Nothing here touches the DOM.
 */
function createInertInstance(): BendInstance {
  const state: BendState = {
    pull: 0,
    velocity: 0,
    phase: "idle",
    progress: 0,
    armed: false,
  };
  return {
    state,
    subscribe(listener) {
      void listener;
      return () => {};
    },
    settle() {},
    pause() {},
    resume() {},
    destroy() {},
  };
}

function reducedMotionQuery(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  return window.matchMedia("(prefers-reduced-motion: reduce)");
}

/**
 * `drag` follows a pointer, and on touch hardware the browser claims that
 * gesture for scrolling unless the element says otherwise. The library may not
 * set `touch-action` itself (C3), so the one thing it can do is say so loudly
 * instead of leaving the consumer with an effect that works with a mouse and
 * dies on a phone.
 */
function warnMissingTouchAction(element: HTMLElement): void {
  const value = getComputedStyle(element).touchAction;
  if (value === "none" || value === "pan-x" || value === "pan-y") return;
  console.warn(
    `[elastixbend] ${describeElement(element)}: \`preset: "drag"\` with ` +
      `\`touch-action: ${value}\`. Touch drags will be taken by the browser. ` +
      "Set `touch-action: none` in CSS or pass `autoTouchAction: true`.",
  );
}

/** A short, human-readable target name for dev warnings. */
function describeElement(element: Element): string {
  const id = element.id ? `#${element.id}` : "";
  const first = typeof element.className === "string" ? element.className.split(" ")[0] : "";
  return `${element.tagName.toLowerCase()}${id}${first ? `.${first}` : ""}`;
}

/**
 * Two documented consequences of rendering with `transform` on the target:
 * it takes over the property, and it turns the target into a containing block
 * so `position: fixed` descendants move with it. Both are silent failures, so
 * they are surfaced once when `debug` is on.
 */
function warnContractViolations(element: HTMLElement, options: ResolvedOptions): void {
  if (!options.debug) return;

  const computed = getComputedStyle(element).transform;
  // jsdom reports an empty string where browsers report "none".
  if (computed !== "none" && computed !== "") {
    console.warn(
      `[elastixbend] ${describeElement(element)} already has transform ${computed}; ` +
        'the `transform` renderer takes it over. Use `render: "cssVar"` to compose.',
    );
  }

  const candidates = element.querySelectorAll<HTMLElement>("*");
  const scan = Math.min(candidates.length, 600);
  for (let index = 0; index < scan; index += 1) {
    const node = candidates[index];
    if (!node) continue;
    if (getComputedStyle(node).position === "fixed") {
      const covered = candidates.length > scan ? ` (${scan}/${candidates.length} checked)` : "";
      console.warn(
        `[elastixbend] ${describeElement(node)} is fixed inside ${describeElement(element)}; ` +
          `a transformed ancestor becomes its containing block.${covered} ` +
          'Move it out or use `render: "cssVar"`.',
      );
      return;
    }
  }
}
