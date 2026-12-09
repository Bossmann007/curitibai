import { afterEach, describe, expect, it, vi } from "vitest";
import { clearIbgeState, IBGE_GATE, metadataUrl, NO_FIGURE_NOTES, OWN_LABELS, resultsUrl, TOPIC_INDICATORS, TOPICS } from "../src/sources/ibge.js";
import { cityStatistics, cityStatisticsOutput } from "../src/tools/cityStatistics.js";
import { connectClient, errorOf, fixture, ibgeRoutes, ibgeSynthMetadata, ibgeSynthResults, stubFetch, type Route } from "./helpers.js";

const JSON_TYPE = "application/json; charset=utf-8";
const json = (body: unknown, extra: Partial<Route> = {}): Route => ({ body: JSON.stringify(body), contentType: JSON_TYPE, ...extra });

const topicRoutes = ibgeRoutes;
const synthResults = ibgeSynthResults;
const synthMetadata = ibgeSynthMetadata;

async function call(args: Record<string, unknown>) {
  const client = await connectClient();
  return client.callTool({ name: "city_statistics", arguments: args });
}
async function stats(args: Record<string, unknown>) {
  const res = await call(args);
  expect(res.isError).toBeFalsy();
  return cityStatisticsOutput.parse(res.structuredContent);
}

afterEach(() => {
  vi.useRealTimers();
  IBGE_GATE.minIntervalMs = 0;
});

