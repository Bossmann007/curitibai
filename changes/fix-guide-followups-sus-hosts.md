# Guide follow-ups: login identifier wording and the hosts the guides link to

## Changelog

`city_service_guide`: the shared e-Cidadão login step no longer says "CPF (ou cartão SUS no Saúde Já)" and lists "CPF"
and "senha do e-Cidadão", the wording of the guides file. The step is shared by the 156, fauna, praça and Saúde Já
guides, and the only record of a cartão SUS option is one read of the Saúde Já home page that the Saúde guides merged in
pull requests 202 and 203 do not repeat, so the shorter wording claims less. The privacy and licence notes now name the
hosts the hand-written Saúde, Meio Ambiente and PROCEC guides link, and say the server only links to them and never
contacts them. No behaviour change beyond that one text.

## Goal

The guide text and the docs say only what the sources record: the login identifier on the shared step, and which hosts a
step may link to.

## Changes

`src/tools/cityServiceGuide.ts` (one `types` entry), `test/fixtures/structured-outputs.json` (the same text in one
sample), `docs/privacy.md` and `docs/licences.md`.

## Out of scope

`NO_HEALTH_DATA` and every emergency text; the link allowlist; `docs/tools.md` and `docs/sources.md` (dated read
records); `MAX_PACKED_BYTES`; any network call by the server; reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; packed size under 252,000 bytes with at least 4,000 spare.
