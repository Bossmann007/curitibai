# Cartão Transporte guide: balance, blocking, QR code

## Changelog

The `cartao_transporte` guide of `city_service_guide` answers three things a resident asks: where to check the card
balance, how to block a lost or stolen card, and whether a QR code or digital ticket can be used. Backlog item 4 of
issue 128; the class is guide ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)), extended in place
([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)). Richer steps, not a `topic` input: no input or schema
change, 31 tools. Publishes nothing.

- `src/tools/cityServiceGuide.ts`, `cartao_transporte` only: 9 steps (was 7). Step 3 is the URBS Cartão Transporte page
  (replaces the URBS root link); step 4 the URBS SBE (Sistema de Bilhetagem Eletrônica), marked "não verificado" in its
  text, and step 5 the login step; step 6 blocking, with no link and also marked "não verificado" (the citizen asks the
  channel the URBS page names; the assistant does not call, type or send a document); step 7 QR code or digital ticket,
  linking the Prefeitura's Curitiba App news; steps 8 and 9 are the old card-data and payment steps. The assistant never
  types card data, a password, a CPF or PIX.
- Sources, in the guide's `note` and `docs/sources.md`: the SBE login page was read (200) and says credits expire one
  year after purchase, an internet purchase is released up to 72 hours after payment and credits must be loaded within
  60 days. The URBS page and the news answer 403 to non-browser clients, so they were found by web search and not read;
  the Guia de Serviços FAQ for the card is a script page backed by an API this project did not call. **No page read or
  found confirms a QR code or digital ticket for the Cartão Transporte**: the step says so and the guide must not claim
  one. Blocking channels, fees, deadlines and refunds are not stated as facts (the search summaries disagree and are
  years old). `checked_at` is 2026-12-09, with the web-search licence note.
- Citizen eval: q160 (balance), q161 (lost card), q162 (QR code) answer with the guide.
- Tests: the three official links and their steps, the citizen-acts consent rule, the "não verificado" marks, no promise
  of fee, deadline or refund and no QR claim, the note's source statements, `open_step` 4; bad input: `open_step` on the
  step with no link or out of range asks nothing, and `topic` with this guide is `invalid_argument`.
- `docs/tools.md` and `docs/sources.md` updated. Tool description, input schema and `outputSchema` unchanged.

## Goal

A resident who asks where to check the card balance, how to block a lost or stolen card or whether they can use a QR code
or digital ticket gets, from the existing `cartao_transporte` guide, one step for each, pointing to the official page that
does it. The citizen acts ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)): the assistant never types
card data, a password, a CPF or PIX, and never calls the URBS site.

## Changes

1. `src/tools/cityServiceGuide.ts`, the `cartao_transporte` entry and its own constants only: 9 steps (was 7). Richer
   steps, not a new `topic` input: no schema change, so the tool-list byte ceilings do not move. The URBS Cartão
   Transporte page replaces the URBS root link; new steps for the balance (the URBS SBE, then the login step), for
   blocking (no link: the citizen asks the channel the URBS page names) and for QR code or digital ticket (the
   Prefeitura's Curitiba App news). The balance and blocking steps say "não verificado" in the step text, as the QR step
   does.
2. Sources, said in the guide's `note` and in `docs/sources.md`: only the SBE login page was read (200). The URBS page and
   the news answer 403 to non-browser clients and were found by web search; no page read or found confirms a QR code or
   digital ticket, so the guide says it must not be claimed. No fee, deadline or refund is stated.
3. Citizen eval q160 to q162; tests for the steps, the consent rule, the honesty of the note and bad input.
4. `docs/tools.md` (fixed-link row, the Cartão Transporte row, the written-from line), `docs/sources.md`.

## Out of scope

A `topic` input for this guide, any network call to URBS, a balance or a blocking done by CuritibAI, the Autorização
Digital, the Curitiba App's in-app steps (not read), fees and refunds.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings of issue 127 (smoke test) passing.
- The new tests fail on the previous guide (6 of 7; the seventh, `topic` refused, is existing behaviour) and pass after.
