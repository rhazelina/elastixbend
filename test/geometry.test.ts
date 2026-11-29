import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createGeometry, edgeAt } from "../src/geometry";

function setScrollX(total: number, viewport: number, offset = 0): void {
  Object.defineProperty(document.documentElement, "scrollWidth", {
    configurable: true,
    value: total,
  });
  Object.defineProperty(document.documentElement, "clientWidth", {
    configurable: true,
    value: viewport,
  });
  Object.defineProperty(window, "innerWidth", { configurable: true, value: viewport });
  Object.defineProperty(window, "scrollX", {
    configurable: true,
    get: () => offset,
  });
}

function setScroll(total: number, viewport: number): void {
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: total,
  });
  Object.defineProperty(document.documentElement, "clientHeight", {
    configurable: true,
    value: viewport,
  });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: viewport });
}

beforeEach(() => setScroll(3000, 800));

describe("createGeometry", () => {
  it("measures the scroll limit from the document", () => {
    const geometry = createGeometry();
    expect(geometry.limit).toBe(2200);
    geometry.destroy();
  });

  it("re-measures when asked", () => {
    const geometry = createGeometry();
    setScroll(5000, 800);
    expect(geometry.limit).toBe(2200);
    geometry.refresh();
    expect(geometry.limit).toBe(4200);
    geometry.destroy();
  });

  it("never reports a negative limit on a short page", () => {
    setScroll(400, 800);
    const geometry = createGeometry();
    expect(geometry.limit).toBe(0);
    geometry.destroy();
  });

  it("notifies the watcher only when the limit actually changes", () => {
    const geometry = createGeometry();
    let calls = 0;
    const unwatch = geometry.watch(() => {
      calls += 1;
    });

    geometry.refresh();
    expect(calls).toBe(0);

    setScroll(5000, 800);
    geometry.refresh();
    expect(calls).toBe(1);

    geometry.refresh();
    expect(calls).toBe(1);

    unwatch();
    setScroll(6000, 800);
    geometry.refresh();
    expect(calls).toBe(1);
    geometry.destroy();
  });

  it("does not re-enter a watcher that calls refresh", () => {
    const geometry = createGeometry();
    let calls = 0;

    // The shape that used to recurse: a watcher that re-measures.
    geometry.watch(() => {
      calls += 1;
      geometry.refresh();
    });

    setScroll(5000, 800);
    geometry.refresh();
    expect(calls).toBe(1);
    geometry.destroy();
  });

  it("drops watchers on destroy", () => {
    const geometry = createGeometry();
    let calls = 0;
    geometry.watch(() => {
      calls += 1;
    });
    geometry.destroy();
    setScroll(5000, 800);
    geometry.refresh();
    expect(calls).toBe(0);
  });
});

describe("createGeometry on the x axis", () => {
  it("measures the horizontal limit", () => {
    setScrollX(4000, 1200);
    const geometry = createGeometry("x");
    expect(geometry.limit).toBe(2800);
    geometry.destroy();
  });

  it("reads the horizontal offset", () => {
    setScrollX(4000, 1200, 640);
    const geometry = createGeometry("x");
    expect(geometry.offset).toBe(640);
    geometry.destroy();
  });

  it("ignores the vertical scroll range", () => {
    setScroll(9000, 800);
    setScrollX(4000, 1200);
    const geometry = createGeometry("x");
    expect(geometry.limit).toBe(2800);
    geometry.destroy();
  });
});

describe("createGeometry on a local scroller", () => {
  function scroller(axis: "x" | "y", offset: number): HTMLElement {
    const element = document.createElement("div");
    const sizeKey = axis === "y" ? "scrollHeight" : "scrollWidth";
    const clientKey = axis === "y" ? "clientHeight" : "clientWidth";
    const positionKey = axis === "y" ? "scrollTop" : "scrollLeft";
    Object.defineProperty(element, sizeKey, { configurable: true, value: 1000 });
    Object.defineProperty(element, clientKey, { configurable: true, value: 400 });
    Object.defineProperty(element, positionKey, {
      configurable: true,
      value: offset,
      writable: true,
    });
    document.body.appendChild(element);
    return element;
  }

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("measures the element's own range instead of the document's", () => {
    const element = scroller("y", 0);
    const geometry = createGeometry("y", element);
    expect(geometry.limit).toBe(600);
    geometry.destroy();
  });

  it("reads the element's own offset", () => {
    const element = scroller("y", 275);
    const geometry = createGeometry("y", element);
    expect(geometry.offset).toBe(275);
    geometry.destroy();
  });

  it("uses the horizontal range on the x axis", () => {
    const element = scroller("x", 120);
    const geometry = createGeometry("x", element);
    expect(geometry.limit).toBe(600);
    expect(geometry.offset).toBe(120);
    geometry.destroy();
  });

  it("re-measures the element after a size change", () => {
    const element = scroller("y", 0);
    const geometry = createGeometry("y", element);
    Object.defineProperty(element, "scrollHeight", { configurable: true, value: 1500 });
    geometry.refresh();
    expect(geometry.limit).toBe(1100);
    geometry.destroy();
  });
});

describe("edgeAt", () => {
  it("reports the start and end edges", () => {
    expect(edgeAt(0, 1000)).toBe("start");
    expect(edgeAt(1000, 1000)).toBe("end");
    expect(edgeAt(500, 1000)).toBeNull();
  });

  it("tolerates sub-pixel offsets", () => {
    expect(edgeAt(0.4, 1000)).toBe("start");
    expect(edgeAt(999.6, 1000)).toBe("end");
  });
});

afterEach(() => {
  setScroll(3000, 800);
});
