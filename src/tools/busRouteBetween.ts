import { z } from "zod";
import { URBS_SOURCE_URL, type Linha, type Ponto } from "../sources/urbs.js";
import {
  busEnvelope,
  isFailure,
  loadUrbsOrFail,
  page,
  pagingInput,
  skippedNote,
  skippedRowsOutput,
  urbsLicenseNote,
  urbsNote,
  type UrbsSource,
} from "./busCommon.js";
import { groupStops, type Stop } from "./busStopsNear.js";
import { distanceM } from "./cityPointsSearch.js";
import { guardedSummary } from "./cityServicesSearch.js";
import { Int, ok, type ToolDef } from "./common.js";

export const ROUTE_RADIUS_DEFAULT_M = 500;
export const ROUTE_RADIUS_MAX_M = 1000;
/** At most this many `other_lines`; the note says when more were left out. */
export const OTHER_LINES_MAX = 50;
/** Two stops at most this far apart (straight line, the same stop included) can be a change between two buses. */
export const TRANSFER_MAX_M = 200;
/** A transfer option whose ride is more than this many times the straight-line trip is dropped. */
export const DETOUR_MAX = 3;
/** At most this many `transfers`; `transfers_total` gives the count before the cut. */
export const TRANSFERS_MAX = 10;
const byCode = (a: string, b: string) => a.localeCompare(b, "en", { numeric: true });

const point = (what: string) =>
  z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) }).describe(`${what}, in decimal degrees.`);

export const busRouteBetweenInput = {
  from: point("Where the trip starts"),
  to: point("Where the trip ends"),
  radius_m: z.number().int()
    .min(1)
    .max(ROUTE_RADIUS_MAX_M)
    .default(ROUTE_RADIUS_DEFAULT_M)
    .describe(
      `Walking radius around each end, in metres, straight line (default ${ROUTE_RADIUS_DEFAULT_M}, at most ${ROUTE_RADIUS_MAX_M}).`,
    ),
  ...pagingInput,
  max_transfers: z.number().int()
    .min(0)
    .max(1)
    .default(0)
    .describe("0: direct lines only (default). 1: also two-bus options with one change, in `transfers`."),
};

const RouteStop = z.object({ stop_number: z.string(), stop_name: z.string(), distance_m: Int });
const ChangeStop = z.object({ stop_number: z.string(), stop_name: z.string() });
const leg = { line_code: z.string(), line_name: z.string().nullable(), direction: z.string(), itinerary_id: z.string() };

const Transfer = z.object({
  first: z.object({ ...leg, board: RouteStop.describe("Near `from`.") }),
  change: z.object({
    kind: z.enum(["same_stop", "same_group", "walk"]),
    alight: ChangeStop,
    board: ChangeStop,
    walk_m: Int.describe("Between the two, straight line (at most 200)."),
  }),
  second: z.object({ ...leg, alight: RouteStop.describe("Near `to`.") }),
  walk_m: Int.describe("Walking from `from`, at the change and to `to`, straight line."),
  ride_m: Int.describe("Both rides, stop to stop in a straight line, not the street route."),
});

const Route = z.object({
  line_code: z.string(),
  line_name: z.string().nullable(),
  direction: z.string().describe("SENTIDO of the itinerary, as published."),
  itinerary_id: z.string(),
  board: RouteStop.describe("Stop near `from`; distance_m from `from`, straight line."),
  alight: RouteStop.describe("Stop near `to`, after `board` in the itinerary (SEQ); distance_m from `to`, straight line."),
  walk_m: Int.describe("board.distance_m + alight.distance_m."),
});

export const busRouteBetweenOutput = busEnvelope(
  z.object({
    radius_m: Int,
    origin_stops: Int.describe("Stops with coordinates within radius_m of `from` (any line)."),
    destination_stops: Int.describe("Stops with coordinates within radius_m of `to` (any line)."),
    total: Int,
    offset: Int,
    next_offset: Int.nullable(),
    skipped_rows: skippedRowsOutput,
    items: z.array(Route),
    other_lines: z
      .array(z.object({ line_code: z.string(), line_name: z.string().nullable() }))
      .describe(
        `Lines with an itinerary that has stops near both ends, but none that passes \`from\` before \`to\` (at most ${OTHER_LINES_MAX}; see note).`,
      ),
    max_transfers: Int,
    transfers: z.array(Transfer).nullable().describe(`Null when max_transfers is 0; at most ${TRANSFERS_MAX}, see note.`),
    transfers_total: Int.nullable(),
  }),
);

