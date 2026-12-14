import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { attachScrollIndicator, type ScrollIndicatorHandle } from "../src/scroll-indicator";
import { activeTaskCount, stopAllTasks } from "../src/scheduler";
import { createBend } from "../src/core";
import type { BendInstance } from "../src/types";

let scrollOffset = 0;

function setupScroll(offset: number, total = 3000, viewport = 800): void {
  scrollOffset = offset;
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: total,
  });
  Object.defineProperty(document.documentElement, "clientHeight", {
    configurable: true,
    value: viewport,
  });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: viewport });
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    get: () => scrollOffset,
  });
}

function scrollTo(offset: number): void {
  scrollOffset = offset;
  window.dispatchEvent(new Event("scroll"));
}

function frames(count = 1): void {
  for (let index = 0; index < count; index += 1) vi.advanceTimersByTime(16);
}

function pill(): HTMLElement {
  const found = document.querySelector<HTMLElement>("[data-elastixbend-scroll-indicator]");
  if (!found) throw new Error("scroll indicator pill is missing");
  return found;
}

let handle: ScrollIndicatorHandle | null = null;
let bend: BendInstance | null = null;

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance", "Date"],
  });
  setupScroll(0);
});

afterEach(() => {
  handle?.destroy();
  handle = null;
  bend?.destroy();
  bend = null;
  stopAllTasks();
  document.body.innerHTML = "";
  document.documentElement.style.scrollbarWidth = "";
  vi.useRealTimers();
});

describe("attachScrollIndicator on the document", () => {
  it("creates a transient, pointer-transparent, decorative pill", () => {
    handle = attachScrollIndicator();
    const root = pill();

    expect(root.style.pointerEvents).toBe("none");
    expect(root.style.opacity).toBe("0");
    expect(root.style.visibility).toBe("hidden");
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.getAttribute("role")).toBeNull();
    expect(root.tabIndex).toBe(-1);
    expect(root.querySelector("[data-elastixbend-scroll-thumb]")).not.toBeNull();
    expect(root.querySelector("[data-elastixbend-scroll-dot]")).not.toBeNull();
    expect(root.style.position).toBe("fixed");
  });

  it("shows on scroll, paints the thumb, and fades after the idle delay", () => {
    handle = attachScrollIndicator({ idleFadeMs: 1200 });

    scrollTo(600);
    const root = pill();
    expect(root.style.opacity).toBe("1");

    frames(3);
    const thumb = root.querySelector<HTMLElement>("[data-elastixbend-scroll-thumb]")!;
    expect(thumb.style.transform).toContain("scaleY");

    vi.advanceTimersByTime(1200);
    expect(root.style.opacity).toBe("0");
    vi.advanceTimersByTime(200);
    expect(root.style.visibility).toBe("hidden");
  });

  it("stops its frame loop once settled and faded", () => {
    handle = attachScrollIndicator({ idleFadeMs: 300 });

    scrollTo(400);
    scrollTo(900);
    frames(120);
    vi.advanceTimersByTime(1000);

    expect(activeTaskCount()).toBe(0);
    expect(pill().style.opacity).toBe("0");
  });

  it("stays hidden when the page does not scroll", () => {
    setupScroll(0, 500, 800);
    handle = attachScrollIndicator();

    window.dispatchEvent(new Event("scroll"));
    frames(3);

    expect(pill().style.opacity).toBe("0");
  });

  it("never touches the native scrollbar or scroll position", () => {
    handle = attachScrollIndicator();
    const before = document.documentElement.style.scrollbarWidth;

    scrollTo(500);
    frames(10);

    expect(document.documentElement.style.scrollbarWidth).toBe(before);
    expect(scrollOffset).toBe(500);

    handle.destroy();
    handle = null;
    expect(document.querySelector("[data-elastixbend-scroll-indicator]")).toBeNull();
    expect(document.documentElement.style.scrollbarWidth).toBe(before);
  });

  it("does not stretch under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduced-motion"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    }));

    handle = attachScrollIndicator();
    // Two samples far apart in space but close in time = high velocity.
    scrollTo(100);
    scrollTo(1500);
    frames(5);

    const thumb = pill().querySelector<HTMLElement>("[data-elastixbend-scroll-thumb]")!;
    // Unstretched length is client/scroll = 800/3000.
    expect(thumb.style.transform).toContain("scaleY(0.2667)");

    handle?.destroy();
    handle = null;
    vi.unstubAllGlobals();
  });

  it("shows as a cue while a linked bend pulls at the edge", () => {
    const stage = document.createElement("div");
    document.body.appendChild(stage);
    bend = createBend(stage, { preset: "edge", releaseDelay: 10_000 });
    handle = attachScrollIndicator({ bend });

    window.dispatchEvent(new WheelEvent("wheel", { deltaY: -300, cancelable: true }));
    frames(5);

    expect(bend.state.pull).not.toBe(0);
    expect(pill().style.opacity).toBe("1");
  });
});

describe("attachScrollIndicator on an element scroller", () => {
  function gallery(): { element: HTMLElement; setOffset(value: number): void } {
    const element = document.createElement("div");
    Object.defineProperty(element, "scrollHeight", { configurable: true, value: 2000 });
    Object.defineProperty(element, "clientHeight", { configurable: true, value: 500 });
    Object.defineProperty(element, "clientWidth", { configurable: true, value: 400 });
    let offset = 0;
    Object.defineProperty(element, "scrollTop", {
      configurable: true,
      get: () => offset,
    });
    Object.defineProperty(element, "scrollLeft", { configurable: true, value: 0 });
    document.body.appendChild(element);
    return {
      element,
      setOffset(value: number) {
        offset = value;
        element.dispatchEvent(new Event("scroll"));
      },
    };
  }

  it("rides inside the scroller and restores its position on destroy", () => {
    const { element, setOffset } = gallery();
    handle = attachScrollIndicator({ scroller: element });

    const root = pill();
    expect(element.contains(root)).toBe(true);
    expect(root.style.position).toBe("absolute");
    expect(element.style.position).toBe("relative");

    setOffset(750);
    frames(3);
    expect(root.style.opacity).toBe("1");
    // Translated to the visible edge: halfway through a 1500px range.
    expect(root.style.transform).toContain("translate3d");

    handle.destroy();
    handle = null;
    expect(element.contains(root)).toBe(false);
    expect(element.style.position).toBe("");
    expect(document.querySelector("[data-elastixbend-scroll-indicator]")).toBeNull();
  });
});
