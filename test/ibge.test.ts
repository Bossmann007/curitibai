import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { isAllowedUrl, RateLimitedError, SourceRefusedError, SourceUnavailableError } from "../src/http.js";
import {
  clearIbgeState,
  getMetadata,
  getResults,
  IBGE_GATE,
  NO_FIGURE_NOTES,
  OWN_LABELS,
  metadataUrl,
  parseMetadata,
  parseResults,
  resultsUrl,
  TOPIC_INDICATORS,
  TOPICS,
} from "../src/sources/ibge.js";
import { fixture, stubFetch, type Route } from "./helpers.js";

const JSON_TYPE = "application/json; charset=utf-8";
const RESULTS = JSON.parse(fixture("ibge/results_population.json")) as unknown;
const METADATA = JSON.parse(fixture("ibge/metadata_population.json")) as unknown;
const json = (body: unknown, extra: Partial<Route> = {}): Route => ({ body: JSON.stringify(body), contentType: JSON_TYPE, ...extra });
const IDS = [29171, 25207, 29168];
const rowOf = (localidade: string | number, year: Record<string, unknown>, notas: Record<string, unknown> = {}) => ({
  id: 29171,
  res: [{ localidade, res: year, notas }],
});

describe("topics", () => {
  // 20 at most: territory holds 19 since 0.98.1 (every Panorama, Sinopse and Frota indicator with a Curitiba figure); its
  // answer is about 19 KB as a whole tools/call result, measured live (CHANGELOG 0.98.1).
  it("map six topics to at most 20 distinct indicator ids each", () => {
    expect([...TOPICS]).toEqual(["population", "work_income", "economy", "education", "health", "territory"]);
    const all = TOPICS.flatMap((t) => TOPIC_INDICATORS[t]);
    for (const t of TOPICS) {
      expect(TOPIC_INDICATORS[t].length, t).toBeGreaterThan(0);
      expect(TOPIC_INDICATORS[t].length, t).toBeLessThanOrEqual(20);
    }
    expect(new Set(all).size).toBe(all.length);
    expect(all.every((id) => Number.isSafeInteger(id) && id > 0)).toBe(true);
  });

  it("never include 'Prefeito' (29170): the mayor is a named person, and no tool returns a natural person's name", () => {
    const all = TOPICS.flatMap((t) => TOPIC_INDICATORS[t]);
    expect(all).not.toContain(29170);
    expect(Object.keys(OWN_LABELS).map(Number)).not.toContain(29170);
  });

  it("bring back what the first build left out, each under a topic that fits", () => {
    expect(TOPIC_INDICATORS.economy).toContain(47001); // PIB per capita
    expect(TOPIC_INDICATORS.work_income).toContain(60037); // rendimento de até 1/2 salário mínimo
    expect(TOPIC_INDICATORS.education).toEqual(expect.arrayContaining([60045, 30277, 78187, 78192, 78197]));
    expect(TOPIC_INDICATORS.population).toContain(329756); // IDHM (pesquisa 10111)
    expect(TOPIC_INDICATORS.territory).toContain(29169); // código do município
  });

  // The pesquisa of every id, from IBGE's metadata route (`pesquisa_id`, read 2026-12-09), and the pesquisas checked that
  // day to publish municipal figures (`/pesquisas/{id}`: `contexto` with the municipal level, and a Curitiba row read).
  // 0.98.0 listed 30255, the IDH of pesquisa 37 "Índice de Desenvolvimento Humano", whose `contexto` "1000" is countries
  // only: it could never have a Curitiba row, and the answer said IBGE had no IDH for Curitiba. A new id must be added
  // here with its pesquisa, so a country-level one cannot slip in again.
  const PESQUISA_OF: Readonly<Record<number, number>> = {
    5908: 13, 5913: 13, // Censo escolar - sinopse
    29763: 19, 29765: 19, // Cadastro Central de Empresas
    28141: 21, 29749: 21, // Finanças públicas
    28120: 22, 28122: 22, 28128: 22, 28130: 22, // Frota de veículos
    25207: 23, // Censo 2010
    29167: 33, 29168: 33, 29169: 33, 29171: 33, 77861: 33, 60409: 33, 91245: 33, 91247: 33, // Sinopse municipal
    47001: 38, // Produto Interno Bruto dos Municípios
    30279: 39, // Taxa de mortalidade infantil
    30277: 40, 78187: 40, 78188: 40, 78189: 40, 78192: 40, 78193: 40, 78194: 40, 78195: 40, 78197: 40, 78199: 40, 78200: 40, // IDEB
    // Panorama municipal
    60029: 10058, 60030: 10058, 60031: 10058, 60032: 10058, 60036: 10058, 60037: 10058, 60045: 10058, 60048: 10058,
    87529: 10058, 87530: 10058, 93371: 10058, 95335: 10058, 95336: 10058, 95337: 10058,
    329756: 10111, // Índice de Desenvolvimento Humano municipal
  };
  // Curitiba's latest value of each id added in 0.98.1, read live 2026-12-09 (`/{ids}/resultados/4106902`):
  // 329756 2010 0.823 | 60036 2022 66.90 | 60048 2025 40.46 | 29749 2025 14541135875.9 | 78195 2025 7.2 | 78200 2023 6.7
  // (2025 "-") | 60032 2024 31.9 | 60029 2022 85.38 | 60030 2022 96.91 | 60031 2010 59.1 | 93371 2010 1288 | 95336 2019
  // 332.69 | 95337 2019 0.00 | 87529, 87530 2018 (text) | 60409 2017 curitibano | 91245, 91247 2024 Curitiba | 28120 2025
  // 2003699 | 28122 2025 1207523 | 28128 2025 310972 | 28130 2025 7936. No Curitiba row: 78190, 78191, 78196, 78201.
  const MUNICIPAL_PESQUISAS = new Set([13, 19, 21, 22, 23, 33, 38, 39, 40, 10058, 10111]);

  it("take every id from a pesquisa with municipal figures, never a country-level one (30255, pesquisa 37)", () => {
    const all = TOPICS.flatMap((t) => TOPIC_INDICATORS[t]);
    expect(all).not.toContain(30255);
    expect(Object.keys(NO_FIGURE_NOTES).map(Number)).not.toContain(30255);
    for (const id of all) {
      expect(PESQUISA_OF[id], `${id} has no recorded pesquisa`).toBeDefined();
      expect(MUNICIPAL_PESQUISAS.has(PESQUISA_OF[id]!), `${id} is from pesquisa ${PESQUISA_OF[id]}`).toBe(true);
    }
    expect(MUNICIPAL_PESQUISAS.has(37)).toBe(false);
  });

  it("include the municipal IDH (329756) under population, labelled IDHM", () => {
    expect(TOPIC_INDICATORS.population).toContain(329756);
    expect(OWN_LABELS[329756]).toBe("Índice de Desenvolvimento Humano Municipal (IDHM)");
  });

  it("every relabelled id and every no-figure note belongs to a topic", () => {
    const all = TOPICS.flatMap((t) => TOPIC_INDICATORS[t]);
    for (const id of [...Object.keys(OWN_LABELS), ...Object.keys(NO_FIGURE_NOTES)].map(Number)) expect(all, String(id)).toContain(id);
  });
});