export interface BusRouteBetweenArgs {
  from: { lat: number; lon: number };
  to: { lat: number; lon: number };
  radius_m: number;
  limit: number;
  offset: number;
  /** 0 or 1; absent (a direct handler call, no zod default) means 0. */
  max_transfers?: number;
}

interface Near {
  stop: Stop;
  distance: number;
}

/** Stops within `radiusM` of `p` (compared before rounding), by stop number, with the distance rounded to the metre. */
function within(stops: Map<string, Stop>, p: { lat: number; lon: number }, radiusM: number): Map<string, Near> {
  const out = new Map<string, Near>();
  for (const [num, stop] of stops) {
    const exact = distanceM(p, stop);
    if (exact <= radiusM) out.set(num, { stop, distance: Math.round(exact) });
  }
  return out;
}

interface Leg {
  cod: string;
  itinerary: string;
  sentido: string;
  board: Near;
  alight: Near;
  walk: number;
  /** Alighting SEQ minus boarding SEQ: the shorter ride wins a tie on walking. */
  gap: number;
}

const better = (a: Leg, b: Leg) => a.walk - b.walk || a.gap - b.gap || byCode(a.itinerary, b.itinerary);

/**
 * Per line (code compared case-insensitively), the boarding and alighting pair with the least walking among the
 * itineraries that reach a stop near `to` after a stop near `from` (same ITINERARY_ID, boarding SEQ strictly lower,
 * never the same stop number); and the lines that have stops near both ends but no such itinerary.
 */
export function directLegs(rows: readonly Ponto[], origin: Map<string, Near>, dest: Map<string, Near>) {
  const byItinerary = new Map<string, Ponto[]>();
  for (const r of rows) {
    if (!origin.has(r.NUM) && !dest.has(r.NUM)) continue;
    const key = `${r.COD.toUpperCase()}\u0000${r.ITINERARY_ID}`;
    const list = byItinerary.get(key);
    if (list === undefined) byItinerary.set(key, [r]);
    else list.push(r);
  }
  const best = new Map<string, Leg>();
  const both = new Map<string, string>(); // upper-cased code -> first spelling, for lines with different stops near the two ends
  for (const list of byItinerary.values()) {
    list.sort((a, b) => Number(a.SEQ) - Number(b.SEQ));
    // The two nearest boarding stops seen so far, with different stop numbers (one may be the alighting stop itself);
    // on a tie, or the same stop passed again, the later one (higher SEQ), so the ride is the shortest.
    let b1: { near: Near; seq: number } | null = null;
    let b2: { near: Near; seq: number } | null = null;
    const atOrigin = new Set<string>();
    const atDest = new Set<string>();
    for (const r of list) {
      const seq = Number(r.SEQ);
      const d = dest.get(r.NUM);
      if (d !== undefined) {
        atDest.add(r.NUM);
        const b = b1 !== null && b1.near.stop.row.NUM !== r.NUM ? b1 : b2;
        if (b !== null && b.seq < seq) {
          const cod = r.COD.toUpperCase();
          const leg: Leg = {
            cod: r.COD,
            itinerary: r.ITINERARY_ID,
            sentido: r.SENTIDO,
            board: b.near,
            alight: d,
            walk: b.near.distance + d.distance,
            gap: seq - b.seq,
          };
          const old = best.get(cod);
          if (old === undefined || better(leg, old) < 0) best.set(cod, leg);
        }
      }
      const o = origin.get(r.NUM);
      if (o !== undefined) {
        atOrigin.add(r.NUM);
        const cand = { near: o, seq };
        if (b1 === null || o.distance <= b1.near.distance) {
          if (b1 !== null && b1.near.stop.row.NUM !== r.NUM) b2 = b1;
          b1 = cand;
        } else if (b1.near.stop.row.NUM !== r.NUM && (b2 === null || o.distance <= b2.near.distance)) {
          b2 = cand;
        }
      }
    }
    // Near both ends: a stop near `to` that is not the only stop near `from` (one shared stop is just a walk).
    if ([...atDest].some((d) => [...atOrigin].some((o) => o !== d))) {
      const r = list[0]!;
      if (!both.has(r.COD.toUpperCase())) both.set(r.COD.toUpperCase(), r.COD);
    }
  }
  const legs = [...best.values()].sort((a, b) => a.walk - b.walk || byCode(a.cod, b.cod));
  const others = [...both].filter(([up]) => !best.has(up)).map(([, cod]) => cod).sort(byCode);
  return { legs, others };
}

