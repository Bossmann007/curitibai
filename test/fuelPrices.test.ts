import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ROBOTS_URL, run, SOURCE_URLS } from "../scripts/fetch-fuel-prices.mjs";
import { DATA_DIR_ENV } from "../src/localfs.js";
import { buildFuel, FUEL_FILE } from "../src/sources/anp.js";
import { publishedUrl, REMOTE_DATA_ENV } from "../src/sources/publishedData.js";
import { FUEL_STALE_DAYS, fuelPricesOutput, fuelPricesResult } from "../src/tools/fuelPrices.js";
import { CSV, PLANTED } from "./anpFixture.js";
import { connectClient, errorOf, stubFetch } from "./helpers.js";

const URL_PUBLISHED = publishedUrl("fuel/curitiba.json");

/** The collector's real output for the synthetic CSV (the same text in all three files). */
async function collectorOutput(): Promise<string> {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-fuel-src-")));
  try {
    const answers: Record<string, string> = { [ROBOTS_URL]: "User-agent: *\nDisallow: /mre/\n" };
    for (const u of SOURCE_URLS) answers[u] = CSV;
    const res = await run({
      fetch: async (url: string) => new Response(answers[url] ?? "", { status: answers[url] === undefined ? 404 : 200 }),
      now: () => new Date(),
      env: { CURITIBAI_DATA_DIR: dir },
      log: () => {},
      sleep: async () => {},
    });
    expect(res.code).toBe("ok");
    return readFileSync(join(dir, FUEL_FILE), "utf8");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Every object key, at any depth. */
function keysOf(v: unknown): string[] {
  if (Array.isArray(v)) return v.flatMap(keysOf);
  if (v !== null && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => [k, ...keysOf(x)]);
  return [];
}

const call = async (args: Record<string, unknown>) => (await connectClient()).callTool({ name: "fuel_prices", arguments: args });

describe("fuel_prices", () => {
  let dir: string;
  let text: string;
  beforeEach(async () => {
    dir = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-fuel-")));
    vi.stubEnv(DATA_DIR_ENV, dir);
    vi.stubEnv(REMOTE_DATA_ENV, undefined);
    text = await collectorOutput();
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const writeLocal = (body: string) => {
    mkdirSync(join(dir, "fuel"), { recursive: true });
    writeFileSync(join(dir, FUEL_FILE), body);
  };

  it("answers from the local copy: product filter, newest first, total before limit, no computed figure", async () => {
    writeLocal(text);
    const res = await call({ product: "gasolina", limit: 2 });
    expect(res.isError).toBeFalsy();
    const out = fuelPricesOutput.parse(res.structuredContent);
    expect(out.data.product).toBe("GASOLINA");
    expect(out.data.unit).toBe("R$ / litro");
    expect(out.data.total).toBe(6); // two valid GASOLINA rows in each of the three files
    expect(out.data.rows).toHaveLength(2);
    expect(out.data.rows[0]).toEqual({
      brand: "BRANCA",
      address: "AVENIDA IMAGINARIA, 2500, LOJA 2",
      bairro: "ÁGUA VERDE",
      price_brl: 6.59,
      collected_on: "2026-12-03",
    });
    expect(out.data.collected_to).toBe("2026-12-03");
    expect(out.data.collected_from).toBe("2026-12-01");
    expect(out.license_note).toContain("CC BY (dados.gov.br), filtrado por CuritibAI");
    expect(out.source_url).toBe("https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis");
    expect(Object.keys(out.data).sort()).toEqual(["collected_from", "collected_to", "note", "product", "rows", "stale", "total", "unit"]);
  });

  it("the bairro filter ignores accents and case", async () => {
    writeLocal(text);
    const out = fuelPricesOutput.parse((await call({ product: "gasolina", bairro: "agua verde" })).structuredContent);
    expect(out.data.total).toBe(3);
    expect(out.data.rows.every((r) => r.bairro === "ÁGUA VERDE")).toBe(true);
    const none = fuelPricesOutput.parse((await call({ product: "gasolina", bairro: "Batel" })).structuredContent);
    expect(none.data.total).toBe(0);
    expect(none.data.collected_to).toBeNull();
    expect(none.data.note).toMatch(/No row for this product in that bairro/);
  });

  it("GLP is per 13 kg cylinder", async () => {
    writeLocal(text);
    const out = fuelPricesOutput.parse((await call({ product: "glp" })).structuredContent);
    expect(out.data.unit).toBe("R$ / 13 kg");
    expect(out.data.rows[0]!.price_brl).toBe(115);
  });

  it("no planted company name or CNPJ in the collector output, the cached value or the tool result", async () => {
    for (const p of PLANTED) expect(text).not.toContain(p);
    // The cache keeps exactly what buildFuel returns for the published copy.
    const cached = JSON.stringify(buildFuel(JSON.parse(text)));
    for (const p of PLANTED) expect(cached).not.toContain(p);
    writeLocal(text);
    for (const product of ["gasolina", "gasolina_aditivada", "etanol", "glp"]) {
      const res = await call({ product, limit: 100 });
      const all = JSON.stringify(res);
      for (const p of PLANTED) expect(all).not.toContain(p);
      expect(keysOf(res.structuredContent).filter((k) => /cnpj|revenda/i.test(k))).toEqual([]);
    }
  });

  it("a copy with extra keys (a CNPJ, a company name) is layout_changed and nothing of it is returned", async () => {
    const doc = JSON.parse(text);
    doc.rows[0].cnpj = "98.765.432/0001-10";
    doc.rows[0].revenda = "AUTO POSTO SINTETICO PLANTADO LTDA";
    writeLocal(JSON.stringify(doc));
    const res = await call({ product: "gasolina" });
    expect(res.isError).toBe(true);
    expect(errorOf(res)).toMatchObject({ error: "layout_changed" });
    expect(JSON.stringify(res)).not.toMatch(/98\.765|PLANTADO/);
    // An unknown top-level key (a later collector field) is accepted but dropped: never returned or cached.
    const top = JSON.parse(text);
    top.revenda = ["AUTO POSTO SINTETICO PLANTADO LTDA"];
    writeLocal(JSON.stringify(top));
    const res2 = await call({ product: "gasolina" });
    expect(res2.isError).toBeFalsy();
    expect(JSON.stringify(res2)).not.toContain("PLANTADO");
    expect(JSON.stringify(buildFuel(top))).not.toContain("PLANTADO");
    // A file without format 1 is refused.
    const noFormat = JSON.parse(text);
    delete noFormat.format;
    writeLocal(JSON.stringify(noFormat));
    expect(errorOf(await call({ product: "gasolina" }))).toMatchObject({ error: "layout_changed" });
  });

  it("reads the published copy when there is no local one; the second call is served from the cache with no planted value", async () => {
    // The published file carries a planted company name at the top level (dropped) on top of the collector's output.
    const doc = { ...JSON.parse(text), revenda: "AUTO POSTO SINTETICO PLANTADO LTDA" };
    const calls = stubFetch({ [`GET ${URL_PUBLISHED}`]: { body: JSON.stringify(doc), contentType: "text/plain; charset=utf-8" } });
    const first = await call({ product: "etanol" });
    const out = fuelPricesOutput.parse(first.structuredContent);
    expect(out.data.total).toBe(3);
    expect(out.data.note).toContain(URL_PUBLISHED);
    const second = await call({ product: "gasolina", limit: 100 });
    expect(second.isError).toBeFalsy();
    expect(calls).toEqual([{ url: URL_PUBLISHED, method: "GET" }]); // one fetch: the second answer came from the cache
    for (const res of [first, second]) for (const p of PLANTED) expect(JSON.stringify(res)).not.toContain(p);
  });

  it("published copy with a CNPJ key: layout_changed, nothing returned", async () => {
    const doc = JSON.parse(text);
    doc.rows[0].cnpj_da_revenda = "98.765.432/0001-10";
    stubFetch({ [`GET ${URL_PUBLISHED}`]: { body: JSON.stringify(doc), contentType: "text/plain; charset=utf-8" } });
    const res = await call({ product: "gasolina" });
    expect(errorOf(res)).toMatchObject({ error: "layout_changed" });
    expect(JSON.stringify(res)).not.toContain("98.765");
  });

  it("not published yet (404): data_not_available with the weekly schedule", async () => {
    stubFetch({ [`GET ${URL_PUBLISHED}`]: { status: 404 } });
    const res = await call({ product: "gasolina" });
    expect(errorOf(res)).toMatchObject({ error: "data_not_available" });
    expect(JSON.stringify(errorOf(res))).toMatch(/weekly GitHub collection publishes it \(scheduled Saturday 11:41 UTC/);
  });

  it(`${REMOTE_DATA_ENV}=0 and no local copy: no request, data_not_available`, async () => {
    vi.stubEnv(REMOTE_DATA_ENV, "0");
    const calls = stubFetch({});
    const res = await call({ product: "gasolina" });
    expect(errorOf(res)).toMatchObject({ error: "data_not_available" });
    expect(calls).toEqual([]);
  });

  it(`says stale when the newest collection is more than ${FUEL_STALE_DAYS} days old`, () => {
    const data = buildFuel(JSON.parse(text));
    const args = { product: "gasolina" as const, limit: 30 };
    const fresh = fuelPricesResult(data, args, new Date("2026-12-12T12:00:00Z"), "published");
    expect(fresh.data.stale).toBe(false);
    expect(fresh.data.note).not.toMatch(/stale/);
    const old = fuelPricesResult(data, args, new Date("2026-12-19T12:00:00Z"), "published");
    expect(old.data.stale).toBe(true);
    expect(old.data.note).toMatch(/more than 14 days old \(stale: true\)/);
  });
});
