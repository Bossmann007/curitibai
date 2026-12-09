# SPEC: v0.121.0 Receita rates: the own CBS rate and a warning against the 2026 test rates

Asked by the owner's choice of option A on 2026-12-09, after the Receita check of 0.119.0 (PR 154) found the hosted base
serving CBS 11.3 (reference) and 11.2 (own, `SUBSTITUICAO`) for 2026. **This change publishes nothing**: no workflow
run, no tag, no merge. It builds on main at 823cfd8 (0.120.0), so 0.121.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A citizen or agent asking for the 2026 rates sees what the Receita serves and is told plainly when it is not what the law
sets for the test year, without the tool computing or choosing a rate.

## Changes

1. `tax_reform_curitiba` `rates`: `cbs_pct` stays the reference rate (`aliquotaReferencia`); new nullable
   `cbs_own_pct` (`aliquotaPropria`) and `cbs_own_kind` (`formaAplicacao`), as served. Absent or JSON null: null. A
   present value of the wrong type: `source_unavailable`.
2. For a 2026 date, `note` carries a fixed warning when the CBS answer has an own rate, the CBS rate is not 0.9 or the
   IBS UF rate is not 0.1 (LC 214/2025 arts. 346 and 343, read on planalto.gov.br on 2026-12-09). The municipal rate is
   not compared. From 2027 the simulated note applies, not this warning.
3. `docs/tools.md` and `docs/sources.md` describe the new fields and the warning; the open owner's call is marked
   decided.
4. Version 0.121.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.121.0.

## Out of scope

An effective rate, choosing between the reference and own rates, own rates on the IBS routes, any new request to the
Receita host, closing an issue.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test).
- The test commit fails before the code (9 tests in `test/taxReform.test.ts`); all pass after it.
