import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA_DIR_ENV } from "../src/localfs.js";
import { MASK } from "../src/mask.js";
import { busRouteBetweenOutput } from "../src/tools/busRouteBetween.js";
import { connectClient, errorOf } from "./helpers.js";

// Invented stops written into a temporary CURITIBAI_DATA_DIR/urbs/ at run time, in the real pontosLinha shape; the
// lines file is the shared synthetic fixture (901, X91, 092, 903). No real URBS rows.
const FIXTURES = new URL("./fixtures/urbs_synthetic/", import.meta.url).pathname;
const FROM = { lat: -25.5, lon: -49.3 };
const M_PER_DEG_LAT = 111_195;
/** A point `m` metres north of FROM (the destination area is 3 km north). */
const north = (m: number) => FROM.lat + m / M_PER_DEG_LAT;
const TO = { lat: north(3000), lon: FROM.lon };
const coord = (n: number) => n.toFixed(12).replace(".", ",");

function stop(num: string, cod: string, itinerary: string, seq: number, sentido: string, metresNorth: number, extra: Record<string, unknown> = {}) {
  return {
    NOME: `Parada Fictícia ${num}`,
    NUM: num,
    LAT: coord(north(metresNorth)),
    LON: coord(FROM.lon),
    SEQ: String(seq),
    GRUPO: "",
    SENTIDO: sentido,
    TIPO: "Domus",
    ITINERARY_ID: itinerary,
    COD: cod,
    ...extra,
  };
}

const stopRows = () => [
  // 901 northbound: two boarding stops (100 m and 300 m), a middle stop, two alighting stops (2,950 m and 3,400 m).
  stop("990301", "901", "8101", 1, "Terminal Imaginário", 300),
  stop("990302", "901", "8101", 2, "Terminal Imaginário", 100),
  stop("990303", "901", "8101", 3, "Terminal Imaginário", 1500),
  stop("990304", "901", "8101", 4, "Terminal Imaginário", 2950),
  stop("990305", "901", "8101", 5, "Terminal Imaginário", 3400),
  // 901 southbound: the same stops the other way, so it never takes you north.
  stop("990305", "901", "8102", 1, "Bairro Inventado", 3400),
  stop("990304", "901", "8102", 2, "Bairro Inventado", 2950),
  stop("990302", "901", "8102", 3, "Bairro Inventado", 100),
  // X91 serves both areas, but only southbound: it goes to other_lines.
  stop("990306", "X91", "8201", 1, "Centro Fictício", 3050),
  stop("990307", "X91", "8201", 2, "Centro Fictício", 50),
  // 777 (not in the lines file) northbound, with a masked stop name: 400 m + 100 m of walking.
  stop("990308", "777", "8301", 1, "Vila Inexistente", -400, { NOME: "Praça Inventada - contato ficticio@example.invalid" }),
  stop("990309", "777", "8301", 2, "Vila Inexistente", 3100),
  // 903 serves only the origin area.
  stop("990310", "903", "8401", 1, "Bairro Inventado", 200),
  stop("990311", "903", "8401", 2, "Bairro Inventado", 10_000),
  // 092 stops once at a stop that is in both areas (radius 1000): it must not be paired with itself.
  stop("990312", "092", "8501", 1, "Água Imaginária", 1500),
];

let tmp: string;
beforeEach(() => {
  tmp = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-route-")));
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-20T12:00:00Z"));
});
afterEach(() => {
  vi.useRealTimers();
  rmSync(tmp, { recursive: true, force: true });
  vi.unstubAllEnvs();
});

function dataDir({ stops = true, lines = true } = {}) {
  mkdirSync(join(tmp, "urbs"), { recursive: true });
  if (stops) writeFileSync(join(tmp, "urbs", "2026_11_20_pontosLinha.json"), JSON.stringify(stopRows()));
  if (lines) copyFileSync(join(FIXTURES, "linhas.json"), join(tmp, "urbs", "2026_11_20_linhas.json"));
}

async function call(args: Record<string, unknown>) {
  vi.stubEnv(DATA_DIR_ENV, tmp);
  const client = await connectClient();
  return client.callTool({ name: "bus_route_between", arguments: args });
}

