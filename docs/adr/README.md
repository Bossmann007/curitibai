# Architecture decision records

Short records of decisions that shape this project, in the
[Nygard format](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) (Status, Context, Decision,
Consequences). Each one cites where the decision is already written in the code or docs. A decision that changes gets
a new record that supersedes the old one; the old one stays, marked "Superseded by".

| ADR | Decision | Status |
|---|---|---|
| [0001](0001-facts-and-links-from-unlicensed-sources.md) | Publish facts and links only from sources with no licence found | Accepted |
| [0002](0002-nightly-collection-to-data-branch.md) | Nightly GitHub Actions collection to an orphan `data` branch | Accepted |
| [0003](0003-shared-per-host-request-gate.md) | Shared per-host request gate (`src/hostGate.ts`) | Accepted |
| [0004](0004-user-downloads-for-blocked-hosts.md) | No automated access to hosts that disallow robots or refuse non-browsers | Accepted, amended by 0018 |
| [0005](0005-extend-a-tool-before-adding-one.md) | Extend an existing tool (a `type` or `topic` value) before adding a new one | Accepted |
| [0006](0006-spec-holds-the-current-version.md) | `SPEC.md` describes the current version only; releases are checked | Accepted, amended by 0016 |
| [0007](0007-data-branch-writers.md) | Writers of the `data` branch (three since 0.106.0): one concurrency group, one retry, never forced | Accepted |
| [0008](0008-local-csv-summary-small-counts.md) | `local_csv_summary`: a floor of 5 rows, and no filter with `group_by` | Accepted |
| [0009](0009-census-household-floor.md) | `census_at_point`: a floor of 20 occupied households per figure | Accepted |
| [0010](0010-service-guides-consent-at-every-step.md) | `city_service_guide`: steps and official links for services that need a login; the citizen acts, with consent at every step | Accepted, amended by 0015 and in 0.127.0 |
| [0011](0011-one-place-facade.md) | `place_at_point`: one facade for place, service areas and census, one turn at the host gate per call | Accepted |
| [0012](0012-generated-carta-guides.md) | `city_service_guide`: a guide generated from fixed steps for any service of the user's Carta copy; hand-written guides keep priority | Accepted |
| [0013](0013-direct-bus-lines-between-two-points.md) | `bus_route_between`: direct lines between two points from the stops file (same itinerary, SEQ order); no transfers | Accepted, amended by 0014 |
| [0014](0014-bus-route-one-transfer.md) | `bus_route_between`: one transfer from the local itineraries (`max_transfers` 1, 200 m change), not a planner | Accepted |
| [0015](0015-realtime-buses-guide-to-itibus.md) | Real-time buses: a `city_service_guide` guide (`itibus`) with the official no-login ItiBus link; no network call, no data tool | Accepted |
| [0016](0016-version-at-release-from-change-fragments.md) | The version moves only in a release PR (`scripts/release.mjs`); feature PRs add a `changes/` fragment | Accepted, amended 2026-12-10 |
| [0017](0017-clique-economia-grocery-prices.md) | Clique Economia prices: `grocery_prices` returns store rows from the user's known daily files; no location, no download | Accepted |
| [0018](0018-carta-copy-by-owner-agent.md) | The Carta copy may be saved by the user or by an agent the user runs in an ordinary browser session, reading only the public listing pages; no capture code in this project | Accepted |
| [0019](0019-hand-written-guides-read-at-run-time.md) | Non-risk hand-written guides leave the package: one fixed, sha256-pinned file read from the release tag; fail closed to the generated guide | Accepted, amended 2026-12-10 (file-only guides) |
