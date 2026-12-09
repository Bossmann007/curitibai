# SPEC: v0.122.0 Cartão Transporte guide: balance, blocking, QR code

Asked by the owner's acceptance of the whole backlog in issue 128 (item 4: "Cartão Transporte balance, blocking, QR";
class: guide, extend `cartao_transporte`). **This change publishes nothing**: no workflow run, no tag, no merge. The
version is 0.122.0 (0.121.0, the Receita own-rate change, is on main; this is merged with it).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A resident who asks where to check the card balance, how to block a lost or stolen card or whether they can use a QR code
or digital ticket gets, from the existing `cartao_transporte` guide, one step for each, pointing to the official page that
does it. The citizen acts ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)): the assistant never types
card data, a password, a CPF or PIX, and never calls the URBS site.

## Changes

1. `src/tools/cityServiceGuide.ts`, the `cartao_transporte` entry and its own constants only: 9 steps (was 7). Richer
   steps, not a new `topic` input: no schema change, so the tool-list byte ceilings do not move
   ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)). The URBS Cartão Transporte page replaces the URBS root
   link; new steps for the balance (the URBS SBE, then the login step), for blocking (no link: the citizen asks the channel
   the URBS page names) and for QR code or digital ticket (the Prefeitura's Curitiba App news).
2. Sources, said in the guide's `note` and in `docs/sources.md`: only the SBE login page was read (200). The URBS page and
   the news answer 403 to non-browser clients and were found by web search; no page read or found confirms a QR code or
   digital ticket, so the guide says it must not be claimed. No fee, deadline or refund is stated.
3. Citizen eval q160 to q162 (balance, lost card, QR code); tests for the steps, the consent rule, the honesty of the
   note and bad input (`open_step` on the step with no link or out of range, `topic` with this guide).
4. `docs/tools.md` (fixed-link row, the Cartão Transporte row, the written-from line), `docs/sources.md`.
5. Version 0.122.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.122.0.

## Out of scope

A `topic` input for this guide, any network call to URBS, a balance or a blocking done by CuritibAI, the Autorização
Digital, the Curitiba App's in-app steps (not read), fees and refunds.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings of issue 127 (smoke test) passing.
- The new tests fail on the 0.120.0 guide (6 of 7; the seventh, `topic` refused, is existing behaviour) and pass after.
