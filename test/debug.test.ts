import { afterEach, describe, expect, it } from "vitest";
import { attachDebugOverlay } from "../src/debug";
import type { BendInstance, BendState } from "../src/types";

type MutableState = { -readonly [K in keyof BendState]: BendState[K] };

function fakeBend(): {
  bend: BendInstance;
  state: MutableState;
  emit(): void;
  subscriptions(): number;
} {
  const state: MutableState = {
    pull: 0,
    velocity: 0,
    phase: "idle",
    progress: 0,
    armed: false,
  };
  let listener: ((value: BendState) => void) | null = null;
  const bend = {
    state,
    subscribe(fn: (value: BendState) => void) {
      listener = fn;
      return () => {
        listener = null;
      };
    },
    settle() {},
    pause() {},
    resume() {},
    destroy() {},
  } as BendInstance;

  return {
    bend,
    state,
    emit() {
      listener?.(state);
    },
    subscriptions() {
      return listener === null ? 0 : 1;
    },
  };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("attachDebugOverlay", () => {
  it("mounts a read-only panel with the three live fields", () => {
    const { bend } = fakeBend();
    const overlay = attachDebugOverlay(bend);

    const panel = document.querySelector<HTMLElement>("[data-elastixbend-debug]");
    expect(panel).not.toBeNull();
    expect(panel?.textContent).toContain("pull:");
    expect(panel?.textContent).toContain("velocity:");
    expect(panel?.textContent).toContain("phase:");
    expect(panel?.style.pointerEvents).toBe("none");

    overlay.destroy();
  });

  it("updates from the instance snapshot", () => {
    const { bend, state, emit } = fakeBend();
    const overlay = attachDebugOverlay(bend);
    const panel = document.querySelector<HTMLElement>("[data-elastixbend-debug]")!;

    state.pull = 12.3;
    state.velocity = 45;
    state.phase = "pulling";
    emit();

    expect(panel.textContent).toContain("12.30");
    expect(panel.textContent).toContain("45");
    expect(panel.textContent).toContain("pulling");

    overlay.destroy();
  });

  it("unsubscribes and removes the panel on destroy", () => {
    const source = fakeBend();
    const overlay = attachDebugOverlay(source.bend);
    expect(source.subscriptions()).toBe(1);

    overlay.destroy();

    expect(source.subscriptions()).toBe(0);
    expect(document.querySelector("[data-elastixbend-debug]")).toBeNull();
  });

  it("accepts a custom container and label", () => {
    const container = document.createElement("aside");
    document.body.append(container);
    const { bend } = fakeBend();

    const overlay = attachDebugOverlay(bend, { container, label: "my bend" });
    expect(container.querySelector("[data-elastixbend-debug]")?.textContent).toContain("my bend");

    overlay.destroy();
  });
});
