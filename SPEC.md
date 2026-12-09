# SPEC: v0.114.0 A redirect records which request got it and where it pointed

Asked for the nightly events collector, which has never succeeded since 2026-11-23: the last attempt recorded only
`{code: "redirect", http_status: 302}`, which cannot tell a site move from a block of datacenter IPs. **This change
publishes nothing**: no workflow run, no tag, no merge, and no request to `turismo.curitiba.pr.gov.br` (built from code
and tests only). Merged with main at 0.110.0; open PRs 146 (0.111.0) and 148 (0.112.0) and `fix/clean-field-utf16` (0.112.0, so
possibly 0.113.0 next) hold the numbers before it, so 0.114.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

On a 3xx the collector still stops at once and follows nothing, but `events/status.json`, `phones/status.json` and the
fixed log lines now say which request got it and where it pointed, in a form safe for a public file.

## Changes

1. `scripts/fetch-events.mjs`: `redirectTarget(location, requestUrl)` resolves the Location against the request URL and
   keeps scheme + host + path only (no userinfo, query or fragment), http or https only, the characters
   `A-Za-z0-9-._~:/%=@+,;[]` only (brackets kept for an IPv6 host and survive in a path too, harmless in JSON and a log line), at most 200 characters; null when absent, blank, unparsable or another scheme. A
   `redirect` stop writes `redirect_from` (the request path, from the client's allowlist) and `redirect_to` to the
   status file of its step; when the events step stops so, the skipped phones step records the same two fields. The
   log lines add `redirect_from=… redirect_to=…` (and `phones_redirect_from=… phones_redirect_to=…`).
2. `src/tools/usefulPhones.ts`: `PhonesStatus` (strict) accepts the two optional fields, so `useful_phones` still reads
   the status; the note does not show them.
3. Unchanged: window, deadline, lock, robots check, once a day, refusal handling, no redirect followed, no retry.
4. Version 0.114.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.114.0; `docs/sources.md`.

## Out of scope

Following any redirect, changing the site URL, another runner, and any request to the site from this change.

## Check

- `scripts/verify` exit 0.
- New tests (failing before this change): absolute, relative, query and fragment, userinfo and port, quotes, overlong,
  `javascript:`, `data:`, empty, blank, unparsable, missing and newline Locations; a redirect on `/robots.txt`, on a list
  page (with and without Location), on the longest detail path and on the phones page, asserted in both status files, `PhonesStatus` and the log.
