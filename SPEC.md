# SPEC: v0.119.0 Receita calculator 1.7.3 / V0074 checked against `tax_reform_curitiba`

Asked by issue 108, which the monthly `receita-version` workflow opened. The Receita Federal pilot calculator moved
from app 1.7.2-0d9b30c1 (base V0073, 2026-11-09, regular 1.7.2, simples 1.0.2) to app 1.7.3-a286b4b3 (base V0074,
2026-11-26, regular 1.7.3, simples 1.0.2). **This change publishes nothing**: no workflow run, no tag, no merge.
It is merged with main at 44f6a2b (0.118.0), so 0.119.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Find out whether 1.7.3 / V0074 changed anything `tax_reform_curitiba` depends on: the 2027+ rates (flagged as simulated),
the codes, or the answer shape. Record what was compared and when.

## Changes

1. `docs/sources.md`, `tax_reform_curitiba` table: a "Checked on 2026-12-09" row with the release diff, the live answers,
   the rate drift that the public 1.7.3 diff does not contain (cause not verified), and the open item on `aliquotaPropria` / `formaAplicacao`.
2. `test/taxReform.test.ts`: a federal answer that also carries `aliquotaPropria` and `formaAplicacao` (the shape served
   on 2026-12-09, with invented values) still gives `cbs_pct` from `aliquotaReferencia`.
3. Version 0.119.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.119.0.

## Out of scope

Returning `aliquotaPropria` / `formaAplicacao`: that changes the output schema, so it waits for the owner. The tool
code (its live 2026 rates changed at the source, not here). The calculation `POST`. The NCM list, which was not fetched live.

## Check

- `scripts/verify` exit 0.
- The new test passes: the tool reads the served shape without a code change, so no test fails before this PR.
