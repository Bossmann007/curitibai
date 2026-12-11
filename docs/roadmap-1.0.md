# Roadmap to 1.0

The owner's rule (2026-11-24): 1.0 comes only when CuritibAI is better than the Curitiba App, with every service of the
Prefeitura and more, useful to the citizen and about the city of Curitiba. This page turns that rule into a gate that
a script can count. CuritibAI stays read-only: where a service needs a login, a payment or a registration, "covered"
means a guide with the official link, and the citizen acts ([ADR 0010](adr/0010-service-guides-consent-at-every-step.md)).

## The 1.0 gate

1.0 is released only when all of these hold:

1. **Every gated Curitiba App row is covered.** Each row of the table in
   [Compared with the Curitiba App](tools.md#compared-with-the-curitiba-app) has the status ✓ (a data tool answers it)
   or "guide + official link, citizen acts" (`city_service_guide`, for a service that needs a login, and, since the
   owner's decision of 2026-12-09 ([ADR 0015](adr/0015-realtime-buses-guide-to-itibus.md)), for an official live page
   that needs no login but has no open feed or terms for third-party reuse: the citizen acts on the official page, as in
   ADR 0010). A row marked `partial` or `—` is not covered. A data tool counts (✓) only when it works on a plain `npx`
   install with no extra data file (the owner's rule of 2026-12-10): a row whose tools need a file the user downloads is
   `partial`. A row can also leave the table only when the app no longer offers it, with the
   source that says so. A row can leave the count, and stay in the table, in one narrow case: it is how the app
   works, not a service of the city, and it is marked `out of scope`. Today that is one row, the AI assistant,
   by Enzo's decision of 2026-12-08: CuritibAI is an MCP server that gives tools to the assistant the user picks, so
   that row can never be data or a guide. A row that is a service, or is only hard to cover, never qualifies; the
   scoreboard's test fails if any other row is marked `out of scope`.
2. **Every Carta de Serviços service is reachable.** Each service of the Prefeitura's Carta de Serviços is either
   answered by a data tool or covered by a `city_service_guide` guide with its official link. `city_services_search`
   finding the service page is not enough on its own.
3. **The extras stay.** The rows marked "extra" in the same table (weather, procurement, Detran-PR, tax reform, city
   facilities, rivers, voting places, census, holidays and others) keep working at 1.0.
4. **Useful to the citizen first.** Uncovered services are worked on in order of usefulness to a person who lives in
   or visits Curitiba, not in order of how many services a category has. The score, from the words of the service
   title and its category:
   - **3, everyday need:** health, transport, school, taxes and documents, social assistance, safety, waste and
     utilities (for example vacina, ônibus, escola, IPTU, certidão, CRAS, Guarda Municipal, coleta de lixo, poda).
   - **2, other:** everything not in the two other groups.
   - **1, business-only or internal:** services for companies, suppliers or city staff (for example empresa,
     fornecedor, servidor, licitação, credenciamento). A business word wins over an everyday one.

   The word lists are `EVERYDAY_WORDS` and `BUSINESS_WORDS` in `scripts/coverage-report.mjs`.
5. **Curitiba only.** In scope are services and data of the city of Curitiba: the Prefeitura's own, plus state or
   federal services delivered in Curitiba (for example the Detran-PR units in the city, INMET's forecast for Curitiba,
   PNCP notices of Curitiba bodies). A tool or guide that is generic for any city, or that serves another city, does
   not count toward the gate.

## The scoreboard

```sh
CURITIBAI_DATA_DIR=/path/to/your/data node scripts/coverage-report.mjs
# or: node scripts/coverage-report.mjs --carta /path/to/carta-servicos.json [--tools docs/tools.md] [--skips guides/skip-reasons.json]
```

A dev script, not in the package; it reads and never writes or fetches. It prints:

- **Part (a):** the Curitiba App rows by status (data, guide, partial, none, out of scope, extras), how many gated
  rows are covered and which are not. A row with the status `out of scope` (since v0.91.0; the exact words, nothing
  after them) is listed by name, in the terminal and in the JSON summary (`out_of_scope`), and is not counted in
  `gated` or in `covered_pct`; `covered_pct_all_rows` is the same count over every row but the extras, and `rows` still
  counts those.
- **Part (b)**, only when your local Carta copy exists (the same `carta-servicos.json` that `city_services_search`
  reads, [Local data files](local-data.md)): each service classed data, guide or none, with counts and percentages
  per category (since v0.37.0 also `guide_generated` and `reachable_without_generated_pct`), the uncovered count per
  usefulness score, the 30 most useful uncovered services and the 30 most useful services only the generated guide
  reaches (the unreviewed ones: see skip reasons below). Those titles go
  to the terminal only.
- **A JSON summary** with numbers per category (category labels, counts and percentages, no service title), safe to
  paste in a pull request.

How a service is classed, from the words of its title (accents and case ignored, whole words):

- **guide:** the title has the words of one of `city_service_guide`'s Carta queries (the same match the tool uses;
  a test keeps the script's copy equal to the tool's), or, since v0.37.0, the service's `url` is a Carta service page
  that the generated guide reaches (`city_service_guide` with `carta_id`, [ADR 0012](adr/0012-generated-carta-guides.md);
  the same URL pattern as the tool, kept equal by a test). The second kind is also counted as `guide_generated`, in
  total and per category, with `reachable_without_generated_pct` beside `reachable_pct`; the terminal lists the 30
  most useful services reached only by the generated guide (candidates for a hand-written guide, titles terminal only).
- **data:** the title matches one of the script's narrow rules (for example "vacina", "feira", "linhas de ônibus",
  "feriado") and has no word that asks the citizen to act (matrícula, inscrição, solicitação, agendamento, emissão,
  licença, segunda via and similar).