describe("city_statistics", () => {
  it.each(TOPICS)("topic %s requests exactly its indicator ids: results, then metadata", async (topic) => {
    const calls = stubFetch(topicRoutes(topic));
    const out = await stats({ topic });
    const ids = TOPIC_INDICATORS[topic];
    expect(calls.map((c) => c.url)).toEqual([resultsUrl(ids), metadataUrl(ids)]);
    expect(out.data.topic).toBe(topic);
    expect(out.data.indicators.map((i) => i.id)).toEqual([...ids]);
    expect(out.source_url).toBe(resultsUrl(ids));
  });

  it("returns label, unit and values by year as text, '-' kept, with no computation", async () => {
    const ids = TOPIC_INDICATORS.population;
    stubFetch(topicRoutes("population"));
    const out = await stats({ topic: "population" });
    expect(out.data.indicators[0]).toEqual({
      id: ids[0],
      label: `Indicador sintético ${ids[0]}`,
      ibge_label: `Indicador sintético ${ids[0]}`,
      unit: "unidades",
      values: [
        { year: "2024", value: String(1000 + ids[0]!) },
        { year: "2025", value: "-" },
      ],
      notes: [],
    });
    expect(Object.keys(out)).toEqual(["data", "source_url", "fetched_at", "license_note"]);
  });

  it("cites IBGE, the results URL and the extraction date, and says what was done to the values", async () => {
    stubFetch(topicRoutes("work_income"));
    const out = await stats({ topic: "work_income" });
    expect(out.license_note).toContain("IBGE");
    expect(out.license_note).toContain(resultsUrl(TOPIC_INDICATORS.work_income));
    expect(out.license_note).toContain(`extracted ${out.fetched_at.slice(0, 10)}`);
    expect(out.license_note).toMatch(/unchanged/i);
    expect(out.license_note).toMatch(/not affiliated/i);
    expect(out.data.note).toContain("place_at_point");
  });

  it("reads the synthetic fixture: drops a wrong locality, names every missing id in note, keeps a '...' value", async () => {
    const ids = TOPIC_INDICATORS.population;
    stubFetch({
      [`GET ${resultsUrl(ids)}`]: { body: fixture("ibge/results_population.json"), contentType: JSON_TYPE },
      [`GET ${metadataUrl(ids)}`]: { body: fixture("ibge/metadata_population.json"), contentType: JSON_TYPE },
    });
    const out = await stats({ topic: "population" });
    expect(out.data.indicators).toHaveLength(1);
    expect(out.data.indicators[0]).toMatchObject({
      id: 29171,
      label: "População estimada",
      unit: "pessoas",
      notes: ["2025: Valor sintético de teste."],
    });
    expect(out.data.indicators[0]!.values.map((v) => v.value)).toEqual(["1000001", "1000002", "-", "..."]);
    const missing = ids.filter((id) => id !== 29171);
    for (const id of missing) expect(out.data.note).toContain(String(id));
    expect(out.data.note).toMatch(/no figure|not returned/i);
    expect(out.data.note).not.toContain("999999");
  });

  it("lists indicators in the topic's order, whatever order IBGE answers in (the first is the headline one)", async () => {
    const ids = TOPIC_INDICATORS.population;
    stubFetch({
      [`GET ${resultsUrl(ids)}`]: json(synthResults(ids).reverse()),
      [`GET ${metadataUrl(ids)}`]: json(synthMetadata(ids).reverse()),
    });
    const out = await stats({ topic: "population" });
    expect(out.data.indicators.map((i) => i.id)).toEqual([...ids]);
  });

  describe("labels this project wrote (IBGE's only a fragment)", () => {
    const raw: Record<number, string> = { 47001: "Série revisada", 60037: "Até ½ salário mínimo", 60045: "6 a 14 anos de idade", 78187: "Pública", 78192: "Pública", 78197: "Pública" };
    const note60037 = "[Texto sintético da fórmula do indicador 60037]";
    const note60045 = "[Texto sintético da fórmula do indicador 60045]";

    it("economy: 47001 is 'PIB per capita (série revisada)', with IBGE's 'Série revisada' kept as ibge_label and IBGE's unit", async () => {
      stubFetch(ibgeRoutes("economy", [], raw));
      const out = await stats({ topic: "economy" });
      const pib = out.data.indicators.find((i) => i.id === 47001)!;
      expect(pib).toMatchObject({ label: "PIB per capita (série revisada)", ibge_label: "Série revisada", unit: "unidades" });
      expect(out.data.note).toMatch(/ibge_label/);
    });

    it("work_income: 60037 gets the meaning of its dated note, and the note stays with its date", async () => {
      stubFetch(ibgeRoutes("work_income", [], raw, { 60037: note60037 }));
      const i = (await stats({ topic: "work_income" })).data.indicators.find((x) => x.id === 60037)!;
      expect(i.label).toMatch(/^População residente em domicílios particulares permanentes com rendimento mensal de até 1\/2 salário mínimo/);
      expect(i.ibge_label).toBe("Até ½ salário mínimo");
      expect(i.notes).toContain(`2010: ${note60037}`);
    });

    it("education: 60045 is spelled out and keeps its dated note; the IDEB leaves carry IBGE's tree in the label", async () => {
      stubFetch(ibgeRoutes("education", [30277], raw, { 60045: note60045 }));
      const out = await stats({ topic: "education" });
      const by = new Map(out.data.indicators.map((i) => [i.id, i]));
      expect(by.get(60045)!.label).toMatch(/^População residente no município de 6 a 14 anos de idade matriculada no ensino regular/);
      expect(by.get(60045)!.ibge_label).toBe("6 a 14 anos de idade");
      expect(by.get(60045)!.notes).toEqual([`2010: ${note60045}`]);
      expect(by.get(78187)!.label).toBe("Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos iniciais, pública");
      expect(by.get(78192)!.label).toContain("anos finais, pública");
      expect(by.get(78197)!.label).toBe("Índice de Desenvolvimento da Educação Básica (IDEB), ensino médio, pública");
      expect(by.get(78187)!.ibge_label).toBe("Pública");
      expect(out.data.indicators.map((i) => i.id)).toEqual(TOPIC_INDICATORS.education.filter((id) => id !== 30277));
    });

    it("a dated note of an id this project did not relabel stays out", async () => {
      const ids = TOPIC_INDICATORS.population;
      stubFetch(ibgeRoutes("population", [30255], {}, { 29171: "nota datada que não deve aparecer" }));
      const out = await stats({ topic: "population" });
      expect(out.data.indicators.find((i) => i.id === 29171)!.notes).toEqual([]);
      expect(out.data.indicators.map((i) => i.id)).toEqual(ids.filter((id) => id !== 30255));
    });

    it("every label of OWN_LABELS reaches the answer as `label`, never `ibge_label`", async () => {
      for (const topic of TOPICS) {
        const own = TOPIC_INDICATORS[topic].filter((id) => OWN_LABELS[id] !== undefined);
        if (own.length === 0) continue;
        stubFetch(ibgeRoutes(topic, [30255, 30277]));
        const out = await stats({ topic });
        for (const id of own) {
          const i = out.data.indicators.find((x) => x.id === id)!;
          expect(i.label, String(id)).toBe(OWN_LABELS[id]);
          expect(i.ibge_label, String(id)).toBe(`Indicador sintético ${id}`);
        }
        vi.unstubAllGlobals();
        clearIbgeState();
      }
    });
  });

  describe("indicators IBGE has no Curitiba figure for", () => {
    it("IDH (30255): no figure invented; the note names the Atlas do Desenvolvimento Humano no Brasil, dated, no other host asked", async () => {
      const calls = stubFetch(ibgeRoutes("population", [30255]));
      const out = await stats({ topic: "population" });
      expect(out.data.indicators.map((i) => i.id)).not.toContain(30255);
      expect(out.data.note).toContain("IDH");
      expect(out.data.note).toContain("Atlas do Desenvolvimento Humano no Brasil");
      expect(out.data.note).toContain("PNUD");
      expect(out.data.note).toContain("2026-12-09");
      expect(out.data.note).not.toMatch(/Not returned/); // explained, so not also listed as unexplained
      expect(calls.every((c) => new URL(c.url).hostname === "servicodados.ibge.gov.br")).toBe(true);
    });

    it("IDEB root (30277): the note says the rows above are IBGE's breakdown, and names no tool that does not exist", async () => {
      stubFetch(ibgeRoutes("education", [30277]));
      const out = await stats({ topic: "education" });
      expect(out.data.note).toContain("30277");
      expect(out.data.note).toMatch(/breakdown by stage and school network/);
      expect(out.data.note).not.toContain("school_ideb");
    });

    it("if IBGE does publish a row for them, it is returned and no 'no figure' note is added", async () => {
      stubFetch(ibgeRoutes("population"));
      const out = await stats({ topic: "population" });
      expect(out.data.indicators.map((i) => i.id)).toContain(30255);
      expect(out.data.note).not.toContain(NO_FIGURE_NOTES[30255]);
    });

    it("an id with no note still goes in the generic 'Not returned' list", async () => {
      stubFetch(ibgeRoutes("population", [29168, 30255]));
      const out = await stats({ topic: "population" });
      expect(out.data.note).toMatch(/Not returned .*: indicator 29168\./);
    });
  });

  it("territory includes the municipality code (29169)", async () => {
    stubFetch(ibgeRoutes("territory"));
    const out = await stats({ topic: "territory" });
    expect(out.data.indicators.map((i) => i.id)).toContain(29169);
  });

  it("a unit IBGE does not give is null", async () => {
    const ids = TOPIC_INDICATORS.territory;
    stubFetch({
      [`GET ${resultsUrl(ids)}`]: json(synthResults(ids)),
      [`GET ${metadataUrl(ids)}`]: json(synthMetadata(ids).map((m, i) => (i === 0 ? { ...(m as object), unidade: undefined } : m))),
    });
    const out = await stats({ topic: "territory" });
    expect(out.data.indicators[0]!.unit).toBeNull();
    expect(out.data.indicators[1]!.unit).toBe("unidades");
  });

  it("an indicator with figures but no label is not returned and is named in note", async () => {
    const ids = TOPIC_INDICATORS.work_income;
    stubFetch({
      [`GET ${resultsUrl(ids)}`]: json(synthResults(ids)),
      [`GET ${metadataUrl(ids)}`]: json(synthMetadata(ids.slice(1))),
    });
    const out = await stats({ topic: "work_income" });
    expect(out.data.indicators.map((i) => i.id)).toEqual(ids.slice(1));
    expect(out.data.note).toContain(String(ids[0]));
  });

  it("no figure for Curitiba in any indicator is data_not_available, not an empty answer", async () => {
    const ids = TOPIC_INDICATORS.health;
    stubFetch({ [`GET ${resultsUrl(ids)}`]: json([]), [`GET ${metadataUrl(ids)}`]: json(synthMetadata(ids)) });
    expect(errorOf(await call({ topic: "health" }))).toMatchObject({ error: "data_not_available" });
  });

  it("caches the answer for 24 hours: a second call makes no request", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const calls = stubFetch(topicRoutes("economy"));
    await stats({ topic: "economy" });
    expect(calls).toHaveLength(2);
    vi.advanceTimersByTime(24 * 3_600_000 - 1);
    await stats({ topic: "economy" });
    expect(calls).toHaveLength(2);
    vi.advanceTimersByTime(2);
    await stats({ topic: "economy" });
    expect(calls).toHaveLength(3); // results again; the labels are cached for 7 days
  });

  it("makes the second request at least 5 s after the first (host gate)", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "Date"] });
    IBGE_GATE.minIntervalMs = 5_000;
    const calls = stubFetch(topicRoutes("education"));
    const pending = call({ topic: "education" });
    await vi.advanceTimersByTimeAsync(4_999);
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(2);
    expect((await pending).isError).toBeFalsy();
    expect(calls).toHaveLength(2);
  });

  describe("failures", () => {
    const ids = TOPIC_INDICATORS.population;
    const both = (over: Record<string, Route>) => ({ ...topicRoutes("population"), ...over });

    it("HTTP 500 on the results is a clear source_unavailable naming the status, not a crash; no second request", async () => {
      const calls = stubFetch(both({ [`GET ${resultsUrl(ids)}`]: { status: 500, body: "erro", contentType: "text/plain" } }));
      const err = errorOf(await call({ topic: "population" })) as { error: string; message: string };
      expect(err.error).toBe("source_unavailable");
      expect(err.message).toMatch(/IBGE/);
      expect(err.message).toContain("500");
      expect(err.message).toMatch(/try again/i);
      expect(calls).toHaveLength(1);
    });

    it("HTTP 503 on the metadata is the same; the next call inside 60 s makes no request", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      const calls = stubFetch(both({ [`GET ${metadataUrl(ids)}`]: { status: 503 } }));
      const err = errorOf(await call({ topic: "population" })) as { error: string; message: string };
      expect(err).toMatchObject({ error: "source_unavailable" });
      expect(err.message).toContain("503");
      expect(calls).toHaveLength(2);
      expect(errorOf(await call({ topic: "population" }))).toMatchObject({ error: "source_unavailable" });
      expect(calls).toHaveLength(2);
    });

    it("a network error is source_unavailable", async () => {
      stubFetch(both({ [`GET ${resultsUrl(ids)}`]: { error: true } }));
      expect(errorOf(await call({ topic: "population" }))).toMatchObject({ error: "source_unavailable" });
    });

    it("HTTP 429 is rate_limited with the wait from Retry-After", async () => {
      stubFetch(both({ [`GET ${resultsUrl(ids)}`]: { status: 429, headers: { "retry-after": "90" } } }));
      const err = errorOf(await call({ topic: "population" })) as { error: string; message: string };
      expect(err.error).toBe("rate_limited");
      expect(err.message).toContain("90 s");
    });

    it("HTTP 403 is a final refusal: source_unavailable, never retried, never asked again with other headers", async () => {
      const calls = stubFetch(both({ [`GET ${resultsUrl(ids)}`]: { status: 403 } }));
      const err = errorOf(await call({ topic: "population" })) as { error: string; message: string };
      expect(err).toMatchObject({ error: "source_unavailable" });
      expect(err.message).toMatch(/refused/);
      expect(errorOf(await call({ topic: "population" }))).toMatchObject({ error: "source_unavailable" });
      expect(calls).toHaveLength(1);
    });

    it("an unknown topic is refused by the input schema", async () => {
      stubFetch({});
      await expect(call({ topic: "mayor" })).resolves.toMatchObject({ isError: true });
    });
  });

  it("description: at most 400 characters, says what it is not, and ends Read-only.", () => {
    expect(cityStatistics.description.length).toBeLessThanOrEqual(400);
    expect(cityStatistics.description).toMatch(/IBGE/);
    expect(cityStatistics.description).toMatch(/place_at_point/);
    expect(cityStatistics.description.endsWith("Read-only.")).toBe(true);
  });
});
