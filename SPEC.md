# SPEC: v0.105.0 `school_ideb`, INEP's per-school IDEB, downloaded live on the user's computer

Approved: Enzo 2026-12-09 (OpenBot card curitibai-school-ideb-live-2026-12-09, "Aprovar"). Covers: the live download,
the big-file path for the INEP URLs only, the TLS extra CA for `download.inep.gov.br` only (still needs the Security
Reviewer's approval of the exact head), gate 0 and the fallback.
**This change publishes nothing**: no workflow run, no tag, no merge. Built on main `59bfcaf` (v0.95.0), then merged
with main `7333a7a` (v0.98.0: `bus_route_between` transfers, `sus_medicines`, `city_statistics`), main `20b3aeb`
(v0.98.1: `city_statistics` municipal IDH and Panorama indicators) main `cc33470` (v0.100.0: six more
`city_facilities_search` types) main `a136633` (v0.103.0: more `city_facilities_search` types) and main `82398eb` (v0.104.0); 30 tools. Numbered 0.105.0 at Boss's request (0.103.0 and 0.104.0 land first) so the npm version never goes backwards.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`. Source: section 3.2 of the
approved batch spec (`SPEC-new-tools-batch.md`, 2026-12-09), with section 5 decision 4 and its evidence.

## Goal

Answer "Como foi a escola do meu filho no IDEB?" with INEP's own per-school results for Curitiba's public schools.

**Enzo, 2026-12-09:** "precisamos que ele seja baixado ao vivo por quem usar o nosso CuritibaAI e que baixa em pasta
temp para o usuario". His reason: the file can change from one edition to the next. This supersedes the bundled copy
built by a dev script ("Só no script, com cópia") and the first revision's "live is not possible", which held only for
the in-memory 8 MiB path.

**What live buys.** It catches a republished or corrected file (a changed Last-Modified or ETag downloads again). It
does not catch a new edition by itself: the URL and the columns carry the year. The tool probes the next edition by
HEAD on `..._escolas_<year+2>.zip`; that works while INEP keeps the naming pattern (gate 0 confirmed it for 2023). A new
column layout needs a small release.

**Licence.** Each user's computer downloads straight from INEP, so CuritibAI commits and packs no copy of INEP rows.
Values unchanged (a school name over 300 characters is cut, so the cache file always reads back), no computed score, attribution, sorted by name. Fine under CC BY (the dados.gov.br dataset) or CC
BY-ND (the gov.br site footer); decision 4 and the INEP e-mail no longer block this tool. Test and eval fixtures are
synthetic.

## Gate 0 (first step; `Status: blocked` if a stop number is hit)

Measured 2026-12-09 on this laptop (line about 38 Mbit/s to a reference host):

| Check | Result | Stop line |
|---|---|---|
| Plain Node `fetch` HEAD of both 2025 zips | `UNABLE_TO_VERIFY_LEAF_SIGNATURE` (TLS fails); with the extra CA: 200 | |
| anos iniciais zip | 112,185,922 bytes, Last-Modified Wed, 05 Aug 2026 20:14:35 GMT, ETag `"6afd242-658526b8980c0"`, `Accept-Ranges: bytes` | |
| anos finais zip | 80,112,586 bytes, Last-Modified Wed, 05 Aug 2026 20:14:34 GMT, ETag `"4c66bca-658526b7a3e80"`, `Accept-Ranges: bytes` | |
| Entries (each zip) | folder, `.ods`, `.xlsx`, md5 `.txt` (4 entries) | |
| Unpacked, anos iniciais | zip entries 112,654,190; xlsx 55,951,332, its `sheet1.xml` 367,362,133, `sharedStrings.xml` 3,448,922 | 600 MB |
| Unpacked, anos finais | zip entries 80,301,125; xlsx 38,492,355, its `sheet1.xml` 244,371,904 | 600 MB |
| Peak RSS, built server, anos iniciais | 210,223,104 to 242,401,280 bytes over three runs (`/usr/bin/time -l`; 285,589,504 before the xlsx went to disk instead of memory) | 300 MB |
| First call to `ready`, anos iniciais | 35-60 s through the server; worst download seen 194 s (curl, INEP sending 0.58 MB/s on a line that does about 4.8 MB/s to a reference host); filter alone about 3 s | 5 min at 50 Mbit/s |
| 2023 names | `/ideb/resultados/divulgacao_anos_iniciais_escolas_2023.zip` (102,211,467) and `..._anos_finais_escolas_2023.zip` (73,693,439): 200; the same names under `/ideb/`: 404 | |

## Changes

1. **`src/sources/inepCa.ts`**: INEP's public intermediate `CN=RNP ICPEdu GR46 OV TLS CA 2025` (PEM, AIA source URL,
   SHA-256 `E1:07:47:D4:DA:7B:AB:09:CB:A9:95:2F:01:9D:35:34:CB:9F:BA:07:0B:F1:3D:87:91:B1:69:9C:D2:FF:59:DD`, expiry
   2030-11-19), checked against its fingerprint, added to Node's default CA list for the INEP requests only. Never
   `rejectUnauthorized: false`, `NODE_TLS_REJECT_UNAUTHORIZED` or `-k`. A changed or expired intermediate answers
   `source_unavailable` with a note.
