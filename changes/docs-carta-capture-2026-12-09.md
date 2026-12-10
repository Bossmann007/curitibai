# Carta copy by the owner's agent: a decision record and the 2026-12-09 coverage

## Changelog

Docs only: records the owner's decision (Enzo Bossmann, 2026-12-09) that his assistant agent may save the local Carta
copy `carta-servicos.json`, and the figures of the copy it saved. No code, tool, test or fixture changes. Publishes
nothing.

- [ADR 0018](docs/adr/0018-carta-copy-by-owner-agent.md): the copy may be saved by the user or by an agent the user runs
  in an ordinary browser session, reading only the public listing pages of `www.curitiba.pr.gov.br/servicos/` at a polite
  pace (about 2 s between pages). The detail pages on `servicos.curitiba.pr.gov.br` (robots `Disallow: /`) were never
  opened. No capture code, script or scheduler was added to this repository and none may be; the copy stays outside it
  (`scripts/check-no-catalog` unchanged). ADR 0004 and the ADR index note the amendment.
- `docs/sources.md` (`city_services_search`): the rule for whoever provides the copy now allows it; the Completeness row
  has the 2026-12-09 copy: 769 unique services in 18 categories (the pager implies 771; the listing paging is not
  deterministic, several passes were merged, a capture-recapture estimate gives about 770, so 1 or 2 may be missing).
- `docs/local-data.md` Carta rules match. `docs/roadmap-1.0.md` gate 2: `node scripts/coverage-report.mjs --carta` on the
  copy gives reachable 100%, data 44, guide 725 (716 generated), reachable without the generated guides 6.9%.

## Goal

Record, where the next reader will look, who may save the Carta copy and what the 2026-12-09 copy shows, without adding
any capture code to this project. Asked by the owner's decision of 2026-12-09: his own assistant agent may save the local
`carta-servicos.json`. Docs only and nothing is published: no workflow run, no tag, no merge, no code.

## Changes

1. New [ADR 0018](docs/adr/0018-carta-copy-by-owner-agent.md) (Context, Decision, Consequences); ADR 0004 and
   `docs/adr/README.md` note the amendment.
2. `docs/sources.md` (`city_services_search`): the rule for whoever provides the copy allows the user or an agent the user
   runs, in an ordinary browser session, reading only the public listing pages at a polite pace; still no script,
   scheduler or capture code in this project. The Completeness row has the 2026-12-09 copy figures.
3. `docs/local-data.md` Carta rules match. `docs/roadmap-1.0.md` "Where it stands" has the gate 2 figures.

## Out of scope

Any code, script or scheduler for capturing the Carta; shipping the copy; changing `scripts/check-no-catalog`; the
detail pages on `servicos.curitiba.pr.gov.br`; any version bump (the version moves in a release PR, ADR 0016).

## Check

`scripts/verify` exit 0. `git diff origin/main --stat` shows only docs and this fragment.

Approved: Enzo 2026-12-09 (owner's decision).
