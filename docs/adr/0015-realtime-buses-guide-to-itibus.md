# 0015. Real-time buses: a guide to the official ItiBus page, no network call

Status: Accepted (owner decision 2026-12-09, issue #122, map #118). Amends [ADR 0010](0010-service-guides-consent-at-every-step.md).

## Context

The last gated row of the Curitiba App comparison, "Real-time buses" ([docs/tools.md](../tools.md#compared-with-the-curitiba-app)),
was `none`: 16 of 17 gated rows were covered. Map #118 asked how it becomes covered. Its research tickets found:

- **#119 (URBS real-time API).** URBS issues a login and password to the requester after a LAI request or a filed letter;
  the WebService documentation says they are non-transferable. It states no numeric rate limit (the "1 query every 2
  minutes" in `docs/tools.md` was our reading), says vehicles report their position every 2 minutes and treats excess
  requests as a DoS attack. Whether URBS would grant an institutional credential to a public tool: not verified.
  [WebService documentation, 2024-11-26](https://dadosabertos.c3sl.ufpr.br/curitiba/TransporteColetivo/2024-11-26_Documenta%c3%a7%c3%a3o_WEB-SERVICE_%e2%80%93_TRANSPORTE_COLETIVO_DE_CURITIBA.pdf).
- **#120 (another live source).** No open, documented live feed was found. The open data portal's files are fed from the
  WebService and the day's positions arrive a day late. URBS's [ItiBus](https://www.urbs.curitiba.pr.gov.br/itibus) opens
  without a login: a direct browser check on 2026-12-09 found it loading as "URBS - ItiBus 5" with a map, no password
  field and the Urbs.Onibus.js scripts (curl gets 403); whether buses render on the map was not checked. It has no
  documented API, licence or terms. A [2024 third-party
  post](https://www.tabnews.com.br/nigro/fiz-um-mapa-com-localizacoes-dos-onibus-de-curitiba-durante-uma-tarde) describes
  its author's own socket.io server; a reader comment there points at the URBS `/mobile/itibus` URL, not checked.
- **#121 (what the app needs).** The Curitiba App's transport module opens without a login
  ([Bem Paraná](https://www.bemparana.com.br/noticias/parana/curitiba-app-ia-consulta-onibus-sem-login/)); whether live
  positions work in that mode was not verified. ItiBus is the official no-login page, and the URBS site refuses
  non-browser clients.

Rule 1 of [docs/roadmap-1.0.md](../roadmap-1.0.md) counted a guide as covered only for a service that needs a login, and
ItiBus needs none.

## Decision

- **The row is covered by a guide**, `city_service_guide` with `service` `itibus` (since 0.120.0): the official ItiBus
  link as one consent step (the citizen opens it in their own browser; it asks for no login), a one-line statement that
  positions come from URBS and, per the WebService documentation, vehicles report about every 2 minutes (attributed to
  that document, never given as ItiBus's own refresh rate), and a pointer to `next_buses_near`, `bus_departures` and the
  other bus tools for timetables.
- **CuritibAI never calls ItiBus, the URBS site or the URBS WebService.** No network call is added. Reasons: the
  WebService login is personal and non-transferable (#119), there is no open live feed or terms for third-party reuse
  (#120), and the URBS site refuses non-browser clients ([ADR 0004](0004-user-downloads-for-blocked-hosts.md), #121).
- **Extended tool, not a new one** ([ADR 0005](0005-extend-a-tool-before-adding-one.md)): `city_service_guide` is the one
  tool the scoreboard counts as a guide, and it already links `www.urbs.curitiba.pr.gov.br` (`cartao_transporte`,
  `estar`) through the host allowlist. The bus tools read local files and have no consent steps or official-link envelope.
  One new `service` value; 31 tools, unchanged.
- **Rule 1 changes:** a guide also counts as covered for an official live page that needs no login but has no open feed or
  terms for third-party reuse; the citizen acts on the official page, as in ADR 0010.

## Options not chosen

- **A data tool with each user's own URBS code.** Each user would need their own LAI request and credential, and the
  tool would have to take the code, keep it out of logs and call a host whose terms beyond non-transferability and whose
  rate limit are not verified. Rejected: it makes the row depend on a request most citizens will not make.
- **The row stays `none`.** Honest, but it leaves the 1.0 gate at 16 of 17 for a need a no-login official page already
  serves. Rejected.
- **Out of scope.** Rule 1 allows that only for how the app works, not for a city service; real-time buses is a service.
  Rejected.

## Consequences

- The scoreboard prints 17 of 17 gated rows covered (`scripts/coverage-report.mjs`, 2026-12-09).
- The answer is a link, not a position: CuritibAI cannot say where a bus is. If URBS later grants third-party use of the
  ItiBus feed or an institutional WebService credential (the LAI questions left open in #119 and #120), a data tool needs
  a new ADR that supersedes this one.
- The guide's text is written from the research of 2026-12-08; the ItiBus page was not read by this project and may
  change, which the guide's note says.

Where it is written: `src/tools/cityServiceGuide.ts` (`itibus`), `test/cityServiceGuide.test.ts`,
`test/eval/citizen-questions.json` (q106, q107), `scripts/coverage-report.mjs` (`GUIDE_TERMS`), `docs/tools.md`,
`docs/roadmap-1.0.md`, CHANGELOG 0.120.0.
