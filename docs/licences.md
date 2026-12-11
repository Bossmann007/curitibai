# Licences (code and data)

- **Code**: [Apache-2.0](../LICENSE). It covers the code only; the data belongs to its publishers under their own terms.
- **URBS data** (bus and points-of-interest tools): by URBS — Urbanização de Curitiba S.A., dataset
  ["Transporte Coletivo de Curitiba"](https://dadosabertos.curitiba.pr.gov.br/conjuntodado/detalhe?chave=ca40f13b-ef61-472b-810f-dd705f85fd2e)
  on the [Portal de Dados Abertos de Curitiba](https://dadosabertos.curitiba.pr.gov.br/),
  licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.pt_BR). Changes made: coordinates converted
  to decimal numbers, contact-shaped text masked, long fields cut, only allowlisted categories and fields returned.
  The same applies to other portal datasets (`open_datasets_search`, `dataset_files`), with the portal's notice: "O
  Portal de Dados Abertos de Curitiba e o órgão ou entidade de onde foram acessados os dados não garantem sua
  autenticidade, qualidade, integridade e atualidade após terem sido disponibilizados para uso secundário." The URBS
  files are not part of this repository.
- **OpenStreetMap extract**: `src/sources/osmBundled.ts` (and its compiled copy in `dist/`) is a separate database,
  © OpenStreetMap contributors, under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) (see
  <https://www.openstreetmap.org/copyright>), not under Apache-2.0. Live `places_search` results are OSM data under
  the same licence and carry "© OpenStreetMap contributors (ODbL 1.0)" with that link.
- **Terms inherited by anyone reusing the server's output**: PNCP and INMET data are treated under CC BY-ND 3.0 (the
  gov.br notice: attribution, no derivatives); CNES data under the strictest of the Ministry's notices (CC BY-ND 3.0,
  CC BY-NC-SA 4.0, MIT: attribution, non-commercial, no derivatives). Each tool's `license_note` says which applies.
  The Carta de Serviços catalog (no licence found) is not part of this repository. The events calendar and the
  "Telefones Úteis" page of the Instituto Municipal de Turismo (no licence published) are not on `main`; since 0.18.0
  the nightly workflow publishes facts and links only from them (event titles, dates, times, places, categories and
  links; phone names, sections and numbers) on the separate public branch `data`, with the Instituto cited in each
  tool's `attribution` (owner approval, 2026-11-22).
- **IPPUC / GeoCuritiba data** (`city_facilities_search`): no licence found (checked 2026-11-21); facts only, with
  IPPUC cited as "IPPUC / GeoCuritiba" and the layer URL in every result; the sport and conservation unit types added
  in 0.24.0 cite "Fonte: IPPUC/GeoCuritiba (SMELJ / SMMA)".
