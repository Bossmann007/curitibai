import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CHECKS, ISSUE_TITLE, SKIPPED, failureOf, report, unwatched } from "../scripts/watch-sources.mjs";
import { ALLOWED_HOSTS } from "../src/config.js";
import { tools } from "../src/tools/index.js";

const check = CHECKS[0]!;
const okResult = { content: [], structuredContent: { data: { datasets: [{ id: "x" }] } } };
const workflow = readFileSync(new URL("../.github/workflows/source-watch.yml", import.meta.url), "utf8");
const script = readFileSync(new URL("../scripts/watch-sources.mjs", import.meta.url), "utf8");

describe("watch-sources failure decision", () => {
  it("a passing call gives no failure", () => {
    expect(failureOf(check, { result: okResult })).toBeNull();
  });

  it("a malformed payload gives a failure entry naming the tool, host and error", () => {
    const bad = { isError: true, content: [{ type: "text", text: "<html>not json" }] };
    expect(failureOf(check, { result: bad })).toEqual({ tool: check.tool, host: check.host, error: "error result without a JSON payload" });
    expect(failureOf(check, { result: "garbage" })?.error).toBe("malformed result");
    expect(failureOf(check, { result: { content: [], structuredContent: { data: "x" } } })?.error).toBe("no structured data");
  });

  it("an error result, an output-schema rejection, a stale copy and an empty answer are failures", () => {
    const err = { isError: true, content: [{ type: "text", text: JSON.stringify({ error: "layout_changed", message: "header moved" }) }] };
    expect(failureOf(check, { result: err })?.error).toBe("layout_changed: header moved");
    expect(failureOf(check, { thrown: new Error("Structured content does not match the tool's output schema") })?.error).toContain("output schema");
    expect(failureOf(check, { result: { structuredContent: { data: { stale: true, datasets: [1] } } } })?.error).toContain("stale");
    expect(failureOf(check, { result: { structuredContent: { data: { total: 0, datasets: [] } } } })?.error).toBe("no datasets");
    expect(failureOf({ ...check, need: "rates" }, { result: { structuredContent: { data: { rates: null } } } })?.error).toBe("no rates");
    expect(failureOf({ ...check, need: "count" }, { result: { structuredContent: { data: { count: 0, alerts: [] } } } })).toBeNull();
  });

  it("the report strips mentions, backticks, pipes and control characters from source text", () => {
    const text = report([{ tool: "t", host: "h", error: "@someone `x` | y\n<b>" }], new Date("2026-12-10T00:00:00Z"));
    expect(text).toContain("| t | h | someone x / y b |");
    expect(text).not.toMatch(/@someone|<b>/);
    expect(report([{ tool: "t", host: "h", error: "[x](https://evil.example)" }], new Date())).toContain("| t | h | x (https evil.example) |");
  });

  it("every registered tool is checked or skipped; a new one is a failure entry", () => {
    const names = tools.map((t) => t.name);
    expect(unwatched(names)).toEqual([]);
    expect(unwatched([...names, "new_tool"])).toEqual([{ tool: "new_tool", host: "?", error: "not in CHECKS or SKIPPED" }]);
    for (const c of CHECKS) {
      expect(SKIPPED[c.tool], c.tool).toBeUndefined();
      expect(ALLOWED_HOSTS as readonly string[], c.tool).toContain(c.host);
    }
  });
});

describe("source-watch workflow", () => {
  const jobs = workflow.slice(workflow.indexOf("\njobs:\n"));
  const probe = jobs.slice(jobs.indexOf("\n  probe:\n"), jobs.indexOf("\n  issue:\n"));
  const issue = jobs.slice(jobs.indexOf("\n  issue:\n"));
  const issueRun = issue.slice(issue.indexOf("        run: |\n") + 15).replace(/^ {10}/gm, "");

  function runIssueStep(openNumber: string) {
    const dir = mkdtempSync(join(tmpdir(), "curitibai-watch-test-"));
    try {
      const log = join(dir, "gh.log");
      writeFileSync(join(dir, "gh"), `#!/usr/bin/env bash\necho "$*" >> "${log}"\n[[ "$2" == list ]] && echo "${openNumber}"\nexit 0\n`);
      chmodSync(join(dir, "gh"), 0o755);
      const r = spawnSync("bash", ["-c", issueRun], {
        encoding: "utf8",
        env: { PATH: `${dir}:${process.env.PATH}`, GITHUB_REPOSITORY: "o/r", TITLE: ISSUE_TITLE, REPORT: "body" },
      });
      return { status: r.status, calls: readFileSync(log, "utf8").trim().split("\n") };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  it("weekly plus manual, never the Carta host", () => {
    expect(workflow).toMatch(/^ {4}- cron: "29 14 \* \* 3"$/m);
    expect(workflow).toContain("  workflow_dispatch:");
    expect(workflow + script).not.toContain("servicos.curitiba");
  });

  it("the probe job reads only; the issue job writes issues only and runs no install or build", () => {
    expect(workflow).toMatch(/^permissions:\n {2}contents: read\n\n/m);
    expect(probe).toMatch(/\n {4}permissions:\n {6}contents: read\n {4}outputs:/);
    expect(issue).toMatch(/\n {4}permissions:\n {6}issues: write\n {4}steps:/);
    expect(probe).not.toContain(": write");
    expect(workflow).not.toMatch(/contents: write|secrets\./);
    expect(issue).not.toMatch(/npm|build|checkout|setup-node|scripts\//);
  });

  it("GH_TOKEN is only in the issue step's env, never at workflow or job level", () => {
    const lines = workflow.split("\n");
    expect(lines.filter((l) => l.includes("GH_TOKEN"))).toEqual(["          GH_TOKEN: ${{ github.token }}"]);
    expect(lines.filter((l) => /^\s*(- )?env:/.test(l))).toEqual(["      - env:"]);
    expect(probe).not.toContain("GH_TOKEN");
    expect(issue).toContain(`          TITLE: "${ISSUE_TITLE}"`);
    expect(issue.split("\n").filter((l) => /^\s*REPORT:/.test(l))).toEqual(["          REPORT: ${{ needs.probe.outputs.report }}"]);
    expect(probe).toContain("      report: ${{ steps.probe.outputs.report }}");
  });

  it("finds the open issue by exact title among github-actions issues, then comments on it or creates it", () => {
    expect(issueRun).toContain(
      "gh issue list --repo \"$GITHUB_REPOSITORY\" --state open --author \"github-actions[bot]\" --limit 1000 --json number,title --jq 'map(select(.title == env.TITLE)) | .[0].number // empty'",
    );
    const existing = runIssueStep("42");
    expect(existing.calls[0]).toContain("--author github-actions[bot] ");
    expect(existing.status).toBe(1);
    expect(existing.calls[1]).toBe("issue comment 42 --repo o/r --body body");
    const none = runIssueStep("");
    expect(none.status).toBe(1);
    expect(none.calls[1]).toBe(`issue create --repo o/r --title ${ISSUE_TITLE} --body body`);
  });
});
