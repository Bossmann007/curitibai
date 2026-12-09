#!/usr/bin/env node
// PR-size guard (CONTRIBUTING.md, "Tamanho do pull request"): fails when a pull request changes more than LIMIT lines
// (added + deleted, against the base) unless its body has a "Large PR because:" line with a reason the script checks.
// Usage: scripts/pr-size.mjs <base> [head]   (default head: HEAD); the PR body comes from the PR_BODY variable.
// Exit: 0 within the limit or explained, 1 over the limit with no explanation, 2 git failed.
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const LIMIT = 400;
export const EXPLANATION = "Large PR because:";
/** A mechanical rename edits many files a little; a counted file above this is a real change. */
export const RENAME_FILE_MAX = 20;
const GENERATED_MARKER = /@generated|DO NOT EDIT|auto-?generated/i;

const GENERATED = ["test/fixtures/tool-contracts.json", "test/fixtures/structured-outputs.json"];

export function isExcluded(path) {
  return GENERATED.includes(path) || path === "package-lock.json" || path.endsWith("/package-lock.json") || path.endsWith(".lock");
}

/**
 * Parses `git diff --numstat -z -M`: "added\tdeleted\tpath\0", or "added\tdeleted\t\0old\0new\0" for a rename
 * (`from` is the old path). Binary files ("-\t-") count 0 lines.
 */
export function parseNumstat(text) {
  const parts = text.split("\0");
  const rows = [];
  for (let i = 0; i < parts.length; i++) {
    const m = /^(-|\d+)\t(-|\d+)\t(.*)$/s.exec(parts[i]);
    if (!m) continue;
    const added = m[1] === "-" ? 0 : Number(m[1]);
    const deleted = m[2] === "-" ? 0 : Number(m[2]);
    const lines = added + deleted;
    if (m[3] === "") {
      rows.push({ path: parts[i + 2] ?? "", lines, added, deleted, from: parts[i + 1] ?? "" });
      i += 2;
    } else {
      rows.push({ path: m[3], lines, added, deleted });
    }
  }
  return rows;
}

/**
 * The reason of the first visible line of the body that starts with EXPLANATION, or null when there is none or it is
 * empty. HTML comments and fenced code are not rendered by GitHub, so they are skipped.
 */
