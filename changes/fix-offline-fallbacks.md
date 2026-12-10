# Offline answers keep the official channel and the emergency numbers

## Changelog

With the guides file unavailable and no local Carta copy, `city_service_guide` for a guide kept in
`guides/guides.json` (such as `agenda_online`) now answers `source_unavailable` with the Central 156 (phone 156 and
its site) and the Prefeitura's service list, instead of `invalid_argument` pointing to `city_services_search`, which
needs the same copy. `useful_phones` now starts every error of a missing, refused, limited or invalid phones copy with SAMU
192, Bombeiros 193, Polícia Militar 190, CVV 188 and Defesa Civil 199.

## Goal

When remote data or the guides file is unavailable, a citizen still gets the official channel and, for danger, the
emergency number: never a dead end or only developer instructions.

## Changes

`cityServiceGuideResult` returns `source_unavailable` with the 156 channel and an allowlisted official link (the one
matched service's page, else the service list), and names `city_services_search` only when a Carta copy was read.
`useful_phones` puts the emergency numbers first in every error of reading its copy; `failFrom` takes an optional
`lead` that starts the message. `docs/tools.md` lists the new error and text.
`test/prSize.test.ts`: the two git CLI tests get a 30 s timeout (5,351 ms seen under local load, and the rename test timed out at 5 s).

## Out of scope

A shared emergency-number table for every tool (a follow-up). `carta_id` with `open_step` and no Carta copy (does not
depend on the guides file; unchanged). ADR 0019 is unchanged: a stub with the file unavailable
still refuses `open_step` and the generated guide still answers when one Carta service matches. A local phones copy dated in the future also leads with the numbers.

## Check

`test/remoteGuides.test.ts` (`agenda_online` with remote reading off and no data folder, with and without `open_step`:
`source_unavailable`, phone 156, every URL passes `allowedUrl`, no `city_services_search`) and
`test/usefulPhones.test.ts` (remote reading off, HTTP 404, 429 and 403, fetch failing, invalid JSON and wrong shape:
the message starts with the five emergency numbers); `scripts/verify`.
