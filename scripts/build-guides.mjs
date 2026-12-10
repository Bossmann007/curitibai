#!/usr/bin/env node
// Writes guides/guides.json from guides/source.mjs (docs/adr/0019): one guide per line, ids sorted, LF, no BOM; then
// prints its sha256, which must be GUIDES_SHA256 in src/tools/remoteGuides.ts (test/remoteGuides.test.ts fails on drift).
// Usage: node scripts/build-guides.mjs
import { createHash } from "node:crypto";
import { realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const GUIDES_PATH = fileURLToPath(new URL("../guides/guides.json", import.meta.url));

export function renderGuides(guides) {
  const ids = Object.keys(guides).sort();
  const lines = ids.map((id, i) => `    ${JSON.stringify(id)}: ${JSON.stringify(guides[id])}${i < ids.length - 1 ? "," : ""}`);
  const body = ids.length === 0 ? ['  "guides": {}'] : ['  "guides": {', ...lines, "  }"];
  return ["{", '  "@generated": "by scripts/build-guides.mjs from guides/source.mjs; DO NOT EDIT",', '  "format": 1,', ...body, "}", ""].join("\n");
}

export async function buildGuidesFile() {
  return renderGuides((await import("../guides/source.mjs")).default);
}

export const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = await buildGuidesFile();
  writeFileSync(GUIDES_PATH, text);
  console.log(`build-guides: wrote ${GUIDES_PATH}, sha256 ${sha256(text)}`);
}