interface Reach {
  /** Upper-cased line code. */
  key: string;
  cod: string;
  itinerary: string;
  sentido: string;
  /** Leg 1: the boarding stop near `from`; leg 2: the alighting stop near `to`. */
  end: Near;
  /** Stop-to-stop straight-line metres along the itinerary between `end` and the stop. */
  ride: number;
}

const betterReach = (a: Reach, b: Reach) => a.end.distance - b.end.distance || a.ride - b.ride || byCode(a.itinerary, b.itinerary);

/**
 * Leg 1 (`forward`): per stop with coordinates and line, the least-walk way to reach it on an itinerary boarded near
 * `from` (the nearest such stop seen so far in SEQ order, the later one on a tie; a different stop number). Leg 2: the
 * mirror image, per stop and line, the least-walk way to ride from it to a stop near `to`.
 */
function reach(itineraries: readonly Ponto[][], stops: Map<string, Stop>, ends: Map<string, Near>, forward: boolean) {
  const out = new Map<string, Map<string, Reach>>();
  for (const list of itineraries) {
    const along: number[] = [];
    let acc = 0;
    let prev: Stop | undefined;
    for (const r of list) {
      const s = stops.get(r.NUM);
      if (s !== undefined) {
        if (prev !== undefined) acc += distanceM(prev, s);
        prev = s;
      }
      along.push(acc);
    }
    let end: { near: Near; at: number } | null = null;
    for (let k = 0; k < list.length; k++) {
      const i = forward ? k : list.length - 1 - k;
      const r = list[i]!;
      if (end !== null && r.NUM !== end.near.stop.row.NUM && stops.has(r.NUM)) {
        const c: Reach = {
          key: r.COD.toUpperCase(),
          cod: r.COD,
          itinerary: r.ITINERARY_ID,
          sentido: r.SENTIDO,
          end: end.near,
          ride: Math.abs(along[i]! - end.at),
        };
        let byLine = out.get(r.NUM);
        if (byLine === undefined) out.set(r.NUM, (byLine = new Map()));
        const old = byLine.get(c.key);
        if (old === undefined || betterReach(c, old) < 0) byLine.set(c.key, c);
      }
      const n = ends.get(r.NUM);
      if (n !== undefined && (end === null || n.distance <= end.near.distance)) end = { near: n, at: along[i]! };
    }
  }
  return out;
}

export interface TransferPair {
  first: Reach;
  second: Reach;
  /** Where the first bus is left and the second taken. */
  alight: Stop;
  board: Stop;
  change: number;
  walk: number;
  ride: number;
}

const betterPair = (a: TransferPair, b: TransferPair) =>
  a.walk - b.walk ||
  a.ride - b.ride ||
  byCode(a.first.cod, b.first.cod) ||
  byCode(a.second.cod, b.second.cod) ||
  byCode(a.first.itinerary, b.first.itinerary) ||
  byCode(a.second.itinerary, b.second.itinerary);

/** Metres per degree of latitude, rounded down so the latitude window never misses a stop within TRANSFER_MAX_M. */
const M_PER_DEG_LAT = 111_000;

/**
 * Two-bus options with one change (ADR 0014): leg 1 reaches stop A, leg 2 boards at stop B, A and B at most
 * TRANSFER_MAX_M apart, two different lines. Dropped: a ride over DETOUR_MAX times the straight-line trip, or a pair
 * with a line that is itself a direct line with no more walking (`direct`: upper-cased code -> walk). Per (line 1,
 * line 2) the best pair by walk, then ride; all of them sorted the same way.
 */
