# SPEC: v0.106.0 `fuel_prices`: ANP fuel prices per Curitiba station, from a weekly collector

Approved: Enzo 2026-12-08 (OpenBot card `curitibai-specs-2026-12-08`, batch SPEC §3.3), with decision 2 changed by Enzo
on 2026-12-09 (chat question, "Coletor semanal (Recomendado)") to option (B): a weekly collector to the `data` branch,
no server cap or host change. Brief from Boss, 2026-12-09. **This change publishes nothing**: no workflow run, no tag,
no merge. Built on main at 99a2d6f (0.98.1), then merged with main at cc33470 (0.100.0) and dba21c1 (0.105.0); PR 142 (0.103.0), a
follow-up (0.104.0) and `school_ideb` (PR 139, 0.105.0) land before this one, so 0.106.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`. Source: section 3.2 of the
approved batch spec (`SPEC-new-tools-batch.md`, 2026-12-09), with section 5 decision 4 and its evidence.

## Goal

Answer "quanto está a gasolina / o botijão em Curitiba, e onde?" with ANP's weekly station survey, returned as
published (no average, minimum or ranking), without the station's company name or CNPJ, and without the server ever
downloading ANP's 8 MB files.

## Changes

1. Collector `scripts/fetch-fuel-prices.mjs` (+ `.d.mts`): robots.txt, then the three fixed ANP CSV URLs, GET only, 5 s
   apart; streaming `;` parse, BOM stripped; Curitiba PR rows, built from named columns only; writes
   `fuel/curitiba.json` (license line, source URLs, fetch date, rows) or nothing. Fails closed.
2. Workflow `.github/workflows/fuel-prices.yml` and `scripts/publish-fuel-prices.sh`: Saturday 11:41 UTC plus a Monday
   retry, group `data-branch`, `contents: write` on the job only, no `npm ci`, one file, one retry, never forced.
   ADR 0007 amended (three writers).
3. Server: `src/sources/anp.ts` (strict file schema, local reader), `src/tools/fuelPrices.ts`, `fuel/curitiba.json`
   added to `PUBLISHED_FILES`, ANP in the server instructions. No change to `ALLOWED_HOSTS`, `MAX_RESPONSE_BYTES` or
   `src/http.ts`.
4. Tests: `test/fetchFuelPrices.test.ts`, `test/fuelPrices.test.ts`, synthetic `test/fixtures/anp/synthetic.csv`,
   workflow tests, eval questions q158-q159, structured-output samples, contracts fixture, smoke list,
   `scripts/check-no-catalog` and `.gitignore` cover `fuel/`.
5. Docs: README, `docs/tools.md`, `docs/sources.md` (section, Gate 0 log, `www.gov.br` robots row), `docs/licences.md`,
   `docs/privacy.md`, `docs/local-data.md`, `docs/development.md`, ADR 0007, CHANGELOG 0.106.0; version in
   `package.json`, `package-lock.json` and `server.json`.

## Adapted from §3.3 (written for option A)

- No `www.gov.br` in `ALLOWED_HOSTS`, no per-source cap, no host gate or 24 h cache for ANP in the server.
- `layout_changed` is split: the collector stops on a CSV header without a needed column; the tool answers
  `layout_changed` when the published JSON is not `format` 1 or a row has a key other than the collector's (unknown
  keys elsewhere in the file are dropped, so the collector can add one later).
- The stale note uses the newest collection date (over 14 days), since an unchanged survey week writes no new file.
- Licence wording: CC BY (dados.gov.br) per the 2026-12-09 licence check, with the CC BY-ND handling kept.

## Out of scope

Averages, minimums, rankings or any computed figure; other cities; the historical series; station names; any ceiling
change; the open PRs' files (`feat/school-ideb`, `feat/facility-types-batch2`).

## Check

- `scripts/verify` exit 0; ceilings untouched (ADR 0005 model-read 50,000, whole `tools/list` 160,000; packed 252,000;
  descriptions 9,600).
- Gate 0 (collector once against the live files) and a stdio run of the tool over its output: in CHANGELOG 0.106.0.
- After merge: the first scheduled run (Saturday 11:41 UTC) or a manual `gh workflow run fuel-prices.yml --ref main` by
  the owner must be checked: `code=ok`, one commit on `data` with only `fuel/curitiba.json`.
