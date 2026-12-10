#!/usr/bin/env node
// PR-size guard (CONTRIBUTING.md, "Tamanho do pull request"): fails when a pull request changes more than LIMIT lines
// (added + deleted, against the base) unless its body has a "Large PR because:" line with a reason the script checks.
// Usage: scripts/pr-size.mjs <base> [head]   (default head: HEAD); the PR body comes from the PR_BODY variable.
// Exit: 0 within the limit or explained, 1 over the limit with no explanation, 2 git failed.
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildRelease } from "./release.mjs";

export const LIMIT = 400;
export const EXPLANATION = "Large PR because:";
const GENERATED_MARKER = /@generated\b|DO NOT EDIT/;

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
    // Lines deleted from changes/ do not count: the release PR moves the fragments into CHANGELOG.md and SPEC.md, and
    // each fragment was counted when its own PR added it (docs/adr/0016).
    const lines = added + (m[2] === "-" || m[3].startsWith("changes/") ? 0 : Number(m[2]));
    if (m[3] === "") {
      rows.push({ path: parts[i + 2] ?? "", lines, from: parts[i + 1] ?? "" });
      i += 2;
    } else {
      rows.push({ path: m[3], lines });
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
  const ren = /^mechanical rename (\S+) -> (\S+)$/i.exec(reason);
  return ren && ren[1] !== ren[2] ? { kind: "rename", from: ren[1], to: ren[2] } : null;
}

/**
 * True when the `git diff -U0` text of one file is a pure rename of `from` to `to`: every hunk has as many added as
 * deleted lines, and each deleted line with `from` replaced by `to` equals its paired added line. No hunk is false.
 */
export function isRenameDiff(diff, from, to) {
  let hunks = 0;
  let del = [];
  let add = [];
  const closes = () => del.length === add.length && del.every((d, i) => d.split(from).join(to) === add[i]);
  for (const l of diff.split("\n")) {
    if (l.startsWith("@@")) {
      if (hunks > 0 && !closes()) return false;
      hunks++;
      del = [];
      add = [];
    } else if (hunks > 0 && l.startsWith("-")) del.push(l.slice(1));
    else if (hunks > 0 && l.startsWith("+")) add.push(l.slice(1));
  }
  return hunks > 0 && closes();
}

/**
 * Lines a row counts: 0 when excluded; a rename counts only its edited lines (git -M), except a file moved out of an
 * excluded path (for example from test/ to src/), which counts in full.
 */
function countedRow(row, fullLines) {
  const lines = row.from !== undefined && isExcluded(row.from) ? fullLines(row.path) : row.lines;
  return { path: row.path, lines, from: row.from };
}

/**
 * The verdict for a parsed numstat and a PR body. `fullLines(path)` gives the line count of a file at head, for a file
 * moved out of an excluded path. Over the limit, the body line is accepted only as "generated: <paths>" (those files
 * of the diff stop counting and the rest must fit) or "mechanical rename OLD -> NEW" (`swapped(path, from, OLD, NEW)`
 * holds for every counted file that changed lines). `note` says why a body line that is present was not accepted.
 */
export function checkPrSize(rows, body, limit = LIMIT, fullLines = () => 0, headOf = () => "", swapped = () => false) {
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
    const bad = counted.find((r) => r.lines > 0 && !swapped(r.path, r.from, kind.from, kind.to));
    if (!bad) return { total, counted, ok: true, explained: true };
    return { total, counted, ok: false, explained: false, note: `not a mechanical rename of ${kind.from} -> ${kind.to}: ${bad.path} has a changed line that is not its paired old line with ${kind.from} replaced by ${kind.to}` };
  }
  const note = reason === null ? undefined : `the "${EXPLANATION}" line must be "generated: <path>[, <path>]" or "mechanical rename OLD -> NEW"`;
  return { total, counted, ok: false, explained: false, note };
}

export const RELEASE_FILES = ["package.json", "package-lock.json", "server.json", "CHANGELOG.md", "SPEC.md"];
const FRAGMENT = /^changes\/[^/]+\.md$/;

/**
 * Whether a diff is exactly the output of scripts/release.mjs (docs/adr/0016), which is exempt from the limit.
 * `changed` is `git diff --name-status --no-renames` as { status, path }; `baseFragments` every changes/*.md at the
 * base; `headFragments` the names of changes/*.md at head; `base` the four base inputs of buildRelease; `head` the
 * RELEASE_FILES at head, as bytes. Returns { ok: true, version, count } or { ok: false, why }.
 */
