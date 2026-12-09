# 0007. Writers of the `data` branch: one concurrency group, one retry, never forced

Status: Accepted (v0.21.1 brief, owner approval 2026-11-23). Amended in 0.106.0: a third writer, `fuel-prices.yml`
(owner decision 2026-12-09, option (B) of the batch SPEC). Amended in 0.110.0: the two single-file writers share one
script, `scripts/publish-data-file.sh`.

## Context

Two scheduled workflows push to the orphan `data` branch: `collect.yml` (nightly events and phones,
[0002](0002-nightly-collection-to-data-branch.md)) and `receita-version.yml` (monthly `receita/version.json`, since
v0.21.1). Their files never overlap, but a push made while the other workflow moved the branch is rejected as not a
fast-forward. Before v0.21.1 they used different concurrency groups, and only the Receita script retried.

## Decision

- Both workflows use the concurrency group `data-branch` with `cancel-in-progress: false`, so they never run at the
  same time.
- Both publish scripts (`scripts/publish-data.sh`, `scripts/publish-receita-version.sh` until 0.110.0) redo a rejected push once:
  fetch the new tip, reset to it, copy their own files again, commit, push. A second rejection fails the run (exit 1).
- No force-push, ever; each script adds only its own files.

Since 0.106.0 a third writer follows the same rules: `.github/workflows/fuel-prices.yml` (weekly, Saturday 11:41 UTC
and a Monday retry; `fuel/curitiba.json`, ANP fuel prices for Curitiba) with `scripts/publish-fuel-prices.sh` (until 0.110.0), in the
group `data-branch`, `cancel-in-progress: false`, `contents: write` on its job only, one retry, never forced, only its
own file. `test/workflows.test.ts` checks that every workflow with `contents: write` is in that group.

Since 0.110.0 `receita-version.yml` and `fuel-prices.yml` both run `scripts/publish-data-file.sh FILE LABEL CMD...`
instead of `scripts/publish-receita-version.sh` and `scripts/publish-fuel-prices.sh`, which differed only in the file,
the commit label and the command (principles audit of PR 141: one script per writer had no reason). FILE must be
`receita/version.json` or `fuel/curitiba.json` (anything else exits 2 before any git command), so each writer still
adds only its own file. `scripts/publish-data.sh` (four files, once-a-day skip) stays separate.

Since 0.116.0 CMD's environment has no `GH_TOKEN` unless the first argument is `--pass-gh-token`; only
`receita-version.yml` passes it (the Receita checker opens its issue). This guards against a new writer inheriting the
token by accident, not against hostile code in CMD, which still runs in the job that holds `contents: write`; splitting
each job into an unprivileged collector and a privileged publisher is the later fix. CMD runs through `env`, so it must
be an executable, not a shell function or builtin. Both publish scripts exit 1, publishing nothing, when a file they
copy between the `data` checkout and the data folder, that file's folder, or either root folder is a symlink.

Where it is written: `.github/workflows/collect.yml`, `.github/workflows/receita-version.yml`,
`.github/workflows/fuel-prices.yml`, `scripts/publish-data.sh`, `scripts/publish-data-file.sh`, `test/workflows.test.ts`,
`SPEC.md` (v0.21.1, v0.106.0, v0.110.0).

## Consequences

- GitHub keeps at most one pending run per concurrency group: a run queued behind a running one is replaced by a newer
  one. A late nightly entry could replace a queued monthly check or weekly fuel run (or the other way round). The fuel
  schedule (11:41 UTC) is away from the nightly entries (02:37-05:13) and the monthly check (09:23, days 1-2), and its
  Monday entry retries a dropped Saturday run. A replaced nightly run is
  covered by the next schedule entry; a replaced monthly check shows as cancelled in Actions and waits for next month
  unless someone runs it by hand (`gh workflow run receita-version.yml --ref main`). Accepted by the owner in the
  v0.21.1 brief (one group for both) over separate groups.
- The retry covers manual runs and any overlap left; with the shared group it should rarely run.
