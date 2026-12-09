import { afterEach, describe, expect, it, vi } from "vitest";
import { MASK, maskObject } from "../src/mask.js";
import { CHECKED_AT, LIST_DATE, LIST_VERSION, SOURCE_URL, SUS_MEDICINES, type SusMedicine } from "../src/sources/farmaciaCuritibana.js";
import { LIST_MAX_AGE_DAYS, listStaleNote, susMedicinesOutput, susMedicinesResult } from "../src/tools/susMedicines.js";
import { connectClient, stubFetch } from "./helpers.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

const NOW = new Date("2026-12-09T15:00:00Z");
const run = (args: { query?: string; limit?: number }, list?: readonly SusMedicine[]) =>
  susMedicinesOutput.parse(susMedicinesResult({ limit: 30, ...args }, NOW, list));

describe("sus_medicines list data", () => {
  it("holds the 128 items transcribed from the annex, in printed order (Aciclovir first, Vitamina B1 last)", () => {
    expect(SUS_MEDICINES).toHaveLength(128);
    expect(SUS_MEDICINES[0]).toMatchObject({ name: "Aciclovir", strength: "200 mg", form: "comprimido" });
    expect(SUS_MEDICINES.at(-1)).toMatchObject({ name: "Vitamina B1", strength: "300 mg", form: "comprimido" });
  });

  it("is dated with the list's own version and date, not the date of the 2026 document that carries it", () => {
    expect(LIST_VERSION).toBe("v.4");
    expect(LIST_DATE).toBe("2024-02-28");
    expect(SOURCE_URL).toBe("https://mid.curitiba.pr.gov.br/2026/00464535.pdf");
  });

  it("every item has a non-empty name and no empty or untrimmed part", () => {
    for (const m of SUS_MEDICINES) {
      expect(m.name.length, JSON.stringify(m)).toBeGreaterThan(1);
      for (const v of [m.name, m.strength, m.form, m.condition]) {
        if (v !== null) expect(v, JSON.stringify(m)).toBe(v.trim());
        if (v !== null) expect(v.length, JSON.stringify(m)).toBeGreaterThan(0);
      }
    }
  });

  it("no item text holds a CPF-, e-mail- or phone-shaped string (the shared masking finds nothing to mask)", () => {
    for (const m of SUS_MEDICINES) {
      for (const v of [m.name, m.strength, m.form, m.condition]) {
        if (v === null) continue;
        expect(maskObject(v).text, JSON.stringify(m)).not.toContain(MASK);
        expect(v).not.toMatch(/@|https?:|www\./);
      }
    }
  });

  it("the hard lines of the annex split as printed", () => {
    const by = (name: string, strength?: string) => SUS_MEDICINES.filter((m) => m.name === name && (strength === undefined || m.strength === strength));
    expect(by("Amoxicilina")[0]).toEqual({ name: "Amoxicilina", strength: "500 mg", form: "cápsula", condition: null });
    expect(by("Benzilpenicilina", "1.200.000 UI")[0]).toEqual({
      name: "Benzilpenicilina",
      strength: "1.200.000 UI",
      form: null,
      condition: "a aplicação do medicamento deve ocorrer na unidade de saúde",
    });
    expect(by("Amoxicilina + clavulanato de potássio")[0]).toMatchObject({
      strength: "250mg/5mL + 62,5 mg/5mL",
      form: "suspensão oral",
      condition: "distribuído exclusivamente para crianças até 14 anos",
    });
    expect(by("Carbonato de cálcio").map((m) => m.strength)).toEqual([
      "equivalente a 500 mg de cálcio + vitamina D 400 UI",
      "equivalente a 500 mg de cálcio",
    ]);
    expect(by("Sulfato ferroso", "(40 mg de ferro elementar)")[0]).toMatchObject({ form: "comprimido", condition: null });
    expect(SUS_MEDICINES.find((m) => m.name.startsWith("Solução otológica"))).toEqual({
      name: "Solução otológica (polimixina B + neomicina + fluocinolona + lidocaína)",
      strength: null,
      form: null,
      condition: null,
    });
    expect(by("Piridoxina, cloridrato")[0]).toMatchObject({ strength: "40mg", form: "comprimido" });
  });
});