export function verifyRelease(input) {
  try {
    return releaseVerdict(input);
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message.split("\n")[0] : String(e) };
  }
}

function releaseVerdict({ changed, baseFragments, headFragments, base, head }) {
  const baseNames = new Set(baseFragments.map((f) => `changes/${f.name}`));
  const stray = changed.find((c) => !(c.status === "M" && RELEASE_FILES.includes(c.path)) && !(c.status === "D" && FRAGMENT.test(c.path) && baseNames.has(c.path)));
  if (stray) return { ok: false, why: `${stray.path} (${stray.status}) is not a release file or a deleted base fragment` };
  if (headFragments.length > 0) return { ok: false, why: `head still has ${headFragments.join(", ")}` };
  const version = JSON.parse(Buffer.from(head["package.json"]).toString("utf8")).version;
  if (typeof version !== "string") return { ok: false, why: "head package.json has no version" };
  const prefix = `## ${version} - `;
  const heading = Buffer.from(head["CHANGELOG.md"]).toString("utf8").split("\n").find((l) => l.startsWith(prefix));
  const date = heading?.slice(prefix.length);
  if (date === undefined || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, why: `head CHANGELOG.md has no "${prefix}YYYY-MM-DD" heading` };
  const r = buildRelease({ version, date, fragments: baseFragments, files: base });
  if (r.errors.length > 0) return { ok: false, why: `release.mjs: ${r.errors.join("; ")}` };
  const differs = RELEASE_FILES.find((f) => !Buffer.from(r.files[f], "utf8").equals(Buffer.from(head[f])));
  if (differs) return { ok: false, why: `${differs} differs from what scripts/release.mjs writes for ${version} on ${date}` };
  return { ok: true, version, count: baseFragments.length };
}

/** verifyRelease on git objects of `base` and `head` (never the working tree); any git or parse error is a no. */
function releaseAt(base, head) {
  const opts = { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] };
  const git = (...args) => execFileSync("git", args, opts);
  const show = (rev, path) => git("show", `${rev}:${path}`);
  const text = (rev, path) => {
    const buf = show(rev, path);
    const s = buf.toString("utf8");
    if (!Buffer.from(s, "utf8").equals(buf)) throw new Error(`${rev}:${path} is not UTF-8`);
    return s;
  };
  const fragments = (rev) => git("ls-tree", "-z", "--name-only", rev, "changes/").toString("utf8").split("\0").filter((p) => FRAGMENT.test(p));
  try {
    const fields = git("diff", "--name-status", "-z", "--no-renames", base, head).toString("utf8").split("\0");
    const changed = [];
    for (let i = 0; i + 1 < fields.length; i += 2) changed.push({ status: fields[i], path: fields[i + 1] });
    return verifyRelease({
      changed,
      baseFragments: fragments(base).map((p) => ({ name: p.slice("changes/".length), text: text(base, p) })),
      headFragments: fragments(head),
      base: { packageJson: text(base, "package.json"), packageLock: text(base, "package-lock.json"), serverJson: text(base, "server.json"), changelog: text(base, "CHANGELOG.md") },
      head: Object.fromEntries(RELEASE_FILES.map((f) => [f, show(head, f)])),
    });
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message.split("\n")[0] : String(e) };
  }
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
  const swapped = (path, from, oldName, newName) => {
    try {
      const paths = [...new Set([path, from].filter(Boolean))].map((p) => `:(literal)${p}`);
      const diff = execFileSync("git", ["diff", "-U0", "--no-color", "--no-ext-diff", "-M", base, head, "--", ...paths], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      return isRenameDiff(diff, oldName, newName);
    } catch {
      return false;
    }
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
    r = checkPrSize(parseNumstat(out), process.env.PR_BODY, LIMIT, fullLines, headOf, swapped);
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
  const release = releaseAt(base, head);
  if (release.ok) {
    console.log(`pr-size: verified release ${release.version} from ${release.count} fragments`);
    return 0;
  }
  console.log(`pr-size: not a verified release: ${release.why}`);
  if (r.note) console.error(`pr-size: ${r.note}`);
  console.error(`pr-size: FAIL: over ${LIMIT} lines. Split the PR, or (only for generated files or a mechanical rename) add a line "${EXPLANATION} generated: <path>[, <path>]" or "${EXPLANATION} mechanical rename OLD -> NEW" to the PR body.`);
  return 1;
}

// Run as a script (also through a symlink), not when the tests import it.
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
