# SPEC: v0.112.0 The `school_ideb` download lock stays fresh and is released only by its owner

Asked by the principles Part A audit of PR 139 (`school_ideb`, 0.105.0), a FAIL at `src/sources/ideb.ts` lines 59, 626
and 639. **This change publishes nothing**: no workflow run, no tag, no merge. It is merged with main at 28f0575
(0.110.0); open PRs 145 and 146 hold 0.109.0 and 0.111.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A second process must not take a live job's download lock nor delete its `.part` file, and a job must not remove a lock
another process holds. `LOCK_STALE_MS` was 22 minutes, but one job can run longer (up to four downloads of up to 10
minutes each), the lock was stamped only when taken, and the job removed it at its end without checking its pid.

## Changes

1. `src/sources/ideb.ts`: the lock is stamped with the module clock when taken and before each download, only while it
   still holds our pid; the job's end removes it only when it still holds our pid. `LOCK_STALE_MS` is unchanged.
2. A tests-only `pid` field in `setIdebTestHooks`, so a test can act as a second live process.
3. `test/no-writes.test.ts` allows `futimesSync` in `src/sources/ideb.ts`; `test/inepTls.test.ts` pins that a stalled
   body ends at the request's timeout.
4. Version 0.112.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.112.0.

## Out of scope

Two processes taking over the same dead lock at the same moment (as on main), the value of `LOCK_STALE_MS`, the tool's
answers and descriptions.

## Check

- `scripts/verify` exit 0.
- The test commit fails before the fix: a job whose two downloads take 12 minutes each loses its `.part` to a second
  live process, and a lock another live process took over mid-job is removed at the job's end. Both pass after it.
