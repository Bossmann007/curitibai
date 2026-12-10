#!/usr/bin/env node
// Weekly source watch, run by .github/workflows/source-watch.yml (never by the MCP server). Starts the built server
// (dist/server.js) over stdio with no data folder, as after an npx install, and makes one call per tool backed by a live
// source. Each call goes through the tool's own parser, its output schema (checked by the MCP client), ALLOWED_HOSTS and
// the per-host gate (docs/adr/0003). A call fails when it throws, returns isError, returns `stale: true` (a published copy
// whose collector stopped) or has no data in its `need` field. Every tool is either in CHECKS or in SKIPPED with a
// reason, so a new tool cannot go unwatched. Writes a Markdown report to the file named by the first argument and
// exits 1 when any call failed.
// Never reads GH_TOKEN; the workflow's next step opens or updates the issue.
import { writeFileSync } from "node:fs";

export const ISSUE_TITLE = "Source watch: a live source failed its weekly check";
export const MESSAGE_MAX = 200;
/** 17 calls at most 40 s each stay inside the workflow's 15-minute timeout. */
const CALL_TIMEOUT_MS = 40_000;

/**
 * One call per live tool. `need` is the result field (from the tool's output schema) that must hold data: a non-empty
 * array, or any non-null value where an empty answer is normal (weather_alerts count, guaira_events
 * and events_search total; a broken events collector shows as stale instead).
 */
export const CHECKS = Object.freeze([
  { tool: "open_datasets_search", host: "dadosabertos.curitiba.pr.gov.br", args: { query: "saude", limit: 1 }, need: "datasets" },
  { tool: "dataset_files", host: "dadosabertos.curitiba.pr.gov.br", args: { dataset_id: "476294a4-e9e3-4eb0-a8b0-c774280c9932" }, need: "files" },
  { tool: "health_units_search", host: "apidadosabertos.saude.gov.br", args: { name: "UMS", limit: 1 }, need: "units" },
  { tool: "procurement_search", host: "pncp.gov.br", args: {}, need: "items" },
  { tool: "weather_forecast", host: "apiprevmet3.inmet.gov.br", args: { days: 1 }, need: "days" },
  { tool: "weather_alerts", host: "apiprevmet3.inmet.gov.br", args: {}, need: "count" },
  { tool: "places_search", host: "ovp.dresel.systems", args: { category: "park", limit: 1 }, need: "places" },
  { tool: "vaccination_sites_search", host: "imunizaja.curitiba.pr.gov.br", args: { limit: 1 }, need: "items" },
  { tool: "place_at_point", host: "geocuritiba.ippuc.org.br", args: { lat: -25.4284, lon: -49.2733, include: ["place"] }, need: "place" },
  { tool: "city_facilities_search", host: "geocuritiba.ippuc.org.br", args: { type: "ubs" }, need: "items" },
  { tool: "river_levels", host: "telemetriaws1.ana.gov.br", args: { station: "65010000" }, need: "stations" },
  { tool: "guaira_events", host: "www.teatroguaira.pr.gov.br", args: { limit: 1 }, need: "total" },
  { tool: "events_search", host: "raw.githubusercontent.com", args: { limit: 1 }, need: "total" },
  { tool: "useful_phones", host: "raw.githubusercontent.com", args: { query: "samu", limit: 1 }, need: "items" },
  { tool: "fuel_prices", host: "raw.githubusercontent.com", args: { product: "gasolina", limit: 1 }, need: "rows" },
  { tool: "tax_reform_curitiba", host: "piloto-cbs.tributos.gov.br", args: { topic: "rates" }, need: "rates" },
  { tool: "city_statistics", host: "servicodados.ibge.gov.br", args: { topic: "population" }, need: "indicators" },
]);

/** Tools not called, with the reason. */
export const SKIPPED = Object.freeze({
  bus_departures: "local URBS files only (an npx install has none)",
  bus_line_stops: "local URBS files only",
  bus_lines_search: "local URBS files only",
  bus_route_between: "local URBS files only",
  bus_stops_near: "local URBS files only",
  next_buses_near: "local URBS files only",
  city_points_search: "local URBS files only",
  city_services_search: "local Carta catalog only; its host is never called",
  city_service_guide: "bundled guides; the Carta host is never called",
  local_csv_summary: "local CSV files only",
  grocery_prices: "local Clique Economia file only",
  city_calendar: "bundled data, no network",
  detran_pr_info: "bundled data, no network",
  sus_medicines: "bundled data, no network",
  school_ideb: "a first call starts a 190 MB INEP download in the background and answers status: downloading",
});

