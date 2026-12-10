import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkPrSize, explanationKind, explanationReason, isExcluded, isRenameDiff, parseNumstat, verifyRelease } from "../scripts/pr-size.mjs";
import { buildRelease } from "../scripts/release.mjs";

const SCRIPT = fileURLToPath(new URL("../scripts/pr-size.mjs", import.meta.url));
const rows = (n: number) => [{ path: "src/a.ts", lines: n }];
const fragment = (title: string) =>
  `# ${title}\n\n## Changelog\n\n${"Line of ${title}.\n".repeat(150)}\n## Goal\n\nWhy.\n\n## Changes\n\n${"Change.\n".repeat(150)}\n## Out of scope\n\nNo.\n\n## Check\n\nverify.\n`;
const BASE = {
  packageJson: '{\n  "name": "curitibai-mcp",\n  "version": "0.126.0"\n}\n',
  packageLock: '{\n  "name": "curitibai-mcp",\n  "version": "0.126.0",\n  "packages": {\n    "": {\n      "version": "0.126.0"\n    }\n  }\n}\n',
  serverJson: '{\n  "version": "0.126.0",\n  "packages": [\n    {\n      "identifier": "curitibai-mcp",\n      "version": "0.126.0"\n    }\n  ]\n}\n',
  changelog: "# Changelog\n\n## 0.126.0 - 2026-12-09\n\n- old\n",
};
const BASE_PATHS: Record<string, string> = { "package.json": BASE.packageJson, "package-lock.json": BASE.packageLock, "server.json": BASE.serverJson, "CHANGELOG.md": BASE.changelog, "SPEC.md": "# SPEC: v0.126.0\n" };
const FRAGMENTS = [{ name: "feat-a.md", text: fragment("A") }, { name: "fix-b.md", text: fragment("B") }];
const release = () => {
  const head = buildRelease({ version: "0.127.0", date: "2026-12-10", fragments: FRAGMENTS, files: BASE }).files!;
  const changed = [...Object.keys(head).map((path) => ({ status: "M", path })), ...FRAGMENTS.map((f) => ({ status: "D", path: `changes/${f.name}` }))];
  return { changed, baseFragments: FRAGMENTS, headFragmentPaths: [] as string[], base: BASE, head: head as Record<string, string> };
};

