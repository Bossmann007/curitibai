import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  FILE_MAX_BYTES,
  GAP_MS,
  KEPT,
  LICENSE_NOTE,
  OUTPUT_FILE,
  OUTPUT_MAX_BYTES,
  parseAnpCsv,
  parseDate,
  parsePrice,
  ROBOTS_URL,
  run,
  SOURCE_URLS,
  USER_AGENT,
} from "../scripts/fetch-fuel-prices.mjs";
import { cleanField } from "../src/mask.js";
import { ANP_DATASET_URL, ANP_LICENSE, buildFuel, FUEL_FILE, FUEL_MAX_BYTES } from "../src/sources/anp.js";
import { CSV, PLANTED } from "./anpFixture.js";

interface Call {
  url: string;
  method: string;
  userAgent: string | null;
  redirect: string | undefined;
}

/** A fetch over fixed answers: robots.txt, then the three CSV URLs. */
function fakeFetch(answers: Record<string, { status?: number; body?: string }>) {
  const calls: Call[] = [];
  const fetch = async (url: string, init: RequestInit) => {
    calls.push({
      url,
      method: init.method ?? "GET",
      userAgent: new Headers(init.headers).get("user-agent"),
      redirect: init.redirect,
    });
    const a = answers[url];
    if (!a) throw new Error(`unexpected request ${url}`);
    return new Response(a.body ?? "", { status: a.status ?? 200, headers: { "content-type": "text/csv" } });
  };
  return { fetch, calls };
}

const ROBOTS = "User-agent: *\nDisallow: /economia/pt-br/internet/*\nDisallow: /*sendto_form$\n";
const allFiles = (body = CSV) => Object.fromEntries([[ROBOTS_URL, { body: ROBOTS }], ...SOURCE_URLS.map((u) => [u, { body }])]);

