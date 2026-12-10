# Six Alvarás e Licenças guides, file-only: Distrito de Mídia, publicity, laudos, partners, front setback, sidewalk protector

## Changelog

`city_service_guide` gets six hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for the Carta services of Alvarás e Licenças that the closed pull request 176 listed (not
checked again against a Carta copy): they replace the generated guide there while the pinned file is readable. Written
from official pages read again on 2026-12-10. Publishes nothing.

- `distrito_midia`, `laudos_alvara`, `quadro_socios`, `recuo_frontal`, `protetor_passeio`: the public detail of their PROCEC subjects, through the same steps as the first batch; `recuo_frontal` and `protetor_passeio` are matched by name and say so.
- `alvara_publicidade`: the home page of the SMU's Portal do Requerente, with the letreiro exemption it states (Portaria 01/2026) and its exceptions.
- Not ported: the temporary events guide (`eventos`), whose Carta mapping pull request 176 left to the operator and could not be checked here.

## Goal

A citizen or small business asking about a sign in the Distrito de Mídia, the publicity alvará, the laudos a CPV asked
for, a change of partners, a cover over the front setback or a sidewalk protector gets steps backed by official pages
instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (a `procec` step builder, six guides), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesAlvarasFile.test.ts`, six citizen questions (q223 to q226, q228, q229; shape only, the unit test checks
`data.service`) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; widening the link
allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; `test/guidesAlvarasFile.test.ts` serves the committed file and checks `data.service`.