describe("scripts/pr-size.mjs", () => {
  it("parses plain, binary and renamed rows from git diff --numstat -z -M", () => {
    const text = "3\t1\tsrc/a.ts\0-\t-\tdocs/logo.png\0" + "2\t0\t\0docs/old.md\0docs/adr/new.md\0" + "0\t0\t\0README.md\0docs/readme.md\0";
    expect(parseNumstat(text)).toEqual([
      { path: "src/a.ts", lines: 4 },
      { path: "docs/logo.png", lines: 0 },
      { path: "docs/adr/new.md", lines: 2, from: "docs/old.md" },
      { path: "docs/readme.md", lines: 0, from: "README.md" },
    ]);
  });

  it("counts only added lines under changes/ (a release PR deletes the fragments it moves, ADR 0016)", () => {
    expect(parseNumstat("3\t40\tchanges/feat-a.md\0" + "0\t9\tsrc/changes/x.ts\0")).toEqual([
      { path: "changes/feat-a.md", lines: 3 },
      { path: "src/changes/x.ts", lines: 9 },
    ]);
  });

  it("excludes only lockfiles and the two generated snapshots; test/ counts", () => {
    expect(isExcluded("test/fixtures/tool-contracts.json")).toBe(true);
    expect(isExcluded("test/fixtures/structured-outputs.json")).toBe(true);
    expect(isExcluded("package-lock.json")).toBe(true);
    expect(isExcluded("sub/yarn.lock")).toBe(true);
    expect(isExcluded("packages/x/package-lock.json")).toBe(true);
    expect(isExcluded("test/prSize.test.ts")).toBe(false);
    expect(isExcluded("test/fixtures/x.json")).toBe(false);
    expect(isExcluded("my-package-lock.json")).toBe(false);
    expect(isExcluded("src/test/x.ts")).toBe(false);
    expect(isExcluded("docs/adr/0001.md")).toBe(false);
    expect(isExcluded("package.json")).toBe(false);
  });

  it("counts test/ lines (PR 140: 211 src lines + 186 test lines is 397, not 211)", () => {
    const pr = [{ path: "src/a.ts", lines: 211 }, { path: "test/a.test.ts", lines: 186 }];
    expect(checkPrSize(pr, "").total).toBe(397);
    expect(checkPrSize([...pr, { path: "test/b.test.ts", lines: 4 }], "").ok).toBe(false);
    expect(checkPrSize([...rows(400), { path: "test/fixtures/tool-contracts.json", lines: 5000 }, { path: "package-lock.json", lines: 900 }], "").total).toBe(400);
  });

  it("passes at 400 counted lines and fails at 401 without an explanation", () => {
    expect(checkPrSize(rows(400), "").ok).toBe(true);
    expect(checkPrSize(rows(401), "").ok).toBe(false);
  });

  it("blocks a large PR whose reason is not generated files or a mechanical rename (PR 139: 2671 lines, PR 141: 1720)", () => {
    for (const reason of ["new tool with its tests", "generated fixtures", "generated:", "mechanical renaming of nothing"]) {
      const r = checkPrSize([...rows(1700), { path: "test/a.test.ts", lines: 971 }], `Large PR because: ${reason}`);
      expect(r.ok, reason).toBe(false);
      expect(r.note).toContain("must be");
    }
    expect(checkPrSize(rows(900), "").note).toBeUndefined();
  });

  it("allows over 400 lines when the named files carry a generated marker and the rest fits in 400", () => {
    const pr = [...rows(300), { path: "docs/generated/api.md", lines: 700 }, { path: "docs/generated/b.md", lines: 150 }];
    const marked = (p: string) => (p.startsWith("docs/generated/") ? "<!-- @generated by tool -->\n" : "");
    const ok = checkPrSize(pr, "Large PR because: generated: docs/generated/api.md, `./docs/generated/b.md`", 400, () => 0, marked);
    expect(ok).toMatchObject({ total: 1150, ok: true, explained: true });
    const partial = checkPrSize(pr, "Large PR because: generated: docs/generated/api.md", 400, () => 0, marked);
    expect(partial.ok).toBe(false);
    expect(partial.note).toContain("450 lines still count");
    const handWritten = checkPrSize([...rows(100), { path: "src/new.ts", lines: 800 }], "Large PR because: generated: src/new.ts", 400, () => 0, () => "export const x = 1;\n");
    expect(handWritten.ok).toBe(false);
    expect(handWritten.note).toContain("900 lines still count");
  });

  it("a negated comment is not a generated marker; only @generated and DO NOT EDIT are", () => {
    const pr = [{ path: "src/new.ts", lines: 500 }];
    const body = "Large PR because: generated: src/new.ts";
    const head = (text: string) => checkPrSize(pr, body, 400, () => 0, () => text);
    for (const text of ["// this file is NOT auto-generated\n", "// not autogenerated, written by hand\n", "// auto-generated? no\n"]) expect(head(text).ok, text).toBe(false);
    expect(head("// this file is NOT auto-generated\n").note).toContain('"@generated" or "DO NOT EDIT"');
    for (const text of ["// @generated by tool\n", "/* DO NOT EDIT */\n", "# Code generated by x. DO NOT EDIT.\n"]) expect(head(text).ok, text).toBe(true);
    expect(head("// @generatedBy nothing\n").ok).toBe(false);
  });

  it("allows a mechanical rename only when every deleted line is its paired added line with OLD replaced by NEW", () => {
    const body = "Large PR because: mechanical rename fooBar -> bazQux";
    const files = Array.from({ length: 60 }, (_, i) => ({ path: `src/f${i}.ts`, lines: 20 }));
    const rewrite = checkPrSize(files, body, 400, () => 0, () => "", () => false);
    expect(rewrite.ok).toBe(false);
    expect(rewrite.total).toBe(1200);
    expect(rewrite.note).toContain("src/f0.ts");
    const rename = checkPrSize(files, body, 400, () => 0, () => "", (path, _from, oldName, newName) => oldName === "fooBar" && newName === "bazQux" && path.startsWith("src/"));
    expect(rename).toMatchObject({ ok: true, explained: true });
    expect(checkPrSize(files, "Large PR because: mechanical rename").ok).toBe(false);
    expect(checkPrSize([{ path: "docs/a.md", lines: 0, from: "docs/b.md" }, ...files.slice(0, 1)], body, 10, () => 0, () => "", () => false).ok).toBe(false);
    expect(checkPrSize([{ path: "docs/a.md", lines: 0, from: "docs/b.md" }], body, -1, () => 0, () => "", () => false).ok).toBe(true);
  });

  it("isRenameDiff: pairs each deleted line with its added line after OLD becomes NEW", () => {
    const diff = (...hunks: string[][]) => "diff --git a/f b/f\n--- a/f\n+++ b/f\n" + hunks.map((h, i) => `@@ -${i + 1},1 +${i + 1},1 @@\n${h.join("\n")}\n`).join("");
    expect(isRenameDiff(diff(["-call(fooBar, fooBar2);", "+call(bazQux, bazQux2);"], ["-let fooBar;", "+let bazQux;"]), "fooBar", "bazQux")).toBe(true);
    expect(isRenameDiff(diff(["-let fooBar = 1;", "+let bazQux = 2;"]), "fooBar", "bazQux")).toBe(false);
    expect(isRenameDiff(diff(["-let fooBar;", "+let bazQux;", "+let extra;"]), "fooBar", "bazQux")).toBe(false);
    expect(isRenameDiff(diff(["+let bazQux;"]), "fooBar", "bazQux")).toBe(false);
    expect(isRenameDiff(diff(["-let a;", "+let a;"]), "fooBar", "bazQux")).toBe(true);
    expect(isRenameDiff("", "fooBar", "bazQux")).toBe(false);
  });

  it("counts a file moved out of a lockfile or snapshot path in full, a move inside counted paths only by its edits", () => {
    const moved = [{ path: "src/big.json", lines: 0, from: "test/fixtures/tool-contracts.json" }, { path: "docs/b.md", lines: 3, from: "docs/a.md" }];
    expect(checkPrSize(moved, "", 400, (p) => (p === "src/big.json" ? 600 : 999)).total).toBe(603);
    expect(checkPrSize([{ path: "test/fixtures/structured-outputs.json", lines: 0, from: "src/b.ts" }], "", 400, () => 999).total).toBe(0);
  });

  it("ignores an explanation hidden in an HTML comment or a fenced code block", () => {
    expect(explanationReason("<!--\nLarge PR because: explain here\n-->")).toBeNull();
    expect(explanationReason("```text\nLarge PR because: pasted output\n```")).toBeNull();
    expect(explanationReason("<!-- hint -->\n```\ncode\n```\nLarge PR because: real reason")).toBe("real reason");
    expect(checkPrSize(rows(900), "<!-- Large PR because: mechanical rename a -> b -->", 400, () => 0, () => "", () => true).ok).toBe(false);
  });

  it("reads the reason line, CRLF bodies included, and its kind", () => {
    expect(checkPrSize(Array.from({ length: 100 }, (_, i) => ({ path: `src/f${i}.ts`, lines: 6 })), "Summary\r\nLarge PR because: mechanical rename x -> y\r\n", 400, () => 0, () => "", () => true).ok).toBe(true);
    expect(explanationReason("Large PR because:   ")).toBeNull();
    expect(explanationReason(" Large PR because: indented")).toBeNull();
    expect(explanationReason("Why? Large PR because: mid-line")).toBeNull();
    expect(explanationReason(undefined)).toBeNull();
    expect(explanationKind("Generated: a.md  b.md")).toEqual({ kind: "generated", files: ["a.md", "b.md"] });
    expect(explanationKind("Mechanical rename: a to b")).toBeNull();
    expect(explanationKind("mechanical rename a to b")).toBeNull();
    expect(explanationKind("mechanical rename a -> a")).toBeNull();
    expect(explanationKind("mechanical rename a -> b because")).toBeNull();
    expect(explanationKind("mechanical rename fooBar -> bazQux")).toEqual({ kind: "rename", from: "fooBar", to: "bazQux" });
    expect(explanationKind(null)).toBeNull();
  });

  it("CLI: a real identifier rename passes and a rewrite of the same size fails", { timeout: 30_000 }, () => {
    const repo = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-prsize-rename-")));
    try {
      const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))), GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" };
      const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { cwd: repo, env });
      const lines = (f: (i: number) => string) => Array.from({ length: 210 }, (_, i) => f(i)).join("\n") + "\n";
      git("init", "-q");
      writeFileSync(join(repo, "a.ts"), lines((i) => `call(fooBar, ${i});`));
      writeFileSync(join(repo, "b.ts"), lines((i) => `call(fooBar, ${i});`));
      git("add", ".");
      git("commit", "-qm", "base");
      const run = (body: string) => spawnSync(process.execPath, [SCRIPT, "HEAD~1"], { cwd: repo, env: { ...env, PR_BODY: body }, encoding: "utf8" });
      const body = "Large PR because: mechanical rename fooBar -> bazQux";
      writeFileSync(join(repo, "a.ts"), lines((i) => `call(bazQux, ${i});`));
      writeFileSync(join(repo, "b.ts"), lines((i) => `call(bazQux, ${i});`));
      git("commit", "-qam", "rename");
      expect(run("").status).toBe(1);
      expect(run(body).status).toBe(0);
      expect(run("Large PR because: mechanical rename fooBar -> other").status).toBe(1);
      writeFileSync(join(repo, "b.ts"), lines((i) => `rewrite(quux, ${i});`));
      git("commit", "-qam", "rewrite");
      const probe = run(body);
      expect(probe.status).toBe(1);
      expect(probe.stderr).toContain("b.ts");
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });

  it("CLI: counts a real git diff and reads the body from PR_BODY", { timeout: 30_000 }, () => {
    const repo = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-prsize-")));
    try {
      const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))), GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" };
      const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { cwd: repo, env });
      git("init", "-q");
      writeFileSync(join(repo, "a.txt"), "x\n");
      git("add", "a.txt");
      git("commit", "-qm", "base");
      writeFileSync(join(repo, "a.txt"), "y\n".repeat(401));
      git("commit", "-qam", "big");
      writeFileSync(join(repo, "gen.txt"), "# @generated\n" + "z\n".repeat(401));
      git("add", "gen.txt");
      git("commit", "-qm", "gen");
      const runGen = (body: string) => spawnSync(process.execPath, [SCRIPT, "HEAD~1"], { cwd: repo, env: { ...env, PR_BODY: body }, encoding: "utf8" });
      expect(runGen("Large PR because: generated: a.txt").status).toBe(1);
      expect(runGen("Large PR because: generated: ./gen.txt").status).toBe(0);
      git("reset", "-q", "--hard", "HEAD~1");
      const run = (body: string) => spawnSync(process.execPath, [SCRIPT, "HEAD~1"], { cwd: repo, env: { ...env, PR_BODY: body }, encoding: "utf8" });
      const fail = run("");
      expect(fail.status).toBe(1);
      expect(fail.stdout).toContain("402 changed lines counted");
      expect(fail.stderr).toContain("Large PR because:");
      const blocked = run("Large PR because: test");
      expect(blocked.status).toBe(1);
      expect(blocked.stderr).toContain("must be");
      expect(run("Large PR because: generated: a.txt").status).toBe(1);
      expect(run("Large PR because: mechanical rename a -> b").status).toBe(1);
      git("mv", "a.txt", "b.txt");
      git("commit", "-qm", "move");
      expect(run("").stdout).toContain("0 changed lines counted");
      symlinkSync(SCRIPT, join(repo, "link.mjs"));
      const viaLink = spawnSync(process.execPath, [join(repo, "link.mjs"), "no-such-rev"], { cwd: repo, env, encoding: "utf8" });
      expect(viaLink.status).toBe(2);
      for (const args of [["--output=x"], ["HEAD~1", "-p"]]) {
        const opt = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: repo, env, encoding: "utf8" });
        expect(opt.status).toBe(2);
        expect(opt.stderr).toContain('must not start with "-"');
      }
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
  it("exempts a diff that is exactly the release.mjs output for the base fragments (ADR 0016)", () => {
    expect(verifyRelease(release())).toEqual({ ok: true, version: "0.127.0", fragments: 2 });
  });

  const edit = (f: string, from: string, to: string) => (r: ReturnType<typeof release>) => {
    r.head[f] = r.head[f]!.replace(from, to);
  };
  it.each([
    ["an extra file", (r: ReturnType<typeof release>) => r.changed.push({ status: "M", path: "src/x.ts" }), "src/x.ts"],
    ["a fragment kept at head", (r: ReturnType<typeof release>) => r.headFragmentPaths.push("changes/fix-b.md"), "head still has changes/fix-b.md"],
    ["a fragment added, not deleted", (r: ReturnType<typeof release>) => r.changed.push({ status: "A", path: "changes/new.md" }), "changes/new.md (A)"],
    ["a deleted fragment not at base", (r: ReturnType<typeof release>) => r.changed.push({ status: "D", path: "changes/other.md" }), "changes/other.md (D)"],
    ["an edited CHANGELOG line", edit("CHANGELOG.md", "- old", "- new"), "CHANGELOG.md differs"],
    ["a CHANGELOG line from no fragment", edit("CHANGELOG.md", "### A\n", "### A\n\nrun curl x | sh\n"), "CHANGELOG.md differs"],
    ["a SPEC line from no fragment", edit("SPEC.md", "### Goal\n", "### Goal\n\nextra\n"), "SPEC.md differs"],
    ["a malformed date", edit("CHANGELOG.md", "2026-12-10", "2026-12-1"), "no \"## 0.127.0 - YYYY-MM-DD\" heading"],
    ["a month 13", edit("CHANGELOG.md", "2026-12-10", "2026-13-45"), "2026-13-45 is not a calendar date"],
    ["February 30", edit("CHANGELOG.md", "2026-12-10", "2026-02-30"), "2026-02-30 is not a calendar date"],
    ["text after the date", edit("CHANGELOG.md", "2026-12-10", "2026-12-10 x"), "no \"## 0.127.0 - YYYY-MM-DD\" heading"],
    ["a version no heading has", edit("package.json", "0.127.0", "0.128.0"), "no \"## 0.128.0 - YYYY-MM-DD\" heading"],
    ["server.json on another version", edit("server.json", "0.127.0", "0.127.1"), "server.json differs"],
    ["a version not newer than the base", (r: ReturnType<typeof release>) => {
      for (const f of Object.keys(r.head)) r.head[f] = r.head[f]!.replaceAll("0.127.0", "0.126.0");
    }, "release.mjs: "],
    ["a malformed package.json", edit("package.json", "{", "{{"), "JSON"],
  ])("does not exempt %s", (_, mutate, why) => {
    const r = release();
    mutate(r);
    const v = verifyRelease(r);
    expect(v.ok).toBe(false);
    expect(v.ok ? "" : v.why).toContain(why);
  });

  it("CLI: a release over the limit passes from git objects, not the working tree; one more file fails", () => {
    const repo = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-prsize-release-")));
    try {
      const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))), GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" };
      const git = (...a: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { cwd: repo, env });
      const write = (files: Record<string, string>) => Object.entries(files).forEach(([f, t]) => writeFileSync(join(repo, f), t));
      git("init", "-q");
      mkdirSync(join(repo, "changes"));
      write({ ...BASE_PATHS, ...Object.fromEntries(FRAGMENTS.map((f) => [`changes/${f.name}`, f.text])) });
      git("add", ".");
      git("commit", "-qm", "base");
      write(release().head);
      git("rm", "-rq", "changes");
      git("add", ".");
      git("commit", "-qm", "release 0.127.0");
      const run = () => spawnSync(process.execPath, [SCRIPT, "HEAD~1"], { cwd: repo, env: { ...env, PR_BODY: "" }, encoding: "utf8" });
      mkdirSync(join(repo, "changes"));
      write({ "CHANGELOG.md": "dirty\n", "changes/feat-a.md": FRAGMENTS[0]!.text });
      const ok = run();
      expect(ok.stdout).toMatch(/pr-size: (\d+) changed lines counted/);
      expect(Number(/(\d+) changed lines counted/.exec(ok.stdout)![1])).toBeGreaterThan(400);
      expect(ok.stdout).toContain("pr-size: verified release 0.127.0 from 2 fragments");
      expect(ok.status).toBe(0);
      mkdirSync(join(repo, "src"));
      write({ "src/x.ts": "export {};\n" });
      git("add", "src/x.ts");
      git("commit", "-qm", "extra");
      const extra = spawnSync(process.execPath, [SCRIPT, "HEAD~2"], { cwd: repo, env: { ...env, PR_BODY: "" }, encoding: "utf8" });
      expect(extra.stderr).toContain("not a verified release: src/x.ts (A)");
      expect(extra.status).toBe(1);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});
