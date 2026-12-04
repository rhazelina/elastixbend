/**
 * Browser-side part of the device benchmark.
 *
 * This file is plain JavaScript with no imports so it can be pasted into the
 * DevTools console on a phone, or injected by measure/harness.mjs. It reads only
 * page APIs: performance.now(), requestAnimationFrame, and the playground's
 * window.__bendDebug.activeTaskCount(). Nothing here needs CDP, so it works in
 * Safari as well as Chromium and Firefox.
 */
(function () {
  "use strict";

  var sleep = function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  };

  function percentile(values, share) {
    if (!values.length) return null;
    var sorted = values.slice().sort(function (a, b) {
      return a - b;
    });
    var index = Math.ceil(share * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }

  function round(value) {
    return value === null ? null : Math.round(value * 100) / 100;
  }

  function fps(frameMs) {
    return frameMs && frameMs > 0 ? round(1000 / frameMs) : null;
  }

  function wheelGesture(count, interval) {
    window.scrollTo(0, 0);
    window.dispatchEvent(
      new WheelEvent("wheel", { deltaY: -240, bubbles: true, cancelable: true }),
    );
    return (async function () {
      for (var index = 1; index < count; index += 1) {
        await sleep(interval);
        window.dispatchEvent(
          new WheelEvent("wheel", { deltaY: -10, bubbles: true, cancelable: true }),
        );
      }
    })();
  }

  function touchGesture(count, interval) {
    window.scrollTo(0, 0);
    function fire(type, clientY) {
      var event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, "touches", {
        value:
          type === "touchend" || type === "touchcancel"
            ? []
            : [{ clientX: 195, clientY: clientY }],
      });
      window.dispatchEvent(event);
    }
    fire("touchstart", 200);
    return (async function () {
      for (var index = 1; index < count; index += 1) {
        await sleep(interval);
        fire("touchmove", 200 + index * 8);
      }
      fire("touchend", 200 + count * 8);
    })();
  }

  function pointerGesture(count, interval) {
    var target = document.querySelector("#stage") || document.body;
    var box = target.getBoundingClientRect();
    var x = box.left + box.width / 2;
    var y = box.top + box.height / 2;

    function fire(type, clientY) {
      target.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 1,
          pointerType: "mouse",
          clientX: x,
          clientY: clientY,
          button: 0,
          bubbles: true,
          cancelable: true,
        }),
      );
    }

    fire("pointerdown", y);
    return (async function () {
      for (var index = 1; index < count; index += 1) {
        await sleep(interval);
        fire("pointermove", y + index * 4);
      }
      fire("pointerup", y + count * 4);
    })();
  }

  async function waitForRest(debug, timeout) {
    var start = performance.now();
    while (debug.activeTaskCount() > 0 && performance.now() - start < timeout) {
      await sleep(16);
    }
    return Math.round(performance.now() - start);
  }

  /**
   * Runs one gesture and returns frame statistics. The harness keeps sampling
   * rAF while the gesture runs, so a page with no library instance still has a
   * comparable frame baseline.
   */
  async function run(options) {
    var config = options || {};
    var debug = window.__bendDebug;
    if (!debug || typeof debug.activeTaskCount !== "function") {
      throw new Error("elastixbend benchmark needs the playground harness");
    }

    var mode = config.mode || "wheel";
    var count = config.count || 24;
    var interval = config.interval || 16;
    var settleTimeout = config.settleTimeout || 4000;

    var deltas = [];
    var collecting = true;
    var previous = performance.now();

    function sample(now) {
      if (!collecting) return;
      deltas.push(now - previous);
      previous = now;
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);

    if (mode === "wheel") await wheelGesture(count, interval);
    else if (mode === "touch") await touchGesture(count, interval);
    else if (mode === "pointer") await pointerGesture(count, interval);
    else throw new Error("unknown benchmark mode: " + mode);

    var settleMs = await waitForRest(debug, settleTimeout);
    collecting = false;

    var usable = deltas.filter(function (delta) {
      return delta > 0 && delta < 1000;
    });
    var p50 = round(percentile(usable, 0.5));
    var p95 = round(percentile(usable, 0.95));
    var over32 = usable.filter(function (delta) {
      return delta > 32;
    }).length;

    return {
      mode: mode,
      count: count,
      interval: interval,
      frames: usable.length,
      p50: p50,
      p95: p95,
      fpsMedian: fps(p50),
      fpsP95: fps(p95),
      over32: over32,
      longFrames: usable.filter(function (delta) {
        return delta > 50;
      }).length,
      dropRatio: usable.length ? round(over32 / usable.length) : null,
      settleMs: settleMs,
      activeTasks: debug.activeTaskCount(),
      userAgent: navigator.userAgent,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  }

  /** Wraps a single run in the same shape the Node driver writes to disk. */
  async function envelope(meta, options) {
    var runResult = await run(options);
    var info = meta || {};
    return {
      schema: 1,
      version: info.version || "unknown",
      device: info.device || "unknown",
      browser: info.browser || "browser",
      page: info.page || "edge",
      mode: runResult.mode,
      capturedAt: new Date().toISOString(),
      cdp: false,
      summary: {
        samples: 1,
        p50: runResult.p50,
        p95: runResult.p95,
        fpsMedian: runResult.fpsMedian,
        fpsP95: runResult.fpsP95,
        over32: runResult.over32,
        longFrames: runResult.longFrames,
        dropRatio: runResult.dropRatio,
        settleMs: runResult.settleMs,
      },
      runs: [runResult],
    };
  }

  window.__runBendBench = run;
  window.__bendBenchEnvelope = envelope;
})();
