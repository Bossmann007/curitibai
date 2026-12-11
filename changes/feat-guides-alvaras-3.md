# Five Alvarás e Licenças guides, file-only: certidão IAT, comércio ambulante (two), valet e tapume, equipamentos da Segurança Alimentar

## Changelog

`city_service_guide` gets five hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for 12 Carta services of Alvarás e Licenças (checked against a local Carta copy captured 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from the public detail of 12 PROCEC
subjects, read on 2026-12-11. Publishes nothing; no fee amount is given.

- `certidao_iat` ("Certidão Direcionada ao IAT"): PROCEC 6663, matched by name.
- `ambulante_ponto` (desistência, afastamento, transferência de local, troca de ponto): PROCEC 6751, 6752, 6748, 6750.
- `ambulante_pessoas` (preposto, autorizado provisório, transferência da autorização): PROCEC 6747, 7468, 6749.
- `valet_tapume` (licença de valet, licença de tapume e estande de vendas): PROCEC 6667, 6665, matched by name.
- `smsan_equipamentos` (permissão de uso de mercado, sacolão ou feira livre; uso de espaço público da SMSAN): PROCEC 7545, 7808;
  `notFor: ["evento", "eventos"]` keeps "Eventos e Uso do Espaço Público" generated.

## Goal

A street vendor, a valet company or a builder asking about these services gets the right PROCEC subject, the documents
and the rules the subject states, instead of generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (five guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesAlvarasThirdFile.test.ts`,
ten citizen questions (q363 to q372), synthetic Carta titles in `test/eval/world.ts` (9170 to 9179) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Alvarás e Licenças entries (reasons in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesAlvarasThirdFile.test.ts` serves the committed file and checks `data.service`.
