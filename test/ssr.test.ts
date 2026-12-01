// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createBend } from "../src/core";

/**
 * This file runs without jsdom. Any accidental read of `window`, `document`,
 * `matchMedia`, or `getComputedStyle` at creation would throw here.
 */
describe("createBend on the server", () => {
  it("returns an inert instance without touching the DOM", () => {
    const bend = createBend({} as HTMLElement, { preset: "drag", threshold: { ratio: 0.5 } });

    expect(bend.state).toEqual({
      pull: 0,
      velocity: 0,
      phase: "idle",
      progress: 0,
      armed: false,
    });
  });

  it("keeps the whole instance contract usable", () => {
    const bend = createBend({} as HTMLElement);
    let calls = 0;
    const unsubscribe = bend.subscribe(() => {
      calls += 1;
    });

    expect(() => {
      bend.settle();
      bend.pause();
      bend.resume();
      unsubscribe();
      bend.destroy();
    }).not.toThrow();
    expect(calls).toBe(0);
  });

  it("accepts a real-looking element argument without reading it", () => {
    const element = { style: {}, addEventListener: () => {} } as unknown as HTMLElement;
    expect(() => createBend(element).destroy()).not.toThrow();
  });
});
