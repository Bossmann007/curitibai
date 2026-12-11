# Coverage report: written skip reasons for generated-only Carta services

## Changelog

`scripts/coverage-report.mjs` counts how many Carta services only the generated guide reaches are still unreviewed: no
hand-written guide and no written reason. A reason lives in the new `guides/skip-reasons.json` (Carta id, a reason code
from a two-value list, a short English note), seeded with the two Trânsito services pull request 212 left generated on
purpose. The JSON summary gains `generated_only_skipped`, `generated_only_unreviewed` and `skip_stale` (numbers only); the
terminal prints one line and the stale entries. A skip whose id is not in the copy, or whose service now has a
hand-written guide or a tool, is stale: it is counted apart and never lowers the unreviewed count. Dev tooling and one
data file: no tool output, contract or package content changes.

## Goal

The program's exit condition, "every Carta service has a hand-written guide or a written skip reason", can be measured:
`generated_only_unreviewed` reaches 0.

## Changes

`scripts/coverage-report.mjs` (`parseSkips`, `cartaId`, `--skips`) and its `scripts/coverage-report.d.mts`,
`guides/skip-reasons.json`, `test/coverageReport.test.ts` and `docs/roadmap-1.0.md`. The report's `generated_only`
entries now carry the Carta `id`, so one assertion of `test/cartaGuide.test.ts` changed to expect it.

## Out of scope

Which other services get a reason (the owner decides); any hand-written guide; `scripts/check-pack.mjs` and
`MAX_PACKED_BYTES`; any tool, contract or package change; any network call; reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; packed size unchanged; `node scripts/coverage-report.mjs --carta <copy>` shows
unreviewed = generated only minus 2.