- **none:** anything else (with a valid copy, only an item whose `url` is not a Carta service page).

A service only the generated guide reaches may carry a written reason for not getting a hand-written guide, in
`guides/skip-reasons.json` (`{"skips": [{id, reason, note}]}`): `id` is the number its Carta page URL ends with (the
`carta_id` the tool takes; no title is committed), `reason` is `source_conflict` (the Carta text and its link
disagree) or `no_primary_source` (no primary source to cite), `note` is a short English fact. The file is not in the
package and changes no tool output. The summary adds `generated_only_skipped`, `generated_only_unreviewed` (generated
only minus skipped: the number the exit condition wants at 0) and `skip_stale`: entries whose id is not in the copy or
whose service now has a hand-written guide or a tool. A stale entry counts nowhere else, so it never hides an unreviewed
service; its id and title print in the terminal only. An invalid skip file (unknown reason, duplicate id, extra key)
exits 2. Which services get a reason is the owner's decision.

The rules err toward none: the scoreboard can understate coverage, never overstate it. Since v0.37.0 every service of a
valid copy is at least a generated guide, so reachable reads 100%; `reachable_without_generated_pct` is the number to
watch for hand-written coverage. A service wrongly counted as
none is fixed by adding a rule and a test, not by changing the gate.

The catalog itself is never committed (`scripts/check-no-catalog`); this page and the pull requests carry only
numbers per category. Exit code: 0 when the report is printed (an open gate is not an error), 2 when an input cannot be
read (a `--carta` file that does not exist included; only the `CURITIBAI_DATA_DIR` copy may be absent) or the table
has a status the script does not know.

## The citizen contract evaluation

A bank of realistic questions (`test/eval/citizen-questions.json`, since v0.36.0) checks that the tools a Curitiba
citizen needs exist, take the arguments a question implies and answer in the shape expected. It is a contract
evaluation: it checks the tool contract and the routing, not that an answer is correct, and its counts are not an
accuracy or quality score. About 220 questions in Brazilian Portuguese, invented, with no personal data and places
named only by public landmarks. Each names the tool that should answer it, the arguments, and the answer expected:

- `status`: `ok` (the tool's answer list is non-empty), `not_found` (it is empty), `outside_curitiba` (the place is
  not in Curitiba), `guide` (a `city_service_guide` answer) or `error` with its code;
- `fields`: paths that must be present and non-empty; `link`: the path of the source or official link (`source_url`
  unless given; `null` for `local_csv_summary`, which reads a local file and has none);
- `values`: for 21 questions over 19 tools, a path and the exact value the fixture holds there (a stop name,
  a time, an address, a phone number; never a value read from `src/`), so a tool that returns another value fails the question;
- for a guide, at least one step that needs consent, each such step with its consent text, and an official link.

Free text is never compared, and a value is pinned only for a fixture of this repository: bundled data (the Detran
calendar, the SUS list, the guides) can change on a refresh. `test/eval/citizenEval.test.ts` runs every question
offline in `scripts/verify` (synthetic fixtures, one fixed clock, every request stubbed): the tool exists, the
arguments pass its input schema with no unknown key, and the answer has the shape and the values. A question no tool
answers yet has `tool: null` and a `gap` label
(`other_city` today; a Curitiba App row not covered gets its own label, such as
`realtime_bus` until v0.120.0, `le_digital` and `estar` until v0.38.0, `defesa_civil` until v0.39.0, `cultural_spaces` until v0.40.0, `route_planning` until v0.41.0, `vale_creche` until v0.42.0, `useful_phones` until v0.43.0); gaps are counted, not failed. A question tagged
`outside_curitiba` to a tool with no city check of its own (a bus stop or a feira near a point in São Paulo) expects
`not_found`; `place_at_point` refuses such a point and expects `outside_curitiba`. `node scripts/eval-summary.mjs` prints the one-line count
that `scripts/verify` shows: questions mapped to a tool, not questions answered correctly. Closing a gap means a tool,
its fixture and the question moved from `tool: null` to that tool in the same pull request.

The entries of "Where it stands" below, written before this name, say "the citizen eval answers N of M questions": read
that as "N of M questions are mapped to a tool whose contract holds".

## Where it stands