- **SGB susceptibility maps** (`place_at_point` `risk`, 0.90.0): no licence found (checked 2026-12-01; source and
  quotes in [sources.md](sources.md#place_at_point-part-risk-sgb-susceptibility-maps-via-ippuc-geocuritiba-since-0900));
  SGB's repository marks the Curitiba map "open" (an access flag, not a licence), its "Dados Abertos" page declares no
  plan or licence and its footer reserves all rights; nothing found forbids reuse. Facts only (class, year), with SGB,
  IPT and IPPUC cited and the layer URL in every result (ADR 0001).
- **IBGE indicators** (`city_statistics`, 0.98.0): no terms of use specific to the API were found (2026-12-09; the
  host's robots.txt is 404 and it publishes no rate limit). The rules followed: Decreto 8.777/2016, art. 2º, III (open
  data needs only credit to the author or source), the IBGE Plano de Dados Abertos 2024-2025 (which lists the API as an
  open-data channel) and, by analogy, the Biblioteca IBGE rule "citar o IBGE como fonte". So: values are passed on as
  IBGE publishes them (text, "-" and "..." included; nothing computed), only selected indicators for Curitiba are
  returned, where IBGE's label is only a fragment of its indicator tree the answer carries a label this project wrote from
  IBGE's own words next to IBGE's (`ibge_label`) and IBGE's dated note, no name of a natural person is returned, and every result cites "IBGE (Instituto Brasileiro de Geografia e Estatística), API de indicadores", the
  results URL and the extraction date. No copy of IBGE data is in this repository: `test/fixtures/ibge/` holds the
  real shape with invented figures (since 0.98.1 a few single values read live on 2026-12-09, such as the IDHM, are
  quoted in tests). Unofficial; not affiliated with IBGE. See
  [sources.md](sources.md#city_statistics-ibge-indicators-api-since-0980).
- **ANP fuel price survey** (`fuel_prices`, 0.106.0): the dados.gov.br catalogue entry "Série Histórica de Preços de
  Combustíveis e de GLP" (metadata 12/11/2026) says "Licença: Creative Commons Attribution" (read on 2026-12-09 for the
  batch SPEC, licence check under its decisions 4 and 5; not re-read in this build); Decreto 8.777/2016, art. 2º, III
  asks only for credit. The gov.br page that links the three files (its heading, as read, ends "…Combustíveis e de
  GLP") carries the site-wide footer "Creative Commons Atribuição-SemDerivações 3.0 Não Adaptada" (CC BY-ND 3.0).
  Not verified: that the three `ultimas-4-semanas-*` files are resources of that catalogue entry. Handled so that both
  readings are met: values passed on unchanged (only the format conversions named in `license_note`: "6,49" to 6.49,
  dd/mm/yyyy to ISO, street, number and complement joined), only Curitiba rows and selected fields, no average,
  minimum or ranking computed, and every result and the published file carry "Fonte: ANP, Levantamento de Preços de
  Combustíveis, CC BY (dados.gov.br), filtrado por CuritibAI" with the ANP page link. The Curitiba subset is
  redistributed weekly on the public `data` branch (owner decision, 2026-12-09, option (B)); no ANP file or real subset
  is on `main` or in the npm pack (`test/fixtures/anp/` is synthetic). Unofficial; not affiliated with ANP. See
  [sources.md](sources.md#fuel_prices-anp-fuel-price-survey-weekly-copy-since-01060).
- **LEGISLADOC dataset and Ipardes pages** (`city_service_guide` `legisladoc` and `ipardes`, 0.127.0): the guides link them and copy no data. The dataset "Sistema Municipal de Legislação - LEGISLADOC" is the SGM's, on the Portal de Dados Abertos (CC BY 4.0 as recorded above for the portal's footer, not seen in the dataset page's text read 2026-12-09; conditions in its usage rules, read that day: cite the body, say it came from the Portal and carry its no-guarantee sentence); its acts name people, so CuritibAI reads none. Ipardes says its information is public and free to use if the source is cited with the site address and the day of the query (FAQ, read 2026-12-09); the Ipardes guide cites itself that way.
- **SMSAN Clique Economia** (`grocery_prices`, 0.128.0): CC BY 4.0 (Portal de Dados Abertos de Curitiba). The user
  downloads the files; no copy is in this repository (tests use synthetic files); every answer credits SMSAN and the
  portal with its notice. See [sources.md](sources.md#clique-economia-smsan-grocery-prices-local-files).
- **SMS Curitiba medicine list** (`sus_medicines`, 0.97.0): no licence found (checked 2026-12-09; the host's robots.txt
  is 404); facts only (names, strengths, forms and the conditions printed next to them), with the Secretaria Municipal da
  Saúde cited and the PDF URL in every result (ADR 0001). The PDF's front matter, which names municipal staff, is not
  copied. The data is bundled in the code and the pack.
- **ANA telemetry data** (`river_levels`): no licence found (checked 2026-11-22); facts only, with ANA cited and the
  service URL in every result.
- **Teatro Guaíra calendar** (`guaira_events`): no licence found (checked 2026-11-22); facts and links only, with
  "Centro Cultural Teatro Guaíra / Governo do Paraná" cited and the calendar URL in every result.
- **INEP IDEB per-school results** (`school_ideb`, 0.105.0): the dados.gov.br dataset "Índice de Desenvolvimento da
  Educação Básica (Ideb)" says "Licença: Creative Commons Attribution" (metadata of 25/02/2025, read 2026-12-09), and
  Decreto 8.777/2016, art. 2º III, asks open data users only for credit; INEP's results page footer carries the gov.br
  site default, CC BY-ND 3.0. Not proven: that the per-school zip is that dataset's resource. So the tool is built to fit
  either: each user's computer downloads the file from INEP, CuritibAI ships and commits no INEP row (test fixtures
  are synthetic), values are returned unchanged (a school name over 300 characters is cut), selected columns only, no computed score, sorted by name, with "INEP,
  Ideb resultados por escola; filtered to Curitiba by CuritibAI" and the file link in every result.
- **Prefeitura pages named by the hand-written guides** (`city_service_guide`): among the hosts the guides link are `procec.curitiba.pr.gov.br`,
  `coletalixo.curitiba.pr.gov.br`, `meioambiente.curitiba.pr.gov.br`, `saude.curitiba.pr.gov.br`,
  `saudeja.curitiba.pr.gov.br` and `156.curitiba.pr.gov.br`. The server only links to these six and never contacts them: it
  fetches and copies no page, no file and no dataset from them, so nothing from those sites is shipped. The
  guide texts are this project's own words, facts and links only, written from pages read by hand
  ([sources.md](sources.md)); no licence is claimed for those pages.
- **Test fixtures with real third-party content**:

| File | Source | Licence |
|---|---|---|
| `test/fixtures/portal_busca_saude.html`, `portal_busca_vazia.html`, `portal_detalhe_unidades.html`, `portal_detalhe_transporte.html` | Trimmed pages of the [Portal de Dados Abertos de Curitiba](https://dadosabertos.curitiba.pr.gov.br/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with the portal's notice above |
| `test/fixtures/portal_arquivos_unidades.json` | 3 rows of a dataset's file list on the [same portal](https://dadosabertos.curitiba.pr.gov.br/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with the portal's notice above |
| `test/fixtures/geocuritiba/feira.json`, `rua_da_cidadania.json`, `parques.json`, `ciclovia.json` | A few records of IPPUC's [GeoCuritiba](https://geocuritiba.ippuc.org.br/server/rest/services) layers (Feira, Rua da Cidadania, Parques e Bosques, Estrutura Cicloviária), recorded 2026-11-21, trimmed to institutional fields | No licence found; facts only, IPPUC cited |
| `test/fixtures/ana/65010000_fazendinha.xml`, `65019980_ete_araucaria.xml`, `02549127_no_data.xml` | Answers of ANA's [telemetry web service](https://telemetriaws1.ana.gov.br/ServiceANA.asmx) (`DadosHidrometeorologicos`, 21–22 Nov 2026), recorded 2026-11-22; the two data samples without the XML schema block (only station code, time, flow, level and rain; no personal data) | No licence found; facts only, ANA cited |
| `test/fixtures/guaira/list_page0.html`, `list_page1.html`, `list_page2.html`, `event_muito_barulho.html`, `event_concerto_osp.html`, `robots.txt` | Pages of the [Teatro Guaíra calendar](https://www.teatroguaira.pr.gov.br/calendario-eventos), recorded 2026-11-22, trimmed to the cards and the body-field lines read (images, cast and programme left out), and its robots.txt | No licence found; facts and links only, Teatro Guaíra / Governo do Paraná cited |
| `test/fixtures/osm_library_recorded.json` | Overpass answer from [OpenStreetMap](https://www.openstreetmap.org/), recorded 2026-11-21 | © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |

  Every other fixture is synthetic (invented values).
