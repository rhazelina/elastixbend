/**
 * Compares two benchmark result directories produced by measure/harness.mjs.
 *
 *   npm run bench:compare -- measure/results/0.4.0 measure/results/0.5.0
 *
 * Results are matched by device, browser, and page. Metrics unavailable on one
 * side are printed as missing rather than treated as zero. The script reports,
 * it does not fail: a missing device is a gap in coverage, not a regression.
 */
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

async function jsonFiles(directory) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) found.push(...(await jsonFiles(path)));
    else if (entry.name.endsWith(".json")) found.push(path);
  }
  return found;
}

function median(values) {
  const usable = values.filter((value) => typeof value === "number" && Number.isFinite(value));
  if (!usable.length) return null;
  const sorted = usable.slice().sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function counters(payload) {
  const pick = (key) => payload.runs.map((run) => run.counters?.[key]);
  return {
    styleRecalc: median(pick("recalcStyleCount")),
    layout: median(pick("layoutCount")),
    script: median(pick("scriptDurationMs")),
    task: median(pick("taskDurationMs")),
  };
}

function metrics(payload) {
  return {
    p50: payload.summary?.p50 ?? null,
    p95: payload.summary?.p95 ?? null,
    fpsMedian: payload.summary?.fpsMedian ?? null,
    fpsP95: payload.summary?.fpsP95 ?? null,
    over32: payload.summary?.over32 ?? null,
    longFrames: payload.summary?.longFrames ?? null,
    dropRatio: payload.summary?.dropRatio ?? null,
    settleMs: payload.summary?.settleMs ?? null,
    ...counters(payload),
  };
}

function cell(before, after) {
  if (before === null || before === undefined) return "n/a";
  if (after === null || after === undefined) return `${before} -> missing`;
  if (before === after) return `${before} (same)`;
  const delta = Math.round((after - before) * 100) / 100;
  const share = before === 0 ? "" : ` ${Math.round((delta / before) * 100)}%`;
  return `${before} -> ${after} (${delta > 0 ? "+" : ""}${delta}${share})`;
}

async function load(directory) {
  const files = await jsonFiles(resolve(directory));
  const results = new Map();
  for (const file of files) {
    const payload = JSON.parse(await readFile(file, "utf8"));
    const key = `${payload.device}|${payload.browser}|${payload.page}`;
    if (results.has(key)) {
      console.log(`warning: duplicate result for ${key}; using ${file}`);
    }
    results.set(key, payload);
  }
  return results;
}

async function main() {
  const [beforeDir, afterDir] = process.argv.slice(2);
  if (!beforeDir || !afterDir) {
    console.error("usage: node measure/compare.mjs <before-dir> <after-dir>");
    process.exitCode = 1;
    return;
  }

  const before = await load(beforeDir);
  const after = await load(afterDir);
  const keys = [...new Set([...before.keys(), ...after.keys()])].sort();

  console.log(`comparing ${beforeDir} (${before.size}) with ${afterDir} (${after.size})`);
  console.log("device | browser | page | p50 (ms) | p95 (ms) | fps median | fps p95 | frames >32 | frames >50 | drop ratio | settle (ms) | style recalc | layout | script (ms)");

  for (const key of keys) {
    const a = before.get(key);
    const b = after.get(key);
    if (!a || !b) {
      console.log(`${key} | missing on one side`);
      continue;
    }
    const left = metrics(a);
    const right = metrics(b);
    const label = [a.device, a.browser, a.page].join(" | ");
    console.log(
      [
        label,
        cell(left.p50, right.p50),
        cell(left.p95, right.p95),
        cell(left.fpsMedian, right.fpsMedian),
        cell(left.fpsP95, right.fpsP95),
        cell(left.over32, right.over32),
        cell(left.longFrames, right.longFrames),
        cell(left.dropRatio, right.dropRatio),
        cell(left.settleMs, right.settleMs),
        cell(left.styleRecalc, right.styleRecalc),
        cell(left.layout, right.layout),
        cell(left.script, right.script),
      ].join(" | "),
    );
  }

  if (!keys.length) console.log("no result files found");
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
