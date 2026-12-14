import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

/**
 * Checks the feature-status labels. A page declares `status` in frontmatter
 * and `featureStatus` in `.vitepress/config.mts` repeats it for the sidebar;
 * both locales of a page must agree, or the sidebar badge, the page callout,
 * and the home list drift apart silently. Stable pages declare nothing.
 */
const root = resolve(import.meta.dirname, "..");
const VALID = new Set(["new", "updated", "reworking", "experimental", "deprecated"]);

function markdownFiles(directory) {
  const found = [];
  for (const entry of readdirSync(directory)) {
    if (entry === "node_modules" || entry === ".vitepress" || entry === "public") continue;
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) found.push(...markdownFiles(path));
    else if (entry.endsWith(".md")) found.push(path);
  }
  return found;
}

function declaredStatus(file) {
  const text = readFileSync(file, "utf8").slice(0, 600);
  const match = text.match(/^---[\s\S]*?^status:\s*([a-z-]+)\s*$/m);
  return match ? match[1] : null;
}

const errors = [];
const byPath = new Map();

for (const file of markdownFiles(root)) {
  const rel = relative(root, file).split(sep).join("/");
  const isId = rel.startsWith("id/");
  const canonical = isId ? rel.slice(3) : rel;
  const status = declaredStatus(file);
  if (status !== null && !VALID.has(status)) {
    errors.push(`${rel}: unknown status "${status}"`);
    continue;
  }
  if (!byPath.has(canonical)) byPath.set(canonical, { en: undefined, id: undefined });
  byPath.get(canonical)[isId ? "id" : "en"] = status;
}

for (const [canonical, pair] of byPath) {
  if (pair.en == null && pair.id == null) continue;
  if (pair.en !== pair.id) {
    errors.push(
      `${canonical}: locale mismatch (en=${pair.en ?? "none"}, id=${pair.id ?? "none"})`,
    );
  }
}

const configPath = join(root, ".vitepress", "config.mts");
const configText = readFileSync(configPath, "utf8");
const block = configText.match(/const featureStatus[^=]*=\s*\{([\s\S]*?)\n\};/);
if (!block) {
  errors.push(".vitepress/config.mts: featureStatus map not found");
} else {
  const configured = new Map();
  for (const [, path, status] of block[1].matchAll(/"([^"]+)":\s*"([a-z-]+)"/g)) {
    configured.set(`${path}.md`, status);
  }
  for (const [path, status] of configured) {
    const pair = byPath.get(path);
    if (!pair || (pair.en !== status && pair.id !== status)) {
      errors.push(`${path}: config status "${status}" has no matching frontmatter`);
    }
  }
  for (const [canonical, pair] of byPath) {
    const declared = pair.en ?? pair.id;
    if (declared && configured.get(canonical) !== declared) {
      errors.push(`${canonical}: frontmatter status "${declared}" missing from config`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Feature status problems (${errors.length}):`);
  for (const item of errors) console.error(`  ${item}`);
  process.exit(1);
}

console.log("Feature status labels are consistent across locales and config.");