describe("sus_medicines search", () => {
  it("matches accents and case away: amoxicilina, AMOXICILINA and Amoxicilína give the same items", () => {
    const a = run({ query: "amoxicilina" });
    expect(a.data.total).toBeGreaterThanOrEqual(3);
    expect(a.data.items[0]).toEqual({ name: "Amoxicilina", strength: "500 mg", form: "cápsula", condition: null });
    expect(run({ query: "AMOXICILINA" }).data.items).toEqual(a.data.items);
    expect(run({ query: "Amoxicilína" }).data.items).toEqual(a.data.items);
  });

  it("finds an accented name from an unaccented query and a part of a name", () => {
    expect(run({ query: "acido folico" }).data.items.map((m) => m.name)).toEqual(["Ácido fólico", "Ácido fólico"]);
    const part = run({ query: "tiroxina" }).data.items;
    expect(part.map((m) => m.strength)).toEqual(["100 mcg", "25 mcg", "50 mcg"]);
  });

  it("finds a combined product by its second ingredient (it is in the strength text)", () => {
    expect(run({ query: "benserazida" }).data.total).toBe(4);
  });

  it("limit cuts the items but total stays the match count", () => {
    const r = run({ query: "mg", limit: 5 });
    expect(r.data.items).toHaveLength(5);
    expect(r.data.total).toBeGreaterThan(5);
    const all = run({ limit: 150 });
    expect(all.data.total).toBe(128);
    expect(all.data.items).toHaveLength(128);
    expect(run({}).data.items).toHaveLength(30);
  });

  it("no match is total 0 with a note that points to the 156 and the unit, not an error", () => {
    const r = run({ query: "zzzzzz" });
    expect(r.data.total).toBe(0);
    expect(r.data.items).toEqual([]);
    expect(r.note).toMatch(/No item matches/);
    expect(r.note).toMatch(/Central 156/);
    expect(r.note).toMatch(/unidade de saúde/);
  });

  it("uses an injected list (synthetic items)", () => {
    const list: SusMedicine[] = [{ name: "Fictícia", strength: "1 mg", form: "comprimido", condition: null }];
    expect(run({ query: "ficticia" }, list).data.items).toEqual(list);
    expect(run({ query: "amoxicilina" }, list).data.total).toBe(0);
  });
});

describe("sus_medicines answer", () => {
  it("carries the list version and date, the source PDF, the check date and the pickup text", () => {
    const r = run({ query: "amoxicilina" });
    expect(r.data.list_version).toBe("v.4");
    expect(r.data.list_date).toBe("2024-02-28");
    expect(r.source_url).toBe(SOURCE_URL);
    expect(r.checked_at).toBe(CHECKED_AT);
    expect(r.data.pickup).toMatch(/SUS/);
  });

  it("the note says there is no stock information, no dosage or medical advice, and that nothing is fetched", () => {
    const r = run({});
    expect(r.note).toMatch(/Stock is not known/);
    expect(r.note).toMatch(/No dosage or medical advice/);
    expect(r.note).toMatch(/no network call/);
    expect(r.note).toMatch(/not affiliated/);
  });

  it("warns that the list may be outdated from day 366 after the list date, not on day 365", () => {
    const day = (n: number) => new Date(Date.parse(`${LIST_DATE}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
    expect(LIST_MAX_AGE_DAYS).toBe(365);
    expect(listStaleNote(day(365))).not.toMatch(/outdated/);
    expect(listStaleNote(day(365))).toMatch(/newer version/);
    const stale = listStaleNote(day(366));
    expect(stale).toMatch(/366 days ago \(more than 365\)/);
    expect(stale).toMatch(/may be outdated/);
    expect(stale).toMatch(/newer version/);
  });

  it("with a fixed clock: fresh on day 365 and stale on day 366 in the whole answer", () => {
    const at = (iso: string) => susMedicinesResult({ limit: 1 }, new Date(iso)).note;
    expect(at("2025-02-27T15:00:00Z")).not.toMatch(/outdated/);
    expect(at("2025-02-28T15:00:00Z")).toMatch(/may be outdated/);
    // The real list is dated 2024-02-28, so a call today is stale.
    expect(at("2026-12-09T15:00:00Z")).toMatch(/may be outdated/);
  });

  it("the Curitiba date decides the day (03:00 UTC is midnight in Curitiba)", () => {
    expect(susMedicinesResult({ limit: 1 }, new Date("2025-02-28T02:59:00Z")).note).not.toMatch(/outdated/);
    expect(susMedicinesResult({ limit: 1 }, new Date("2025-02-28T03:00:00Z")).note).toMatch(/may be outdated/);
  });
});

describe("sus_medicines over MCP", () => {
  it("is read-only, closed-world, valid against its output schema, and makes no fetch", async () => {
    const calls = stubFetch({});
    const client = await connectClient();
    const { tools } = await client.listTools();
    expect(tools.find((t) => t.name === "sus_medicines")?.annotations).toMatchObject({ readOnlyHint: true, openWorldHint: false });
    const res = await client.callTool({ name: "sus_medicines", arguments: { query: "amoxicilina" } });
    expect(res.isError).toBeFalsy();
    const out = susMedicinesOutput.parse(res.structuredContent);
    expect(out.data.total).toBeGreaterThanOrEqual(1);
    expect(out.data.items[0]).toEqual({ name: "Amoxicilina", strength: "500 mg", form: "cápsula", condition: null });
    expect(calls).toHaveLength(0);
  });

  it("rejects a query shorter than 2 characters and a limit over 150", async () => {
    stubFetch({});
    const client = await connectClient();
    for (const args of [{ query: "a" }, { limit: 151 }, { limit: 0 }]) {
      const res = await client.callTool({ name: "sus_medicines", arguments: args });
      expect(res.isError, JSON.stringify(args)).toBe(true);
    }
  });
});
