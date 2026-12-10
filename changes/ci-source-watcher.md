# Weekly source watch opens one issue when a live source fails

## Changelog

A new weekly workflow, `.github/workflows/source-watch.yml` (Wednesday 14:29 UTC and by hand), starts the built server
with no data folder and makes one call per tool backed by a live source (`scripts/watch-sources.mjs`). Each call goes
through the tool's own parser and output schema, `ALLOWED_HOSTS` and the per-host gate. An error, an output-schema
rejection, a stale published copy or an empty answer opens one issue titled "Source watch: a live source failed its
weekly check", naming the tool, host and error, or comments on it while it is open. When all pass it does nothing.
`school_ideb` is skipped (its first call starts a 190 MB INEP download), as are tools that read only local or bundled
data. The npm package does not change.

## Goal

The owner learns within a week when one of the external sources changes format or goes away.

## Changes

`.github/workflows/source-watch.yml`: a probe job (contents: read; install, build and calls) and an issue job (issues:
write; no install or build, `GITHUB_TOKEN` in its one step only, issue found by exact title among github-actions issues);
actions pinned by SHA; `scripts/watch-sources.mjs` and its types; a row in `docs/development.md` "Scheduled workflows".

## Out of scope

Closing the issue automatically; fixing the sources it finds broken; the `download.inep.gov.br` zips.

## Check

`test/watchSources.test.ts`: a malformed payload, an error result, a schema rejection, a stale copy and an empty answer
each give a failure entry; every registered tool is checked or skipped; the workflow's permissions, schedule and issue
title. `test/workflows.test.ts` lists the new workflow.
