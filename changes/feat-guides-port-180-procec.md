# Four Meio Ambiente PROCEC guides, file-only: sewage block, notice and appeals, MALP

## Changelog

`city_service_guide` gets four hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for eight Carta services of Meio Ambiente listed by the closed pull request 180 (checked
against a local Carta copy of 2026-12-09): they replace the generated guide there while the pinned file is readable.
Written from the public detail of PROCEC subjects read again on 2026-12-10. Publishes nothing. Second half of the port
of pull request 180, after the waste, sweeping and seedlings guides.

- `bloqueio_hidrossanitario`: remove the bloqueio 119 or alerta 345 (subjects 6998, 7027, 6999).
- `notificacao_hidrossanitaria`: meet the notice or ask for an extension (7530, 7078).
- `recurso_hidrossanitario`: recurso em 1ª e 2ª instância (7080, 7546).
- `recurso_malp`: defesa prévia e recurso do auto de limpeza pública (7209, 7210).

## Goal

A citizen asking about a sewage block, a sewage notice or an environmental fine gets steps backed by the PROCEC pages
instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (four guides; the `procec` builder gains a per-subject "by name" mark and a no-document variant),
`guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteProcecFile.test.ts`, citizen questions q257 to
q260 and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist;
any network call by the server; submitting anything to PROCEC; reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteProcecFile.test.ts` serves the committed file and checks `data.service`.
