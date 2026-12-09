import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkPrSize, explanationKind, explanationReason, isExcluded, parseNumstat } from "../scripts/pr-size.mjs";

const SCRIPT = fileURLToPath(new URL("../scripts/pr-size.mjs", import.meta.url));
const rows = (n: number) => [{ path: "src/a.ts", lines: n }];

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

  it("allows over 400 lines when the named generated files take it back to 400 or less", () => {
    const pr = [...rows(300), { path: "docs/generated/api.md", lines: 700 }, { path: "docs/generated/b.md", lines: 150 }];
    const ok = checkPrSize(pr, "Large PR because: generated: docs/generated/api.md, `docs/generated/b.md`");
    expect(ok).toMatchObject({ total: 1150, ok: true, explained: true });
    const partial = checkPrSize(pr, "Large PR because: generated: docs/generated/api.md");
    expect(partial.ok).toBe(false);
    expect(partial.note).toContain("450 lines still count");
    const handWritten = checkPrSize([...rows(500), { path: "docs/generated/api.md", lines: 700 }], "Large PR because: generated: docs/generated/api.md");
    expect(handWritten.ok).toBe(false);
    expect(handWritten.note).toContain("500 lines still count");
  });

  it("allows a mechanical rename of many small edits and blocks one with a real change in a file", () => {
    const many = Array.from({ length: 200 }, (_, i) => ({ path: `src/f${i}.ts`, lines: 4 }));
    expect(checkPrSize(many, "Large PR because: mechanical rename of fooBar to bazQux")).toMatchObject({ total: 800, ok: true, explained: true });
    const mixed = [...many, { path: "src/new.ts", lines: 21 }];
    const r = checkPrSize(mixed, "Large PR because: mechanical rename of fooBar to bazQux");
    expect(r.ok).toBe(false);
    expect(r.note).toContain("src/new.ts has 21 changed lines");
    expect(checkPrSize([...many, { path: "src/edge.ts", lines: 20 }], "Large PR because: mechanical rename").ok).toBe(true);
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
    expect(checkPrSize(rows(900), "<!-- Large PR because: mechanical rename -->").ok).toBe(false);
  });

  it("reads the reason line, CRLF bodies included, and its kind", () => {
    expect(checkPrSize(Array.from({ length: 100 }, (_, i) => ({ path: `src/f${i}.ts`, lines: 5 })), "Summary\r\nLarge PR because: mechanical rename of x to y\r\n").ok).toBe(true);
    expect(explanationReason("Large PR because:   ")).toBeNull();
    expect(explanationReason(" Large PR because: indented")).toBeNull();
    expect(explanationReason("Why? Large PR because: mid-line")).toBeNull();
    expect(explanationReason(undefined)).toBeNull();
    expect(explanationKind("Generated: a.md  b.md")).toEqual({ kind: "generated", files: ["a.md", "b.md"] });
    expect(explanationKind("Mechanical rename: a to b")).toBeNull();
    expect(explanationKind("mechanical rename a to b")).toEqual({ kind: "rename" });
    expect(explanationKind(null)).toBeNull();
  });

  it("CLI: counts a real git diff and reads the body from PR_BODY", () => {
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
      const run = (body: string) => spawnSync(process.execPath, [SCRIPT, "HEAD~1"], { cwd: repo, env: { ...env, PR_BODY: body }, encoding: "utf8" });
      const fail = run("");
      expect(fail.status).toBe(1);
      expect(fail.stdout).toContain("402 changed lines counted");
      expect(fail.stderr).toContain("Large PR because:");
      const blocked = run("Large PR because: test");
      expect(blocked.status).toBe(1);
      expect(blocked.stderr).toContain("must be");
      expect(run("Large PR because: generated: a.txt").status).toBe(0);
      expect(run("Large PR because: mechanical rename").status).toBe(1);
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
});
