# SPEC: v0.117.0 The `school_ideb` download lock is taken atomically and a job that lost it stops

Asked by the Security Reviewer's three low residuals on merged PR 148 (`school_ideb` lock, 0.113.0), availability only.
**This change publishes nothing**: no workflow run, no tag, no merge. Branched from main at 28daf17 (0.113.0);
0.114.0 to 0.116.0 are queued ahead.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

R1: two processes taking over the same dead lock must not remove each other's fresh lock, and no reader may see the
lock without its pid. R2: a job whose lock another process took must not rename, remove or write files under the shared
names. R3: a failed `futimes` must not drop the lock.

## Changes

1. `src/sources/ideb.ts` `takeLock`: pid written to `download.lock.<pid>.<n>` and hard-linked (`linkSync`) as
   `download.lock`; a stale lock is renamed aside and taken over only when the moved file has the inode and device that
   were judged stale, else linked back and the take fails.
2. `stampOwnLock` returns whether the lock holds our pid; `ownLockOrAbort` throws `LockLostError` once the zip response arrives and before each rename
   (zip, xlsx, cache JSON); removals of the `.part`, zip and xlsx run only while the lock is ours. `refreshStage`
   rethrows `LockLostError`; the job stops, clears its queue and records no failure.
3. The stamp is best effort (`stampQuietly`): a failed `futimesSync` keeps the lock.
4. The leftover sweep removes lock side files whose pid is gone.
5. `test/no-writes.test.ts` allows `linkSync` in `src/sources/ideb.ts`.
6. Version 0.117.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.117.0.

## Out of scope

The INEP extra-CA code (`inepRequest`, `inepTrustedCas`), `LOCK_STALE_MS`, the tool's answers and descriptions, a
fallback for file systems without hard links (it would reopen the empty-lock window), and the small window between a
job's ownership check and its rename (no cross-process lock primitive in Node without a native module).

## Check

- `scripts/verify` exit 0.
- The test commit fails before the fix: a second taker's fresh lock is removed by the first; a job that lost its lock
  renames or replaces the other process's `.part`; with `futimesSync` failing no download starts. All three pass after it.