async function route(args: Record<string, unknown> = {}) {
  const res = await call({ from: FROM, to: TO, ...args });
  expect(res.isError, JSON.stringify(res.content)).toBeFalsy();
  return busRouteBetweenOutput.parse(res.structuredContent);
}

describe("bus_route_between", () => {
  it("lists direct lines whose itinerary passes a stop near `from` before a stop near `to`, least walking first", async () => {
    dataDir();
    const out = await route();
    expect(out.data.items).toEqual([
      {
        line_code: "901",
        line_name: "VILA FICTÍCIA / JD. INVENTADO",
        direction: "Terminal Imaginário",
        itinerary_id: "8101",
        board: { stop_number: "990302", stop_name: "Parada Fictícia 990302", distance_m: 100 },
        alight: { stop_number: "990304", stop_name: "Parada Fictícia 990304", distance_m: 50 },
        walk_m: 150,
      },
      {
        line_code: "777",
        line_name: null,
        direction: "Vila Inexistente",
        itinerary_id: "8301",
        board: { stop_number: "990308", stop_name: `Praça Inventada - contato ${MASK}`, distance_m: 400 },
        alight: { stop_number: "990309", stop_name: "Parada Fictícia 990309", distance_m: 100 },
        walk_m: 500,
      },
    ]);
    expect(out.data.other_lines).toEqual([{ line_code: "X91", line_name: "REFORÇO FICTÍCIO" }]);
    expect(out.data).toMatchObject({ radius_m: 500, origin_stops: 5, destination_stops: 4, total: 2, next_offset: null });
    expect(out.checked_at).toBe("2026-11-20");
    expect(out.note).toContain("Direct lines only");
    expect(out.note).toContain("not real-time");
    expect(out.note).toContain("straight-line");
    expect(out.note).toContain("SEQ");
    expect(out.license_note).toContain("2026_11_20_pontosLinha.json and 2026_11_20_linhas.json");
  });

  it("the other way round uses the southbound itineraries; never pairs a stop with itself", async () => {
    dataDir();
    const back = await route({ from: TO, to: FROM });
    expect(back.data.items.map((i) => `${i.line_code}/${i.itinerary_id} ${i.board.stop_number}>${i.alight.stop_number}`)).toEqual([
      "X91/8201 990306>990307",
      "901/8102 990304>990302",
    ]);
    expect(back.data.other_lines).toEqual([{ line_code: "777", line_name: null }]);
    // Between points 1 km and 2 km north, at 1000 m both areas hold 990312 (1,500 m north), the only stop of 092.
    const wide = await route({ from: { lat: north(1000), lon: FROM.lon }, to: { lat: north(2000), lon: FROM.lon }, radius_m: 1000 });
    expect(wide.data.items.map((i) => i.line_code)).toContain("901");
    expect(wide.data.items.map((i) => i.line_code)).not.toContain("092");
    expect(wide.data.other_lines.map((l) => l.line_code)).not.toContain("092");
  });

  it("an empty list points to max_transfers 1 and to the integration terminals", async () => {
    dataDir();
    const out = await route({ to: { lat: north(20_000), lon: FROM.lon } });
    expect(out.data.items).toEqual([]);
    expect(out.data.destination_stops).toBe(0);
    expect(out.note).toContain("No direct line");
    expect(out.note).toContain("terminal");
    expect(out.note).toContain("call again with max_transfers 1");
  });

  it("contract evaluation q111/q120 world: Rodoferroviária to Parque Barigui and back on the shared synthetic fixture", async () => {
    mkdirSync(join(tmp, "urbs"), { recursive: true });
    for (const kind of ["pontosLinha", "linhas"]) {
      copyFileSync(join(FIXTURES, `${kind}.json`), join(tmp, "urbs", `2026_11_20_${kind}.json`));
    }
    const rodo = { lat: -25.437, lon: -49.257 };
    const barigui = { lat: -25.422, lon: -49.308 };
    const brief = (o: { data: { items: { line_code: string; direction: string; board: { stop_number: string }; alight: { stop_number: string } }[] } }) =>
      o.data.items.map((i) => `${i.line_code} ${i.direction}: ${i.board.stop_number}>${i.alight.stop_number}`);
    expect(brief(await route({ from: rodo, to: barigui }))).toEqual(["903 Parque Barigui: 990101>990103"]);
    expect(brief(await route({ from: barigui, to: rodo }))).toEqual(["903 Rodoferroviária: 990103>990101"]);
    // q147: the same trip with one transfer, 904 then 905 at the same stop; 903 stays the only direct line.
    const one = await route({ from: rodo, to: barigui, max_transfers: 1 });
    expect(brief(one)).toEqual(["903 Parque Barigui: 990101>990103"]);
    expect(one.data.transfers_total).toBe(1);
    expect(one.data.transfers?.map((t) => `${t.first.line_code}>${t.second.line_code} ${t.change.kind} ${t.change.board.stop_number}`)).toEqual([
      "904>905 same_stop 990105",
    ]);
    expect((await route({ from: barigui, to: rodo, max_transfers: 1 })).data.transfers).toEqual([]);
  });

  it("on a walking tie, or a stop passed twice, boards at the later stop (the shorter ride)", async () => {
    mkdirSync(join(tmp, "urbs"), { recursive: true });
    const rows = [
      // A loop: 990401 (100 m) at SEQ 1 and again at SEQ 3, 990402 (100 m, a tie) at SEQ 2, destination at SEQ 4.
      stop("990401", "901", "8601", 1, "Terminal Imaginário", 100),
      stop("990402", "901", "8601", 2, "Terminal Imaginário", -100),
      stop("990401", "901", "8601", 3, "Terminal Imaginário", 100),
      stop("990403", "901", "8601", 4, "Terminal Imaginário", 3000),
      // Same walk on 8602 with a ride of 2 SEQ: it wins only if 8601 boards at SEQ 1 (ride 3) instead of SEQ 3 (ride 1).
      stop("990401", "901", "8602", 1, "Terminal Imaginário", 100),
      stop("990404", "901", "8602", 2, "Terminal Imaginário", 1500),
      stop("990403", "901", "8602", 3, "Terminal Imaginário", 3000),
      // A tie between two different stops: the later one wins.
      stop("990402", "X91", "8701", 1, "Centro Fictício", -100),
      stop("990401", "X91", "8701", 2, "Centro Fictício", 100),
      stop("990403", "X91", "8701", 3, "Centro Fictício", 3000),
    ];
    writeFileSync(join(tmp, "urbs", "2026_11_20_pontosLinha.json"), JSON.stringify(rows));
    copyFileSync(join(FIXTURES, "linhas.json"), join(tmp, "urbs", "2026_11_20_linhas.json"));
    const out = await route();
    expect(out.data.items.map((i) => `${i.line_code}/${i.itinerary_id} ${i.board.stop_number}`)).toEqual([
      "901/8601 990401",
      "X91/8701 990401",
    ]);
  });

  it("says when the two points are close enough to walk, and drops the larger-radius hint at the maximum", async () => {
    dataDir();
    const near = await route({ to: { lat: north(600), lon: FROM.lon } });
    expect(near.note).toContain("`from` and `to` are 600 m apart in a straight line");
    expect((await route()).note).not.toContain("m apart in a straight line");
    const far = { lat: north(20_000), lon: FROM.lon };
    expect((await route({ to: far })).note).toContain("Try a larger radius_m");
    const max = await route({ to: far, radius_m: 1000 });
    expect(max.note).toContain("Try two buses with one transfer");
    expect(max.note).not.toContain("Try a larger radius_m");
  });

  it("pages with limit and offset", async () => {
    dataDir();
    const first = await route({ limit: 1 });
    expect(first.data).toMatchObject({ total: 2, offset: 0, next_offset: 1 });
    expect((await route({ limit: 1, offset: 1 })).data.items[0]?.line_code).toBe("777");
  });

  it("refuses a radius over 1000 m", async () => {
    dataDir();
    expect((await call({ from: FROM, to: TO, radius_m: 1001 })).isError).toBe(true);
  });

  it("data_not_available without the stops or the lines file (no network fallback)", async () => {
    dataDir({ stops: false });
    const noStops = errorOf(await call({ from: FROM, to: TO })) as { error: string; message: string };
    expect(noStops).toMatchObject({ error: "data_not_available" });
    expect(noStops.message).toContain("pontosLinha");
    rmSync(join(tmp, "urbs"), { recursive: true });
    dataDir({ lines: false });
    const noLines = errorOf(await call({ from: FROM, to: TO })) as { error: string; message: string };
    expect(noLines).toMatchObject({ error: "data_not_available" });
    expect(noLines.message).toContain("linhas");
  });
});

