export type Axis = "x" | "y";

export type Phase = "idle" | "pulling" | "settling";

/**
 * `edge` pulls at document edges, `surface` leans behind scroll velocity, and
 * `drag` follows a pointer inside the target.
 *
 * `drag` needs `touch-action: none` on the target, set by the consumer. The
 * library never applies it (C3) and never cancels the pointer gesture (C1).
 */
export type PresetName = "edge" | "surface" | "drag";

export type DragTarget = "element";

export interface DragOptions {
  /** Ceiling for a single drag, as a fraction of the target's own size. */
  maxRatio?: number;
}

export type RenderKind = "transform" | "cssVar";

export interface SpringConfig {
  /** Restoring force, in s^-2. Higher is snappier. */
  stiffness: number;
  /** Energy loss, in s^-1. Critical damping is `2 * sqrt(stiffness * mass)`. */
  damping: number;
  /** Inertia. Defaults to 1. */
  mass?: number;
}

/**
 * Resistance as a plain number applies to every input class. The object form
 * lets wheel and touch differ, which they need to: a wheel notch and a finger
 * swipe cover very different distances per unit of effort.
 */
export interface ResistanceConfig {
  /** Wheel and trackpad. Defaults to `5`. */
  wheel?: number;
  /** Single-finger touch drags. Defaults to `3`. */
  touch?: number;
}

export type Resistance = number | ResistanceConfig;

/**
 * How a gesture distance becomes displacement.
 *
 * `linear` divides by resistance and stops there. `ease` divides, then
 * saturates toward the pull limit, so long gestures give diminishing returns
 * instead of pinning the band against the ceiling.
 */
export type Curve = "linear" | "ease";

export interface MaxPull {
  /** Absolute ceiling in CSS pixels. */
  px?: number;
  /** Ceiling as a fraction of the viewport, so phones do not get an oversized pull. */
  ratio?: number;
}

/**
 * When a gesture counts as crossed. `ratio` is a fraction of the pull ceiling,
 * so it stays meaningful across viewports. `velocity` is absolute px/s at
 * release, which catches a flick that never reached the distance threshold.
 * Leaving both out keeps the threshold feature off.
 */
export interface ThresholdConfig {
  ratio?: number;
  velocity?: number;
}

export interface BendOptions {
  /** `edge` pulls at document edges, `surface` leans behind velocity, `drag` follows a pointer. */
  preset?: PresetName;
  axis?: Axis;
  /**
   * The gesture is divided by this, so 3 means two thirds of the delta is
   * absorbed. A number applies to every input class; pass
   * `{ wheel, touch }` to tune them apart.
   */
  resistance?: Resistance;
  /** Shape applied after resistance. Defaults to `"linear"`. */
  curve?: Curve;
  max?: MaxPull;
  spring?: SpringConfig;
  render?: RenderKind;
  /** `surface` only, in seconds: pull = -velocity * lagFactor. */
  lagFactor?: number;
  /** `drag` only. Currently only `"element"`, which is also the default. */
  drag?: DragTarget;
  /** `drag` only: pull ceiling as a fraction of the target's height or width. */
  dragMaxRatio?: number;
  /**
   * `drag` only, default `false`. Set and restore `touch-action: none` on the
   * target for the lifetime of the instance. The default stays with the page.
   */
  autoTouchAction?: boolean;
  /**
   * What supplies the scroll range. `"document"` (the default) reads the page;
   * `"self"` reads the target's own range, for a gallery or a scrollable panel.
   */
  scroller?: "document" | "self";
  /** Crossing a threshold arms the gesture. Off by default. */
  threshold?: ThresholdConfig;
  /** Fired once when a gesture crosses `threshold`. */
  onArm?: (state: BendState) => void;
  /** Fired at gesture end with `armed` still set, before the spring returns. */
  onRelease?: (state: BendState) => void;
  /** Wheel and touch origins matching this are left alone. */
  ignore?: (element: Element) => boolean;
  /** `edge` only: how long after the last wheel event the pull is released, in ms. */
  releaseDelay?: number;
  /** When true (default) the effect is inert under `prefers-reduced-motion: reduce`. */
  respectReducedMotion?: boolean;
  /** Logs contract violations (existing transform, fixed descendants) once. */
  debug?: boolean;
}

export interface BendState {
  /** Current displacement in CSS pixels. Positive pulls down/right. */
  readonly pull: number;
  /** Pixels per second. */
  readonly velocity: number;
  readonly phase: Phase;
  /** Absolute pull as a fraction of the ceiling, clamped to `0..1`. */
  readonly progress: number;
  /** True while the current gesture is past `threshold`. */
  readonly armed: boolean;
}

export interface BendInstance {
  /**
   * Live snapshot. The object is reused across frames, so read the fields
   * instead of holding the object itself.
   */
  readonly state: BendState;
  subscribe(listener: (state: BendState) => void): () => void;
  /** Release now, springing back with the current velocity. */
  settle(): void;
  pause(): void;
  resume(): void;
  destroy(): void;
}
