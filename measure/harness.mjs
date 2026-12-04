/**
 * Device benchmark driver.
 *
 * Runs the browser-side harness in measure/browser-harness.js against the
 * playground and writes one JSON file per page. Labels are supplied on the
 * command line so results from different versions and devices can be compared
 * by measure/compare.mjs.
 *
 *   npm run bench -- --browser webkit --device iphone-13 --version 0.5.0
 *   npm run bench -- --base http://192.168.1.4:5173 --device android-low --cdp
 *
 * --cdp only applies to Chromium and adds layout, style recalc, and script
 * counters. Those counters are unavailable in WebKit and Firefox, which is why
 * the browser-side harness never depends on them.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, firefox, webkit } from "@playwright/test";

const engines = { chromium, firefox, webkit };
const pages = {
  edge: { path: "edge.html", mode: "wheel" },
  drag: { path: "drag.html", mode: "pointer" },
};

function parseArgs(argv) {
  const result = {
    browser: "chromium",
    device: "local-headless",
    version: null,
    base: process.env.BASE_URL ?? "http://127.0.0.1:4173",
    out: "measure/results",
    pages: Object.keys(pages),
    samples: 3,
    count: 24,
    interval: 16,
    cdp: false,
  };
  const flags = new Set(["cdp"]);

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    if (flags.has(key)) {
      result[key] = true;
      continue;
    }
    const value = argv[++index];
    if (value === undefined) throw new Error(`missing value for --${key}`);
    if (key === "samples" || key === "count" || key === "interval") {
      result[key] = Number(value);
    } else if (key === "pages") {
      result[key] = value.split(",");
    } else {
      result[key] = value;
    }
  }

  if (!engines[result.browser]) {
    throw new Error(`unknown browser: ${result.browser}`);
  }
  for (const name of result.pages) {
    if (!pages[name]) throw new Error(`unknown page: ${name}`);
  }
  if (result.cdp && result.browser !== "chromium") {
    throw new Error("--cdp only works with chromium");
  }
  return result;
}

function metricMap(list) {
  return Object.fromEntries(list.map((entry) => [entry.name, entry.value]));
}

function diffMetrics(before, after) {
  if (!before || !after) return null;
  const a = metricMap(before.metrics);
  const b = metricMap(after.metrics);
  const counters = {
    layoutCount: "LayoutCount",
    recalcStyleCount: "RecalcStyleCount",
    scriptDurationMs: "ScriptDuration",
    taskDurationMs: "TaskDuration",
  };
  const result = {};
  for (const [label, name] of Object.entries(counters)) {
    const start = a[name];
    const end = b[name];
    if (typeof start !== "number" || typeof end !== "number") {
      result[label] = null;
      continue;
    }
    result[label] = label.includes("Duration")
      ? Math.round((end - start) * 1000 * 100) / 100
      : end - start;
  }
  return result;
}

function summary(runs) {
  const pick = (key) => runs.map((run) => run[key]).filter((value) => value !== null);
  const median = (values) => {
    if (!values.length) return null;
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };
  return {
    samples: runs.length,
    p50: median(pick("p50")),
    p95: median(pick("p95")),
    fpsMedian: median(pick("fpsMedian")),
    fpsP95: median(pick("fpsP95")),
    over32: median(pick("over32")),
    longFrames: median(pick("longFrames")),
    dropRatio: median(pick("dropRatio")),
    settleMs: median(pick("settleMs")),
  };
}

async function main() {
  const config = parseArgs(process.argv.slice(2));
  const version = config.version ?? "local";
  const harness = resolve(import.meta.dirname, "browser-harness.js");
  const browser = await engines[config.browser].launch();
  const written = [];

  try {
    for (const name of config.pages) {
      const definition = pages[name];
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await page.goto(`${config.base}/${definition.path}?bare=1`);
      await page.waitForFunction(() => document.body.dataset.bendReady === "1");
      await page.addScriptTag({ path: harness });

      const cdp = config.cdp ? await page.context().newCDPSession(page) : null;
      if (cdp) await cdp.send("Performance.enable");

      const runs = [];
      for (let sample = 0; sample < config.samples; sample += 1) {
        const before = cdp ? await cdp.send("Performance.getMetrics") : null;
        const run = await page.evaluate(
          ({ mode, count, interval }) => window.__runBendBench({ mode, count, interval }),
          { mode: definition.mode, count: config.count, interval: config.interval },
        );
        const after = cdp ? await cdp.send("Performance.getMetrics") : null;
        runs.push({ ...run, counters: diffMetrics(before, after) });
      }

      const payload = {
        schema: 1,
        version,
        device: config.device,
        browser: config.browser,
        page: name,
        mode: definition.mode,
        capturedAt: new Date().toISOString(),
        cdp: config.cdp,
        summary: summary(runs),
        runs,
      };

      const directory = resolve(config.out, version);
      await mkdir(directory, { recursive: true });
      const file = resolve(directory, `${config.device}-${config.browser}-${name}.json`);
      await writeFile(file, `${JSON.stringify(payload, null, 2)}\n`);
      written.push(file);
      if (cdp) await cdp.detach();
      await page.close();
    }
  } finally {
    await browser.close();
  }

  for (const file of written) console.log(file);
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
