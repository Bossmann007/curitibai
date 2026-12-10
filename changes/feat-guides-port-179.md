# Three Imóvel e Construção guides, file-only: De Volta ao Centro autonomous exemption and two CAPC services

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for the Carta services of Imóvel e Construção that the closed pull request 179 listed (not
checked again against a Carta copy): they replace the generated guide there while the pinned file is readable. Written
from the public detail of their PROCEC subjects, read again on 2026-12-10. Publishes nothing.

- `iss_autonomos_volta_centro` (7765): the subject lists no documents, so the guide says so and asks for none; the
  steps builder in `guides/source.mjs` gets the same "no documents" form the package's PROCEC guides have.
- `capc_cpv` (7534) and `capc_potencial` (7576, matched by name and says so): the documents their subjects list.
- Not ported: `ligacao_pluvial` (7041). Pull request 170 skipped it as a one-sentence detail and the page still is one.

## Goal

A self-employed worker asking about the De Volta ao Centro exemption, or a citizen appealing a CPV or asking for the
constructive potential of a heritage building, gets steps backed by the real PROCEC subject instead of the generic
steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (the `procec` builder's no-documents form, three guides), `guides/guides.json`, the `GUIDES_SHA256`
pin, `test/guidesImovelFile.test.ts`, three citizen questions (q264 to q266; q263 stays free) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs` or pull request 170's
tests; widening the link allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`; the two IPTU
De Volta ao Centro services, which still route to the `iptu` guide.

## Check

`scripts/verify` exit 0; `test/guidesImovelFile.test.ts` serves the committed file and checks `data.service`.