At v0.35.0, part (a) from this repository: 18 Curitiba App rows, 11 covered (6 data, 5 guide); not covered: AI
assistant, useful phones and cultural spaces (partial); Curitiba Lê Digital, Defesa Civil alerts, EstaR and real-time
buses (none). Part (b) depends on each owner's local Carta copy; run the scoreboard for the current numbers.
At v0.36.0 the citizen eval answers 99 of 114 questions; 15 are gaps (Lê Digital, Defesa Civil alerts, EstaR and
real-time buses 2 each, cultural spaces 2, useful phones 1, route planning 1, Vale Creche 1, other cities 2).
At v0.37.0 (phase C) every service of a valid Carta copy is reachable through `city_service_guide`: a hand-written
guide, or the guide generated from the copy (`carta_id`). The citizen eval answers 104 of 119 questions (5 new
questions on generated guides); the 15 gaps are unchanged.
At v0.38.0 (phase B) Curitiba Lê Digital and EstaR have hand-written guides (`le_digital`, `estar`): 18 Curitiba App
rows, 13 covered (6 data, 7 guide). The citizen eval answers 108 of 119 questions; 11 are gaps (Defesa Civil alerts,
real-time buses and cultural spaces 2 each, other cities 2, useful phones 1, route planning 1, Vale Creche 1).
At v0.39.0 (phase B) Defesa Civil alerts are covered: `weather_alerts` (INMET) for the active warnings and the
`defesa_civil` guide for receiving alerts on the phone: 18 Curitiba App rows, 14 covered (6 data, 8 guide). The
citizen eval answers 110 of 119 questions; 9 are gaps (real-time buses and cultural spaces 2 each, other cities 2,
useful phones 1, route planning 1, Vale Creche 1).
At v0.40.0 (phase B) cultural spaces and attractions are covered by data: `city_facilities_search` `ponto turistico`
lists the Linha Turismo's 25 stops (bundled), each pointing to its IPPUC record. Useful phones stays partial: no
readable public source gives the Ouvidoria-Geral's phone. 18 Curitiba App rows, 15 covered (7 data, 8 guide). The
citizen eval answers 112 of 119 questions; 7 are gaps (real-time buses 2, other cities 2, useful phones 1, route
planning 1, Vale Creche 1).
At v0.41.0 (phase B) route planning is covered for direct lines: `bus_route_between` lists the URBS lines whose
itinerary passes a stop near the origin before a stop near the destination (no transfers, not real-time; ADR 0013).
The Curitiba App rows are unchanged (18, 15 covered). The citizen eval answers 114 of 120 questions (q111 moved from the gap, q120 asks the way back); 6 are gaps
(real-time buses 2, other cities 2, useful phones 1, Vale Creche 1).
At v0.42.0 (phase B) the Vale-Creche question has a hand-written guide in `city_service_guide` (`vale_creche`),
written from Lei municipal 16.492/2025: who the law is for, that the SME decides, the law and the Educação portal; no
value and no promise, since whether the program is open in 2026 was not verified. The Curitiba App rows are unchanged
(18, 15 covered). The citizen eval answers 116 of 121 questions (q112 moved from the gap, q121 asks it for a child of
2); 5 are gaps (real-time buses 2, other cities 2, useful phones 1).
At v0.43.0 (phase B) the Ouvidoria questions have a hand-written guide in `city_service_guide` (`ouvidoria`), written
from the CGM's "Ouvidoria da CGM – Guia de uso" (2024): that guide publishes no phone for the Ouvidoria, so the answer
is its channels (the Portal Curitiba Ouve, the CGM e-mail, a Central 156 protocol for the identified form), and no
number is given as the Ouvidoria's. The Useful phones row becomes "guide + official link, citizen acts": 18 Curitiba
App rows, 16 covered (7 data, 9 guide). The citizen eval answers 117 of 121 questions (q110 moved from the gap; q072,
already answered by `useful_phones` with nothing found, now asks the guide); 4 are gaps (real-time buses 2, other
cities 2).
At v0.44.0 (phase B) municipal health units have their hours: `city_facilities_search` `unidade de saude` reads
IPPUC's layer 134 (109 units, hours as published, to check before going); `health_units_search` (CNES) has no hours
and points to it. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval answers 118 of 122 questions;
4 are gaps (real-time buses 2, other cities 2).

At v0.45.0 (phase B) UPAs and public hospitals have their 24-hour flag, hours and phone: `city_facilities_search`
`upa`, `hospital publico` and `estabilizacao psiquiatrica` read IPPUC's layers 130, 129 and 131 (9, 10 and 1 records),
and every answer says to call 192 (SAMU) or 193 in an emergency: the tool lists places, it does not triage. 18
Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval answers 119 of 123 questions; 4 are gaps (real-time
buses 2, other cities 2).

At v0.46.0 (phase B) CAPS and specialty centres have their hours: `city_facilities_search` `caps`, `centro de
especialidades medicas` and `centro de especialidades odontologicas` read IPPUC's layers 135, 132 and 133 (13, 10 and 2
records); the CAPS and psychiatric stabilisation answers give 192 or 193 and then CVV 188, and the specialty answers
say to ask the health unit about a referral. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval
answers 120 of 124 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.47.0 (phase B) `city_facilities_search` `vigilancia sanitaria`, `zoonoses` and `hospital veterinario` read
IPPUC's layers 167, 136 and 112 (10, 1 and 1 records), with hours as published. The veterinary hospital's layer has
its address only, so the answer says where it is and that how it works is not published (ask the 156). 18 Curitiba
App rows, 16 covered (7 data, 9 guide). The citizen eval answers 121 of 125 questions; 4 are gaps (real-time buses 2,
other cities 2).