2. **`src/sources/ideb.ts`**: the big-file path, used only for `https://download.inep.gov.br/ideb/resultados/
   divulgacao_anos_(iniciais|finais)_escolas_<year>.zip`. `node:https`, same User-Agent, no redirect, 128 MiB cap per
   zip, 10 minute timeout, streamed to `os.tmpdir()/curitibai/ideb/` (created 0700; refused when it or its parent is a
   link, another user's or writable by others), files created exclusive and no-follow as `.part` then renamed, one
   download at a time behind a lock file (pid inside; a dead process's lock, or one older than 11 minutes per stage, is
   taken over). With `stage` omitted, a stage that fails is named in `note` and the other stage's rows are still returned. Cache: one JSON per
   stage, validated with zod on read (1 MiB cap). Revalidation by HEAD after 30 days (ETag, else Last-Modified); a 5xx
   keeps the cache with a note. Any failed refresh keeps the cache, records what failed and a retry time in the cache
   file (24 hours), and a newer edition this version cannot read is not downloaded again (with no cache, the known
   edition is used instead, with a note). A failed first download answers its error for 10 minutes, then is tried
   again.
   `MAX_RESPONSE_BYTES` stays 8 MiB and `fetchText` is unchanged. `ALLOWED_HOSTS` gains `download.inep.gov.br`
   (robots.txt 404).
3. **`src/sources/idebArchive.ts`**: the untrusted archive. Central directory read; ZIP64, multi-disk, encrypted and
   duplicate names refused; the xlsx entry and `xl/worksheets/sheet1.xml` / `xl/sharedStrings.xml` read by exact name,
   deflate only, inflated bytes counted against caps (xlsx 128 MiB, sheet 600,000,000, strings 32 MiB), CRC and size
   checked; entry names never used as paths. Sheet XML streamed row by row; any `<!DOCTYPE` or `<!ENTITY` refused; only
   the five XML entities and numeric references decoded. Columns found by INEP's names. Kept: `CO_MUNICIPIO` 4106902,
   `ID_ESCOLA`, `NO_ESCOLA`, `REDE`, `VL_OBSERVADO_*`, `VL_PROJECAO_*`.
4. **`src/tools/schoolIdeb.ts`**:
   - inputSchema: `query` (2-80), `inep_code` (8 digits), `stage` (`anos_iniciais` | `anos_finais`, both when
     omitted), `limit` (1-50, default 10).
   - outputSchema: the envelope with `data.status` (`ready` | `downloading`), `data.edition` (Int),
     `data.file_last_modified` (IsoDateTime, nullable), `data.total`, `data.schools` (`inep_code`, `name`, `network`,
     `stage`, `results` of `{year, ideb, target}`), `data.note`.
   - Description (262 characters): "IDEB results of Curitiba's public schools from INEP, per school: code, name,
     network, stage, observed IDEB per edition and INEP target (to 2021). Downloads INEP's file (80-112 MB) to the
     user's temp folder on first use. Sorted by name, never by score. Read-only."
   - Guards: `openWorldHint: true`; sorted by folded name, then stage, never by score; `target` null after 2021; INEP's
     non-numeric markers null with INEP's legend in `note`; attribution "INEP, Ideb resultados por escola; filtered to
     Curitiba by CuritibAI" with the link; a stale note when the edition is two or more years old.
   - First call, or a call while the download runs: answers at once with `status: "downloading"`, no rows, and the
     note "Baixando dados do INEP (<stage>, cerca de <MB> MB) para a pasta temporária do usuário; pergunte de novo em
     2-5 min." (measured: the 2025 anos iniciais file is 112 MB, not ~80 MB, so the wording uses the measured size).
5. **No-writes guard** (`test/no-writes.test.ts`): file writes and `node:https` allowed in `src/sources/ideb.ts` only,
   with the fs names pinned; no source may turn certificate checks off.
6. Version 0.105.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.105.0; README, `docs/tools.md`,
   `docs/sources.md`, `docs/licences.md`, `docs/privacy.md`; server instructions; smoke, contracts snapshot, output
   samples and citizen eval (q156, q157).

## Ceilings (none changed)

Measured on a rebuilt `dist` over stdio; main 0.104.0 (`82398eb`) before, this version after:

| Measure | Before | After | Ceiling |
|---|---|---|---|
| Descriptions sum (`MAX_DESCRIPTIONS_SUM`) | 8,886 | 9,150 | 9,600 |
| name + description + inputSchema (ADR 0005) | 36,416 | 37,257 | 50,000 |
| Whole tools/list (ADR 0005) | 121,656 | 124,025 | 160,000 |
| Packed (`MAX_PACKED_BYTES`) | 195,374 | 210,539 | 252,000 |

## Fallback (not taken; Enzo's decision)

If Enzo or the Security Reviewer refuses the extra CA, or gate 0 had failed: the bundled copy built by the script, plus
the INEP e-mail for the licence.

## Reviews

Change Reviewer and Security Reviewer, on the exact head. Security covers the TLS extra CA, the archive handling and
the temp-folder writes.

## Out of scope

`fuel_prices` (decision 2(A) stays deferred; its transport is not folded in), any other source on the big-file path,
the `.ods` entry, SAEB scores and approval rates, any computed score or ranking, any change to a ceiling.

## Check

- `scripts/verify` exit 0.
- End-to-end, against the real host: `school_ideb {stage: "anos_iniciais", limit: 1}` twice: the first answers
  `downloading`; the second `ready` with `data.total` 247 and `stage: "anos_iniciais"`; afterwards the zip is gone and
  the JSON cache is under 200 KB.
