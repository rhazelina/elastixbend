/**
 * Validates benchmark result files before any of them is published.
 *
 *   npm run bench:validate -- measure/results/0.6.0
 *   npm run bench:validate -- docs/public/benchmarks/0.5.0
 *
 * The check that matters most is label-versus-userAgent consistency: an
 * envelope labelled `iphone-13` whose userAgent is Android Chrome is not
 * usable as iOS evidence, no matter how good its numbers look. That test is
 * automated here because a human skimming JSON files will eventually miss it.
 * Exits non-zero when any file fails, so it can gate a publishing step.
 */
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const directories = process.argv.slice(2);
if (!directories.length) directories.push("measure/results");

async function jsonFiles(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }
  const found = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) found.push(...(await jsonFiles(path)));
    else if (entry.name.endsWith(".json")) found.push(path);
  }
  return found;
}

function userAgentOf(payload) {
  return payload.userAgent ?? payload.runs?.[0]?.userAgent ?? "";
}

function validate(payload, fileName) {
  const errors = [];
  const warnings = [];

  if (payload.schema !== 1) errors.push(`expected schema 1, got ${JSON.stringify(payload.schema)}`);
  for (const field of ["version", "device", "browser", "page", "mode", "capturedAt"]) {
    if (typeof payload[field] !== "string" || !payload[field]) errors.push(`missing or empty field: ${field}`);
  }
  if (!payload.summary || typeof payload.summary !== "object") {
    errors.push("missing summary block");
  } else {
    for (const field of ["p50", "p95", "settleMs"]) {
      if (!Number.isFinite(payload.summary[field])) errors.push(`summary.${field} is not a number`);
    }
    if (!Number.isFinite(payload.summary.samples) || payload.summary.samples < 1) {
      errors.push("summary.samples must be at least 1");
    }
  }
  if (!Array.isArray(payload.runs) || payload.runs.length === 0) {
    errors.push("runs must be a non-empty array");
  } else {
    if (payload.summary && payload.runs.length !== payload.summary.samples) {
      warnings.push(
        `summary.samples (${payload.summary.samples}) != runs.length (${payload.runs.length})`,
      );
    }
    if (payload.runs[0].mode !== payload.mode) {
      errors.push(`top-level mode "${payload.mode}" != runs[0].mode "${payload.runs[0].mode}"`);
    }
  }

  const ua = userAgentOf(payload);
  if (!ua) warnings.push("no userAgent found; label consistency cannot be checked");
  const device = String(payload.device ?? "").toLowerCase();
  const browser = String(payload.browser ?? "").toLowerCase();

  if (/iphone|ipad|ios/.test(device)) {
    if (!/iphone|ipad/i.test(ua)) errors.push(`device label "${payload.device}" but userAgent is not iOS: ${ua}`);
    if (!/safari/i.test(ua)) errors.push(`device label "${payload.device}" suggests Safari, but userAgent has no Safari token: ${ua}`);
  }
  if (/android|pixel|galaxy|moto/.test(device) && !/android/i.test(ua)) {
    errors.push(`device label "${payload.device}" but userAgent contains no Android: ${ua}`);
  }
  if (browser === "chromium" || browser === "chrome") {
    if (!/chrome\/|chromium\//i.test(ua)) errors.push(`browser label "${payload.browser}" but userAgent has no Chrome/Chromium token: ${ua}`);
  }
  if (browser === "firefox") {
    if (!/firefox\//i.test(ua)) errors.push(`browser label "firefox" but userAgent has no Firefox token: ${ua}`);
  }
  if (browser === "webkit" || browser === "safari") {
    if (!/applewebkit/i.test(ua)) errors.push(`browser label "${payload.browser}" but userAgent has no AppleWebKit token: ${ua}`);
  }

  if (payload.page && !fileName.endsWith(`-${payload.page}.json`)) {
    warnings.push(`file name does not end with page "${payload.page}": ${fileName}`);
  }

  return { errors, warnings };
}

let failures = 0;
let checked = 0;
for (const directory of directories) {
  const files = await jsonFiles(resolve(directory));
  if (!files.length) {
    console.log(`no JSON files under ${directory}`);
    continue;
  }
  for (const file of files.sort()) {
    checked += 1;
    let payload;
    try {
      payload = JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      failures += 1;
      console.log(`FAIL ${file}\n  unparseable JSON: ${error.message}`);
      continue;
    }
    const { errors, warnings } = validate(payload, file.split("/").pop() ?? file);
    for (const warning of warnings) console.log(`WARN ${file}\n  ${warning}`);
    if (errors.length) {
      failures += 1;
      console.log(`FAIL ${file}`);
      for (const error of errors) console.log(`  ${error}`);
    } else {
      console.log(`PASS ${file}`);
    }
  }
}

console.log(`\nchecked ${checked} file(s), ${failures} failing`);
process.exit(failures ? 1 : 0);
