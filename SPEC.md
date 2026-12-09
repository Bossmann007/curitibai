# SPEC: v0.127.0 Guides to LEGISLADOC and Ipardes

Asked in the brief for issue 128 (backlog order) on 2026-12-09. **This change publishes nothing**: no workflow run, no tag,
no merge. It builds on main at 1a08b97 (0.121.0), so 0.127.0 as the brief says.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A resident or agent asking how to find a Curitiba municipal law or decree, or where to get Paraná state statistics for
Curitiba, gets the official places and steps, with consent before each link, and CuritibAI reads nothing from them.

## Changes

1. `city_service_guide` `service` `legisladoc`: the LEGISLADOC site (never opened here; its robots.txt is `Disallow: /`),
   the dataset page on the Portal de Dados Abertos (daily CSV; CC BY 4.0 as recorded for the portal, not seen on the page read; conditions in the licence note) and
   a warning that the 1,35 GB act file is on `mid-dadosabertos.curitiba.pr.gov.br`, which disallows automated access: never
   linked, never fetched. No data tool: an act's text names people.
2. `service` `ipardes`: Caderno Estatístico Municipal, Perfil dos Municípios, BDE and the FAQ's citation rule, paraphrased;
   the answer cites www.ipardes.pr.gov.br and the date read. `www.ipardes.pr.gov.br` is an exact allowed host.
3. Merenda escolar menus: not built (run at 22:04 UTC, outside the page's 02:00 to 06:00 UTC visit time).
4. `GUIDE_TERMS` gets `legisladoc` and `ipardes`; citizen eval q160 to q165; docs and ADR 0010 amended.
5. Version 0.127.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.127.0.

## Out of scope

A data tool or any network call for either source, fetching any `mid-dadosabertos` file or LEGISLADOC page, the merenda
guide, closing an issue.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test: 38,203 of 50,000 and 126,507 of
  160,000).
- New tests fail before the code (11 in `test/cityServiceGuide.test.ts`) and pass after it.
- `Approved:` line: not needed (Small change inside an existing tool).
