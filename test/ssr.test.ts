// @vitest-environment node
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createBend } from "../src/core";
import { Bend, type BendProps } from "../src/react";
import { attachDebugOverlay } from "../src/debug";
import { attachScrollIndicator } from "../src/scroll-indicator";
import type { BendInstance } from "../src/types";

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

  it("returns a no-op debug overlay without a DOM", () => {
    const overlay = attachDebugOverlay({} as BendInstance);
    expect(() => overlay.destroy()).not.toThrow();
  });

  it("returns an inert scroll indicator without a DOM", () => {
    const indicator = attachScrollIndicator();
    expect(() => {
      indicator.refresh();
      indicator.destroy();
    }).not.toThrow();
  });

  it("renders the React wrapper without touching a browser API", () => {
    const html = renderToString(
      createElement(
        Bend,
        { className: "stage" } as unknown as BendProps,
        createElement("span", null, "child"),
      ),
    );
    expect(html).toContain('class="stage"');
    expect(html).toContain("child");
    expect(html).not.toContain("transform");
  });
});
