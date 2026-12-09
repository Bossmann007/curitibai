# 0017. The Carta copy may be saved by an agent the owner runs in an ordinary browser session

Status: Accepted (owner decision, Enzo Bossmann, 2026-12-09). Amends the rule for who provides the Carta copy in
[ADR 0004](0004-user-downloads-for-blocked-hosts.md) and [`docs/sources.md`](../sources.md) (`city_services_search`);
the copy is the input of [ADR 0012](0012-generated-carta-guides.md).

## Context

`city_services_search` and the generated guides of [ADR 0012](0012-generated-carta-guides.md) read only a local copy of
the Carta de Serviços listing, `CURITIBAI_DATA_DIR/carta-servicos.json`, which this project never ships or fetches. Since
v0.13.2 the rule said the copy must be saved "by a person in an ordinary browser session". The earlier 2026-11-19/20
copy was deleted, so on 2026-12-08 there was no copy and the Carta part of the scoreboard could not run (gate 2 of
[the 1.0 roadmap](../roadmap-1.0.md) showed only the part that needs no copy).

Saving about 770 services by hand from 155 listing pages (5 per page) is slow and error-prone. The owner asked whether
his own assistant agent may do the same reading, in the same kind of session, instead of him.

## Decision

- **Who may save the copy.** The user, or an agent the user runs, in an ordinary browser session, reading only the
  public listing pages of <https://www.curitiba.pr.gov.br/servicos/>, at a polite pace (about 2 s between pages), as any
  visitor does. The owner authorized his own assistant agent to do this on 2026-12-09.
- **What it may not do.** It never opens the detail pages on `servicos.curitiba.pr.gov.br` (robots.txt `Disallow: /`),
  never works around a refusal or a CAPTCHA, and never runs outside the user's own browser session.
- **Nothing changes in this project.** No capture code, script or scheduler is added to this repository, and none may be.
  The server still never contacts `www.curitiba.pr.gov.br` or `servicos.curitiba.pr.gov.br`. The copy stays outside the
  repository (`scripts/check-no-catalog` is unchanged), and the tools still treat its text as untrusted data
  ([ADR 0012](0012-generated-carta-guides.md)).
- **The first copy.** Captured 2026-12-09 by the owner's agent from `categoria=1`: 155 listing pages, 769 unique services
  in 18 categories. The site's pager implies 771 rows. The listing's paging is not deterministic (the same page can
  return different rows), so several passes were merged; a capture-recapture estimate gives about 770, so 1 or 2
  services may be missing. `node scripts/coverage-report.mjs --carta` on it: reachable 100%, data 44, guide 725 (716 of
  them generated), reachable without the generated guides 6.9%.

## Consequences

- Gate 2 can now be measured on a real copy, and the figures above are the first since the 2026-11-19/20 copy was
  deleted. They depend on one local file that this repository does not hold; rerun the scoreboard on a fresh copy before
  relying on them.
- The copy is only as complete as the listing's paging allows: 769 of an implied 771. Any count that cites it says so.
- This is the owner's call for his own agent. It is not a licence to build a crawler into CuritibAI, and a later request
  for capture code, a script or a scheduler needs a new decision that supersedes this one.
- Undo: restore the "by a person" wording in `docs/sources.md` and `docs/local-data.md`; delete the copy.
