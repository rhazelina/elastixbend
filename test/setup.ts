import { afterEach, vi } from "vitest";

class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

class MatchMediaStub {
  matches = false;
  media: string;
  constructor(query: string) {
    this.media = query;
  }
  addEventListener(): void {}
  removeEventListener(): void {}
  addListener(): void {}
  removeListener(): void {}
  onchange = null;
  dispatchEvent(): boolean {
    return false;
  }
}

if (!("ResizeObserver" in globalThis)) {
  Object.defineProperty(globalThis, "ResizeObserver", { value: ResizeObserverStub });
}

// The SSR test file runs without jsdom, so the setup must not assume a window.
if (typeof window !== "undefined" && !("matchMedia" in window)) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => new MatchMediaStub(query),
  });
}

afterEach(() => {
  vi.useRealTimers();
});