export function transferPairs(
  rows: readonly Ponto[],
  stops: Map<string, Stop>,
  origin: Map<string, Near>,
  dest: Map<string, Near>,
  direct: Map<string, number>,
  apartM: number,
): TransferPair[] {
  const byItinerary = new Map<string, Ponto[]>();
  for (const r of rows) {
    const key = `${r.COD.toUpperCase()}\u0000${r.ITINERARY_ID}`;
    const list = byItinerary.get(key);
    if (list === undefined) byItinerary.set(key, [r]);
    else list.push(r);
  }
  const itineraries = [...byItinerary.values()];
  for (const list of itineraries) list.sort((a, b) => Number(a.SEQ) - Number(b.SEQ));
  const first = reach(itineraries, stops, origin, true);
  const second = reach(itineraries, stops, dest, false);
  // Leg-2 stops sorted by latitude: each leg-1 stop scans only a narrow latitude band.
  const boards = [...second.keys()].map((n) => stops.get(n)!).sort((a, b) => a.lat - b.lat);
  const band = TRANSFER_MAX_M / M_PER_DEG_LAT;
  const best = new Map<string, TransferPair>();
  for (const [a, legs1] of first) {
    const sa = stops.get(a)!;
    let lo = 0;
    let hi = boards.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (boards[mid]!.lat < sa.lat - band) lo = mid + 1;
      else hi = mid;
    }
    for (let j = lo; j < boards.length && boards[j]!.lat <= sa.lat + band; j++) {
      const sb = boards[j]!;
      const exact = sb === sa ? 0 : distanceM(sa, sb);
      if (exact > TRANSFER_MAX_M) continue;
      const change = Math.round(exact);
      for (const x of legs1.values()) {
        for (const y of second.get(sb.row.NUM)!.values()) {
          if (x.key === y.key) continue;
          if (x.ride + y.ride > DETOUR_MAX * apartM) continue;
          const walk = x.end.distance + change + y.end.distance;
          if ((direct.get(x.key) ?? Infinity) <= walk || (direct.get(y.key) ?? Infinity) <= walk) continue;
          const t: TransferPair = { first: x, second: y, alight: sa, board: sb, change, walk, ride: x.ride + y.ride };
          const pair = `${x.key}\u0000${y.key}`;
          const old = best.get(pair);
          if (old === undefined || betterPair(t, old) < 0) best.set(pair, t);
        }
      }
    }
  }
  return [...best.values()].sort(betterPair);
}

export function busRouteBetweenResult(
  rows: readonly Ponto[],
  linhas: readonly Linha[],
  src: UrbsSource,
  linesSrc: UrbsSource,
  args: BusRouteBetweenArgs,
  now: Date,
) {
  const names = new Map(linhas.map((l) => [l.COD.toUpperCase(), l.NOME]));
  const name = (cod: string) => names.get(cod.toUpperCase()) ?? null;
  const stops = groupStops(rows);
  const origin = within(stops, args.from, args.radius_m);
  const dest = within(stops, args.to, args.radius_m);
  const { legs, others } = directLegs(rows, origin, dest);
  const p = page(legs, args.offset, args.limit);
  const maxTransfers = args.max_transfers === 1 ? 1 : 0;
  // The straight-line trip, compared exactly with the detour cap; rounded in the note.
  const apartM = distanceM(args.from, args.to);
  const pairs =
    maxTransfers === 1
      ? transferPairs(rows, stops, origin, dest, new Map(legs.map((l) => [l.cod.toUpperCase(), l.walk])), apartM)
      : null;
  const changeStop = (s: Stop) => ({ stop_number: s.row.NUM, stop_name: guardedSummary(s.row.NOME) });
  const routeStop = (n: Near) => ({ ...changeStop(n.stop), distance_m: n.distance });
  const legOut = (r: Reach) => ({
    line_code: r.cod,
    line_name: name(r.cod),
    direction: r.sentido,
    itinerary_id: r.itinerary,
  });
  const group = (s: Stop) => s.row.GRUPO ?? "";
  const transfers =
    pairs === null
      ? null
      : pairs.slice(0, TRANSFERS_MAX).map((t) => ({
          first: { ...legOut(t.first), board: routeStop(t.first.end) },
          change: {
            kind:
              t.alight === t.board
                ? ("same_stop" as const)
                : group(t.alight) !== "" && group(t.alight) === group(t.board)
                  ? ("same_group" as const)
                  : ("walk" as const),
            alight: changeStop(t.alight),
            board: changeStop(t.board),
            walk_m: t.change,
          },
          second: { ...legOut(t.second), alight: routeStop(t.second.end) },
          walk_m: t.walk,
          ride_m: Math.round(t.ride),
        }));
  const linesDate =
    linesSrc.date === src.date
      ? ""
      : ` Line names come from ${linesSrc.file} (dated ${linesSrc.date}), a different date from the stops file: compare before relying on them.`;
  const larger = args.radius_m < ROUTE_RADIUS_MAX_M ? `Try a larger radius_m (at most ${ROUTE_RADIUS_MAX_M})` : "";
  const empty =
    legs.length === 0
      ? ` No direct line was found (${origin.size} stop(s) near \`from\`, ${dest.size} near \`to\`).` +
        (maxTransfers === 1
          ? larger === "" ? "" : ` ${larger}.`
          : ` ${larger === "" ? "Try two" : `${larger}, or two`} buses with one transfer: call again with ` +
            "max_transfers 1 (city_facilities_search with type terminal lists the integration terminals and their lines).")
      : "";
  const transfersNote =
    pairs === null
      ? " Direct lines only: one bus; for options with one transfer, call again with max_transfers 1."
      : " Direct lines in `items`; `transfers` has two-bus options with one change. One transfer: two buses from the " +
        "published itineraries. Not a trip planner: no times, no waiting, and no check that the second bus runs when " +
        "you get there; call bus_departures with change.board.stop_number. Whether the second bus needs another fare " +
        "(fare integration) is not in these files: it is not claimed here. same_group means the two stops share a " +
        "group in the URBS file (often a terminal or tube station); it says nothing about fares. A change is two stops " +
        `at most ${TRANSFER_MAX_M} m apart, two different lines; options with a ride over ${DETOUR_MAX}x the ` +
        "straight-line trip, or with a line that is itself a direct line with no more walking, are left out; per pair " +
        "of lines the least walking, then the shorter ride. walk_m, change.walk_m and ride_m are straight-line " +
        `distances, not street routes; a ${TRANSFER_MAX_M} m change can cross a road or rail line with no crossing.` +
        (pairs.length === 0
          ? " No option with one transfer was found."
          : pairs.length > TRANSFERS_MAX
            ? ` \`transfers\` shows the first ${TRANSFERS_MAX} of ${pairs.length}.`
            : "");
  // The points are close enough for the two areas to overlap: walking may beat every bus listed.
  const apart = Math.round(apartM);
  const close =
    apart <= 2 * args.radius_m
      ? ` \`from\` and \`to\` are ${apart} m apart in a straight line: walking there may be shorter than any bus listed.`
      : "";
  const cut =
    others.length > OTHER_LINES_MAX ? ` \`other_lines\` shows the first ${OTHER_LINES_MAX} of ${others.length} by code.` : "";
  return {
    data: {
      radius_m: args.radius_m,
      origin_stops: origin.size,
      destination_stops: dest.size,
      ...p,
      skipped_rows: src.skipped,
      items: p.items.map((l) => ({
        line_code: l.cod,
        line_name: name(l.cod),
        direction: l.sentido,
        itinerary_id: l.itinerary,
        board: routeStop(l.board),
        alight: routeStop(l.alight),
        walk_m: l.walk,
      })),
      other_lines: others.slice(0, OTHER_LINES_MAX).map((cod) => ({ line_code: cod, line_name: name(cod) })),
      max_transfers: maxTransfers,
      transfers,
      transfers_total: pairs === null ? null : pairs.length,
    },
    source_url: URBS_SOURCE_URL,
    checked_at: src.date,
    license_note: urbsLicenseNote(src.file, linesSrc.file),
    note:
      urbsNote(src, now) +
      transfersNote +
      " This is not real-time: " +
      "it reads the published itineraries; for times call bus_departures with the board stop_number, or " +
      "next_buses_near at `from`. A line is listed when one of its itineraries (same ITINERARY_ID) passes a stop " +
      "within radius_m of `from` before a stop within radius_m of `to`, by the stop order SEQ; per line, the pair " +
      "with the least walking (`walk_m`). `distance_m` and `walk_m` are straight-line distances, not walking routes. " +
      "`other_lines` have an itinerary with stops near both ends, but none in that order (for example a loop line " +
      "that would pass its end point first): check them with bus_line_stops. A line whose two directions use " +
      "different streets, one near each end, is in neither list. Your positions are not sent, stored or returned." +
      empty +
      close +
      cut +
      linesDate +
      skippedNote(linesSrc.skipped, linesSrc.file),
  };
}

