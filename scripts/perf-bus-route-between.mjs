// Timing guard for bus_route_between (v0.41 budget: a call under about 100 ms median on the 17,496-row stops export).
// Generates 17,496 invented stop rows and 400 invented lines in a temporary CURITIBAI_DATA_DIR (no real URBS rows),
// as perf-bus-stops-near.mjs does, then times the built tool's handler, both file reads and validation included, at
// the largest radius, once with max_transfers 0 and once with 1 (ADR 0014: the join adds at most about 50 ms median).
// Fails above LIMIT_MS, a wide margin over the budget so a slower CI runner does not fail it, when the generated data
// gives no direct line, or when it gives no transfer pair; the measured medians are printed for comparison.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROWS = 17_496;
const RUNS = 15;
const LIMIT_MS = 400;

const dir = mkdtempSync(join(tmpdir(), "curitibai-perf-"));
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
mkdirSync(join(dir, "urbs"));
const coord = (n) => n.toFixed(12).replace(".", ",");
const stops = Array.from({ length: ROWS }, (_, i) => {
  const num = 100_000 + (i % 7_250); // about 7,250 stops served by several lines, as in the real export
  return {
    NOME: `Parada Fictícia ${num}`,
    NUM: String(num),
    LAT: coord(-25.55 + ((num * 7919) % 2000) / 10_000),
    LON: coord(-49.35 + ((num * 104_729) % 2000) / 10_000),
    SEQ: String(i % 90),
    GRUPO: "",
    SENTIDO: `Sentido Fictício ${i % 3}`,
    TIPO: "Domus",
    ITINERARY_ID: String(5000 + (i % 800)),
    COD: String(i % 400).padStart(3, "0"),
  };
});
// Two planted lines, P01 and P02, give one coherent transfer pair: P01 runs from the origin area to a stop halfway, P02
// from there to the destination area (the pseudo-random stops above give no pair within the 3x detour cap).
const at = (row) => ({ lat: Number(stops[row].LAT.replace(",", ".")), lon: Number(stops[row].LON.replace(",", ".")) });
const from = at(0);
const to = at(800);
const planted = (num, cod, seq, f) => ({
  ...stops[0],
  NOME: `Parada Fictícia ${num}`,
  NUM: String(num),
  LAT: coord(from.lat + (to.lat - from.lat) * f),
  LON: coord(from.lon + (to.lon - from.lon) * f),
  SEQ: String(seq),
  ITINERARY_ID: `9${cod.slice(1)}`,
  COD: cod,
});
stops.push(planted(200_001, "P01", 1, 0.01), planted(200_002, "P01", 2, 0.5), planted(200_002, "P02", 1, 0.5), planted(200_003, "P02", 2, 0.99));
const lines = Array.from({ length: 400 }, (_, i) => ({
  COD: String(i).padStart(3, "0"),
  NOME: `LINHA FICTÍCIA ${i}`,
  SOMENTE_CARTAO: "N",
  CATEGORIA_SERVICO: "CONVENCIONAL",
  NOME_COR: "AMARELA",
}));
writeFileSync(join(dir, "urbs", "2026_11_20_pontosLinha.json"), JSON.stringify(stops));
writeFileSync(join(dir, "urbs", "2026_11_20_linhas.json"), JSON.stringify(lines));
process.env.CURITIBAI_DATA_DIR = dir;

const { busRouteBetween } = await import("../dist/tools/busRouteBetween.js");
// From the first stop of itinerary 5000 (row 0, SEQ 0) to its stop at row 800 (SEQ 80), so at least one line matches;
// the stops are placed pseudo-randomly, so most other lines near either end do not reach the other.
async function time(maxTransfers) {
  const args = { from, to, radius_m: 1000, limit: 50, offset: 0, max_transfers: maxTransfers };
  const times = [];
  let data;
  for (let i = 0; i < RUNS; i++) {
    const start = performance.now();
    const res = await busRouteBetween.handler(args);
    times.push(performance.now() - start);
    if (res.isError) {
      console.error(`perf: bus_route_between failed: ${res.content?.[0]?.text}`);
      process.exit(1);
    }
    data = res.structuredContent.data;
  }
  times.sort((a, b) => a - b);
  const median = times[Math.floor(RUNS / 2)];
  if (median > LIMIT_MS) {
    console.error(`perf: bus_route_between max_transfers ${maxTransfers} median ${median.toFixed(1)} ms over ${LIMIT_MS} ms (${stops.length} rows)`);
    process.exit(1);
  }
  return { median, max: times[RUNS - 1], data };
}
const direct = await time(0);
if (direct.data.total === 0) {
  console.error("perf: bus_route_between found no direct line in the generated data");
  process.exit(1);
}
console.log(`perf: bus_route_between median ${direct.median.toFixed(1)} ms, max ${direct.max.toFixed(1)} ms over ${RUNS} runs (${stops.length} rows, ${direct.data.total} direct lines within 1 km of both ends; limit ${LIMIT_MS} ms)`);
const one = await time(1);
if (!(one.data.transfers_total > 0)) {
  console.error("perf: bus_route_between max_transfers 1 found no transfer pair in the generated data");
  process.exit(1);
}
console.log(`perf: bus_route_between max_transfers 1 median ${one.median.toFixed(1)} ms, max ${one.max.toFixed(1)} ms over ${RUNS} runs (${one.data.transfers_total} transfer pair(s); limit ${LIMIT_MS} ms)`);
