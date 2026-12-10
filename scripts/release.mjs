#!/usr/bin/env node
// Release from change fragments (docs/adr/0016). A feature PR adds one changes/<branch, "/" as "-">.md and touches no
// version file; a release branch runs this script, which folds every fragment into a CHANGELOG.md heading and SPEC.md,
// writes the version into package.json, package-lock.json and server.json, and deletes the fragments.
//   node scripts/release.mjs [X.Y.Z]   release (default: the next minor version); date: today, UTC
//   node scripts/release.mjs --check   every fragment has its sections (scripts/verify; no fragment is fine)
// Node built-ins only, no git, no network. Exit 0 = done, 1 = an invalid fragment, a bad version or nothing to release
// (then no file is written).
import { existsSync, readFileSync, readdirSync, realpathSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const SECTIONS = ["Changelog", "Goal", "Changes", "Out of scope", "Check"];
const ADR = "[ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)";

/** `# title`, then each of SECTIONS once as `## name`, non-empty; no other `#` or `##` heading. */
export function parseFragment(name, text) {
  const errors = [];
  if (!/^[a-z0-9][a-z0-9._-]*\.md$/.test(name)) errors.push(`${name}: name it after the branch, "/" as "-", lower case, .md`);
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const first = lines.findIndex((l) => l.trim() !== "");
  const title = /^# (\S.*)$/.exec(lines[first] ?? "")?.[1].trim();
  if (!title) errors.push(`${name}: the first line must be "# <title>"`);
  const body = {};
  let cur = null;
  for (const l of lines.slice(first + 1)) {
    const h = /^##? (.*)$/.exec(l);
    if (h && (l.startsWith("# ") || !SECTIONS.includes(h[1].trim()))) {
      errors.push(`${name}: unexpected heading "${l}"; sections: ${SECTIONS.map((s) => `## ${s}`).join(", ")}`);
      cur = "?"; // its text is skipped, not reported again
      body[cur] = [];
    } else if (h) {
      cur = h[1].trim();
      if (cur in body) errors.push(`${name}: "## ${cur}" twice`);
      body[cur] = [];
    } else if (cur) body[cur].push(l);
    else if (l.trim() !== "") errors.push(`${name}: text before the first section`);
  }
  const sections = {};
  for (const s of SECTIONS) {
    sections[s] = (body[s] ?? []).join("\n").trim();
    if (!sections[s]) errors.push(`${name}: "## ${s}" is missing or empty`);
  }
  return { name, title, sections, errors };
}

const parts = (v) => v.split(".").map(Number);
const newer = (a, b) => parts(a).reduce((r, x, i) => r || Math.sign(x - parts(b)[i]), 0) > 0;

/**
 * @param {{ version?: string, date: string, fragments: { name: string, text: string }[],
 *   files: { packageJson: string, packageLock: string, serverJson: string, changelog: string } }} input
 * @returns {{ errors: string[], version?: string, files?: Record<string, string> }} new file texts, incl. "SPEC.md"
 */
export function buildRelease({ version, date, fragments, files }) {
  const pkg = JSON.parse(files.packageJson);
  const next = version ?? `${parts(pkg.version)[0]}.${parts(pkg.version)[1] + 1}.0`;
  const errors = [];
  if (fragments.length === 0) errors.push("changes/ has no fragment: nothing to release");
  if (!/^\d+\.\d+\.\d+$/.test(next) || !newer(next, pkg.version)) errors.push(`version ${next} must be X.Y.Z and newer than ${pkg.version}`);
  else if (new RegExp(`^## ${next.replaceAll(".", "\\.")}(\\s|$)`, "m").test(files.changelog)) errors.push(`CHANGELOG.md already has ${next}`);
  const parsed = fragments.map((f) => parseFragment(f.name, f.text)).sort((a, b) => (a.name < b.name ? -1 : 1));
  errors.push(...parsed.flatMap((p) => p.errors));
  if (errors.length > 0) return { errors };

  const n = `${parsed.length} change${parsed.length > 1 ? "s" : ""}`;
  const entry = [`## ${next} - ${date}`, `Release of ${n} from \`changes/\` (\`scripts/release.mjs\`, ${ADR}).`]
    .concat(parsed.flatMap((p) => [`### ${p.title}`, p.sections.Changelog])).join("\n\n");
  const at = files.changelog.search(/^## /m);
  const changelog = at < 0 ? `${files.changelog.trimEnd()}\n\n${entry}\n` : `${files.changelog.slice(0, at)}${entry}\n\n${files.changelog.slice(at)}`;
  const spec = [
    `# SPEC: v${next}`,
    `Release of ${n} merged since ${pkg.version}, written by \`scripts/release.mjs\` from the fragments in \`changes/\` (${ADR}). ` +
      `This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier ` +
      "versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.",
    ...parsed.flatMap((p) => [`## ${p.title}`, ...SECTIONS.slice(1).flatMap((s) => [`### ${s}`, p.sections[s]])]),
  ].join("\n\n");

  const json = (o) => `${JSON.stringify(o, null, 2)}\n`;
  const lock = JSON.parse(files.packageLock);
  lock.version = lock.packages[""].version = pkg.version = next;
  const server = JSON.parse(files.serverJson);
  server.version = next;
  for (const p of server.packages ?? []) if (p.identifier === pkg.name) p.version = next;
  return {
    errors,
    version: next,
    files: { "package.json": json(pkg), "package-lock.json": json(lock), "server.json": json(server), "CHANGELOG.md": changelog, "SPEC.md": `${spec}\n` },
  };
}

const readFragments = (dir) =>
  (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")) : []).map((name) => ({ name, text: readFileSync(join(dir, name), "utf8") }));

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const dir = join(root, "changes");
  const fragments = readFragments(dir);
  const arg = process.argv[2];
  if (arg === "--check") {
    const errors = fragments.flatMap((f) => parseFragment(f.name, f.text).errors);
    for (const e of errors) console.error(`check-changes: changes/${e}`);
    if (errors.length > 0) process.exit(1);
    console.log(`check-changes: OK (${fragments.length} fragment${fragments.length === 1 ? "" : "s"} in changes/)`);
  } else {
    const read = (f) => readFileSync(join(root, f), "utf8");
    const files = { packageJson: read("package.json"), packageLock: read("package-lock.json"), serverJson: read("server.json"), changelog: read("CHANGELOG.md") };
    const r = buildRelease({ version: arg, date: new Date().toISOString().slice(0, 10), fragments, files });
    for (const e of r.errors) console.error(`release: ${e}`);
    if (r.errors.length > 0) process.exit(1);
    for (const [f, text] of Object.entries(r.files)) writeFileSync(join(root, f), text);
    for (const f of fragments) unlinkSync(join(dir, f.name));
    console.log(`release: ${r.version} from ${fragments.length} fragment(s); review the diff, run scripts/verify, open the release PR`);
  }
}