describe("scripts/fetch-fuel-prices.mjs (weekly collector)", () => {
  let dir: string;
  let lines: string[];
  let sleeps: number[];
  const deps = (fetch: (url: string, init: RequestInit) => Promise<Response>) => ({
    fetch,
    now: () => new Date("2026-12-12T11:41:00Z"),
    env: { CURITIBAI_DATA_DIR: dir },
    log: (l: string) => lines.push(l),
    sleep: async (ms: number) => void sleeps.push(ms),
  });
  const output = () => JSON.parse(readFileSync(join(dir, OUTPUT_FILE), "utf8"));
  beforeEach(() => {
    dir = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-fuel-")));
    lines = [];
    sleeps = [];
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("parses prices and dates in ANP's formats only", () => {
    expect(parsePrice("6,49")).toBe(6.49);
    expect(parsePrice("115,00")).toBe(115);
    expect(parsePrice("6.49")).toBeNull();
    expect(parsePrice("seis")).toBeNull();
    expect(parsePrice("0,00")).toBeNull();
    expect(parseDate("01/12/2026")).toBe("2026-12-01");
    expect(parseDate("31/02/2026")).toBeNull();
    expect(parseDate("2026-12-01")).toBeNull();
  });

  it("keeps only Curitiba (PR) rows and only the listed fields; skipped rows are counted; BOM, CRLF and quotes handled", async () => {
    const { rows, stats } = await parseAnpCsv([Buffer.from(CSV)]);
    expect(stats).toMatchObject({ records: 9, curitiba: 7, skipped_price: 1, skipped_date: 1, replacement_chars: 0 });
    expect(rows).toHaveLength(5);
    for (const r of rows) expect(Object.keys(r).sort()).toEqual(Object.values(KEPT).sort());
    expect(rows[0]).toEqual({
      product: "GASOLINA",
      unit: "R$ / litro",
      brand: "BANDEIRA ALFA",
      street: "RUA INVENTADA",
      number: "100",
      complement: "",
      bairro: "CENTRO",
      collected_on: "2026-12-01",
      price_brl: 6.49,
    });
    expect(rows.find((r) => r.bairro === "BATEL")).toMatchObject({ street: "RUA COM ; PONTO E VIRGULA", number: "S/N" });
    expect(rows.find((r) => r.product === "GLP")).toMatchObject({ unit: "R$ / 13 kg", price_brl: 115 });
    const text = JSON.stringify(rows);
    for (const p of PLANTED) expect(text).not.toContain(p);
    expect(text).not.toMatch(/CURITIBANOS|HOMONIMA|ASPAS/);
  });

  it("masks a CNPJ, a CPF, a phone and an e-mail in free text (Complemento) before anything is written", async () => {
    const header = CSV.split("\r\n")[0]!;
    const planted = ["12.345.678/0001-95", "123.456.789-00", "(41) 99999-8888", "contato.posto@exemplo.com.br"];
    const row = `S;PR;CURITIBA;X LTDA;11.111.111/0001-11;RUA A;1;CNPJ ${planted[0]} CPF ${planted[1]} TEL ${planted[2]} ${planted[3]};CENTRO;80000-000;GASOLINA;01/12/2026;6,49;;R$ / litro;BRANCA`;
    const { rows } = await parseAnpCsv([Buffer.from(`${header}\r\n${row}\r\n`)]);
    expect(rows).toHaveLength(1);
    const complement = rows[0]!.complement;
    for (const p of planted) expect(complement).not.toContain(p);
    expect(complement.match(/\[masked\]/g)).toHaveLength(4);
    expect(complement).toMatch(/^CNPJ \[masked\] CPF \[masked\] TEL \[masked\] \[masked\]$/);
    // The other fields are unchanged.
    expect(rows[0]).toMatchObject({ street: "RUA A", number: "1", bairro: "CENTRO", brand: "BRANCA", price_brl: 6.49 });
  });

  it("120 emoji pass whole through cleanField and the collector, and the reader schema accepts the file (a zod that counts UTF-16 units fails here)", async () => {
    const E = "\u{1F600}";
    expect(cleanField(E.repeat(120), 120)).toBe(E.repeat(120));
    expect(cleanField(E.repeat(121), 120)).toBe(`${E.repeat(119)}…`);
    const header = CSV.split("\r\n")[0]!;
    const row = (complement: string) =>
      `S;PR;CURITIBA;X LTDA;11.111.111/0001-11;RUA A;1;${complement};CENTRO;80000-000;GASOLINA;01/12/2026;6,49;;R$ / litro;BRANCA`;
    const body = `${header}\r\n${row(E.repeat(120))}\r\n${row(E.repeat(121))}\r\n`;
    expect(await run(deps(fakeFetch(allFiles(body)).fetch))).toMatchObject({ code: "ok" });
    const complements = output().rows.map((r: { complement: string }) => r.complement);
    const expected = new Set([E.repeat(120), `${E.repeat(119)}…`]);
    expect(new Set(complements)).toEqual(expected);
    expect(new Set(buildFuel(output()).rows.map((r) => r.complement))).toEqual(expected);
  });

  it("parses the same rows whatever the chunk boundaries (one byte at a time)", async () => {
    const bytes = Buffer.from(CSV);
    const oneByOne = Array.from(bytes, (b) => Buffer.from([b]));
    expect((await parseAnpCsv(oneByOne)).rows).toEqual((await parseAnpCsv([bytes])).rows);
  });

  it("a header without a needed column is layout_changed", async () => {
    await expect(parseAnpCsv([Buffer.from(CSV.replace("Valor de Venda", "Preco"))])).rejects.toMatchObject({ code: "layout_changed" });
  });

  it("writes one JSON with the source URLs, the date, the licence line and the rows; robots.txt first, GET only, 5 s apart", async () => {
    const { fetch, calls } = fakeFetch(allFiles());
    const res = await run(deps(fetch));
    expect(res).toEqual({ code: "ok", exit: 0 });
    expect(calls.map((c) => c.url)).toEqual([ROBOTS_URL, ...SOURCE_URLS]);
    for (const c of calls) {
      expect(c.method).toBe("GET");
      expect(c.userAgent).toBe(USER_AGENT);
      expect(c.redirect).toBe("manual");
    }
    expect(sleeps).toEqual([GAP_MS, GAP_MS, GAP_MS]);
    const out = output();
    expect(out.format).toBe(1);
    expect(out.license_note).toBe(LICENSE_NOTE);
    expect(out.license_note).toBe("Fonte: ANP, Levantamento de Preços de Combustíveis, CC BY (dados.gov.br), filtrado por CuritibAI");
    expect(out.fetched_at).toBe("2026-12-12T11:41:00.000Z");
    expect(out.files.map((f: { url: string }) => f.url)).toEqual(SOURCE_URLS);
    expect(out.rows).toHaveLength(15);
    expect(out.rows[0].collected_on).toBe("2026-12-03");
    const text = readFileSync(join(dir, OUTPUT_FILE), "utf8");
    for (const p of PLANTED) expect(text).not.toContain(p);
    expect(text).not.toMatch(/cnpj|revenda|"cep"|compra/i);
    expect(lines.join("\n")).not.toMatch(/PLANTADO|98\.765/);
  });

  it("the second run with the same rows writes nothing (no commit on the data branch)", async () => {
    await run(deps(fakeFetch(allFiles()).fetch));
    const first = readFileSync(join(dir, OUTPUT_FILE), "utf8");
    const res = await run({ ...deps(fakeFetch(allFiles()).fetch), now: () => new Date("2026-12-14T11:41:00Z") });
    expect(res).toEqual({ code: "unchanged", exit: 0 });
    expect(readFileSync(join(dir, OUTPUT_FILE), "utf8")).toBe(first);
  });

  it("stops at a refusal (403) and requests no further file; nothing is written and the previous copy stays", async () => {
    mkdirSync(join(dir, "fuel"));
    writeFileSync(join(dir, OUTPUT_FILE), "previous");
    const answers = allFiles();
    answers[SOURCE_URLS[1]!] = { status: 403 };
    const { fetch, calls } = fakeFetch(answers);
    expect(await run(deps(fetch))).toEqual({ code: "refused", exit: 1 });
    expect(calls.map((c) => c.url)).toEqual([ROBOTS_URL, SOURCE_URLS[0], SOURCE_URLS[1]]);
    expect(readFileSync(join(dir, OUTPUT_FILE), "utf8")).toBe("previous");
    expect(lines.at(-1)).toBe("fetch-fuel-prices: code=refused detail=HTTP 403 exit=1");
  });

  it("robots.txt disallowing the path: no CSV is requested", async () => {
    const answers = allFiles();
    answers[ROBOTS_URL] = { body: "User-agent: *\nDisallow: /anp/\n" };
    const { fetch, calls } = fakeFetch(answers);
    expect(await run(deps(fetch))).toEqual({ code: "robots_disallowed", exit: 1 });
    expect(calls.map((c) => c.url)).toEqual([ROBOTS_URL]);
    expect(existsSync(join(dir, OUTPUT_FILE))).toBe(false);
  });

  it("a redirect, a changed header, a file with no Curitiba row or a body over the cap writes nothing", async () => {
    const cases: [Record<string, { status?: number; body?: string }>, string][] = [
      [{ ...allFiles(), [SOURCE_URLS[0]!]: { status: 302 } }, "unavailable"],
      [allFiles(CSV.replace("Municipio", "Cidade")), "layout_changed"],
      [allFiles(CSV.split("\r\n").filter((l) => !l.includes(";CURITIBA;")).join("\r\n")), "no_curitiba_rows"],
    ];
    for (const [answers, code] of cases) {
      expect((await run(deps(fakeFetch(answers).fetch))).code).toBe(code);
      expect(existsSync(join(dir, OUTPUT_FILE))).toBe(false);
    }
    await expect(parseAnpCsv([Buffer.from(CSV)], 100)).rejects.toMatchObject({ code: "too_large" });
    expect(FILE_MAX_BYTES).toBe(32 * 1024 * 1024);
  });

  it("the output cap is the cap the server reads the file with, and the file is the one the server reads", () => {
    expect(OUTPUT_MAX_BYTES).toBe(FUEL_MAX_BYTES);
    expect(OUTPUT_FILE).toBe(FUEL_FILE);
    expect(LICENSE_NOTE).toBe(ANP_LICENSE);
  });

  it("never sends HEAD and contacts only www.gov.br on the fixed paths", () => {
    const src = readFileSync(new URL("../scripts/fetch-fuel-prices.mjs", import.meta.url), "utf8");
    expect(src).not.toMatch(/method:\s*"HEAD"|"HEAD"/);
    expect(src.match(/method: "GET"/g)).toHaveLength(1);
    for (const u of [ROBOTS_URL, ...SOURCE_URLS]) expect(new URL(u).host).toBe("www.gov.br");
    expect(ANP_DATASET_URL.startsWith("https://www.gov.br/anp/")).toBe(true);
  });

  it("missing CURITIBAI_DATA_DIR: no request", async () => {
    const { fetch, calls } = fakeFetch(allFiles());
    expect(await run({ ...deps(fetch), env: {} })).toEqual({ code: "missing_env", exit: 1 });
    expect(calls).toEqual([]);
  });
});