export const busRouteBetween: ToolDef<typeof busRouteBetweenInput, typeof busRouteBetweenOutput> = {
  name: "bus_route_between",
  title: "Curitiba bus lines between two positions, direct or with one transfer (URBS export, local files)",
  description:
    "\"Which bus goes from A to B\": URBS lines passing a stop within radius_m (default 500 m) of `from`, then one near " +
    "`to`, least walking first; max_transfers 1 adds two-bus options with one change. No times or fares, not " +
    "real-time, straight-line distances. Needs the URBS files the user downloaded into CURITIBAI_DATA_DIR/urbs/; no " +
    "network call. Read-only.",
  inputSchema: busRouteBetweenInput,
  outputSchema: busRouteBetweenOutput,
  annotations: { openWorldHint: false },
  handler: async (args) => {
    const stops = await loadUrbsOrFail("pontosLinha");
    if (isFailure(stops)) return stops;
    const lines = await loadUrbsOrFail("linhas");
    if (isFailure(lines)) return lines;
    // Only NOME (stop_name) is returned from the descriptive stop fields.
    const src = { ...stops, emptyFields: stops.emptyFields.filter((f) => f === "NOME") };
    return ok(busRouteBetweenResult(stops.rows, lines.rows, src, lines, args, new Date()));
  },
};
