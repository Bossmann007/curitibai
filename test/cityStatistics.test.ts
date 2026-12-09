import { afterEach, describe, expect, it, vi } from "vitest";
import { IBGE_GATE, metadataUrl, resultsUrl, TOPIC_INDICATORS, TOPICS } from "../src/sources/ibge.js";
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
