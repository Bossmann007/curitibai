# Five Serviços Funerários guides, file-only: certidão de inteiro teor, restituição, reclamação ou sugestão, recurso de 2ª instância and alteração de contrato social

## Changelog

`city_service_guide` gets five hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for five Carta services of Serviços Funerários (checked against a local Carta copy of 2026-12-09):
each replaces the generated guide there while the pinned file is readable. Written from the public detail of PROCEC
subjects 7558, 7507, 7373, 7560 and 7315, read on 2026-12-11. Fourteen services get a written skip reason. Publishes nothing.

- `mase_inteiro_teor` ("Solicitar Certidão de Inteiro Teor - cópia de documento - MASE"): the documents for a copy of a
  document or process, and the fee warning without a value.
- `mase_restituicao` ("Solicitar restituição de valores - mase"): the two cases, the six items and the bank-account rule.
- `mase_sugestao` ("Sugestão de usuários"): complaint, suggestion, praise or report about the funeral service, with the
  anonymous report the page allows.
- `mase_recurso_2a` ("Apresentar recurso 2ª instância de auto de infração - MASE"): the documents, the multa receipt and
  the 5 dias úteis the page says "atualmente" applies, dated.
- `mase_alteracao_contrato` ("Solicitar alteração do contrato social de concessionária"): the prior anuência and its items.

## Goal

A person dealing with a funeral service gets what the PROCEC subject says, in plain words, instead of generic steps, at no
cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (five guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json` (431, 537, 1335,
1416, 1470, 1513, 1517, 1521, 1573, 1612, 1653, 1715, 1743, 1746), `test/guidesFunerarioFirstFile.test.ts`, ten citizen
questions (q453 to q462), synthetic Carta titles in `test/eval/world.ts` (9260 to 9269) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the services that touch health, sanitary or social-assistance channels (535 translado, 1035 dúvidas frequentes, 1745 licença
para trabalhar em cemitério, left generated for a separate batch).

## Check

`scripts/verify` exit 0; `test/guidesFunerarioFirstFile.test.ts` serves the committed file and checks `data.service`, the
links, the absence of fees, phones and e-mails, and the dated deadline.
