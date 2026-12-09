# SPEC: v0.97.0 `sus_medicines`

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas"): build `sus_medicines`
now; decision 3 = hand-transcribe the annex with a second check; no ceiling raised. Section 3.1 of the new-tools SPEC
(OpenBot, not in this repository) is the brief. **This change publishes nothing**: no workflow run, no tag, no merge.
It is based on v0.94.0 (PR 133, merged as bd49d45); 0.95.0 and 0.96.0 are taken by open work.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Answer "is medicine X free at the unidade de saúde, and on what condition?" from the SMS Curitiba Farmácia Curitibana
standard list, with no network call.

## Changes

1. `src/sources/farmaciaCuritibana.ts`: the bundled list (`{ name, strength, form, condition }`), `LIST_VERSION`,
   `LIST_DATE`, `CHECKED_AT`, `SOURCE_URL`, `PICKUP`.
2. `src/tools/susMedicines.ts`: input `query` (2 to 60 characters, optional) and `limit` (1 to 150, default 30); output
   `data.{list_version, list_date, total, items, pickup}`, `source_url`, `checked_at`, `note`; `openWorldHint: false`.
   `query` is folded with `fold` and matched against the name and the strength text. `total` is the match count before
   `limit`. No match is `total: 0` and a note, not an error. The note says the list may be outdated once more than 365
   days have passed since `list_date`.
3. Wiring and common files: `src/tools/index.ts`, `scripts/smoke.mjs`, `src/server.ts` instructions, `test/tools.test.ts`,
   `test/fixtures/tool-contracts.json`, `test/fixtures/structured-outputs.json`, `test/eval/` (three questions),
   `test/susMedicines.test.ts`.
4. Docs: README, `docs/tools.md`, `docs/sources.md` (robots row, transcription method, counts), `docs/licences.md`,
   CHANGELOG 0.97.0. Version 0.97.0 in `package.json`, `package-lock.json` and `server.json`.

## Decisions and deviations

- **Date of the list.** The 2026 PDF's Anexo 3 pages are images of a leaflet stamped "v.4 - 28.02.2024". The tool reports
  `v.4` and `2024-02-28`, never 2026. The 2026 date belongs to the document, and is only in `docs/sources.md`.
- **Item count.** 128, not the 136 to 137 of the new-tools SPEC (a figure from city news, not read here).
- **Search scope.** The query also matches the strength text, so a second ingredient (benserazida) is found.
- Facts only (ADR 0001): no prose or front matter of the PDF; no staff name.

## Out of scope

- Stock, prices, dosage or medical advice; any network call; the other three planned tools; raising a ceiling
  (`MAX_DESCRIPTIONS_SUM` 9,600, ADR 0005 50,000 and 160,000, `MAX_PACKED_BYTES`).
- Publishing: no npm, no MCP Registry, no tag, no merge, no `publish.yml` change.

## Check

- `scripts/verify` exits 0.
- Over stdio: `sus_medicines {query: "amoxicilina"}` gives `data.total >= 1`, `items[0]` `Amoxicilina`, `500 mg`,
  `cápsula`, `condition: null`, `list_version` `v.4`, `list_date` `2024-02-28`, the `mid.` PDF as `source_url`.
- `grep -n '^Approved:' SPEC.md`.
