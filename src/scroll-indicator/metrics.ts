import { clamp } from "../constants";
import { edgeAt, type EdgeSide } from "../geometry";

export interface ScrollIndicatorMetricsInput {
  /** Current scroll offset on the axis, in CSS pixels. */
  offset: number;
  /** Maximum scroll offset. `0` means the content fits and nothing is shown. */
  limit: number;
  /** Visible size on the axis, in CSS pixels. */
  clientSize: number;
  /** Total content size on the axis, in CSS pixels. */
  scrollSize: number;
  /** Smoothed stretch multiplier for the thumb. `1` is unstretched. */
  stretch: number;
  /** Desired dot offset from the thumb centre, as a fraction of the inner track length. */
  dotOffset: number;
  /** Dot diameter as a fraction of the inner track length. Used to keep the dot inside the thumb. */
  dotDiameterFrac?: number;
  /** Shortest thumb the eye can still read, as a fraction of the inner track length. */
  minThumbLengthFrac?: number;
}

export interface ScrollIndicatorMetrics {
  /** False when there is nothing to scroll. The indicator must not be shown. */
  readonly visible: boolean;
  /** Scroll progress, clamped to `0..1`. */
  readonly progress: number;
  /** Thumb start as a fraction of the inner track length. May leave `0..1` when stretched at an edge. */
  readonly thumbStartFrac: number;
  /** Thumb length as a fraction of the inner track length, stretch applied. */
  readonly thumbLengthFrac: number;
  /** Thumb centre as a fraction of the inner track length. Stretch is anchored here. */
  readonly thumbCenterFrac: number;
  /** Dot offset from the thumb centre, clamped so the dot stays inside the stretched thumb. */
  readonly dotOffsetFrac: number;
  /** How much the dot itself squashes along the axis while the thumb stretches. */
  readonly dotSquash: number;
  /** Effective stretch after the length clamp. */
  readonly stretch: number;
  readonly edge: EdgeSide | null;
}

/**
 * Saturating speed scale: `0` at rest, approaching `1` for a fast fling.
 * Exponential rather than linear so a normal scroll already stretches the
 * pill a little and a violent one saturates instead of exploding it.
 */
export function scrollVelocityNorm(velocity: number, scale = 650): number {
  if (!Number.isFinite(velocity) || scale <= 0) return 0;
  return 1 - Math.exp(-Math.abs(velocity) / scale);
}

/**
 * Where the thumb and its dot belong for one frame.
 *
 * The thumb length is the visible fraction of the content
 * (`clientSize / scrollSize`), with a floor so a very long page still gets a
 * thumb the eye can follow. Its centre travels the remaining track in step
 * with `offset / limit`. Stretch multiplies the length around that centre, so
 * stretching never moves the reported progress — the pill grows in place and
 * only its ends travel. At an edge the centre sits half a thumb from the end,
 * so a stretched thumb extends past the track; that overflow is the cue, and
 * the track renders it visible rather than clipping it.
 *
 * The dot is clamped inside the stretched thumb after its radius is
 * subtracted, so no velocity can push it out of the pill.
 */
export function computeScrollIndicatorMetrics(
  input: ScrollIndicatorMetricsInput,
): ScrollIndicatorMetrics {
  const { offset, limit, clientSize, scrollSize } = input;
  const edge = edgeAt(offset, limit);

  if (limit <= 0 || scrollSize <= 0 || clientSize <= 0) {
    return {
      visible: false,
      progress: 0,
      thumbStartFrac: 0,
      thumbLengthFrac: 1,
      thumbCenterFrac: 0.5,
      dotOffsetFrac: 0,
      dotSquash: 1,
      stretch: 1,
      edge,
    };
  }

  const progress = clamp(0, offset / limit, 1);
  const minLength = clamp(0, input.minThumbLengthFrac ?? 0, 1);
  const baseLength = Math.min(1, Math.max(minLength, clientSize / scrollSize));
  const center = baseLength / 2 + progress * (1 - baseLength);

  const requestedStretch = Math.max(1, input.stretch);
  const lengthFrac = Math.min(1, baseLength * requestedStretch);
  const stretch = baseLength > 0 ? lengthFrac / baseLength : 1;

  const dotDiameter = Math.max(0, input.dotDiameterFrac ?? 0);
  const maxDotOffset = Math.max(0, lengthFrac / 2 - dotDiameter / 2);
  const dotOffsetFrac = clamp(-maxDotOffset, input.dotOffset, maxDotOffset);

  return {
    visible: true,
    progress,
    thumbStartFrac: center - lengthFrac / 2,
    thumbLengthFrac: lengthFrac,
    thumbCenterFrac: center,
    dotOffsetFrac,
    dotSquash: clamp(1 / stretch, 0.55, 1),
    stretch,
    edge,
  };
}
