# Three more Assistência Social guides, file-only: CMAS registration, COMTIBA ofício and ILPI in the CMDPI

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for four Carta services of Assistência Social (checked against a local Carta copy of 2026-12-09):
each replaces the generated guide there while the pinned file is readable. Written from the public detail of PROCEC
subjects 7766, 6529, 7719 and 7720, read on 2026-12-11. Four services get a written skip reason. Publishes nothing.

- `cmas_inscricao` ("Inscrição nos Conselhos Municipais"): registration or renewal of an organization in the Conselho
  Municipal de Assistência Social, its documents and the Secretaria Executiva's contacts.
- `comtiba_oficio` ("Protocolar Ofício Eletrônico ao COMTIBA"): the documents to validate an apprenticeship course.
- `ilpi_cmdpi` ("Solicitar Inscrição ILPI no CMDPI", "Solicitar Renovação ILPI no CMDPI"): what the subject says and its
  phone for doubts about attachments.

## Goal

An organization asking about these services gets what the PROCEC subject says instead of generic steps, at no cost in
packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (three guides; the `procec` helper takes an optional `help` line), `guides/guides.json`, the
`GUIDES_SHA256` pin, `guides/skip-reasons.json` (1314, 1780, 1781, 1824), `test/guidesAssistenciaFourthFile.test.ts`, eight
citizen questions (q413 to q420), synthetic Carta titles in `test/eval/world.ts` (9220 to 9226) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the other Assistência Social entries (listed in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesAssistenciaFourthFile.test.ts` serves the committed file and checks `data.service`,
phones and e-mails.
