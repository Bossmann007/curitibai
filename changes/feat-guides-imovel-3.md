# Four more Imóvel e Construção guides, file-only: CVCO and Certidão de Demolição, alvará de obra, events in public areas

## Changelog

`city_service_guide` gets four hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for six Carta services of Imóvel e Construção (checked against a local Carta copy of 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from the Secretaria Municipal do
Urbanismo page "Manuais e Modelos UCE", two of its user manuals (2020 and 2021 editions, paraphrased, the edition named
in the guides) and two PROCEC subjects, read on 2026-12-11. Publishes nothing.

- `cvco_demolicao` ("Certificado de Vistoria Conclusão Obras - CVCO", "Certidão de Demolição"): who may ask, what to have
  ready (ISS certificate, Sanepar report, waste report, photos) and how the vistoria proceeds, from the manual.
- `alvara_obra_projeto` ("Alvará de Obra - Emissão Eletrônica", "Certidão de Aprovação de Projeto - Emissão Eletrônica"):
  the author of the project files, what the owners sign, what the certidão does not allow, from the manual.
- `evento_grande_porte` ("Solicitar alvará para evento de grande porte em área pública") and `evento_esportivo_area_publica`
  ("Evento esportivo em área pública"): the documents and lead time of PROCEC subjects 7340 and 7343, no emergency contact.
- `test/guidesImovelFile.test.ts` pinned the title "Evento esportivo sintético em área pública" to the generated guide; that
  title now has a guide, so the pin moves to "Evento cultural sintético em área pública".
- `notFor` keeps retificação, segunda via, cancelamento, prorrogação and transferência titles on the generated guide.

## Goal

A citizen asking about these services gets the manual's conditions instead of generic steps, at no cost in packed bytes or
`tools/list` size, and a guide that says which edition of the manual it follows.

## Changes

`guides/source.mjs` (four guides, `procec()` takes the reading date), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesImovelThirdFile.test.ts`, ten citizen questions (q323 to q332) and nine synthetic Carta titles in
`test/eval/world.ts` (9130 to 9138), and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br` or the Serviço Digital portal (robots.txt `Disallow: /`); the other Imóvel e Construção
entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesImovelThirdFile.test.ts` serves the committed file and checks `data.service`.