/** A point `m` metres east of FROM's longitude, at latitude `lat`. */
const east = (m: number, lat: number) => FROM.lon + m / (M_PER_DEG_LAT * Math.cos((lat * Math.PI) / 180));

function at(num: string, cod: string, itinerary: string, seq: number, metresNorth: number, metresEast = 0, extra: Record<string, unknown> = {}) {
  return stop(num, cod, itinerary, seq, `Sentido ${cod}`, metresNorth, { LON: coord(east(metresEast, north(metresNorth))), ...extra });
}

/** 911 from 100 m north to a change stop 1,500 m north; 912 from a change stop `changeEast` metres east of it to 2,950 m north. */
function changeRows(changeEast: number, grupoA = "", grupoB = "", sameStop = false) {
  return [
    at("991001", "911", "9101", 1, 100),
    at("991002", "911", "9101", 2, 1500, 0, { GRUPO: grupoA }),
    at(sameStop ? "991002" : "991003", "912", "9201", 1, 1500, changeEast, { GRUPO: grupoB }),
    at("991004", "912", "9201", 2, 2950),
  ];
}

describe("bus_route_between with max_transfers 1", () => {
  function write(rows: unknown[]) {
    mkdirSync(join(tmp, "urbs"), { recursive: true });
    writeFileSync(join(tmp, "urbs", "2026_11_20_pontosLinha.json"), JSON.stringify(rows));
    copyFileSync(join(FIXTURES, "linhas.json"), join(tmp, "urbs", "2026_11_20_linhas.json"));
  }
  const one = async (rows: unknown[], args: Record<string, unknown> = {}) => {
    write(rows);
    return route({ max_transfers: 1, ...args });
  };
  const kinds = (o: { data: { transfers: { first: { line_code: string }; second: { line_code: string }; change: { kind: string; walk_m: number } }[] | null } }) =>
    o.data.transfers?.map((t) => `${t.first.line_code}>${t.second.line_code} ${t.change.kind} ${t.change.walk_m}`);

  it("max_transfers omitted or 0: the same answer, with transfers null and a pointer to max_transfers 1", async () => {
    dataDir();
    for (const args of [{}, { max_transfers: 0 }]) {
      const out = await route(args);
      expect(out.data).toMatchObject({ max_transfers: 0, transfers: null, transfers_total: null, total: 2 });
      expect(out.note).toContain("for options with one transfer, call again with max_transfers 1");
    }
    expect((await call({ from: FROM, to: TO, max_transfers: 2 })).isError).toBe(true);
  });

  it("labels the change: same stop, same GRUPO 150 m apart, a 199 m walk; 201 m apart is no change, group or not", async () => {
    const same = await one(changeRows(0, "", "", true));
    expect(kinds(same)).toEqual(["911>912 same_stop 0"]);
    const t = same.data.transfers![0]!;
    expect(t).toMatchObject({
      first: { line_code: "911", line_name: null, direction: "Sentido 911", itinerary_id: "9101", board: { stop_number: "991001", distance_m: 100 } },
      change: { alight: { stop_number: "991002", stop_name: "Parada Fictícia 991002" }, board: { stop_number: "991002" } },
      second: { line_code: "912", itinerary_id: "9201", alight: { stop_number: "991004", distance_m: 50 } },
      walk_m: 150,
      ride_m: 2850,
    });
    expect(same.data).toMatchObject({ max_transfers: 1, transfers_total: 1, items: [] });
    expect(kinds(await one(changeRows(150, "G1", "G1")))).toEqual(["911>912 same_group 150"]);
    expect(kinds(await one(changeRows(199)))).toEqual(["911>912 walk 199"]);
    expect(kinds(await one(changeRows(199, "G1", "G2")))).toEqual(["911>912 walk 199"]);
    expect((await one(changeRows(201))).data).toMatchObject({ transfers: [], transfers_total: 0 });
    expect((await one(changeRows(201, "G1", "G1"))).data).toMatchObject({ transfers: [], transfers_total: 0 });
  });

  it("leg order: no pair when the first bus reaches the change only before boarding, or the second boards after alighting", async () => {
    const rows = changeRows(0, "", "", true);
    const firstBackwards = [{ ...rows[0]!, SEQ: "2" }, { ...rows[1]!, SEQ: "1" }, rows[2]!, rows[3]!];
    expect((await one(firstBackwards)).data.transfers).toEqual([]);
    const secondBackwards = [rows[0]!, rows[1]!, { ...rows[2]!, SEQ: "2" }, { ...rows[3]!, SEQ: "1" }];
    expect((await one(secondBackwards)).data.transfers).toEqual([]);
  });

  it("never pairs a line with itself; a direct line with no more walking drops the pair, one with more keeps it", async () => {
    const rows = changeRows(0, "", "", true);
    const sameLine = [rows[0]!, rows[1]!, { ...rows[2]!, COD: "911", ITINERARY_ID: "9102" }, { ...rows[3]!, COD: "911", ITINERARY_ID: "9102" }];
    expect((await one(sameLine)).data.transfers).toEqual([]);
    // 912 also runs direct: 50 m + 50 m of walking (at most the pair's 150 m) drops the pair.
    const shortDirect = [...rows, at("991005", "912", "9202", 1, 50), at("991004", "912", "9202", 2, 2950)];
    const dropped = await one(shortDirect);
    expect(dropped.data.items.map((i) => `${i.line_code} ${i.walk_m}`)).toEqual(["912 100"]);
    expect(dropped.data.transfers).toEqual([]);
    // 450 m + 50 m of walking direct: the pair with 150 m stays.
    const longDirect = [...rows, at("991005", "912", "9202", 1, -450), at("991004", "912", "9202", 2, 2950)];
    const kept = await one(longDirect);
    expect(kept.data.items.map((i) => `${i.line_code} ${i.walk_m}`)).toEqual(["912 500"]);
    expect(kinds(kept)).toEqual(["911>912 same_stop 0"]);
  });

  it("drops a pair whose ride is over 3x the straight-line trip", async () => {
    // Change 5 km east: about 5.2 km out and 5.2 km back for a 3 km trip (cap 9 km).
    const far = [at("991001", "911", "9101", 1, 100), at("991002", "911", "9101", 2, 1500, 5000), at("991002", "912", "9201", 1, 1500, 5000), at("991004", "912", "9201", 2, 2950)];
    expect((await one(far)).data).toMatchObject({ transfers: [], transfers_total: 0 });
    const near = [at("991001", "911", "9101", 1, 100), at("991002", "911", "9101", 2, 1500, 3000), at("991002", "912", "9201", 1, 1500, 3000), at("991004", "912", "9201", 2, 2950)];
    expect((await one(near)).data.transfers_total).toBe(1);
  });

  it("12 pairs: the first 10 by walking, transfers_total 12, and the note says so", async () => {
    const rows = [
      ...["921", "922", "923", "924"].flatMap((cod, i) => [at(`99110${i}`, cod, `92${i}1`, 1, 10 + 20 * i), at("991200", cod, `92${i}1`, 2, 1500)]),
      ...["931", "932", "933"].flatMap((cod, i) => [at("991200", cod, `93${i}1`, 1, 1500), at(`99130${i}`, cod, `93${i}1`, 2, 3000 - 10 - 40 * i)]),
    ];
    const out = await one(rows);
    expect(out.data.transfers_total).toBe(12);
    expect(out.data.transfers).toHaveLength(10);
    // Walks 10/30/50/70 to the first bus and 10/50/90 from the second: 140 and 160 are cut.
    expect(out.data.transfers!.map((t) => t.walk_m)).toEqual([20, 40, 60, 60, 80, 80, 100, 100, 120, 120]);
    expect(out.data.transfers![0]).toMatchObject({ first: { line_code: "921" }, second: { line_code: "931" } });
    expect(out.note).toContain("`transfers` shows the first 10 of 12.");
  });

  it("the note says what is not checked, and never that the change is free", async () => {
    const out = await one(changeRows(0, "", "", true));
    expect(out.note).toContain("Not a trip planner");
    expect(out.note).toContain("bus_departures with change.board.stop_number");
    expect(out.note).toContain("not claimed");
    expect(out.note).toContain("straight-line");
    expect(out.note).toContain("Your positions are not sent, stored or returned.");
    expect(out.note).not.toMatch(/free|grátis|gratuit/i);
    expect(out.note).not.toContain("call again with max_transfers 1");
  });
});
