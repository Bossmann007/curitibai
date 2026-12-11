# README: every tool that reads `CURITIBAI_DATA_DIR`, and what is not done yet

## Changelog

README: the Portuguese summary now names every tool that needs a file in `CURITIBAI_DATA_DIR` (`local_csv_summary`,
`grocery_prices`, `city_points_search`, the six bus tools, `city_services_search`) and those that use it when it exists
(`events_search`, `useful_phones`, `fuel_prices`, `city_service_guide`). Optional settings now lists `grocery_prices`,
which returns `data_dir_not_set` without the folder, and its Claude Code `-e` example starts the server with `npx -y curitibai-mcp`
like option 1. A new "Not done yet" section states the guides gap (489 Carta services with no hand-reviewed guide, 409
of them with no skip reason), the 3 `partial` Curitiba App rows and the missing `Approved:` line; `docs/roadmap-1.0.md`
records the same numbers. No tool changes.

## Goal

The README says exactly which tools need the local folder, and a reader sees what is still open before 1.0.

## Changes

`README.md` (summary, Contents, Optional settings, How data stays updated, Not done yet), `docs/roadmap-1.0.md`
(new Not done yet section, 2026-12-11).

## Out of scope

Any source or test change, new guides, the version bump and the release.

## Check

`CURITIBAI_SKIP_AUDIT=1 bash scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy of 2026-12-09>`
prints `guide_generated` 489, `generated_only_skipped` 80, `generated_only_unreviewed` 409.
