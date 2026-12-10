import { readFileSync } from "node:fs";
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
  it("weekly plus manual, read-only contents, issues write, one fixed title, never the Carta host", () => {
    expect(workflow).toMatch(/^ {4}- cron: "29 14 \* \* 3"$/m);
    expect(workflow).toContain("  workflow_dispatch:");
    expect(workflow).toMatch(/^permissions:\n {2}contents: read\n/m);
    expect(workflow).toMatch(/^ {4}permissions:\n {6}contents: read\n {6}issues: write\n {4}steps:/m);
    expect(workflow).not.toMatch(/contents: write|secrets\./);
    expect(workflow.match(/GH_TOKEN/g)).toHaveLength(2); // the comment and the issue step only
    expect(workflow).toContain(`TITLE: "${ISSUE_TITLE}"`);
    expect(workflow + script).not.toContain("servicos.curitiba");
  });
});
