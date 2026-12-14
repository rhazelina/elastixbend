import { describe, expect, it } from "vitest";
import { computeScrollIndicatorMetrics, scrollVelocityNorm } from "../src/scroll-indicator/metrics";

const base = {
  offset: 0,
  limit: 2200,
  clientSize: 800,
  scrollSize: 3000,
  stretch: 1,
  dotOffset: 0,
};

describe("computeScrollIndicatorMetrics", () => {
  it("places the thumb at the start at progress zero", () => {
    const metrics = computeScrollIndicatorMetrics(base);
    expect(metrics.visible).toBe(true);
    expect(metrics.progress).toBe(0);
    expect(metrics.thumbLengthFrac).toBeCloseTo(800 / 3000);
    expect(metrics.thumbStartFrac).toBeCloseTo(0);
    expect(metrics.edge).toBe("start");
  });

  it("places the thumb at the end at full progress", () => {
    const metrics = computeScrollIndicatorMetrics({ ...base, offset: 2200 });
    expect(metrics.progress).toBe(1);
    expect(metrics.thumbStartFrac + metrics.thumbLengthFrac).toBeCloseTo(1);
    expect(metrics.edge).toBe("end");
  });

  it("interpolates the centre linearly with progress", () => {
    const metrics = computeScrollIndicatorMetrics({ ...base, offset: 1100 });
    expect(metrics.progress).toBeCloseTo(0.5);
    expect(metrics.thumbCenterFrac).toBeCloseTo(0.5);
    expect(metrics.edge).toBeNull();
  });

  it("is invisible when the content fits", () => {
    const metrics = computeScrollIndicatorMetrics({ ...base, limit: 0, offset: 0 });
    expect(metrics.visible).toBe(false);
    expect(metrics.progress).toBe(0);
  });

  it("clamps progress for out-of-range offsets", () => {
    expect(computeScrollIndicatorMetrics({ ...base, offset: -50 }).progress).toBe(0);
    expect(computeScrollIndicatorMetrics({ ...base, offset: 99999 }).progress).toBe(1);
  });

  it("stretches around the centre without moving it", () => {
    const still = computeScrollIndicatorMetrics({ ...base, offset: 1100 });
    const stretched = computeScrollIndicatorMetrics({ ...base, offset: 1100, stretch: 1.4 });
    expect(stretched.thumbCenterFrac).toBeCloseTo(still.thumbCenterFrac);
    expect(stretched.thumbLengthFrac).toBeCloseTo(still.thumbLengthFrac * 1.4);
    expect(stretched.thumbStartFrac).toBeLessThan(still.thumbStartFrac);
  });

  it("clamps the stretched length to the track", () => {
    const metrics = computeScrollIndicatorMetrics({ ...base, offset: 1100, stretch: 99 });
    expect(metrics.thumbLengthFrac).toBe(1);
    expect(metrics.stretch).toBeLessThan(99);
    expect(metrics.thumbCenterFrac).toBeCloseTo(0.5);
  });

  it("honours a minimum readable thumb length", () => {
    const metrics = computeScrollIndicatorMetrics({
      offset: 0,
      limit: 999200,
      clientSize: 800,
      scrollSize: 1000000,
      stretch: 1,
      dotOffset: 0,
      minThumbLengthFrac: 0.05,
    });
    expect(metrics.thumbLengthFrac).toBeCloseTo(0.05);
  });

  it("keeps the dot inside the stretched thumb", () => {
    const metrics = computeScrollIndicatorMetrics({
      ...base,
      offset: 1100,
      stretch: 1.5,
      dotOffset: 10,
      dotDiameterFrac: 0.02,
    });
    const maxOffset = metrics.thumbLengthFrac / 2 - 0.01;
    expect(metrics.dotOffsetFrac).toBeCloseTo(maxOffset);
  });

  it("squashes the dot as the thumb stretches", () => {
    const metrics = computeScrollIndicatorMetrics({ ...base, stretch: 2 });
    expect(metrics.dotSquash).toBeLessThan(1);
    expect(metrics.dotSquash).toBeGreaterThanOrEqual(0.55);
  });

  it("reports no stretch effect at rest", () => {
    const metrics = computeScrollIndicatorMetrics(base);
    expect(metrics.stretch).toBe(1);
    expect(metrics.dotSquash).toBe(1);
    expect(metrics.dotOffsetFrac).toBe(0);
  });
});

describe("scrollVelocityNorm", () => {
  it("is zero at rest and saturates for a fling", () => {
    expect(scrollVelocityNorm(0)).toBe(0);
    expect(scrollVelocityNorm(650)).toBeCloseTo(1 - Math.exp(-1));
    expect(scrollVelocityNorm(100000)).toBeCloseTo(1);
    expect(scrollVelocityNorm(-650)).toBeCloseTo(scrollVelocityNorm(650));
  });

  it("guards non-finite input", () => {
    expect(scrollVelocityNorm(Number.NaN)).toBe(0);
    expect(scrollVelocityNorm(100, 0)).toBe(0);
  });
});
