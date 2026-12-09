# SPEC: v0.96.0 `bus_route_between` with one transfer

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas"). Choices: the 3 decisions as written (extend with max_transfers 0|1, default 0; 200 m transfer rule).
Base: drafted on origin/main 5edace8 (v0.91.0), built on e91f669 (v0.93.0) and merged with main up to c9a244b (v0.95.0). Version 0.96.0 (0.94.0 and 0.95.0 are taken
by work in flight).
Issue #128, item 2 ("bus routes with one transfer, plus URBS bulletins"): this version covers **one transfer only**.
Bulletins are split off (last section before the record of what was verified).
**This change publishes nothing**: no workflow run, no tag, no merge.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`. The decision itself is
[ADR 0014](docs/adr/0014-bus-route-one-transfer.md). Byte figures and line numbers below are from the draft's base
(5edace8); the measured figures at 0.96.0 are in `CHANGELOG.md`.

## Goal

Answer citizen eval q111, "Qual ônibus eu pego para ir da Rodoferroviária até o Parque Barigui?", with a usable answer.
Today `bus_route_between` (ADR 0013) lists direct lines only; on the real 2026-11-20 files, at 500 m it returns one
line, 979 TURISMO (the Linha Turismo, category JARDINEIRA in `linhas`, a tourist loop), and ADR 0013 says "Trips like
this one mostly need a transfer, which this tool does not model; transfers would be a later, separate decision". This
is that decision.

The answer is two buses and where to change between them, from the published itineraries: no times, no waits, no
fares, no real-time, and no claim that the second bus is free.

## Why this does not reopen ADR 0013's objection

ADR 0013 (Context) rejected transfers because "any route planner that models transfers and times (OpenTripPlanner, a
GTFS feed, the URBS site) needs a new host, a new dependency or a source the project treats as disallowed". That
holds for a **planner**, which needs timetables, wait times and connection feasibility. This design is not a planner:
it joins the itineraries that `bus_route_between` already reads (two legs, each the same rule as today) at a stop they
share or two stops close together. It needs only the local `pontosLinha` and `linhas` files, no new host, no
dependency. What it cannot do is say whether the connection works in time, and the note says so. If the owner wants
times or connection feasibility, that is a planner and ADR 0013's objection applies again.

## Decisions for the owner (3)

1. **Extend `bus_route_between` with an optional `max_transfers` (0 or 1), not a new tool.**
2. **Transfer point = two stops at most 200 m apart in a straight line (the same stop included), labelled
   `same_stop`, `same_group` (shared `GRUPO`, label only) or `walk`**, with dominance against direct lines, a detour cap
   of 3x the straight-line trip, ranking by walk then ride, at most 10 pairs, and no line filter (below).
3. **`max_transfers` defaults to 0**, so every current call and contract stays the same, and the "no direct line" note
   and the direct-only note point the model to `max_transfers: 1`. (Alternative: default 1. That changes the answer
   and cost of every existing call and the q111/q120 outputs; not recommended for a first version.)

### 1. Extend vs new tool (ADR 0005)

ADR 0005: "A new tool is right when the source, the guards or the answer shape differ." Source (same two local files
through `loadUrbsOrFail`), guards (same `data_not_available` / `invalid_data`, same privacy rule, no network) and
envelope (`busEnvelope`, same `source_url`, `checked_at`, `license_note`) are identical. The question is the same ("which
bus from A to B"), and the model should not have to pick between two tools for it.

The answer shape does differ for the transfer options (two legs and a change point). ADR 0013 used exactly that
argument to make `bus_route_between` a new tool rather than a mode of `bus_stops_near`. The difference here: ADR 0013's
new shape replaced the old one (a pair of stops per line vs a list of stops); here the direct answer stays as it is in
`items`, and the transfer options are an **additional** field, `transfers`, present only when asked. The tool's shape
grows; it is not replaced.

Bytes (from `test/fixtures/tool-contracts.json` at 5edace8; descriptions measured from the source string):

| | inputSchema | outputSchema | description | model-read (name+desc+input) | whole list |
|---|---|---|---|---|---|
| Today, `bus_route_between` | 914 | 3,216 | 371 chars | about 1.3 KB | about 4.5 KB |
| Extend (estimate) | +about 250 | +about 1,900 | ≤ 371 (net zero) | +about 250 | +about 2,200 |
| New tool (estimate) | about 1,100 | about 4,000 | about 370 | +about 1,500 | +about 5,600 |

Both options fit under both ceilings (35,776 / 50,000 and 137,666 / 160,000 on 2026-12-08). Extending costs about
one third of a new tool and keeps 27 tools. Estimates; the smoke test measures the real numbers (Check).

### 2. Transfer point, legs, ranking, limits

Definitions (all distances straight-line, haversine, as `distanceM` today):

- **Leg 1** (from `from`): an itinerary (same `COD` case-insensitive and `ITINERARY_ID`) with a stop within `radius_m`
  of `from`; boarding at the nearest such stop seen so far in SEQ order (later one on a tie, as today), reaching every
  later stop of that itinerary with a different stop number. Per (reached stop, line) keep the least boarding walk,
  then the shorter ride.
- **Leg 2** (to `to`): the mirror image: an itinerary with a stop within `radius_m` of `to`; every earlier stop with a
  different number can board it, alighting at the nearest such stop after it. Per (boarding stop, line) keep the least
  alighting walk, then the shorter ride.
- **Transfer point**: leg 1 reaches stop A, leg 2 boards at stop B, A and B at most `TRANSFER_MAX_M` = 200 m apart
  (a constant, not an input: saves bytes, reversible later). `change.kind` labels it:
  - `same_stop`: A = B (transfer walk 0);
  - `same_group`: A ≠ B and they share a non-empty `GRUPO`;
  - `walk`: otherwise.
  `GRUPO` is a **label only, never a join of its own**: in the 2026-11-20 file the widest group is 168 m across, so
  within 200 m every same-group pair is already joined, and a label-only rule cannot join unrelated stops if a later
  file uses `GRUPO` differently. Observed: 295 groups, 2,243 rows, the largest ones terminal platforms and tube
  stations (e.g. "Terminal Pinheirinho", 44 stops); rows in groups also have TIPO Domus, Novo mobiliário, Concreto
  and others, so "terminal" is not claimed from the group.
- **Different lines**: line 1 ≠ line 2 (case-insensitive code).
- **Dominance against direct lines**: a pair is dropped when line 1 or line 2 is itself a direct line (in `items`)
  whose `walk_m` is ≤ the pair's total walk. (A first version that dropped any pair containing a direct line was
  wrong: at 1000 m, 464 becomes "direct" with 1,325 m of walking and the better 464 → 876 pair with 533 m vanished, so a
  larger radius hid a better option. With dominance the top 6 are the same at 500 m and 1000 m; see Prototype.)
- **Detour cap**: a pair is dropped when its ride (leg 1 + leg 2, summed stop-to-stop straight-line metres along each
  itinerary) is more than `DETOUR_MAX` = 3x the straight-line distance between `from` and `to`. Without it the
  prototype ranked 309 → 979 with a 48.6 km ride above sensible pairs for a 5.4 km trip.
- **Ranking**: per (line 1, line 2), the best pair by total walk (origin + transfer + destination); then shorter ride
  (metres); then line codes, then itinerary ids. Pairs sorted the same way.
- **Limits**: `transfers` holds at most `TRANSFERS_MAX` = 10 pairs; no paging of its own (`limit`/`offset` keep paging
  `items` only); `transfers_total` gives the count before the cut and the note says when it was cut. On the closest
  sweep pair (about 700 m apart, 100 direct lines) there were 668 pairs, so the cut matters.

Output (additive; nothing existing changes):

```text
data.max_transfers: 0 | 1
data.transfers: null (max_transfers 0) | [
  { first:  { line_code, line_name, direction, itinerary_id, board: RouteStop },
    change: { kind: "same_stop" | "same_group" | "walk", alight: ChangeStop, board: ChangeStop, walk_m },
    second: { line_code, line_name, direction, itinerary_id, alight: RouteStop },
    walk_m,          // origin + change + destination walking, straight line
    ride_m }         // both rides, stop-to-stop straight line, not the street route
]
data.transfers_total: null | int
```

`ChangeStop` = `{ stop_number, stop_name }` (`RouteStop` without `distance_m`, which has no meaning at the change;
`change.walk_m` carries the distance). `stop_name` goes through `guardedSummary` as today.

Proposed description (352 characters, measured with `node -e '...length'`; today 371):

> "Which bus goes from A to B": URBS lines passing a stop within radius_m (default 500 m) of `from`, then one near
> `to`, least walking first; max_transfers 1 adds two-bus options with one change. No times or fares, not real-time,
> straight-line distances. Needs the URBS files the user downloaded into CURITIBAI_DATA_DIR/urbs/; no network call.
> Read-only.

Title: "Curitiba bus lines between two positions, direct or with one transfer (URBS export, local files)".

Note text when `max_transfers` is 1 (must say, in substance):

- "One transfer: two buses from the published itineraries. Not a trip planner: no times, no waiting, and no check
  that the second bus runs when you get there; call bus_departures with change.board.stop_number."
- "Whether the second bus is free (fare integration) is not in these files: it is not claimed here. same_group
  means the two stops share a group in the URBS file (often a terminal or tube station); it says nothing about fares."
- "walk_m, change.walk_m and ride_m are straight-line distances, not street routes; a 200 m change can cross a road or
  rail line with no crossing."
- When cut: "`transfers` shows the first 10 of N."
- Keep: "Your positions are not sent, stored or returned."

Note text that changes when `max_transfers` is 0: the direct-only sentence and the empty-result hint say
"for options with one transfer, call again with max_transfers 1" instead of "transfers ... are not modelled here".

### 3. Default 0

See decision 3. With default 0, q111 still returns only 979 unless the model reads the note; the note change is what
makes it reach `max_transfers: 1`.

## Text that becomes false (implementer must change)

- `src/tools/busRouteBetween.ts:204-207` (empty hint: "transfers and terminals are not modelled here").
- `src/tools/busRouteBetween.ts:240-241` (note: "Direct lines only: one bus, no transfers").
- `src/tools/busRouteBetween.ts:258` (title "Direct Curitiba bus lines ...").
- `src/tools/busRouteBetween.ts:260-263` (description "Direct lines only (no transfers)"); new description at most 371
  characters (net zero; the 400-per-tool and 9,600-sum caps in `test/contracts.test.ts:59-60` were not measured
  against the current total, and the 156 branch edits another description at the same time).
- `docs/tools.md` (`bus_route_between` row and reference), README tool list if it says "direct", `scripts/verify`
  smoke step text if it names the call.
- ADR 0013 "Direct lines only: no transfers" and the Consequences sentence: add "Amended by ADR 0014" (do not rewrite
  history).
- `CHANGELOG.md`, version files as the repo's release check wants.

## Performance

Three separate figures; do not mix them.

1. **Current perf script (`scripts/perf-bus-route-between.mjs`): not measured.** `CURITIBAI_DATA_DIR` is unset in
   this session, the worktree has no `node_modules` or `dist/` (this role is read-only, so `npm ci` and the build were
   not run), and the script times synthetic rows anyway (17,496 invented rows, `LIMIT_MS` 400, v0.41 budget "under
   about 100 ms median").
2. **Prototype on the real 2026-11-20 files (not the handler):** a standalone script (Appendix) that reads and
   `JSON.parse`s the two files, groups stops, computes direct lines and the one-transfer join, without zod
   validation or the repo's loader. 42 origin/destination pairs (40 random stop pairs, seed 7, plus two central ones),
   `radius_m` 1000, 200 m transfers, 3 runs each, on this Mac: total (read + compute) p50 19 ms, max 32 ms; compute
   alone p50 9 ms, max 17 ms. q111 at 1000 m: 17 ms total.
3. **Worst case of the join:** per (stop, line) one entry each way; comparisons = Σ over transfer stop pairs of
   lines(A) × lines(B). Upper bound over the whole file, every stop reachable both ways, 200 m or same group: 195,920
   comparisons (7,248 stops; at most 48 transfer neighbours per stop, mean 5.2; at most 26 lines per stop). Worst
   observed in the sweep: 24,406 (center to center).

**Budget**: the join adds at most 50 ms median to the handler on the 17,496-row file at `radius_m` 1000;
`max_transfers: 1` stays under the existing v0.41 budget of about 100 ms median, with the same `LIMIT_MS` 400 in CI.
The perf script gains a second timed call with `max_transfers: 1` and fails when it finds no transfer pair in the
generated data. **Its generator must plant one coherent pair**, as it does today for the direct line (row 0 to row
800): checked with the prototype on the script's own generator (17,996 m trip, `radius_m` 1000), its pseudo-random
stops give 12 pairs with no cap and **0 pairs at the 3x cap** (1,672 of 1,888 candidate combinations over the cap; no pair survives). Plant, for
example, two fictitious lines whose itineraries run in a straight line from the origin area to a shared stop and on to
the destination area. The generated data also under-stresses the join (1,888 comparisons vs 24,406 worst observed on
the real file); a denser variant is optional. No early exit is needed at 195,920 comparisons; if a later file makes the join slower, cap leg sets,
not the answer.

## Size budget (ADR 0005 ceilings)

- Model-read (name + description + inputSchema): +300 bytes at most (input field `max_transfers` with its describe;
  description net zero). 35,776 → at most 36,076 of 50,000.
- Whole list: +2,500 bytes at most (the `transfers` output schema). 137,666 → at most 140,166 of 160,000.
- These are 2026-12-08 base figures; the smoke test (`scripts/smoke.mjs:82-83`) is the gate, and the PR body gives
  before and after.

## Out of scope

Two or more transfers; times, waits, frequencies, connection feasibility; fares and fare integration; real-time;
walking routes (all distances stay straight-line); place names as input; any new host, dependency, GTFS feed or
planner; changing `items`, `other_lines` or the direct ranking; using `tabelaLinha` (timetables) to filter pairs.

## Risks

- **A change that does not work on the street.** 200 m straight line can cross a highway or the rail line. Mitigation:
  `kind`, `change.walk_m`, the note. Not solved.
- **Ranking is walk first.** `010 → 876` (519 m walk, 11.8 km ride) ranks above `464 → 876` (533 m, 6.0 km) for 14 m
  less walking. Known failure, accepted for a first version: the note gives both numbers and says no times. Changing
  to a weighted cost is a later decision.
- **The detour cap is a guess (3x).** Too low drops real options on radial trips through a terminal; too high lets
  loops through. For q111 at 500 m the cap took the distinct pairs from 13 to 7 (39 candidate combinations removed;
  the cap is 16.2 km, 3 x 5,386 m; the dropped pairs seen had rides of 23.7, 31.6 and 48.6 km).
- **The cap runs after the least-walk choice.** Per (stop, line) the leg keeps the least-walk boarding (or alighting)
  stop; if that choice makes the ride exceed the cap, the pair is dropped although a slightly farther stop would give a
  ride inside it. Accepted for a first version (the miss errs towards fewer options, never a wrong one).
- **Special-fare and staff lines.** 979 (JARDINEIRA, the Linha Turismo) and lines of category "SERVIÇO AOS
  OPERADORES" can appear in pairs (in the reverse q120 trip at 500 m, the best pair starts with 979). The direct tool
  has the same issue today. Default in this draft: no line filter and no category field, same as the direct answer;
  filtering "SERVIÇO AOS OPERADORES" or returning `CATEGORIA_SERVICO` per leg (about 100 bytes more output schema) is a
  follow-up that would apply to `items` too.
- **Fare integration misread.** A model may say "the transfer is free" at a terminal. The note says it is not claimed.
- **GRUPO meaning is inferred, not documented.** It is only a label here (the join is the 200 m rule), so a change in
  its meaning mislabels a change, never joins unrelated stops. Groups wider than 200 m in a later file would lose
  their far pairs; the label test catches nothing then, accepted.

## The fact that would make this design wrong, and the cheap proof

The design rests on one fact: **that 200 m joins (same stop included) of the itineraries give sensible two-bus
options without timetables, in a list short enough to read.** It is wrong if the top options are dominated by absurd
detours or nonsense changes, or explode in number.

Proof (done, throwaway script in `$TMPDIR`, Appendix), on the real 2026-11-20 files, q111 (-25.437, -49.257) →
(-25.422, -49.308), 5,386 m apart:

- At 500 m: direct = 979 only (walk 577). 7 pairs after the cap. Top: **303 CENTENÁRIO / C. COMPRIDO (EXPRESSO) →
  876 SAVÓIA**, walk 338 m (158 + change 59 + 121), ride 5.7 km, changing from Estação Tubo Praça da Ucrânia to a stop
  on Rua Capitão Souza Franco; then 303 → 875 BIGORRILHO (405 m), 010 → 876 (519 m, same stop), 464 → 876 (533 m, same
  stop).
- At 1000 m: direct = 979 and 464 (walk 1,325). The same top 6 as at 500 m (dominance works), 30 pairs.
- Sweep (42 pairs, 1000 m): 5 pairs with no transfer option; at most 668 pairs before the cut.

Not verified: that 303 → 876 is what URBS or a citizen would recommend (no official planner was consulted; the URBS
site refuses non-browser clients). The implementer should not paste these real-file values into tests (ADR 0013 rule:
synthetic fixtures only); they are prototype values to confirm.

## Check (end to end)

Binding checks are synthetic. `test/fixtures/urbs_synthetic/pontosLinha.json` has 13 rows, 3 lines, 5 itineraries,
2 rows with `GRUPO`, and **no stop shared by two lines**, so it holds no transfer today: add fictitious rows (new line
codes and itineraries) that give one transfer pair for the new eval question, placed so that the existing answers do
not change. The shared fixture is read by `test/bus.test.ts`, `test/busStopsNear.test.ts`, `test/nextBusesNear.test.ts`,
`test/cityPoints.test.ts`, `test/busRouteBetween.test.ts` (q111/q120 case, lines 148-159), `test/check-no-catalog.test.ts`,
`test/eval/world.ts` and `scripts/smoke.mjs` (`grep -rl urbs_synthetic test scripts`): run all of them after adding rows;
counts asserted there (stops near a point, lines per stop) are the likely breakages, so put the new rows far from the
existing points where possible.

1. `npx vitest run test/busRouteBetween.test.ts` exits 0, with new cases:
   - `max_transfers` omitted or 0: output identical to today plus `max_transfers: 0`, `transfers: null`,
     `transfers_total: null`. The existing cases build their rows inline (`stopRows()` in the test file) and assert
     `data.items`, `data.other_lines` and note substrings, not the whole `data`, so the three new fields do not break
     them. One case changes: "an empty list says transfers and integration terminals are not modelled"
     (`test/busRouteBetween.test.ts:139-146`) asserts the note contains "terminal"; the new empty hint must keep
     "terminal" (city_facilities_search `terminal`) and add "max_transfers"; rename the case. New cases also build rows
     inline.
   - same stop → `kind: "same_stop"`, `change.walk_m` 0; same GRUPO 150 m apart → `same_group`; two stops 199 m apart →
     `walk`; 201 m apart → no pair, with or without a shared group (label only).
   - leg order: a leg 1 that reaches the change stop only before boarding, or a leg 2 that boards after alighting,
     gives no pair.
   - same line both legs → no pair; a direct line with `walk_m` ≤ the pair's walk drops the pair; a direct line with
     more walking keeps it (the 464 case).
   - ride over 3x the straight-line trip → dropped.
   - 12 pairs → 10 returned, `transfers_total` 12, note says "first 10 of 12".
   - note contains "not a trip planner" (or the final wording), "not claimed", "straight-line", and never "free" /
     "grátis" / "integração gratuita".
2. `npm run contracts:update` then `npx vitest run test/contracts.test.ts` exits 0; the snapshot diff touches only
   `bus_route_between` (new input `max_transfers`, new output fields).
3. Citizen eval: add one question, e.g. q146 (next free id; q147 at merge time, since 0.95.0 took q146), "Qual ônibus eu pego da Rodoferroviária até o Parque
   Barigui, mesmo com baldeação?", args q111's plus `max_transfers: 1`, expecting `data.transfers.0.first.line_code`,
   `data.transfers.0.change.kind`, `data.transfers.0.second.line_code`; `node scripts/eval-summary.mjs` prints answered
   = base answered + 1 of base total + 1 (base at 5edace8: 141 / 145).
4. `node scripts/perf-bus-route-between.mjs` (after `npm run build`) prints both medians; each ≤ 400 ms in CI, and the
   `max_transfers: 1` median within the budget above on the developer machine (PR body gives the number).
5. `node scripts/smoke.mjs`: tools/list sizes printed under 50,000 and 160,000; the PR body gives before and after
   (expected deltas ≤ +300 and ≤ +2,500).
6. Optional, by hand, real files (not committed), after `npm run build`, with `DIR` a folder holding
   `urbs/2026_11_20_pontosLinha.json` and `urbs/2026_11_20_linhas.json`:
   ```sh
   CURITIBAI_DATA_DIR="$DIR" node --input-type=module -e '
   const { busRouteBetween } = await import("./dist/tools/busRouteBetween.js");
   const r = await busRouteBetween.handler({ from: { lat: -25.437, lon: -49.257 }, to: { lat: -25.422, lon: -49.308 },
     radius_m: 500, limit: 10, offset: 0, max_transfers: 1 });
   const d = r.structuredContent.data;
   console.log(d.items.map((i) => i.line_code), d.transfers_total,
     d.transfers.slice(0, 2).map((t) => [t.first.line_code, t.second.line_code, t.change.kind, t.change.walk_m, t.walk_m]));'
   ```
   Expected (prototype values, confirm; the prototype does not compute `kind`, `walk` is inferred from two different
   stops that are not known to share a group): `[ '979' ] 7 [ [ '303', '876', 'walk', 59, 338 ], [ '303', '875', 'walk', 126, 405 ] ]`.
7. `scripts/verify` exits 0 on the PR head.

## Bulletins: source first (split off, nothing fetched)

Desvios, estações-tubo and horários bulletins need a source before any design. The URBS site answers 403 to
non-browser clients (docs/tools.md "Deferred"); it is not fetched, and ADR 0001 forbids bypassing a refusal. Candidates
to check, in order, each by reading its robots.txt and terms first, none checked here:

- Prefeitura de Curitiba news pages on `curitiba.pr.gov.br` (whether diversions are announced there was not checked):
  robots.txt and licence not read.
- Dados abertos portal of Curitiba: a bulletin dataset, if any (the export mirror is already treated as disallowed for
  the bus files, docs/tools.md).
- An official RSS or open feed from URBS or the Prefeitura, if one exists (not known).
- The URBS daily exports the bus tools already read: check whether any file kind carries diversions (not known; the
  four kinds read today do not).
- User-downloaded files (ADR 0004 pattern), if the source refuses automated clients.

## Deviations in the implementation

- The note says "Whether the second bus needs another fare (fare integration) is not in these files: it is not claimed
  here" instead of "Whether the second bus is free ...": Check 1 says the note never contains "free".
- With `max_transfers` 1 the empty-list hint does not tell the model to call again with `max_transfers` 1, and a note
  sentence says when no option with one transfer was found.
- `test/fixtures/structured-outputs.json` (added at 0.93.0, after this draft) gets the three new fields on its
  `bus_route_between` samples and one sample with a transfer.
- The perf script plants 4 rows (17,500 in all) for the transfer pair.
- The description drops "(default 500 m)" from the proposed text (336 characters): 0.94.0, merged after the draft,
  moved `radius_m` defaults out of descriptions into the `inputSchema`.
- The prototype appendix of the draft (a throwaway script outside the repository) is not copied here.

## What was verified for this draft

- ADR 0013, ADR 0005 (ceiling section), ADR 0003, ADR 0001, ADR 0006, `SPEC.md`, `docs/tools.md` "Deferred",
  `test/busRouteBetween.test.ts` (row builder and assertions),
  `src/tools/busRouteBetween.ts`, `scripts/perf-bus-route-between.mjs`, `scripts/verify`, `test/contracts.test.ts:59-60`,
  `test/eval/citizen-questions.json` (q111, q120), `test/fixtures/tool-contracts.json` (byte figures), synthetic fixture
  counts, read at 5edace8.
- Real-file facts and prototype numbers from the local 2026-11-20 URBS files (outside the repo).
- `node scripts/eval-summary.mjs` at 5edace8: "answered 141 / 145".
- Not verified: the current perf script time; the sum of descriptions against 9,600; tools/list bytes after the
  change (estimates only); the real-world quality of the proposed pairs; any bulletin source.