At v0.48.0 (phase B) `city_facilities_search` `modulo da guarda` and `nucleo da guarda` read IPPUC's layers 139 and
138 (40 and 10 records), with hours as published and, for the núcleos, the bairros each covers; every answer starts
with 153 (Guarda Municipal) or 190 (Polícia Militar) and says the tool does not dispatch help. 18 Curitiba App rows, 16
covered (7 data, 9 guide). The citizen eval answers 122 of 126 questions; 4 are gaps (real-time buses 2, other
cities 2).

At v0.49.0 (phase B) `city_facilities_search` `delegacia`, `policia federal`, `policia rodoviaria federal` and
`policia cientifica` read IPPUC's layers 143, 146, 147 and 145 (49, 1, 1 and 3 records), with hours as published;
every answer starts with 190 (Polícia Militar), 197 (Polícia Civil) or 191 (Polícia Rodoviária Federal) and says the
tool does not file police reports. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval answers 123 of
127 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.50.0 (phase B) `city_facilities_search` `instituto de identificacao` (aliases `rg`, `carteira de identidade`)
reads IPPUC's layer 168 (12 records), with days, hours and the appointment line as published; the note says
appointments are booked through the Paraná state Instituto de Identificação's channels (not linked) and that a record
with no appointment line does not mean none is needed. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen
eval answers 124 of 128 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.51.0 (phase B) `city_facilities_search` `cartorio de registro civil` (alias `registro civil`), `junta militar`,
`defensoria publica` and `forum` read IPPUC's layers 99, 21, 105 and 106 (4, 3, 14 and 9 records), hours as
published; the registry note says the list is what the layer publishes, not necessarily every office, and that prices,
deadlines and which office holds a record are not in it; the registry offices' trade-name line (a surname) is replaced by a
visible marker, and long bairro lists are split, not cut. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval
answers 125 of 129 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.52.0 (phase B) `city_facilities_search` `creas`, `centro pop`, `central de encaminhamento social`, `centro de
atividades para idosos`, `centro de referencia da mulher` and `centro de referencia afro` read IPPUC's layers 38, 40,
39, 36, 108 and 109 (10, 3, 1, 5, 2 and 1 records), hours as published; the CREAS note says which bairros a unit serves
is not in the layer. Shelters and transit houses (layers 45, 46 and 164) are never types, and a line that mentions one
is replaced by a marker; a women's centre whose address is not marked public returns only its name and institutional
phones, and that type's note leads with 190 and 180. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen
eval answers 126 of 130 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.53.0 (phase B) `city_facilities_search` `escola municipal`, `cmei`, `cmaee` and `cei contratado` read IPPUC's
layers 80, 78, 81 and 79 (188, 241, 13 and 180 records), hours and landlines as published; escolas rarely publish hours.
A contracted CEI's maintainer line (sometimes a person's name) is replaced by a marker, and its note says the listing does
not confirm Vale-Creche accreditation. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval answers 127
of 131 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.54.0 (phase B) the `cei contratado` maintainer filter also hides "Mantida pela/pelo", "MEI", "Responsável" and
"Diretora" lines, a bare label without ":" and a name split over lines; nothing is un-hidden. The citizen eval answers
127 of 131 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.55.0 (phase B) the `cei contratado` filter keeps Av., Fone, Período, Vagas and Berçário lines after a
hidden maintainer line visible, and matches short service words (rua, av, fone, vagas) as whole words. The citizen eval answers 127 of 131 questions;
4 are gaps (real-time buses 2, other cities 2).

At v0.56.0 the package is smaller with the same behaviour: the build drops source comments (packed 251,583 to
211,163 bytes) and keeps the ODbL notice of the OSM extract. The citizen eval answers 127 of 131 questions; 4 are
gaps (real-time buses 2, other cities 2).

At v0.57.0 (phase B) `place_at_point` `areas: "registry"` names the circunscrição imobiliária (registro de imóveis)
and the registro civil serviço whose area covers a point, with the legal basis as published (IPPUC's thematic layers
15 and 16); not the office's address and not a certidão. The citizen eval answers 128 of 132 questions; 4 are gaps
(real-time buses 2, other cities 2).

At v0.58.0 (phase B) `city_facilities_search` `rodoviaria` (alias `rodoferroviaria`), `ferroviaria` and
`administracao regional` read IPPUC's urban-equipment layers 159, 160 and 15 (1, 1 and 10 records), address, hours and
landlines as published; the notes say the terminal's hours are not departures and that no departure time, platform,
fare or ticket is given. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval answers 129 of 133
questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.59.0 (phase B) `city_facilities_search` `cohab` reads IPPUC's urban-equipment layer 29 (9 COHAB-CT agencies),
address, hours and contacts as published; toll-free 0800 numbers are kept in `phones` for every type; the notes say
the tool does not book and that the applicant queue is not in it. A line naming who is in charge is hidden in the
`administracao regional` and `cohab` hours. 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval
answers 130 of 134 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.60.0 (phase B) `city_facilities_search` reads IPPUC's urban-equipment layers 7 (`mesa solidaria`, 4 places),
9 (`horta comunitaria`, only its 56 community gardens; school and institutional gardens, some in shelters, are never
listed), 10 (`fazenda urbana`, 3) and 1 (`nucleo de seguranca alimentar`, 10), address, hours and contacts as
published; a Mesa Solidária's WhatsApp landline is kept, and the notes say some places only cook and that the gardens
publish no phone or hours. The office person-line filter gains more roles and no longer hides a CEI's hours after a
"Responsável …:" line (v0.59 review). 18 Curitiba App rows, 16 covered (7 data, 9 guide). The citizen eval answers
131 of 135 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.60.1 the facility source is simpler with no change in behaviour: one record builder and one options argument
replace the copied literals in `src/sources/geocuritiba.ts` (301 lines removed, 155 added). The citizen eval still
answers 131 of 135 questions.