describe("urls", () => {
  it("name the ids joined by %7C (the API's | separator, a valid URI character this way) and Curitiba's seven-digit IBGE code", () => {
    expect(resultsUrl([29171, 25207])).toBe("https://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/29171%7C25207/resultados/4106902");
    expect(metadataUrl([29171, 25207])).toBe("https://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/29171%7C25207");
    expect(() => z.string().url().parse(resultsUrl([29171, 25207]))).not.toThrow();
    expect(new URL(resultsUrl([29171, 25207])).pathname).toBe("/api/v1/pesquisas/indicadores/29171%7C25207/resultados/4106902");
  });

  it("are allowed on servicodados.ibge.gov.br only: no other IBGE host, no http, no port", () => {
    expect(isAllowedUrl(resultsUrl(IDS))).toBe(true);
    expect(isAllowedUrl(metadataUrl(IDS))).toBe(true);
    for (const bad of [
      "https://www.ibge.gov.br/api/v1/pesquisas/indicadores/1",
      "https://sidra.ibge.gov.br/api/v1/pesquisas/indicadores/1",
      "https://api.ibge.gov.br/api/v1/pesquisas/indicadores/1",
      "https://ibge.gov.br/api/v1/pesquisas/indicadores/1",
      "https://servicodados.ibge.gov.br.example.invalid/api/v1/pesquisas/indicadores/1",
      "http://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/1",
      "https://servicodados.ibge.gov.br:8443/api/v1/pesquisas/indicadores/1",
    ]) {
      expect(isAllowedUrl(bad), bad).toBe(false);
    }
  });
});

