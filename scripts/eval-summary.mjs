#!/usr/bin/env node
// One-line summary of the contract evaluation (test/eval/citizen-questions.json, run by vitest in scripts/verify):
// questions mapped to a tool out of the total, how many of those pin a fixture value, and the gaps (tool null) by
// label. It counts contracts held, not correct answers. Reads only that file; counted, never a failure.
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync(new URL("../test/eval/citizen-questions.json", import.meta.url), "utf8"));
const mapped = bank.filter((q) => q.tool !== null).length;
const pinned = bank.filter((q) => Object.keys(q.expect?.values ?? {}).length > 0).length;
const gaps = {};
for (const q of bank) {
  if (q.tool !== null) continue;
  if (typeof q.gap !== "string") {
    console.error(`eval-summary: ${q.id} has tool null and no gap label`);
    process.exit(1);
  }
  gaps[q.gap] = (gaps[q.gap] ?? 0) + 1;
}
const list = Object.entries(gaps)
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .map(([label, n]) => `${label} ${n}`)
  .join(", ");
console.log(`contract evaluation: ${mapped} / ${bank.length} questions mapped to a tool, ${pinned} pin a fixture value; gaps ${bank.length - mapped}: ${list}`);
