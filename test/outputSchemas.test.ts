import { readFileSync } from "node:fs";
import { AjvJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/ajv";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { Int, IsoDate, IsoDateTime } from "../src/tools/common.js";
import { tools } from "../src/tools/index.js";
import { connectClient } from "./helpers.js";

// 0.93.0 slimmed the outputSchema of every tool (SPEC.md): the date, date-time and integer scalars no longer carry zod's
// leap-year `pattern` and +/-9007199254740991 range. These tests keep what a client sees honest: recorded real outputs
// still pass the published JSON Schema and the zod schema, the scalars accept and refuse what zod's own did, and no
// outputSchema carries the long forms again.

interface Sample {
  tool: string;
  args: Record<string, unknown>;
  out: unknown;
}

// Up to 7 structuredContent samples per tool, recorded from the v0.92.0 server (before the slimming) while the test suite
// ran on the synthetic fixtures; each adds fields or null/value shapes the others lack.
const SAMPLES = JSON.parse(readFileSync(new URL("./fixtures/structured-outputs.json", import.meta.url), "utf8")) as Sample[];

async function publishedOutputSchemas(): Promise<Map<string, Record<string, unknown>>> {
  const client = await connectClient();
  try {
    return new Map((await client.listTools()).tools.map((t) => [t.name, JSON.parse(JSON.stringify(t.outputSchema)) as Record<string, unknown>]));
  } finally {
    await client.close();
  }
}

describe("recorded outputs against the published outputSchemas", () => {
  it("records at least one sample for each of the tools", () => {
    expect([...new Set(SAMPLES.map((s) => s.tool))].sort()).toEqual(tools.map((t) => t.name).sort());
  });

  it("every sample passes the JSON Schema of tools/list (the SDK's Ajv, formats on) and the zod schema", async () => {
    const schemas = await publishedOutputSchemas();
    const ajv = new AjvJsonSchemaValidator();
    const failures: string[] = [];
    for (const s of SAMPLES) {
      const schema = schemas.get(s.tool);
      const tool = tools.find((t) => t.name === s.tool);
      if (!schema || !tool) {
        failures.push(`${s.tool}: no such tool`);
        continue;
      }
      const json = ajv.getValidator(schema)(s.out);
      if (!json.valid) failures.push(`${s.tool} ${JSON.stringify(s.args)}: JSON Schema: ${json.errorMessage}`);
      const zod = (tool.outputSchema as { safeParse(v: unknown): { success: boolean } }).safeParse(s.out);
      if (!zod.success) failures.push(`${s.tool} ${JSON.stringify(s.args)}: zod`);
    }
    expect(failures).toEqual([]);
  });

  it("the published JSON Schema still refuses a wrong type, a bad date and a missing field", async () => {
    const schemas = await publishedOutputSchemas();
    const ajv = new AjvJsonSchemaValidator();
    const sample = SAMPLES.find((s) => s.tool === "city_calendar" && (s.out as { checked_at?: string }).checked_at);
    expect(sample, "a city_calendar sample with checked_at").toBeDefined();
    const validate = ajv.getValidator(schemas.get("city_calendar")!);
    const out = sample!.out as Record<string, unknown>;
    expect(validate(out).valid).toBe(true);
    expect(validate({ ...out, checked_at: "2026-02-30" }).valid).toBe(false);
    expect(validate({ ...out, checked_at: 5 }).valid).toBe(false);
    const without = { ...out };
    delete without.checked_at;
    expect(validate(without).valid).toBe(false);
  });
});

describe("the output scalars keep the rule of zod's own", () => {
  // zod's own checks, as the reference.
  const zDate = z.string().date();
  const zDateTime = z.string().datetime();
  const zInt = z.number().int();
  const dates = ["2026-12-08", "2024-02-29", "2026-02-29", "2026-02-30", "2026-13-01", "2026-1-1", "26-12-08", "2026-12-08T00:00:00Z", "", "x", " 2026-12-08"];
  const dateTimes = [
    "2026-12-08T10:00:00Z",
    "2026-12-08T10:00:00.123Z",
    "2026-12-08T10:00:00+00:00",
    "2026-12-08T10:00:00-03:00",
    "2026-12-08T10:00:00",
    "2026-12-08",
    "2026-02-30T10:00:00Z",
    "2026-12-08T25:00:00Z",
    "2026-12-08 10:00:00Z",
    "",
    "x",
  ];
  const numbers = [0, 1, -1, 1.5, 2 ** 53 - 1, 2 ** 53, -(2 ** 53 - 1), 2 ** 60, Infinity, NaN, "1", null];

  it("IsoDate accepts and refuses what z.string().date() does", () => {
    for (const v of dates) expect(IsoDate.safeParse(v).success, JSON.stringify(v)).toBe(zDate.safeParse(v).success);
    for (const v of [1, null, undefined]) expect(IsoDate.safeParse(v).success).toBe(false);
  });

  it("IsoDateTime accepts and refuses what z.string().datetime() does", () => {
    for (const v of dateTimes) expect(IsoDateTime.safeParse(v).success, JSON.stringify(v)).toBe(zDateTime.safeParse(v).success);
    for (const v of [1, null, undefined]) expect(IsoDateTime.safeParse(v).success).toBe(false);
  });

  it("Int accepts and refuses what z.number().int() does; .min and .nullable still apply", () => {
    for (const v of numbers) expect(Int.safeParse(v).success, String(v)).toBe(zInt.safeParse(v).success);
    expect(Int.min(0).safeParse(-1).success).toBe(false);
    expect(Int.min(0).safeParse(0).success).toBe(true);
    expect(Int.nullable().safeParse(null).success).toBe(true);
    expect(Int.nullable().safeParse(1.5).success).toBe(false);
  });
});

describe("no outputSchema carries zod's long forms", () => {
  it("has no date pattern and no safe-integer range", async () => {
    const schemas = await publishedOutputSchemas();
    const found: string[] = [];
    const walk = (node: unknown, where: string): void => {
      if (Array.isArray(node)) return node.forEach((n, i) => walk(n, `${where}/${i}`));
      if (node === null || typeof node !== "object") return;
      const o = node as Record<string, unknown>;
      if (typeof o.pattern === "string" && (o.format === "date" || o.format === "date-time")) found.push(`${where}: ${String(o.format)} pattern`);
      if (o.minimum === -9007199254740991 || o.maximum === 9007199254740991) found.push(`${where}: safe-integer range`);
      for (const [k, v] of Object.entries(o)) walk(v, `${where}/${k}`);
    };
    for (const [name, schema] of schemas) walk(schema, name);
    expect(found, "use IsoDate, IsoDateTime and Int from tools/common.ts in outputSchemas (an inputSchema keeps zod's own form)").toEqual([]);
  });
});