describe("parseResults", () => {
  it("keeps values as text, '-' and '...' included, in year order, and takes notes from the results", () => {
    const rows = parseResults(RESULTS, IDS);
    expect(rows).toEqual([
      {
        id: 29171,
        values: [
          { year: "2023", value: "1000001" },
          { year: "2024", value: "1000002" },
          { year: "2025", value: "-" },
          { year: "2026", value: "..." },
        ],
        notes: ["2025: Valor sintético de teste."],
      },
    ]);
  });

  it("drops a row whose locality is not Curitiba (a wrong localidade) and an id that was not asked for", () => {
    const ids = parseResults(RESULTS, IDS).map((r) => r.id);
    expect(ids).not.toContain(25207); // localidade 410691
    expect(ids).not.toContain(99999999); // not requested
  });

  it("accepts the locality as IBGE serves it today (six digits, 410690) and the seven-digit code, nothing near them", () => {
    for (const ok of ["410690", "4106902", 4106902]) {
      expect(parseResults([rowOf(ok, { "2024": "1" })], IDS), String(ok)).toHaveLength(1);
    }
    for (const bad of ["410691", "4106901", "41069", "41", "4106903", "", null, undefined, {}, "4106902 "]) {
      expect(parseResults([rowOf(bad as string, { "2024": "1" })], IDS), String(bad)).toEqual([]);
    }
  });

  it("reads a number as its text and a null or other value as null; never computes", () => {
    const [row] = parseResults([rowOf("410690", { "2024": 12.5, "2025": null, "2026": { x: 1 }, "2027": "" })], IDS);
    expect(row!.values).toEqual([
      { year: "2024", value: "12.5" },
      { year: "2025", value: null },
      { year: "2026", value: null },
      { year: "2027", value: "" },
    ]);
  });

  it("keeps the first row of an id and skips items that are not objects", () => {
    const rows = parseResults([null, 3, "x", rowOf("410690", { "2024": "1" }), rowOf("410690", { "2024": "2" })], IDS);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.values).toEqual([{ year: "2024", value: "1" }]);
  });

  it("returns no rows for an id with no `res` list, and drops a year key that is empty", () => {
    expect(parseResults([{ id: 29171 }, { id: 25207, res: "x" }], IDS)).toEqual([]);
    expect(parseResults([rowOf("410690", { "": "1", "2024": "2" })], IDS)[0]!.values).toEqual([{ year: "2024", value: "2" }]);
  });

  it("reads the municipal IDH (329756) as IBGE serves it, and keeps only the ids asked for", () => {
    // Shape and values of IBGE's answer for 329756, read live 2026-12-09 (`/329756/resultados/4106902`): localidade 410690,
    // 1991 0.640, 2000 0.750, 2010 0.823. The second item (another id, same locality) must be dropped.
    const live = [
      { id: 329756, res: [{ localidade: "410690", res: { "1991": "0.640", "2000": "0.750", "2010": "0.823" }, notas: { "1991": null, "2000": null, "2010": null } }] },
      { id: 30255, res: [{ localidade: "410690", res: { "2010": "0.999" }, notas: {} }] },
    ];
    expect(parseResults(live, [329756])).toEqual([
      {
        id: 329756,
        values: [
          { year: "1991", value: "0.640" },
          { year: "2000", value: "0.750" },
          { year: "2010", value: "0.823" },
        ],
        notes: [],
      },
    ]);
  });

  it("anything but an array is a format change: source_unavailable", () => {
    for (const bad of [null, {}, "x", 3]) expect(() => parseResults(bad, IDS)).toThrow(SourceUnavailableError);
  });
});

describe("parseMetadata", () => {
  it("reads label, unit (null when IBGE has none), the general notes once and the dated notes as \"period: text\"; not ids that were not asked for", () => {
    expect(parseMetadata(METADATA, [29171, 25207, 77861])).toEqual([
      { id: 29171, label: "População estimada", unit: "pessoas", notes: [], datedNotes: ["2024: Nota sintética."] },
      { id: 25207, label: "População residente", unit: "pessoas", notes: ["Nota geral sintética."], datedNotes: ["2010: Nota datada sintética."] },
      { id: 77861, label: "Bioma", unit: null, notes: [], datedNotes: [] },
    ]);
  });

  it("skips an id with no label rather than inventing one", () => {
    expect(parseMetadata(METADATA, [12345])).toEqual([]);
  });

  it("anything but an array is a format change: source_unavailable", () => {
    expect(() => parseMetadata({ erro: "x" }, IDS)).toThrow(SourceUnavailableError);
  });
});

