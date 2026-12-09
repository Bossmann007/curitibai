# SPEC: v0.98.1 `city_statistics`: the municipal IDH and the Panorama indicators left out

Approved: Enzo 2026-12-09, in chat to Boss ("traz todos os que ficaram de fora"), after finding the IDH that the 0.98.0
answer said IBGE did not have. Brief from Boss, 2026-12-09 (bug verified against `servicodados.ibge.gov.br`), with an
addendum the same day (text values, fragment labels, failure-mode tests). **This change publishes nothing**: no workflow
run, no tag, no merge. Based on main at 7333a7a (0.98.0); a patch, so 0.98.1.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

`city_statistics` returns Curitiba's municipal IDH (IDHM) and every IBGE "Panorama" indicator with a Curitiba figure.
0.98.0 listed 30255, the IDH of pesquisa 37, which covers countries only, and said IBGE had no IDH for Curitiba; the
municipal IDH is 329756 (pesquisa 10111): 2010 0.823.

## Changes

1. `src/sources/ibge.ts`: `TOPIC_INDICATORS` replaces 30255 by 329756 in `population` (same place) and appends, each
   with a Curitiba row read live on 2026-12-09: `work_income` 60036; `economy` 60048, 29749; `education` 78195, 78200;
   `health` 60032; `territory` 60029, 60030, 60031, 93371, 95336, 95337, 87529, 87530, 60409, 91245, 91247, 28120,
   28122, 28128, 28130. `OWN_LABELS` gains labels from IBGE's tree words for 329756, 78195, 78200, 29749, 28120, 28122,
   28128, 28130, 95336, 95337 and 60036. `NO_FIGURE_NOTES` loses 30255 (30277, the IDEB root, stays). Header comments
   say why.
2. Tests: `test/ibge.test.ts` pins each id's pesquisa and requires a pesquisa with municipal figures (no 30255 or
   pesquisa 37), the IDHM through the parser with the values read live, a per-topic cap of 20 (was 12);
   `test/cityStatistics.test.ts` the IDHM through the tool (2010 0.823, its label), the territory text values unchanged
   and not taken for a person's line by `src/sources/nameFilter.ts`, 29170 in no topic and never requested, an id missing
   from IBGE's answer named as not returned, "-" and null unchanged; the tests that used 30255 for the no-figure path
   use 30277. `test/fixtures/structured-outputs.json`: the recorded `population` sample loses the IDH sentence.
3. Docs: README row, `docs/tools.md`, `docs/sources.md` (0.98.1 request log, topic map, labels, no-row, fixtures),
   `docs/licences.md` (values quoted in tests), CHANGELOG 0.98.1 (and a pointer in 0.98.0), version in `package.json`,
   `package-lock.json` and `server.json`.

Not added: IDEB leaves with no Curitiba row (78190, 78191, 78196, 78201); Panorama ids that repeat a fresher one already
returned (60047, 60041, 60042, 60033, 60038; 60045 is already in); 29170, the mayor (a natural person: `CONTRIBUTING.md`,
`docs/privacy.md`, the name filters).

## Out of scope

A new topic (the `topic` enum does not change), a description or schema change, a new host or dependency, the list
route, any computed figure, other cities, the `school_ideb` work (feat/school-ideb, 0.99.0), any ceiling change.

## Check

- `scripts/verify` exit 0; the ceilings (ADR 0005: model-read 50,000, whole `tools/list` 160,000; packed 252,000;
  descriptions 9,600) are untouched.
- Live over stdio from a rebuilt `dist/`: all six topics answer `ok` with no "Not returned" in any note; `population`
  has 329756 with 2010 "0.823" and the label "Índice de Desenvolvimento Humano Municipal (IDHM)"; answer sizes per topic
  before and after are in CHANGELOG 0.98.1.