At v0.61.0 the community-garden filter also hides who cares for or coordinates a garden ("Quem cuida:",
"Coordenada por", "Dona Maria cuida da horta") and keeps the bairro, pomar and cultivo labels and "Contato pelo
e-mail da secretaria". The citizen eval still answers 131 of 135 questions.

At v0.62.0 the text key and the line filter are simpler with no change in behaviour: one `foldKey()` replaces five
copies, and a type's `nameLines` flag replaces a check on which filter function it uses (source: 56 lines removed, 57
added). The citizen eval still answers 131 of 135 questions.

At v0.63.0 the community-garden filter is an allowlist: a line is shown only when it is a known public kind (a public
label, an hours line, the body that keeps the garden, the programme, a partner, the secretariat e-mail line) and names
no one, so a lower-case name is hidden and the hours after the secretariat e-mail line stay. Social-assistance types
carry an explicit `shelter` flag. The citizen eval still answers 131 of 135 questions.

At v0.64.0 (phase B) `city_facilities_search` `sine`, `agencia do trabalhador`, `liceu de oficios` and `inss` read
IPPUC's urban-equipment layers 150, 151, 149 and 152 (12 SINE units, the state Agência do Trabalhador, 16 Liceus de
Ofícios, 4 INSS agencies), address, hours and public contacts as published; the notes say vacancies, courses and
INSS benefits are not in this tool and name Meu INSS and the 135 as text. 18 Curitiba App rows, 16 covered (7 data, 9
guide). The citizen eval answers 132 of 136 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.65.0 (phase B) `place_at_point` part `place` has a `pgv` field: the IPTU Planta Genérica de Valores 2025
micro-region of a point (fiscal zone, micro-bairro and micro-region codes as published, IPPUC's PGV layer 0); never a
land or property value (`vukt` is not read) and never a lot. The citizen eval answers 133 of 137 questions; 4 are gaps
(real-time buses 2, other cities 2).

At v0.66.0 (phase B) `place_at_point` `service_areas` has `areas: "civic"`: the TRE-PR electoral zone whose area
contains a point (IPPUC's thematic layer 13, 10 zones), with its counts of voting places and sections as published;
never the number of voters, and not a given voter's own zone. The citizen eval answers 134 of 138 questions; 4 are
gaps (real-time buses 2, other cities 2).

At v0.67.0 (phase B) `city_facilities_search` `casa da leitura`, `bondinho da leitura`, `auditorio`, `circo` and
`clube de xadrez` read IPPUC's urban-equipment layers 61, 60, 52, 57 and 58 (17 Casas da Leitura, the Bondinho da
Leitura, 26 auditoriums of every owner, 2 circus spaces, 1 chess club), hours as published; no e-mail is returned for
auditoriums and the chess club. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 135 of
139 questions; 4 are gaps (real-time buses 2, other cities 2).

At v0.69.0 (phase B) the `city_service_guide` `ouvidoria` guide answers "Posso reclamar na Ouvidoria sem me
identificar?": e-mail is not an anonymous channel; for denúncias the anonymous form is on the Portal Curitiba Ouve
(not verified for a plain reclamação), and the registration that site asks today was not verified. No new source or host. The Curitiba App rows are
unchanged (18, 16 covered). The citizen eval answers 136 of 140 questions (q141; q140 is left to v0.68.0, PR #83); 4
are gaps (real-time buses 2, other cities 2).

At v0.70.0 (phase B) the `city_facilities_search` work types (`sine`, `agencia do trabalhador`, `liceu de oficios`,
`inss`) also hide a line with a teacher, instructor, attendant or contact word, and the `horta comunitaria` allowlist
keeps a "Parceria com" or "Programa" line only when an entity word follows; this answers "Onde fica o SINE do
Pinheirinho? (sem expor nome de pessoa)". No new source or host. The Curitiba App rows are unchanged (18, 16 covered).
The citizen eval answers 137 of 141 questions (q142; q140 is left to v0.68.0, PR #83); 4 are gaps (real-time buses 2,
other cities 2).

At v0.71.0 (phase B) `place_at_point` `place.pgv` reads the micro-bairro and micro-region codes whether the PGV layer
publishes them as a number or as text (a blank is never the code 0); this answers "Qual a microrregião do IPTU na Rua
XV de Novembro, 1000?" at a point on that street. No new source or host. The Curitiba App rows are unchanged (18, 16
covered). The citizen eval answers 138 of 142 questions (q143; q140 is left to v0.68.0, PR #83); 4 are gaps
(real-time buses 2, other cities 2).

At v0.72.0 (phase B) the `city_facilities_search` work types also hide a name after "Atendimento:", the roles docente,
facilitador/a, técnico/a and agente and "Contato pela/via <nome>", while "Contato: 3350-0000" and the hours after it
stay; the `horta comunitaria` allowlist checks a partner or programme later in the line too. This answers "Onde fica o
Liceu de Ofícios mais perto do Portão? (sem expor nome de pessoa)". No new source or host. The Curitiba App rows are
unchanged (18, 16 covered). The citizen eval answers 139 of 143 questions (q144; q140 is left to v0.68.0, PR #83); 4
are gaps (real-time buses 2, other cities 2).

At v0.73.0 (phase B) the `place_at_point` service areas build their answer through one helper that fills the lists of
the other groups with null (no output change), and a PGV micro-bairro published as text drops a trailing ".0" ("12.0"
is "12"). No new question, source or host. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval
answers 139 of 143 questions (q140 is left to v0.68.0, PR #83); 4 are gaps (real-time buses 2, other cities 2).

At v0.74.0 (phase B) the e-mail filter of `city_facilities_search` also hides a city address shaped like a person's
name with a one-letter first word, digits after a name word or "-" between the words; the unit words still
keep an address (no real address newly hidden when checked on 2026-11-27). No new question, source or host. The
Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 139 of 143 questions (q140 is left to
v0.68.0, PR #83); 4 are gaps (real-time buses 2, other cities 2).

At v0.75.0 (phase B) the `city_service_guide` `ouvidoria` guide says the anonymous denúncia is registered (not
"investigated"), gets no answer or follow-up and is outside the 30 days, hedges the anonymous form in step 5 as the
2024 guide's, and adds the project's own warning that what the citizen writes or attaches can identify them. No new
question, source or host. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 139 of 143
questions (q140 is left to v0.68.0, PR #83); 4 are gaps (real-time buses 2, other cities 2).

At v0.76.0 (phase B) the `city_facilities_search` person-name filter moves to its own module (`src/sources/nameFilter.ts`,
a pure move first), the work types keep a service value after "Atendimento:" ("por ordem de chegada", "gratuito")
and hide a name after a channel word or "falar com" and after palestrante, assistente social or psicólogo/a, and the
community gardens hide a name after "e/com/da" in a partner or programme phrase. The five layers it reads, re-read on
2026-11-27, show the same hours before and after. No new question, source or host. The Curitiba App rows are unchanged
(18, 16 covered). The citizen eval answers 139 of 143 questions (q140 is left to v0.68.0, PR #83); 4 are gaps
(real-time buses 2, other cities 2).

At v0.77.0 (phase B) the `place_at_point` PGV `microbairro` description gives the form the tool returns ("27", not
the published "27.0"), and the service areas helper no longer accepts `undefined` for a list (a type change, no
output change). No new question, source or host. The Curitiba App rows are unchanged (18, 16 covered). The citizen
eval answers 139 of 143 questions (no new question in this version; q140 is left to v0.68.0, PR #83); 4 are gaps
(real-time buses 2, other cities 2).

At v0.78.0 (phase B) the `city_facilities_search` e-mail filter also drops a city address with a middle initial
("ana.c.lima"), a surname initial ("maria.s") or a repeated separator ("maria..silva"); ouvidoria, sine, unit and
regional addresses stay, and a re-read of the 89 urban-equipment layers on 2026-11-27 keeps the same 1,763 e-mails. No new
question, source or host. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 139 of 143
questions (no new question in this version; q140 is left to v0.68.0, PR #83); 4 are gaps (real-time buses 2, other
cities 2).

At v0.79.0 (phase B) the `city_service_guide` `ouvidoria` guide says in step 4, as the 2024 guide's and not checked
on the site, that the anonymous form needs no registration and gets no answer or follow-up, in a sentence apart from
the project's own warning that the text and the attachments can identify the citizen; the summary and step 5 give
that warning too. No new question, source or host. The Curitiba App rows are unchanged (18, 16 covered). The citizen
eval answers 139 of 143 questions (no new question in this version; q140 is left to v0.68.0, PR #83); 4 are gaps
(real-time buses 2, other cities 2).

At v0.80.0 (phase B) the `city_facilities_search` person-name filter of the work types keeps lines the v0.76.0 pass
hid by mistake ("Fale com a gente pelo 156", "Telefone da Regional", "E-mail da coordenação", "Tratar com o RH da
empresa", "Atendimento: emissão de carteira de trabalho") and hides "Atendimento: agendamento com Fulana", which
passed as hours. No new question, source or host; the layers were not re-read. The Curitiba App rows are unchanged
(18, 16 covered). The citizen eval answers 139 of 143 questions (no new question in this version; q140 is left to
v0.68.0, PR #83); 4 are gaps (real-time buses 2, other cities 2).

At v0.81.0 (phase B) the `city_facilities_search` person-name filter hides a keyword split over two lines ("Mantida" /
"pela Fulana") even when another line of the record is already hidden, for every type that hides person lines, and,
for the work types, a name alone on the line after "Falar com o RH" or "Fale com a gente". It also fixes the
leaks 0.80.0 introduced (long Liceu lines, names on the line after a guarded word, a 400 KB slow case). On the 12 layers re-read
once for the check, no shown line changed. No new question, source or host. The Curitiba App rows are unchanged (18,
16 covered). The citizen eval answers 139 of 143 questions (no new question in this version); 4 are gaps (real-time
buses 2, other cities 2).

At v0.82.0 (phase B) the work-type person-name filter reads the word after um/uma, dia(s), hora and senha in
"agendamento com …" ("agendamento com Dias de Souza" is hidden; "com dias de antecedência" stays), and on the line after
a guarded phrase "156 Dias", "8 Dias", "156 Hora" and "Úteis" alone are hidden. No new question, source or host; the
layers were not re-read. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 139 of 143
questions (no new question in this version); 4 are gaps (real-time buses 2, other cities 2).

At v0.83.0 (phase B) the `city_service_guide` `ouvidoria` guide's step 4 names what to leave out to stay anonymous
(name, address, phone, a face, the location saved in a photo, the file name) and says, as the project's own
observation, that the anonymous form does not guarantee anonymity and that the project does not know what the site
records about the visit. No new question, source or host. The Curitiba App rows are unchanged (18, 16 covered). The
citizen eval answers 139 of 143 questions (no new question in this version); 4 are gaps (real-time buses 2, other
cities 2).

At v0.84.0 (phase B) the work-type person-name filter reads um/uma before dia(s) or hora(s) in "agendamento com …"
only as a detail when útil/úteis, corridos, antes or "de antecedência/prazo" follows ("agendamento com Uma Dias" is
hidden; "com um dia de antecedência" stays), and "senha de atendimento" and "senha numerada" stay. No new question,
source or host; the layers were not re-read. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval
answers 139 of 143 questions (no new question in this version); 4 are gaps (real-time buses 2, other cities 2).

At v0.85.0 (phase B) the `city_service_guide` `ouvidoria` guide's step 4 says leaving details out reduces the risk
of being identified (not that it keeps the citizen anonymous) and adds other people's names or faces, car plates,
document numbers, e-mail and any detail only the citizen knows; the summary and step 4 say, as the project's own
observation, that the CuritibAI cannot guarantee the anonymous form protects the citizen's identity. No new question,
source or host. The Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 139 of 143 questions
(no new question in this version); 4 are gaps (real-time buses 2, other cities 2).

At v0.86.0 (phase B) the work-type person-name filter reads the whole rest of the line after "agendamento com senha
numerada" or "… senha de atendimento": numbers, punctuation and hours words stay ("senha numerada, das 8h às 17h"),
anything else is hidden ("senha numerada, Fulana"); a schedule line after such a line stays, and "um dia corrido" is
no longer a detail. No new question, source or host; the 12 person-hiding layers were re-read once for the check
(131 hidden-line markers before and after). The Curitiba App rows are unchanged (18, 16 covered). The citizen eval
answers 139 of 143 questions (no new question in this version); 4 are gaps (real-time buses 2, other cities 2).

At v0.87.0 (phase B) the `city_service_guide` `ouvidoria` guide's step 4 leaves out only dates or places that
identify the citizen, step 5 repeats, as the project's own observation, that the CuritibAI cannot guarantee the
anonymous form protects the citizen's identity, the guide speaks of "o cidadão" throughout, and a test fails on any
promise of anonymity in the guide. No new question, source or host. The Curitiba App rows are unchanged (18, 16
covered). The citizen eval answers 139 of 143 questions (no new question in this version); 4 are gaps (real-time
buses 2, other cities 2).

At v0.88.0 (phase B) the 0.86.0 docs now say the work-type split check reads up to the third line after
"agendamento com senha numerada", and two known limits are stated and tested: a name on the fourth line when another
line hid on its own rules, and a weekday word alone after "senha numerada" (a narrower weekday rule hid ordinary
schedules and was dropped). No behaviour change, no new question, source or host. The Curitiba App rows are unchanged
(18, 16 covered). The citizen eval answers 139 of 143 questions (no new question in this version); 4 are gaps
(real-time buses 2, other cities 2).

At v0.89.0 (phase B; built as v0.68.0 in PR #83, renumbered after merging main) `procurement_search` has
`mode: "plan"`: the Plano de Contratações Anual a listed Curitiba municipal body published in PNCP for a year, as
planned totals per category and per requesting unit (Município de Curitiba 2027, read 2026-11-27: 31 units, 4,897
items, R$ 4.16 billion); never items or suppliers. The Curitiba App rows are unchanged (18, 16 covered). The citizen
eval answers 140 of 144 questions (q140); 4 are gaps (real-time buses 2, other cities 2). No 0.68.0 was released:
the earlier notes "q140 is left to v0.68.0, PR #83" mean this version.

At v0.90.0 (phase B; written as v0.54.0 and paused, then carried onto main) `place_at_point` has a `risk` part, only when
asked: the flood and landslide susceptibility classes (Baixa, Média, Alta) of the Serviço Geológico do Brasil maps on
IPPUC's thematic layers 47 and 48, never called a risk area; `[]` means none mapped, not no risk; the note says it is
not a laudo and gives Defesa Civil 199. No licence found for the maps (checked 2026-12-01), so facts only under ADR 0001.
The Curitiba App rows are unchanged (18, 16 covered). The citizen eval answers 141 of 145 questions (q145); 4 are gaps
(real-time buses 2, other cities 2). No 0.54.0 was released by this change: that number went to another version.

At v0.91.0 (phase B) the AI assistant row of the Curitiba App table is `out of scope` and leaves the gate count (Enzo's
decision of 2026-12-08: it is how the app answers, not a city service; the row stays in the table). The scoreboard has
the new status. No new question, source or host. The Curitiba App rows are 18, 17 gated, 16 covered (94.1%; 88.9% over all 18); real-time
buses stays not covered. The citizen eval answers 141 of 145 questions (no new question in this version); 4 are gaps
(real-time buses 2, other cities 2).

At v0.95.0 (phase B) seven more offices are `type` values of `city_facilities_search` (the Prefeitura's head office,
secretariats, autarquias, municipal companies, the Procuradoria-Geral, the Arquivo Público and the Conselho Municipal de
Educação). No Curitiba App row changes status: 18 rows, 17 gated, 16 covered (94.1%; 88.9% over all 18); real-time
buses stays not covered; the Carta part was not run (no local copy). The citizen eval answers 142 of 146 questions (q146);
4 are gaps (real-time buses 2, other cities 2).

At v0.100.0 (phase B) six more `type` values of `city_facilities_search` cover the regional núcleos (Urbanismo, Fundação
de Ação Social, Arte e Cultura, Educação, Meio Ambiente) and the Distritos Sanitários. No Curitiba App row changes
status: 18 rows, 17 gated, 16 covered (94.1%; 88.9% over all 18); real-time buses stays not covered; the Carta part was
not run (no local copy). The citizen eval answers 149 of 153 questions (q153); 4 are gaps (real-time buses 2, other
cities 2).

At v0.103.0 (phase B) six more `type` values of `city_facilities_search` cover the head offices of the Fundação de Ação
Social and the Fundação Cultural de Curitiba, the Unidade de Atendimento Social, the Centro-Dia and the specialised and
themed libraries. No Curitiba App row changes status: 18 rows, 17 gated, 16 covered (94.1%; 88.9% over all 18);
real-time buses stays not covered; the Carta part was not run (no local copy). The citizen eval answers 150 of 154
questions (q154); 4 are gaps (real-time buses 2, other cities 2).

At v0.120.0 (phase B) the Real-time buses row is covered by a guide: `city_service_guide` (`itibus`) gives the official
no-login URBS ItiBus link for the citizen to open, and CuritibAI calls neither ItiBus nor the URBS WebService (decision of
2026-12-09, [ADR 0015](adr/0015-realtime-buses-guide-to-itibus.md); rule 1 now counts a guide for such a live page).
The scoreboard prints 18 rows, 17 gated, 17 covered (100%; 94.4% over all 18). The citizen eval answers 156 of 158
questions (q106 and q107 moved from the gap); 2 are gaps (other cities 2).

At v0.127.0 no Curitiba App row changes status (18 rows, 17 gated, 17 covered). `city_service_guide` gets `legisladoc` and
`ipardes` (where to find a municipal law, and Paraná statistics): guides, no network call, extras outside the table. The
citizen eval gets q190 to q195, all answered by the two guides.

On 2026-12-09 (docs only) the owner's assistant agent saved a Carta copy on 2026-12-09 from the public listing pages of
`www.curitiba.pr.gov.br/servicos/` (155 pages, about 2 s apart, in a real browser session; the detail pages on
`servicos.curitiba.pr.gov.br` were not opened; [ADR 0018](adr/0018-carta-copy-by-owner-agent.md)). The copy holds 769
unique services in 18 categories (the site pager implies 771, so 1 or 2 may be missing; the listing's paging is not
deterministic). Gate 2, `node scripts/coverage-report.mjs --carta` on it: reachable 100%, data 44, guide 725 (716
generated), reachable without the generated guides 6.9%. Most of the 100% rests on the generic generated guide, so the
hand-written share is the number to raise. The copy stays outside the repository; no code changed.

On 2026-12-10 the owner's rule makes the count honest: a row is ✓ only when its tools work on a plain `npx` install with
no extra data file. The Consultas row (`city_services_search` needs the Carta copy), the Transport information row
(the bus tools need the URBS export) and the Education information row (state schools come only from
`city_points_search`, which needs the URBS export) become `partial`. Health information stays ✓: its UPAs, units, CAPS
and vaccination sites answer over the network without a file. The scoreboard goes from 17 of 17 gated rows covered
(100%; 94.4% over all 18) to 14 of 17 (82.4%; 77.8% over all 18): data 7 to 4, guide 10. Those tools, and `city_points_search` and
`grocery_prices`, now start their missing-file answer with the official place to get the information.

## Not done yet

On 2026-12-11 (docs only, before 0.136.0) the scoreboard on the same Carta copy of 2026-12-09 (769 services):
`node scripts/coverage-report.mjs --carta <copy>` gives data 44, guide 725 (489 generated), reachable 100%, reachable
without the generated guides 36.4%. The guides gap, services with no hand-reviewed guide, is 489: 80 carry a skip
reason (`guides/skip-reasons.json`) and 409 are unreviewed (`generated_only_unreviewed`). Part (a) is unchanged: 14 of
17 gated rows covered, 3 `partial` (Consultas, Transport information, Education information). Gate 1 and gate 2 stay
open, so 1.0 is not reached.
