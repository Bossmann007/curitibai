# Guides to LEGISLADOC and Ipardes

## Changelog

`city_service_guide` gets two guides: `legisladoc` (how to find a Curitiba municipal law or decree) and `ipardes` (where to
get Paraná state statistics for Curitiba). Guides only: no new tool, no network call, the tool count unchanged (ADR 0005, ADR 0010
amended). Issue 128 (the backlog order). Publishes nothing. Merenda escolar menus are left out: the run was at 22:04 UTC
and that page's robots.txt allows visits only from 02:00 to 06:00 UTC.

- `src/tools/cityServiceGuide.ts`: `legisladoc` (the LEGISLADOC site, the search typed only on the site, the dataset page
  with its daily CSV, a warning that the 1,35 GB file is on a host that disallows automated access) and `ipardes` (Caderno
  Estatístico Municipal, Perfil dos Municípios, BDE, and the citation rule in its own words; the answer cites
  www.ipardes.pr.gov.br and the date read). `www.ipardes.pr.gov.br` joins `EXACT_HOSTS`: an exact host, not the `pr.gov.br`
  zone (a Carta `online` link to it passes too). The steps say not verified for what was not read: the LEGISLADOC address
  (never opened), how its search works, and what the Caderno and Perfil pages offer.
- The tool description names both and stays at 400 characters: to make room, "the Vale-Creche rules (no value, no
  promise)" is "Vale-Creche (no value/promise)", "the Ouvidoria's channels" is "Ouvidoria channels", "the ItiBus live-bus
  link" is "the ItiBus link" and "generated from the user's Carta copy" is "from the user's Carta"; "phone" in "Defesa
  Civil phone alerts" and "2024 guide: no phone" are kept.
- Carta words: `legisladoc` and `ipardes` only (`scripts/coverage-report.mjs` `GUIDE_TERMS`), so "lei" or "estatística"
  routes nothing.
- Citizen eval q190 to q195 (q195 is a bad-input question, `open_step` on a step with no link). the two
  guides add 6 answered questions (merged with main: 171 of 173 answered, the 2 gaps are other cities).
- `docs/tools.md`, `docs/sources.md` (robots rows for `www.ipardes.pr.gov.br` and `legisladoc.curitiba.pr.gov.br`, what was
  read, the 500-then-200 of the dataset page), `docs/licences.md`, ADR 0010 (amended; Enzo to confirm), README.
  `tool-contracts.json` regenerated (the `service` enum). tools/list, merged with main (32 tools): 39,329 of 50,000
  bytes (name, description, inputSchema) and 130,006 of 160,000 (whole list), from the smoke test.
- Tests (written first, failing before the code): both guides' links and consent steps, the host allowlist with the Ipardes
  host and its look-alikes, no blocked-host link, the licence conditions, the citation text, the not-verified hedges, bad
  input (a step with no link, out of range, a service id that is not exact), Carta routing, no personal name.

## Goal

A resident or agent asking how to find a Curitiba municipal law or decree, or where to get Paraná state statistics for
Curitiba, gets the official places and steps, with consent before each link, and CuritibAI reads nothing from them.

## Changes

1. `city_service_guide` `service` `legisladoc`: the LEGISLADOC site (never opened here; its robots.txt is `Disallow: /`),
   the dataset page on the Portal de Dados Abertos (daily CSV; CC BY 4.0 as recorded for the portal, not seen on the page
   read; conditions in the licence note) and a warning that the 1,35 GB act file is on
   `mid-dadosabertos.curitiba.pr.gov.br`, which disallows automated access: never linked, never fetched. No data tool: an
   act's text names people.
2. `service` `ipardes`: Caderno Estatístico Municipal, Perfil dos Municípios, BDE and the FAQ's citation rule, paraphrased;
   the answer cites www.ipardes.pr.gov.br and the date read. `www.ipardes.pr.gov.br` is an exact allowed host.
3. Merenda escolar menus: not built (run at 22:04 UTC, outside the page's 02:00 to 06:00 UTC visit time).
4. `GUIDE_TERMS` gets `legisladoc` and `ipardes`; citizen eval q190 to q195; docs and ADR 0010 amended.

## Out of scope

A data tool or any network call for either source, fetching any `mid-dadosabertos` file or LEGISLADOC page, the merenda
guide, closing an issue, the version and the release files (ADR 0016).

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test: 39,329 of 50,000 and 129,886 of
  160,000).
- New tests fail before the code and pass after it.
