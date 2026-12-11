# The citizen eval is renamed the contract evaluation and pins fixture values on 21 questions

## Changelog

The bank of citizen questions checks that each tool exists, takes the arguments a question implies and answers in the
expected shape. It never checked that an answer is correct, so it is now called the contract evaluation: the summary
line of `scripts/verify` and `scripts/eval-summary.mjs` reads "contract evaluation: N / M questions mapped to a tool,
K pin a fixture value", and the roadmap section says its counts are not an accuracy or quality score.

- New optional `values` in a question's `expect`: a path and the exact value the synthetic fixture holds there (a stop
  name, a departure time, an address, a phone number). 21 questions over 19 tools pin one or two values, so a tool that
  returns another value fails the question.
- No tool code, question id, synthetic id, file path or tool contract changes; every question that passed still passes.

## Goal

A green evaluation no longer reads as "the answers are right": the name says what is checked, and some questions check a
real value.

## Changes

`test/eval/check.ts`, `test/eval/check.test.ts`, `test/eval/citizenEval.test.ts`, `test/eval/world.ts`,
`test/eval/citizen-questions.json`, `scripts/eval-summary.mjs`, `scripts/verify` (step text) and
`docs/roadmap-1.0.md` (section renamed, `values` described, a note on the older counts).

## Out of scope

Rewriting the older "answers N of M" lines of the roadmap and the CHANGELOG (history, left as written); values from
bundled data (Detran calendar, SUS list, guides); live network; `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; `test/eval/check.test.ts` shows a wrong value is reported.