/** Plain one-line text for the issue: no control characters, @, backticks or angle brackets, capped. */
export function clean(text) {
  return String(text)
    .replace(/[\u0000-\u001f\u007f@`<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MESSAGE_MAX);
}

/**
 * The failure of one call, or null when it passed. `outcome` is { result } (the callTool answer) or { thrown } (an
 * Error: timeout, transport, or a structuredContent the output schema rejected).
 */
export function failureOf(check, outcome) {
  const fail = (error) => ({ tool: check.tool, host: check.host, error: clean(error) });
  if (outcome.thrown) return fail(outcome.thrown.message ?? outcome.thrown);
  const result = outcome.result;
  if (!result || typeof result !== "object") return fail("malformed result");
  if (result.isError) {
    const text = Array.isArray(result.content) ? result.content.find((c) => c?.type === "text")?.text : undefined;
    let payload;
    try {
      payload = JSON.parse(text);
    } catch {
      return fail("error result without a JSON payload");
    }
    return fail([payload?.error, payload?.message].filter(Boolean).join(": ") || "error result");
  }
  const sc = result.structuredContent;
  if (!sc || typeof sc !== "object" || !sc.data || typeof sc.data !== "object") return fail("no structured data");
  if (sc.data.stale === true || sc.stale === true) return fail("stale: the published copy is out of date");
  const value = sc.data[check.need];
  if (value == null || (Array.isArray(value) && value.length === 0)) return fail(`no ${check.need}`);
  return null;
}

/** Every tool from tools/list is checked or skipped; anything else is a failure entry. */
export function unwatched(names) {
  const known = new Set([...CHECKS.map((c) => c.tool), ...Object.keys(SKIPPED)]);
  return names.filter((n) => !known.has(n)).map((n) => ({ tool: n, host: "?", error: "not in CHECKS or SKIPPED" }));
}

export function report(failures, now) {
  return [
    `The weekly source watch (\`.github/workflows/source-watch.yml\`) failed on ${now.toISOString().slice(0, 10)}.`,
    "",
    "| Tool | Host | Error |",
    "|---|---|---|",
    ...failures.map((f) => `| ${clean(f.tool)} | ${clean(f.host)} | ${clean(f.error).replace(/\|/g, "/")} |`),
    "",
    "A format change shows as invalid_data, layout_changed, an output-schema error or an empty result field; a refusal or outage as",
    "source_unavailable or rate_limited. Check the source by hand before changing the tool (docs/sources.md).",
  ].join("\n");
}

async function main(out) {
  const { Client } = await import("@modelcontextprotocol/sdk/client/index.js");
  const { StdioClientTransport } = await import("@modelcontextprotocol/sdk/client/stdio.js");
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["dist/server.js"],
    env: { PATH: process.env.PATH ?? "" },
    stderr: "ignore",
  });
  const client = new Client({ name: "source-watch", version: "0.0.0" });
  await client.connect(transport);
  const { tools } = await client.listTools();
  const failures = unwatched(tools.map((t) => t.name));
  for (const check of CHECKS) {
    let outcome;
    try {
      outcome = { result: await client.callTool({ name: check.tool, arguments: check.args }, undefined, { timeout: CALL_TIMEOUT_MS }) };
    } catch (e) {
      outcome = { thrown: e };
    }
    const f = failureOf(check, outcome);
    console.log(`watch-sources: ${check.tool} ${f ? `FAIL ${f.error}` : "ok"}`);
    if (f) failures.push(f);
  }
  await client.close();
  writeFileSync(out, failures.length ? `${report(failures, new Date())}\n` : "");
  console.log(`watch-sources: failures=${failures.length}`);
  return failures.length ? 1 : 0;
}

if (import.meta.main) {
  if (!process.argv[2]) {
    console.error("usage: watch-sources.mjs REPORT_FILE");
    process.exit(2);
  }
  process.exitCode = await main(process.argv[2]);
}
