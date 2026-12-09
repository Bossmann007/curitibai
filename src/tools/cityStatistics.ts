import { z } from "zod";
import { SourceUnavailableError } from "../http.js";
import { getMetadata, getResults, resultsUrl, TOPIC_INDICATORS, TOPICS } from "../sources/ibge.js";
import { envelope, fail, failFrom, Int, ok, type ToolDef } from "./common.js";

export const cityStatisticsInput = {
  topic: z.enum(TOPICS).describe("Topic."),
};

export const cityStatisticsOutput = envelope(
  z.object({
    topic: z.string(),
    indicators: z.array(
      z.object({
        id: Int,
        label: z.string(),
        unit: z.string().nullable(),
        values: z.array(z.object({ year: z.string(), value: z.string().nullable() })),
        notes: z.array(z.string()),
      }),
    ),
    note: z.string(),
  }),
);

const NOTE =
  "City totals for Curitiba (IBGE 4106902), values as IBGE publishes them: text, with IBGE's own marks (\"-\", \"...\") " +
  "left as they are; nothing is computed. Labels and units are IBGE's and some labels are short: the unit says what is " +
  "counted. Years differ by indicator. For the census sector of a point use place_at_point.";

export function ibgeLicenseNote(sourceUrl: string, extractedOn: string): string {
  return (
    `Source: IBGE (Instituto Brasileiro de Geografia e Estatística), API de indicadores, ${sourceUrl}, extracted ${extractedOn}. ` +
    "Values are passed on unchanged; only selected indicators for Curitiba are returned. No terms of use specific to the API " +
    "were found: IBGE is cited as the source (Decreto 8.777/2016). Unofficial; not affiliated with IBGE or Prefeitura de Curitiba."
  );
}

/** A 5xx (IBGE's own server error) is named; its text never is. */
const SERVER_ERROR = /^HTTP (5\d\d)$/;

export const cityStatistics: ToolDef<typeof cityStatisticsInput, typeof cityStatisticsOutput> = {
  name: "city_statistics",
  title: "Curitiba city statistics (IBGE indicators)",
  description:
    "Curitiba city-level figures from IBGE's indicators API (not affiliated) by topic (population, work and income, economy, " +
    "education, health, territory): each indicator's label, unit and values by year, as IBGE publishes them. City totals " +
    "only; for a point's census sector use place_at_point. Read-only.",
  inputSchema: cityStatisticsInput,
  outputSchema: cityStatisticsOutput,
  handler: async (args) => {
    const ids = TOPIC_INDICATORS[args.topic];
    try {
      // Results first, then the labels: each has its own cache, so a retry after a failure of the second costs one request.
      const results = await getResults(ids);
      const metadata = await getMetadata(ids);
      const meta = new Map(metadata.value.map((m) => [m.id, m]));
      const result = new Map(results.value.map((r) => [r.id, r]));
      // In the topic's own order (the first indicator is the headline one), whatever order IBGE answered in.
      const indicators = ids.flatMap((id) => {
        const r = result.get(id);
        const m = meta.get(id);
        return r === undefined || m === undefined
          ? []
          : [{ id: r.id, label: m.label, unit: m.unit, values: r.values, notes: [...m.notes, ...r.notes] }];
      });
      const returned = new Set(indicators.map((i) => i.id));
      const missing = ids.filter((id) => !returned.has(id));
      if (indicators.length === 0) {
        return fail("data_not_available", `IBGE returned no figure for Curitiba for indicators ${missing.join(", ")} of this topic.`);
      }
      return ok({
        data: {
          topic: args.topic,
          indicators,
          note:
            missing.length > 0
              ? `${NOTE} Not returned (no figure for Curitiba, or no label, from IBGE): indicator ${missing.join(", ")}.`
              : NOTE,
        },
        source_url: resultsUrl(ids),
        fetched_at: results.fetchedAt, // when the figures were read; the labels may be older (cached 7 days)
        license_note: ibgeLicenseNote(resultsUrl(ids), results.fetchedAt.slice(0, 10)),
      } satisfies z.infer<typeof cityStatisticsOutput>);
    } catch (err) {
      const status = err instanceof SourceUnavailableError ? SERVER_ERROR.exec(err.reason)?.[1] : undefined;
      if (status !== undefined) {
        return fail(
          "source_unavailable",
          `IBGE's indicators API answered HTTP ${status} (an error on its side); no data was returned. Try again later: it is not asked again for about 1 minute.`,
        );
      }
      return failFrom(err, "No data was returned; IBGE's indicators API failed or is limiting requests.");
    }
  },
};