describe("requests", () => {
  afterEach(() => {
    vi.useRealTimers();
    IBGE_GATE.minIntervalMs = 0;
  });

  const routes = (): Record<string, Route> => ({
    [`GET ${resultsUrl(IDS)}`]: json(RESULTS),
    [`GET ${metadataUrl(IDS)}`]: json(METADATA),
  });

  it("caches results 24 hours and metadata 7 days", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const calls = stubFetch(routes());
    await getResults(IDS);
    await getMetadata(IDS);
    expect(calls).toHaveLength(2);
    vi.advanceTimersByTime(24 * 3_600_000 - 1);
    await getResults(IDS);
    await getMetadata(IDS);
    expect(calls).toHaveLength(2);
    vi.advanceTimersByTime(2);
    await getResults(IDS);
    await getMetadata(IDS);
    expect(calls.map((c) => c.url)).toEqual([resultsUrl(IDS), metadataUrl(IDS), resultsUrl(IDS)]);
    vi.advanceTimersByTime(6 * 24 * 3_600_000);
    await getMetadata(IDS);
    expect(calls).toHaveLength(4);
  });

  it("keeps at least 5 s between two request starts to the host", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "Date"] });
    IBGE_GATE.minIntervalMs = 5_000;
    const calls = stubFetch(routes());
    const both = Promise.all([getResults(IDS), getMetadata(IDS)]);
    await vi.advanceTimersByTimeAsync(4_999);
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(2);
    await both;
    expect(calls).toHaveLength(2);
  });

  it("a 5xx is source_unavailable with its status, and the host is not asked again for 60 s", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const calls = stubFetch({ ...routes(), [`GET ${resultsUrl(IDS)}`]: { status: 500, body: "erro", contentType: "text/plain" } });
    await expect(getResults(IDS)).rejects.toMatchObject({ reason: "HTTP 500" });
    await expect(getMetadata(IDS)).rejects.toBeInstanceOf(SourceUnavailableError);
    expect(calls).toHaveLength(1);
    vi.advanceTimersByTime(60_000);
    await expect(getResults(IDS)).rejects.toBeInstanceOf(SourceUnavailableError);
    expect(calls).toHaveLength(2);
  });

  it("a 429 is rate limited (Retry-After kept) and a 403 is a final refusal", async () => {
    stubFetch({ ...routes(), [`GET ${resultsUrl(IDS)}`]: { status: 429, headers: { "retry-after": "90" } } });
    await expect(getResults(IDS)).rejects.toMatchObject({ retryAfterS: 90 });
    await expect(getResults(IDS)).rejects.toBeInstanceOf(RateLimitedError);
    vi.unstubAllGlobals();
    clearIbgeState();
    const calls = stubFetch({ ...routes(), [`GET ${metadataUrl(IDS)}`]: { status: 403 } });
    await expect(getMetadata(IDS)).rejects.toBeInstanceOf(SourceRefusedError);
    await expect(getMetadata(IDS)).rejects.toBeInstanceOf(SourceRefusedError);
    expect(calls).toHaveLength(1);
  });

  it("an HTML page, or JSON that is not a list, is source_unavailable", async () => {
    stubFetch({ ...routes(), [`GET ${resultsUrl(IDS)}`]: { body: "<html>manutencao</html>", contentType: "text/html" } });
    await expect(getResults(IDS)).rejects.toMatchObject({ reason: "not JSON" });
    vi.unstubAllGlobals();
    clearIbgeState();
    const calls = stubFetch({ ...routes(), [`GET ${metadataUrl(IDS)}`]: json({ erro: "x" }) });
    await expect(getMetadata(IDS)).rejects.toMatchObject({ reason: "unexpected metadata" });
    expect(calls).toHaveLength(1);
  });

  it("refuses a redirect to another host without asking it", async () => {
    const calls = stubFetch({
      ...routes(),
      [`GET ${resultsUrl(IDS)}`]: { status: 302, headers: { location: "https://www.ibge.gov.br/x" } },
    });
    await expect(getResults(IDS)).rejects.toMatchObject({ reason: "cross-host redirect" });
    expect(calls).toHaveLength(1);
  });

  it("refuses an answer over 512 KB", async () => {
    stubFetch({ ...routes(), [`GET ${resultsUrl(IDS)}`]: { body: `[${"0,".repeat(300_000)}0]`, contentType: JSON_TYPE } });
    await expect(getResults(IDS)).rejects.toMatchObject({ maxBytes: 512 * 1024 });
  });
});
