import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkRelease } from "../scripts/check-release.mjs";
import { buildRelease, parseFragment } from "../scripts/release.mjs";

const fragment = (title: string, extra = "") =>
  `# ${title}\n\n## Changelog\n\nWhat ${title} changes.\n\n- a bullet\n\n## Goal\n\nWhy.\n\n## Changes\n\n1. File.\n\n` +
  `## Out of scope\n\nNothing else.\n\n## Check\n\n- scripts/verify exit 0.\n${extra}`;
const files = {
  packageJson: '{\n  "name": "curitibai-mcp",\n  "version": "0.126.0"\n}\n',
  packageLock: '{\n  "name": "curitibai-mcp",\n  "version": "0.126.0",\n  "packages": {\n    "": {\n      "version": "0.126.0"\n    }\n  }\n}\n',
  serverJson: '{\n  "version": "0.126.0",\n  "packages": [\n    {\n      "identifier": "curitibai-mcp",\n      "version": "0.126.0"\n    }\n  ]\n}\n',
  changelog: "# Changelog\n\nNewest first.\n\n## 0.126.0 - 2026-12-09\n\n- old\n",
};
const date = "2026-12-10";

describe("scripts/release.mjs", () => {
  it("moves the fragments into one CHANGELOG heading and SPEC.md, in name order, and bumps the minor version", () => {
    const r = buildRelease({ date, files, fragments: [{ name: "fix-b.md", text: fragment("B", "\nApproved: Enzo 2026-12-10\n") }, { name: "feat-a.md", text: fragment("A") }] });
    expect(r.errors).toEqual([]);
    const out = r.files!;
    expect(out["CHANGELOG.md"]).toBe(
      "# Changelog\n\nNewest first.\n\n## 0.127.0 - 2026-12-10\n\nRelease of 2 changes from `changes/` (`scripts/release.mjs`, " +
        "[ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)).\n\n### A\n\nWhat A changes.\n\n- a bullet\n\n" +
        "### B\n\nWhat B changes.\n\n- a bullet\n\n## 0.126.0 - 2026-12-09\n\n- old\n",
    );
    expect(out["SPEC.md"]).toMatch(/^# SPEC: v0\.127\.0\n\nRelease of 2 changes merged since 0\.126\.0/);
    expect(out["SPEC.md"]).toContain("## A\n\n### Goal\n\nWhy.\n\n### Changes\n\n1. File.\n\n### Out of scope\n\nNothing else.\n\n### Check\n\n- scripts/verify exit 0.\n\n## B");
    expect(out["SPEC.md"]).toContain("Approved: Enzo 2026-12-10\n");
    expect(out["SPEC.md"]).not.toContain("What A changes");
    // Only the version fields change: same bytes otherwise.
    const pairs: [string, string][] = [["package.json", files.packageJson], ["package-lock.json", files.packageLock], ["server.json", files.serverJson]];
    for (const [f, before] of pairs) {
      expect(out[f]).toBe(before.replaceAll("0.126.0", "0.127.0"));
    }
    // check-release.mjs still holds on the result.
    expect(checkRelease({ version: "0.127.0", changelog: out["CHANGELOG.md"] ?? "", tags: [], branch: "" }).errors).toEqual([]);
  });

  it("takes an explicit newer version, refuses an older or present one", () => {
    const fragments = [{ name: "feat-a.md", text: fragment("A") }];
    expect(buildRelease({ version: "1.0.0", date, files, fragments }).version).toBe("1.0.0");
    expect(buildRelease({ version: "0.126.0", date, files, fragments }).errors).toEqual(["version 0.126.0 must be X.Y.Z and newer than 0.126.0"]);
    expect(buildRelease({ version: "0.200.0", date, files: { ...files, changelog: `${files.changelog}\n## 0.200.0 - x\n` }, fragments }).errors).toEqual(["CHANGELOG.md already has 0.200.0"]);
  });

  it("an empty changes/ releases nothing", () => {
    expect(buildRelease({ date, files, fragments: [] })).toEqual({ errors: ["changes/ has no fragment: nothing to release"] });
  });

  it("names every missing, empty, unknown or repeated section of a bad fragment and writes nothing", () => {
    const bad = "Title first?\n\n## Changelog\n\n## Goal\n\nx\n\n## Goal\n\ny\n\n## Notes\n\nz\n\n# Second title\n";
    const r = buildRelease({ date, files, fragments: [{ name: "Feat/A.md", text: bad }, { name: "ok.md", text: fragment("Ok") }] });
    expect(r.files).toBeUndefined();
    expect(r.errors).toEqual([
      'Feat/A.md: name it after the branch, "/" as "-", lower case, .md',
      'Feat/A.md: the first line must be "# <title>"',
      'Feat/A.md: "## Goal" twice',
      'Feat/A.md: unexpected heading "## Notes"; sections: ## Changelog, ## Goal, ## Changes, ## Out of scope, ## Check',
      'Feat/A.md: unexpected heading "# Second title"; sections: ## Changelog, ## Goal, ## Changes, ## Out of scope, ## Check',
      'Feat/A.md: "## Changelog" is missing or empty',
      'Feat/A.md: "## Changes" is missing or empty',
      'Feat/A.md: "## Out of scope" is missing or empty',
      'Feat/A.md: "## Check" is missing or empty',
    ]);
    // A "## 1.2.3" line in a changelog body would read as a release in check-release.mjs: refused.
    expect(parseFragment("a.md", fragment("A").replace("- a bullet", "## 1.2.3")).errors).toEqual([expect.stringContaining('unexpected heading "## 1.2.3"')]);
    expect(parseFragment("a.md", fragment("A", "\n### A sub-heading is fine\n")).errors).toEqual([]);
  });

  it("CLI: --check passes with no changes/ folder; a release writes the files and deletes the fragments", () => {
    const dir = mkdtempSync(join(tmpdir(), "release-"));
    try {
      mkdirSync(join(dir, "scripts"));
      cpSync("scripts/release.mjs", join(dir, "scripts/release.mjs"));
      const names = { "package.json": files.packageJson, "package-lock.json": files.packageLock, "server.json": files.serverJson, "CHANGELOG.md": files.changelog };
      for (const [f, text] of Object.entries(names)) writeFileSync(join(dir, f), text);
      const run = (...a: string[]) => execFileSync("node", ["scripts/release.mjs", ...a], { cwd: dir, encoding: "utf8" });
      expect(run("--check")).toContain("check-changes: OK (0 fragments in changes/)");
      expect(() => run()).toThrow(/nothing to release/);
      mkdirSync(join(dir, "changes"));
      writeFileSync(join(dir, "changes/feat-a.md"), fragment("A"));
      expect(run("--check")).toContain("OK (1 fragment in changes/)");
      expect(run()).toContain("release: 0.127.0 from 1 fragment(s)");
      expect(existsSync(join(dir, "changes/feat-a.md"))).toBe(false);
      expect(JSON.parse(readFileSync(join(dir, "server.json"), "utf8")).version).toBe("0.127.0");
      expect(readFileSync(join(dir, "SPEC.md"), "utf8")).toMatch(/^# SPEC: v0\.127\.0/);
      writeFileSync(join(dir, "changes/bad.md"), "# T\n");
      expect(() => run("--check")).toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});