export function explanationReason(body) {
  let fenced = false;
  for (const l of (body ?? "").replace(/<!--[\s\S]*?(-->|$)/g, "").split(/\r?\n/)) {
    if (/^ {0,3}(```|~~~)/.test(l)) fenced = !fenced;
    else if (!fenced && l.startsWith(EXPLANATION) && l.slice(EXPLANATION.length).trim() !== "") return l.slice(EXPLANATION.length).trim();
  }
  return null;
}

export function explanationKind(reason) {
  if (reason === null) return null;
  const gen = /^generated\s*:\s*(\S.*)$/i.exec(reason);
  if (gen) {
    const files = gen[1].split(/[\s,]+/).map((f) => f.replace(/^`|`$/g, "").replace(/^\.\//, "")).filter(Boolean);
    return files.length > 0 ? { kind: "generated", files } : null;
  }
  return /^mechanical rename(\s|$)/i.test(reason) ? { kind: "rename" } : null;
}

/**
 * Lines a row counts: 0 when excluded; a rename counts only its edited lines (git -M), except a file moved out of an
 * excluded path (for example from test/ to src/), which counts in full.
 */
function countedRow(row, fullLines) {
  if (row.from !== undefined && isExcluded(row.from)) {
    const lines = fullLines(row.path);
    return { path: row.path, lines, added: lines, deleted: 0 };
  }
  return { path: row.path, lines: row.lines, added: row.added, deleted: row.deleted };
}

/**
 * The verdict for a parsed numstat and a PR body. `fullLines(path)` gives the line count of a file at head, for a file
 * moved out of an excluded path. Over the limit, the body line is accepted only as "generated: <paths>" (those files
 * of the diff stop counting and the rest must fit) or "mechanical rename" (every counted file within RENAME_FILE_MAX).
 * `note` says why a body line that is present was not accepted.
 */
export function checkPrSize(rows, body, limit = LIMIT, fullLines = () => 0, headOf = () => "") {
  const counted = rows.filter((r) => !isExcluded(r.path)).map((r) => countedRow(r, fullLines));
  const total = counted.reduce((sum, r) => sum + r.lines, 0);
  if (total <= limit) return { total, counted, ok: true, explained: false };
  const reason = explanationReason(body);
  const kind = explanationKind(reason);
  if (kind?.kind === "generated") {
    const isGenerated = (r) => kind.files.includes(r.path) && GENERATED_MARKER.test(headOf(r.path));
    const rest = counted.filter((r) => !isGenerated(r)).reduce((sum, r) => sum + r.lines, 0);
    if (rest <= limit) return { total, counted, ok: true, explained: true };
    return { total, counted, ok: false, explained: false, note: `after the generated files named in the PR body (each needs "@generated" or "DO NOT EDIT" in its first 10 lines), ${rest} lines still count (limit ${limit})` };
  }
  if (kind?.kind === "rename") {
    const bad = counted.find((r) => r.lines > RENAME_FILE_MAX || r.added !== r.deleted);
    if (!bad) return { total, counted, ok: true, explained: true };
    return { total, counted, ok: false, explained: false, note: `not a mechanical rename: ${bad.path} has ${bad.added ?? "?"} added and ${bad.deleted ?? "?"} deleted lines (a rename swaps line for line, at most ${RENAME_FILE_MAX} changed per file)` };
  }
  const note = reason === null ? undefined : `the "${EXPLANATION}" line must be "generated: <path>[, <path>]" or "mechanical rename ..."`;
  return { total, counted, ok: false, explained: false, note };
}

function main(argv) {
  const [base, head = "HEAD"] = argv;
  if (!base) {
    console.error("usage: scripts/pr-size.mjs <base> [head]");
    return 2;
  }
  // A revision starting with "-" would be read by git as an option.
  if ([base, head].some((rev) => rev.startsWith("-"))) {
    console.error(`pr-size: FAIL: a revision must not start with "-": ${base} ${head}`);
    return 2;
  }
  let out;
  try {
    out = execFileSync("git", ["diff", "--numstat", "-z", "-M", base, head], { encoding: "utf8" });
  } catch {
    console.error(`pr-size: FAIL: git diff ${base} ${head} failed`);
    return 2;
  }
  const fullLines = (path) => {
    const text = execFileSync("git", ["show", `${head}:${path}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    return text.split("\n").length - (text.endsWith("\n") ? 1 : 0);
  };
  const headOf = (path) => {
    try {
      return execFileSync("git", ["show", `${head}:${path}`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n", 10).join("\n");
    } catch {
      return "";
    }
  };
  let r;
  try {
    r = checkPrSize(parseNumstat(out), process.env.PR_BODY, LIMIT, fullLines, headOf);
  } catch {
    console.error(`pr-size: FAIL: git show of a moved file at ${head} failed`);
    return 2;
  }
  for (const row of r.counted) console.log(`${String(row.lines).padStart(6)}  ${row.path}`);
  console.log(`pr-size: ${r.total} changed lines counted (limit ${LIMIT}; test/ counts; lockfiles and the two generated snapshots do not)`);
  if (r.ok && !r.explained) return 0;
  if (r.ok) {
    console.log(`pr-size: OK, over the limit and explained by a "${EXPLANATION}" line in the PR body`);
    return 0;
  }
  if (r.note) console.error(`pr-size: ${r.note}`);
  console.error(`pr-size: FAIL: over ${LIMIT} lines. Split the PR, or (only for generated files or a mechanical rename) add a line "${EXPLANATION} generated: <path>[, <path>]" or "${EXPLANATION} mechanical rename ..." to the PR body.`);
  return 1;
}

// Run as a script (also through a symlink), not when the tests import it.
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
