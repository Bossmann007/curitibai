# SPEC: v0.129.0 Carta copy by the owner's agent: a decision record and the 2026-12-09 coverage

Asked by the owner's decision of 2026-12-09: his own assistant agent may save the local `carta-servicos.json`. **Docs
only and nothing is published**: no workflow run, no tag, no merge, no code. Open pull requests already claim 0.122.0 to
0.128.0, so this is 0.129.0 (main is at 0.121.0).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Record, where the next reader will look, who may save the Carta copy and what the 2026-12-09 copy shows, without adding
any capture code to this project.

## Changes

1. New [ADR 0018](docs/adr/0018-carta-copy-by-owner-agent.md) (Context, Decision, Consequences); ADR 0004 and
   `docs/adr/README.md` note the amendment.
2. `docs/sources.md` (`city_services_search`): the rule for whoever provides the copy allows the user or an agent the user
   runs, in an ordinary browser session, reading only the public listing pages at a polite pace; still no script,
   scheduler or capture code in this project. The Completeness row has the 2026-12-09 copy figures.
3. `docs/local-data.md` Carta rules match. `docs/roadmap-1.0.md` "Where it stands" has the gate 2 figures.
4. Version 0.129.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.129.0.

## Out of scope

Any code, script or scheduler for capturing the Carta; shipping the copy; changing `scripts/check-no-catalog`; the
detail pages on `servicos.curitiba.pr.gov.br`; ADR 0016 (its own pull request).

## Check

- `scripts/verify` exit 0.
- `git diff origin/main --stat` shows only docs, `CHANGELOG.md`, `SPEC.md` and the three version files.

Approved: owner's decision, Enzo Bossmann, 2026-12-09.
