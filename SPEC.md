# SPEC: v0.98.0 `city_statistics`: Curitiba city-level IBGE indicators

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas": `city_statistics` only after the IBGE terms are read and recorded; topic mapping and version order as the spec recommends). Decision 5 (IBGE terms) was resolved on 2026-12-09 by the Research Desk (no API-specific terms found; rules recorded in `docs/sources.md` and `docs/licences.md`). The spec is section 3.4 of the OpenBot batch spec `SPEC-new-tools-batch.md`, which is not in this repository.
**This change publishes nothing**: no workflow run, no tag, no merge. It is based on v0.95.0 (main at 59bfcaf). The version is the next free minor above main: 0.96.0 (bus transfer, PR 135) and 0.97.0 (`sus_medicines`, PR 136) are taken by open work.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Answer "Qual a população / o salário médio de Curitiba?" with Curitiba's city-level figures from IBGE's indicators API,
as IBGE publishes them, by topic. One new tool and one new host (`servicodados.ibge.gov.br`); the tool is new because
nothing existing answers city totals: `place_at_point` `census` is the 2022 census of one sector
([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)).

## Changes

1. `src/sources/ibge.ts`: topic to indicator-id map (`TOPIC_INDICATORS`), the two URL builders (`{ids}/resultados/4106902`
   and `{ids}`, ids joined by `%7C`), parsers for results and metadata, one host gate (5 s apart, 30 s queue limit), results
   cached 24 h and metadata 7 days, cap 512 KB, same-host redirects on the indicators path only.
2. `src/tools/cityStatistics.ts`: `city_statistics {topic}` with `topic` one of `population`, `work_income`, `economy`,
   `education`, `health`, `territory`; answer `{data: {topic, indicators: [{id, label, unit, values: [{year, value}],
   notes}], note}, source_url, fetched_at, license_note}`. Values are IBGE's text ("-" and "..." included), nothing computed.
3. `src/config.ts`: `servicodados.ibge.gov.br` in `ALLOWED_HOSTS` (robots.txt 404, read 2026-12-09 and at the build).
4. Wiring: `src/tools/index.ts`, `src/server.ts` instructions (IBGE named as a source and in the not-affiliated list),
   `scripts/smoke.mjs`, `scripts/verify`, `test/fixtures/tool-contracts.json`, `test/fixtures/structured-outputs.json`,
   two citizen-eval questions (q147, q148), `test/setup.ts`.
5. Tests: `test/ibge.test.ts`, `test/cityStatistics.test.ts`, synthetic `test/fixtures/ibge/`.
6. Docs: README (row, tool count, IBGE in the not-affiliated list), `docs/tools.md`, `docs/sources.md` (robots row, section,
   request log), `docs/licences.md`, `docs/privacy.md`, CHANGELOG 0.98.0, version in `package.json`, `package-lock.json`
   and `server.json`.

Deviations from the batch spec's section 3.4, each found by reading the real API on 2026-12-09:

- `localidade` is `"410690"` (six digits), not `4106902`: the parser accepts both and drops any other value.
- The ids joined by `%7C`, not `|`: a raw `|` fails the `uri` format check that MCP clients run on `source_url`.
- `note` is a field of `data` (as in `weather_alerts`): the envelope has none.
- The topic map has 12 ids, not the draft's guess: only ids whose own label, with its unit, says what is counted, each
  read for Curitiba (list in `docs/sources.md`). No PIB per capita (its label is "Série revisada").
- Two citizen-eval questions, not one: `test/eval/citizenEval.test.ts` requires two per tool.

## Out of scope

Other cities or states, SIDRA tables, the indicators list route (it answered 500), any computed figure, folding the
statistics into `place_at_point`, a description change to any other tool, a change to any ceiling. The `sus_medicines`
and bus-transfer work (PRs 135 and 136).

## Check

- `scripts/verify` exit 0.
- Each topic requests exactly its ids (results, then metadata); values stay text with "-" kept; a wrong locality is
  dropped and a missing id is named in `note`; the 24 h cache; the 5 s spacing (fake timers); 429, 403 and 5xx paths; no
  other IBGE host is allowed.
- Ceilings, from a rebuilt `dist` over stdio: description sum under 9,600, name + description + `inputSchema` under
  50,000, the whole list under 160,000, packed size under 252,000. None is raised.
- Live, over stdio, once: `city_statistics {topic: "population"}` answers `ok`, `data.indicators` has id 29171 with a
  "2026" value, `source_url` is the results URL, `license_note` names IBGE (one or two requests, 5 s apart).
