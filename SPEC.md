# SPEC: v0.90.0 Flood and landslide susceptibility at a point

Approved: task brief from Boss (routine run under Enzo's standing go-ahead of 2026-11-25, "continua até pelo menos a 0.60"), not reviewed by Enzo
Continued 2026-12-01 on a task brief that relays Enzo's order "review dele dai faz o merge" for this change (written as
0.54.0, commit ef44be8, paused on a package-size overflow and the SGB licence question): ported onto main (0.89.0) and
renumbered to 0.90.0; both questions decided below.
**This change publishes nothing**: no workflow run, no tag, no merge.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Phase B of [docs/roadmap-1.0.md](docs/roadmap-1.0.md): answer "A minha rua no Cajuru tem risco de alagamento?" with the
flood and landslide susceptibility class of the Serviço Geológico do Brasil maps at a point. It is a susceptibility map,
not an official risk-area designation and not a technical report: the answer never says "área de risco", says "não é
laudo; em emergência, Defesa Civil 199", and points to `weather_alerts` for current warnings.

## Source (read 2026-11-26 UTC, licence rechecked 2026-12-01 UTC)

IPPUC GeoCuritiba, `Publico_Interno_GeoCuritiba_BaseTematica/MapServer` layers 47 "Suscetibilidade à Inundação" (2,088
polygons) and 48 "Suscetibilidade a Movimentos de Massa" (50), group "Cartas de Suscetibilidade - Serv. Geológico do
Brasil", Curitiba only. robots.txt 404. No new server host, no new link. Details:
[docs/sources.md](docs/sources.md#place_at_point-part-risk-sgb-susceptibility-maps-via-ippuc-geocuritiba-since-0900).

**Licence decision: no licence found, nothing found forbids reuse (RIGeo's terms body is unread), so ADR 0001 applies as written.**

- RIGeo (SGB's repository) marks the Curitiba map (IPT, 2015) `dc.rights` "open": an access flag, no licence URI.
- The item's `LICENSE` bundle is DSpace's unedited sample deposit text (depositor to repository), silent on reuse.
- SGB's "Dados Abertos" page (2026-12-01): "O Serviço Geológico do Brasil - SGB, por não estar no escopo definido pelo
  Decreto nº 8.777/2016, não possui Plano de Dados Abertos (PDA)." The site footer: "© Copyright 2024 SGB. Todos os
  direitos reservados."
- RIGeo's terms page is client-rendered and its body was not read; the map PDF was not downloaded.
- So: facts only (class, year), SGB, IPT and IPPUC cited, `license_note` "No licence found; facts only; IPPUC, SGB and
  IPT cited.", no copied text, no data file, no SGB link. If SGB's terms are later found to forbid reuse, the part is
  removed (ADR 0001: removal on request).

What the read showed and how this version handles it:

- Layer 48 has no `ano`, `fonte` or `executor`: it is asked for `classe` only and its `map_year` is null.
- Layer 47 says `ano` 2019 (execution "IPT (2014)", RIGeo citation 2015): the layer's year is returned as published.
- Layer 48 spells "Media" without the accent: returned as "Média".
- `geometriaaproximada` is 0 on every record: not returned; "approximate boundaries" comes from the 1:25,000 scale.

## Changes

1. **Layers** `flood_susceptibility` (47, `classe,ano`) and `mass_movement` (48, `classe`) in `POINT_LAYERS`
   (`src/sources/geocuritiba.ts`): same point query, host gate, cache and fail-closed parser as the other areas.
2. **Part `risk`** in `place_at_point` (`src/tools/placeAtPoint.ts`), only when in `include` (the default stays
   `place`, `service_areas`, `census`: two more gated requests would slow every cold call). The bairro layer decides
   `inside_curitiba`; outside, neither map is asked and both lists are null. `flood` and `mass_movement`: distinct
   `{class, map_year}`, at most 3; `[]` = none mapped (the note says "not no risk"); null = not read (`partial`). A risk part whose maps are both unread rejects like any part (an error when alone).
3. **Notes**: "suscetibilidade (carta do Serviço Geológico do Brasil, <ano>)", 1:25,000, approximate boundaries, not an
   official risk area, "não é laudo; em emergência, Defesa Civil 199", `weather_alerts`, no licence found, facts only,
   SGB, IPT and IPPUC cited. `source` credits SGB/CPRM, IPT and IPPUC/GeoCuritiba. The call's `license_note` cites SGB
   and IPT when `risk` is answered.
4. **Contract**: `include` enum and description, `data.risk`, tool description (at most 400 characters; the sum stays
   at most 9,600). Snapshot regenerated with `npm run contracts:update`; only `place_at_point` changed.
5. **Eval**: q145 "A minha rua no Cajuru tem risco de alagamento?" → `place_at_point` `{lat: -25.4517, lon: -49.2158,
   include: ["risk"]}`, expecting `data.risk.flood`; synthetic layers in `test/eval/world.ts`.
6. **Docs and version**: README, docs/tools.md, docs/sources.md, docs/licences.md, docs/roadmap-1.0.md, CHANGELOG
   0.90.0, version 0.90.0 in `package.json`, `package-lock.json`, `server.json`. The Curitiba App table is unchanged.
7. **Package size**: no trimming needed on main. `MAX_PACKED_BYTES` stays 252,000 (not raised); packed size before and
   after is in the PR body.

## Out of scope

Official risk areas (Defesa Civil), any laudo, live flood alerts (stay in `weather_alerts`), the `fonte` and `projeto`
sentences, the maps of other cities, any new host or link, any SGB data file.

## Check

- `npx vitest run test/placeFacade.test.ts test/contracts.test.ts test/eval`: `include: ["risk"]` asks bairro, 47, 48
  in that order; classes and year as published, "Media" accented; the note has the wording above and never "área de
  risco"; `license_note` cites SGB and IPT; empty polygons give `[]` and "not no risk"; outside Curitiba asks only the
  bairro layer and gives null; a failed flood layer (the host gate then cuts the landslide one) is `source_unavailable` when `risk` is alone and a null part with `partial` when other parts answered; a failed landslide layer alone keeps the flood classes, `mass_movement` null and `partial`; the default call does not ask the maps; q145
  answered; descriptions ≤ 400 each and ≤ 9,600 in total.
- `node scripts/eval-summary.mjs`: `answered 141 / 145`.
- `scripts/verify` exits 0 on the PR head; packed size under `MAX_PACKED_BYTES`.
