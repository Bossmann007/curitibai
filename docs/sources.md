# Sources

## Contents

- [robots.txt findings](#robotstxt-findings)
- [Implemented](#implemented)
  - [`open_datasets_search`: Portal de Dados Abertos de Curitiba catalogue search](#open_datasets_search-portal-de-dados-abertos-de-curitiba-catalogue-search)
  - [`dataset_files`: a dataset's file links](#dataset_files-a-datasets-file-links)
  - [`health_units_search`: Ministry of Health CNES open API](#health_units_search-ministry-of-health-cnes-open-api)
  - [`procurement_search`: PNCP Consulta API (contratações of Curitiba municipal bodies)](#procurement_search-pncp-consulta-api-contratações-of-curitiba-municipal-bodies)
  - [`procurement_search` mode `plan`: PNCP annual procurement plans (since 0.89.0)](#procurement_search-mode-plan-pncp-annual-procurement-plans-since-0890)
  - [`weather_forecast` and `weather_alerts`: INMET forecast and warnings API](#weather_forecast-and-weather_alerts-inmet-forecast-and-warnings-api)
  - [`tax_reform_curitiba`: Receita Federal pilot tax-reform (CBS/IBS) open data](#tax_reform_curitiba-receita-federal-pilot-tax-reform-cbsibs-open-data)
  - [`city_statistics`: IBGE indicators API (since 0.98.0)](#city_statistics-ibge-indicators-api-since-0980)
  - [`places_search`: OpenStreetMap via the Overpass API](#places_search-openstreetmap-via-the-overpass-api)
  - [`detran_pr_info`: Detran-PR licensing calendar and units (bundled data)](#detran_pr_info-detran-pr-licensing-calendar-and-units-bundled-data)
  - [`city_services_search`: Prefeitura de Curitiba service catalog (local file, not shipped)](#city_services_search-prefeitura-de-curitiba-service-catalog-local-file-not-shipped)
  - [`bus_lines_search`, `bus_line_stops`, `bus_departures`, `bus_stops_near`, `next_buses_near`: URBS daily exports (local files, not shipped)](#bus_lines_search-bus_line_stops-bus_departures-bus_stops_near-next_buses_near-urbs-daily-exports-local-files-not-shipped)
  - [`city_points_search`: URBS points-of-interest export (local file, not shipped)](#city_points_search-urbs-points-of-interest-export-local-file-not-shipped)
  - [`events_search`: Instituto Municipal de Turismo events calendar (local file written by a separate collector)](#events_search-instituto-municipal-de-turismo-events-calendar-local-file-written-by-a-separate-collector)
  - [`useful_phones`: Instituto Municipal de Turismo "Telefones Úteis" page (local file written by the same collector)](#useful_phones-instituto-municipal-de-turismo-telefones-úteis-page-local-file-written-by-the-same-collector)
  - [Published nightly copy of the events and phones files (since 0.18.0)](#published-nightly-copy-of-the-events-and-phones-files-since-0180)
  - [Credit to the Instituto Municipal de Turismo in the published files (since 0.21.2)](#credit-to-the-instituto-municipal-de-turismo-in-the-published-files-since-0212)
  - [Monthly check of the Receita Federal calculator version (since 0.21.1)](#monthly-check-of-the-receita-federal-calculator-version-since-0211)
  - [`fuel_prices`: ANP fuel price survey, weekly copy (since 0.106.0)](#fuel_prices-anp-fuel-price-survey-weekly-copy-since-01060)
  - [Clique Economia: SMSAN grocery prices (local files)](#clique-economia-smsan-grocery-prices-local-files)
  - [`vaccination_sites_search`: Prefeitura "Imuniza Já" vaccination sites page](#vaccination_sites_search-prefeitura-imuniza-já-vaccination-sites-page)
  - [`city_facilities_search`: IPPUC GeoCuritiba urban equipment, parks and bike lanes](#city_facilities_search-ippuc-geocuritiba-urban-equipment-parks-and-bike-lanes)
  - [`place_at_point`: IPPUC GeoCuritiba cadastral map (since 0.22.0)](#place_at_point-ippuc-geocuritiba-cadastral-map-since-0220)
  - [`service_areas_at_point`: IPPUC GeoCuritiba thematic map, health unit areas and CRAS territories (since 0.23.0)](#service_areas_at_point-ippuc-geocuritiba-thematic-map-health-unit-areas-and-cras-territories-since-0230)
  - [`census_at_point`: IBGE 2022 census by sector, via IPPUC GeoCuritiba (since 0.27.0)](#census_at_point-ibge-2022-census-by-sector-via-ippuc-geocuritiba-since-0270)
  - [`place_at_point`, part `risk`: SGB susceptibility maps via IPPUC GeoCuritiba (since 0.90.0)](#place_at_point-part-risk-sgb-susceptibility-maps-via-ippuc-geocuritiba-since-0900)
  - [`city_calendar`: Decreto 2.385/2025 and IPTU 2026 notes (bundled, since 0.27.0)](#city_calendar-decreto-23852025-and-iptu-2026-notes-bundled-since-0270)
  - [`city_calendar`: school calendars 2026 (bundled, since 0.34.0)](#city_calendar-school-calendars-2026-bundled-since-0340)
  - [`sus_medicines`: Farmácia Curitibana medicine list (bundled, since 0.97.0)](#sus_medicines-farmácia-curitibana-medicine-list-bundled-since-0970)
  - [`city_service_guide`: guides and official links for services that need a login (bundled, since 0.28.0)](#city_service_guide-guides-and-official-links-for-services-that-need-a-login-bundled-since-0280)
  - [Central 156 category pages (since 0.92.0)](#central-156-category-pages-since-0920)
  - [URBS transport layers on GeoCuritiba (evaluated 2026-11-24, not used by the bus tools)](#urbs-transport-layers-on-geocuritiba-evaluated-2026-11-24-not-used-by-the-bus-tools)
  - [`river_levels`: ANA telemetry (stations operated by IAT-PR)](#river_levels-ana-telemetry-stations-operated-by-iat-pr)
  - [`guaira_events`: Centro Cultural Teatro Guaíra calendar (live)](#guaira_events-centro-cultural-teatro-guaíra-calendar-live)
  - [`school_ideb`: INEP per-school IDEB files, downloaded on the user's computer (since 0.105.0)](#inep-ideb)
  - [`local_csv_summary`: a file the user downloaded](#local_csv_summary-a-file-the-user-downloaded)
- [Deferred](#deferred)
  - [Sources evaluated, not used (2026-11-21)](#sources-evaluated-not-used-2026-11-21)
  - [Bus alternative checked, not adopted](#bus-alternative-checked-not-adopted)

Checked live on **2026-11-19** from a Brazilian IP with the server's own client: Node.js `fetch`,
User-Agent `curitibai-mcp/0.1`, redirects followed by hand. The CNES API (v0.2) was checked the same day with curl and
User-Agent `curitibai-mcp/0.2`. The PNCP Consulta API (v0.3) was checked the same day with curl and User-Agent
`curitibai-mcp/0.3`. The INMET API (v0.5) was checked the same day with curl and User-Agent `curitibai-mcp/0.5`. The
Overpass API instances (v0.7) were checked on 2026-11-21 (UTC) with curl and User-Agent `curitibai-mcp/0.7`. The
"Imuniza Já" vaccination page (v0.12) was checked on 2026-11-21 (UTC) with curl and then with Node.js `fetch` and
User-Agent `curitibai-mcp/0.7`. IPPUC's GeoCuritiba services (v0.15) were checked on 2026-11-21 (UTC) with curl and
User-Agent `curitibai-mcp/0.7`, at most one request per 5 s. ANA's telemetry web service (v0.16) was checked on
2026-11-22 (UTC) with curl and Node.js `fetch`, at most one request per 5 s (one research check on 2026-11-21 by the
owner's researcher, recorded as reported). The Centro Cultural Teatro Guaíra calendar (v0.17) was checked
on 2026-11-22 (06:01–06:03 UTC) with curl and User-Agent `curitibai-mcp/0.7`, GET only, at least 5 s between requests.

**Rule applied:** a host is contacted only if its robots.txt allows it. Hosts with `Disallow: /` are never fetched,
not even inside the visit hours they list. The browser User-Agent is never imitated.

**Collection rules** (since v0.13.2, also in [docs/privacy.md](privacy.md#collection-rules)):

- robots.txt is checked before a host is added, and a host or path it disallows is never fetched. The events
  collector reads robots.txt on every run, stops if it changed, starts requests only inside the site's `Visit-time`
  and makes at most 1 request per 5 s on that host (`Request-rate: 1/5`).
- A 403, a CAPTCHA, a login or any other block is never bypassed: the host is left out, or the tool returns
  `source_unavailable`. Since v0.13.2 this is in code: `src/http.ts` throws `SourceRefusedError` (a final refusal,
  never retried, not even by PNCP's single retry) for HTTP 401, 403 and a 429 whose HTML page (first 16 KB) mentions
  a CAPTCHA or challenge; the host is then not asked again for 10 minutes in that process (the same refusal is
  returned without a network call; since v0.13.3 the error carries the message "the source refused this server; it
  is not asked again for 10 minutes (per host)"), and `procurement_search` and `health_units_search` return what they found with
  `next_page: null`. PNCP's single retry happens only after a connection error or a 429 with `Retry-After` of 5 s or
  less, never after a 401, 403 or CAPTCHA. The events collector stops on any non-200 status, 403 included.
- Requests send the User-Agent `curitibai-mcp/<version> (+https://github.com/Bossmann007/curitibai)`, the repository
  being the contact.
- Removal requests: open an issue at <https://github.com/Bossmann007/curitibai/issues>; the content is removed from
  the next release.

## robots.txt findings

| Host | `/robots.txt` | Result |
|---|---|---|
| `dadosabertos.curitiba.pr.gov.br` | 404 (HTML "not found" page, rechecked 2026-11-19) | No restriction (RFC 9309: a 4xx robots.txt means no rules). **Contacted.** |
| `apidadosabertos.saude.gov.br` (Ministry of Health open-data API) | 404 (HTML "404 Not Found", checked 2026-11-19) | No restriction. **Contacted** (v0.2, `health_units_search`). |
| `pncp.gov.br` (Portal Nacional de Contratações Públicas) | 404 with the portal's HTML page as body (rechecked 2026-11-19 with curl, User-Agent `curitibai-mcp/0.3`; the first two attempts were connection resets, the third answered 404) | No restriction (RFC 9309; rechecked 2026-11-22, 404 with the HTML page again after two connection resets). **Contacted** (v0.3, `procurement_search`, `/api/consulta`; since v0.19.1 also `/api/search` when `query` is set). Rechecked 2026-11-27 00:54:17 UTC with User-Agent `curitibai-mcp/0.68 (+https://github.com/Bossmann007/curitibai)`: 404, `text/html`, the portal's HTML page, first attempt. Since v0.89 also `/api/pncp/v1/orgaos/{cnpj}/pca/{ano}/consolidado/unidades` and `.../valorescategoriaitem` (`procurement_search` mode `plan`) |
| `apiprevmet3.inmet.gov.br` (INMET forecast and warnings API) | 404, body `HttpException: E_ROUTE_NOT_FOUND: Route not found GET /robots.txt` (checked 2026-11-19 with curl, User-Agent `curitibai-mcp/0.5`; same answer on 2026-11-25) | No restriction (RFC 9309). **Contacted** (v0.5, `weather_forecast` and `weather_alerts`, two paths only) |
| `ovp.dresel.systems` (Overpass API, OpenStreetMap, run by Christian Dresel) | 404, Apache HTML "Not Found" (checked 2026-11-21 03:26 UTC with curl, User-Agent `curitibai-mcp/0.7`) | No restriction (RFC 9309). **Contacted** (v0.7, `places_search`, `POST /api-sa/interpreter` only) |
| `overpass.private.coffee` (formerly `overpass.kumi.systems`) | 404 (checked 2026-11-21 02:43 UTC) | Allowed, and its terms allow "any project", but **it did not answer any Overpass request** from 02:44 to 03:20 UTC on 2026-11-21 (504 "server is probably too busy", then timeouts). Not used |
| `overpass-api.de` (main Overpass instance, FOSSGIS) | 200 (checked 2026-11-21 02:42 UTC): `User-agent: *`, `Disallow: /api/`, `Disallow: /munin/`, `Disallow: /achavi/`. `z.` and `lz4.overpass-api.de` serve the same file | **Disallowed. Never contacted by the server.** One `/api/status` request was sent in the same curl run as the robots.txt check, before the file was read; it timed out with no bytes |
| `overpass.kumi.systems` | 404 (checked 2026-11-21) | Same service as `overpass.private.coffee` (same terms page, same outage); not used |
| `maps.mail.ru` (VK Maps Overpass) | 301 to `https://maps.vk.com/`, which serves an HTML page, not a robots file (checked 2026-11-21) | Rules unreadable: **not used** |
| `overpass.nextgis.com` (NextGIS) | 404 (checked 2026-11-21 03:26 UTC) | The endpoint needs an API key in the path (`/YOUR_API_KEY/api/interpreter`, sign-up at my.nextgis.com): **not used** (no key, no account) |
| `overpass.openstreetmap.fr` | 403, "This service is only available to white-listed usages" | **Not used** |
| `www.ipardes.pr.gov.br` (Ipardes, Paraná state statistics; since 0.127.0) | 200, `text/plain` (checked 2026-12-09 22:04 UTC, curl, User-Agent `curitibai-research`): `User-agent: *`, Drupal rules that disallow `/core/`, `/profiles/`, `/search/`, `/user/*`, `/print/`, `/usuario/`, `/webservices/`, `/noticias/aen/`; `/Pagina/` is not disallowed | **Contacted** for `/robots.txt` and the 4 pages of the Ipardes guide only (about 6 s apart); no result is copied |
| `legisladoc.curitiba.pr.gov.br` (LEGISLADOC site; since 0.127.0) | 200 (checked 2026-12-09, about 22:08 UTC, same User-Agent): `User-agent: *`, `Request-rate: 1/5`, `Visit-time: 0400-0645` (UTC), `Disallow: /`, `Disallow: *.pdf` and others | **Disallowed. Never fetched** (only `/robots.txt`); linked for the citizen to open |
| `mid-dadosabertos.curitiba.pr.gov.br` (file host the portal links to) | 200: `User-agent: *`, `Request-rate: 1/5`, `Visit-time: 0400-0645` (UTC), `Disallow: /`, plus extension rules | **Disallowed. Never fetched.** |
| `dadosabertos.c3sl.ufpr.br` (UFPR mirror) | Rechecked 2026-11-21 15:53 UTC with Node.js `fetch`, User-Agent `curitibai-mcp/0.7`: `/robots.txt` 404 and `/curitibaurbs/robots.txt` 404; `/curitiba/robots.txt` 200 (`text/plain`, Latin-1 comments): `User-agent: *`, `Request-rate: 1/5`, `Visit-time: 0400-0645` (UTC), `Disallow: /`, `Disallow: /aspnet_client`, `Disallow: /temporario`, extension rules (`*.mdb`, `*.pdf`, `*.dll`, `*.log`, `*.asp`, `*.config`, `*.jpg`, `*.gif`, `*.ascx`, `*.aspx`) and `Allow: *.html` | **Treated as disallowed. Never fetched**, `/curitibaurbs/` included: the bus tools (v0.8) and `city_points_search` (v0.9) read URBS files a person downloads from there in a browser. Owner's note (2026-11-21): the project treats `/curitiba/` as disallowed outside that visit window; the rule at the top (no `Disallow: /` host is fetched, not even inside its visit hours) is stricter and still applies, so nothing in this repository fetches it at any hour |
| `imunizaja.curitiba.pr.gov.br` (Prefeitura, "Imuniza Já") | 200, `text/plain`, `Last-Modified: Tue, 07 Jul 2026 15:12:51 GMT`, fetched 2026-11-21 15:50 UTC (curl) and 15:53 UTC (Node.js `fetch`, User-Agent `curitibai-mcp/0.7`). Group `User-agent: *`: `Disallow: /App`, `/bin`, `/Cache`, `/Imagem`, `/Include`, `*.mdb`, `*.pdf`, `*.dll`, `*.log`, `*.asp`, `*.config`, `*.jpg`, `*.gif`, `*.ascx`; `Allow: *.aspx`, `*.html`, `*.htm`. Other groups: `Twitterbot` and `Googlebot-News` allowed everything; `Yandex`, `Slurp`, `Baidoospider` `Disallow: /`. No `Crawl-delay`, `Request-rate` or `Visit-time`. `Sitemap: http://www.curitiba.pr.gov.br/sitemap.xml` | `/locaisvacinacao/` is not disallowed. **Contacted** (v0.12, `vaccination_sites_search`, that one page only, at most once per 6 hours per server process) |
| `geocuritiba.ippuc.org.br` (IPPUC, GeoCuritiba ArcGIS server) | 404, `text/html; charset=utf-8` (checked 2026-11-21 23:16 UTC with curl, User-Agent `curitibai-mcp/0.7`; also reported 404 by the owner's research the same day) | No restriction (RFC 9309). **Contacted** (v0.15, `city_facilities_search`, fixed layer queries under `/server/rest/services` only, each layer at most once per 6 hours per server process; at most one request per 5 s to the host from a server process (any layer; a call whose turn is more than 10 s away returns `rate_limited` with the wait, without a request); after a failure no request for 60 s, or a 429's `Retry-After` when longer, at most 1 hour (the same error is returned instead); an ArcGIS `error` with code 401, 403, 498 or 499 (sent with HTTP 200) is a final refusal that blocks the host for 10 minutes). Since v0.22 also `place_at_point`: point queries on the cadastral map service, and since v0.23 `service_areas_at_point`: point queries on the thematic map service (since v0.24 also the cadastral bairro layer when no health area contains the point), both with the point rounded to 4 decimals, through the same host gate. Rechecked 2026-11-24 21:00 UTC (404, IIS HTML page): since v0.27 also the thematic layers 12 (voting places, whole layer), 25, 27 and 41 (police and fire areas, point queries) and 43 (census sector, point query and one `outStatistics` query per neighbourhood), and the urban-equipment layers 157 and 158 (bus terminals). Rechecked 2026-11-25 22:19:03 UTC with User-Agent `curitibai-mcp/0.44 (+https://github.com/Bossmann007/curitibai)` (404, IIS HTML page): since v0.44 also the urban-equipment layer 134 (health units). Rechecked 2026-11-25 22:34:17 UTC with User-Agent `curitibai-mcp/0.45 (+https://github.com/Bossmann007/curitibai)` (404, IIS HTML page): since v0.45 also the urban-equipment layers 130 (UPAs), 129 (public hospitals) and 131 (psychiatric stabilisation). Rechecked 2026-11-25 22:50:20 UTC with User-Agent `curitibai-mcp/0.46 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.46 also the urban-equipment layers 135 (CAPS), 132 (medical specialty centres) and 133 (dental specialty centres). Rechecked 2026-11-25 23:06:03 UTC with User-Agent `curitibai-mcp/0.47 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.47 also the urban-equipment layers 167 (Vigilância Sanitária), 136 (zoonoses centre) and 112 (Hospital Veterinário Municipal). Rechecked 2026-11-25 23:22:01 UTC with User-Agent `curitibai-mcp/0.48 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.48 also the urban-equipment layers 139 (Guarda Municipal modules) and 138 (Guarda Municipal regional núcleos). Rechecked 2026-11-25 23:38:47 UTC with User-Agent `curitibai-mcp/0.49 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.49 also the urban-equipment layers 143 (Polícia Civil), 146 (Polícia Federal), 147 (Polícia Rodoviária Federal) and 145 (Polícia Científica). Rechecked 2026-11-25 23:59:21 UTC with User-Agent `curitibai-mcp/0.50 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.50 also the urban-equipment layer 168 (Instituto de Identificação do Paraná). Rechecked 2026-11-26 00:11:55 UTC with User-Agent `curitibai-mcp/0.51 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.51 also the urban-equipment layers 99 (Cartório de Registro Civil), 21 (Junta de Serviço Militar), 105 (Defensoria Pública) and 106 (Fórum). Rechecked 2026-11-26 00:55:10 UTC with User-Agent `curitibai-mcp/0.52 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.52 also the urban-equipment layers 38 (CREAS), 40 (Centro POP), 39 (Central de Encaminhamento Social), 36 (Centro de Atividades para Idosos), 108 (Centro de Referência de Atendimento à Mulher) and 109 (Centro de Referência Afro); the shelter and transit-house layers 45, 46 and 164 are never read. Rechecked 2026-11-26 01:52:02 UTC with User-Agent `curitibai-mcp/0.53 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.53 also the urban-equipment layers 80 (Escola Municipal), 78 (Centro Municipal de Educação Infantil), 81 (Centro Municipal de Atendimento Educacional Especializado) and 79 (Centro de Educação Infantil (contratado)). Rechecked 2026-11-26 19:26:36 UTC with User-Agent `curitibai-mcp/0.57 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.57 also the thematic layers 15 (Circunscrição Imobiliária) and 16 (Registro Civil), point queries. Rechecked 2026-11-26 19:43:20 UTC with User-Agent `curitibai-mcp/0.58 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.58 also the urban-equipment layers 159 (Terminal Rodoviário), 160 (Terminal Ferroviário) and 15 (Administração Regional). Rechecked 2026-11-26 19:59:13 UTC with User-Agent `curitibai-mcp/0.59 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.59 also the urban-equipment layer 29 (Agência de Atendimento da COHAB). Rechecked 2026-11-26 20:53:33 UTC with User-Agent `curitibai-mcp/0.60 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.60 also the urban-equipment layers 7 (Mesa Solidária), 9 (Horta, only `tipo_equi = 'Horta Comunitária Urbana'`), 10 (Fazenda Urbana) and 1 (Núcleo Regional de Segurança Alimentar e Nutricional). Rechecked 2026-11-26 23:30:06 UTC with User-Agent `curitibai-mcp/0.64 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.64 also the urban-equipment layers 150 (Unidade de Atendimento SINE), 151 (Agência do Trabalhador), 149 (Liceu de Ofícios) and 152 (Agência da Previdência Social). Rechecked 2026-11-26 23:48:30 UTC with User-Agent `curitibai-mcp/0.65 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.65 also the Planta Genérica de Valores service, layer 0 (Microrregião (PGV 2025)), point queries. Rechecked 2026-11-27 00:06:53 UTC with User-Agent `curitibai-mcp/0.66 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`, IIS HTML page): since v0.66 also the thematic layer 13 (Zona Eleitoral), point queries. Rechecked 2026-11-27 00:24:30 UTC with User-Agent `curitibai-mcp/0.67 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): since v0.67 also the urban-equipment layers 61 (Casa da Leitura), 60 (Bondinho da Leitura), 52 (Auditório), 57 (Circo) and 58 (Clube de Xadrez). Rechecked 2026-11-27 02:45:18 UTC with User-Agent `curitibai-mcp/0.72 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): v0.72 adds no layer (a re-read of layers 150, 151, 149, 152 and 9 for the name filter). v0.74 adds no layer: on 2026-11-27 the 89 urban-equipment layers were re-read twice each (the first rule and the rule after review) by a one-off check script (not the server, so not through the host gate; 6 s apart, User-Agent `curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)`, the server's fixed query without geometry) to count the e-mails the new filter shape keeps; robots.txt was not rechecked. Rechecked 2026-11-27 15:15:58 UTC with User-Agent `curitibai-mcp/0.76 (+https://github.com/Bossmann007/curitibai)` (404, `text/html; charset=utf-8`): v0.76 adds no layer (one read of layers 150, 151, 149, 152 and 9 for the name filter). v0.86 adds no layer: on 2026-11-27 19:44-19:45 UTC the 12 layers whose type hides person lines were read once each by a one-off check script (not the server, so not through the host gate; 6 s apart, User-Agent `curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)`, the server's fixed query) to replay the name filter; robots.txt was not rechecked |
| `telemetriaws1.ana.gov.br` (ANA, Agência Nacional de Águas e Saneamento Básico, telemetry web service) | 404 (checked 2026-11-21 by the owner's researcher and again 2026-11-22 05:50 UTC with curl) | No restriction (RFC 9309). **Contacted** (v0.16, `river_levels`, `/ServiceANA.asmx/DadosHidrometeorologicos` only, bundled station codes, each at most once per 15 minutes per process) |
| `www.sgb.gov.br` (Serviço Geológico do Brasil, SGB/CPRM; licence check for the susceptibility maps, since 0.90.0) | 200, `text/plain;charset=UTF-8` (checked 2026-11-26 02:12:05 UTC with curl, User-Agent `curitibai-mcp/0.54 (+https://github.com/Bossmann007/curitibai)`): `User-Agent: *`, `Disallow:` (empty: everything allowed), a `Sitemap` | Allowed. **Never contacted by the server** and no link to it is returned. Read by hand for the licence (again 2026-12-01 18:23 UTC, `/robots.txt` unchanged: 200, `User-Agent: *`, empty `Disallow:`) ([requests](#place_at_point-part-risk-sgb-susceptibility-maps-via-ippuc-geocuritiba-since-0900)) |
| `rigeo.sgb.gov.br` (SGB's repository, RIGeo, DSpace) | 200, `text/plain; charset=utf-8` (checked 2026-11-26 02:12:17 UTC, same User-Agent): group `User-agent: *` disallows `/search`, `/admin/*`, `/processes`, `/submit`, `/workspaceitems`, `/profile`, `/workflowitems` and `/entities/*?f`; other groups (named bots) `Disallow: /` | `/handle/`, `/items/`, `/server/api/core/items/`, `/info/` and the app's script and `/assets/` files are not disallowed. **Never contacted by the server** and no link to it is returned. Read by hand for the licence (again 2026-12-01 18:23 UTC, same `/robots.txt` group `*`; the read-only API paths `/server/api/core/items/`, `/server/api/core/bundles/` and `/server/api/core/bitstreams/` are not disallowed) ([requests](#place_at_point-part-risk-sgb-susceptibility-maps-via-ippuc-geocuritiba-since-0900)) |
| `geosgb.sgb.gov.br` (SGB's GeoSGB portal) | 404, nginx HTML (checked 2026-11-26 02:12:11 UTC, same User-Agent) | No restriction (RFC 9309). Only robots.txt was read; **never contacted by the server** |
| `dadosabertos.ana.gov.br` (ANA open-data portal) | `Crawl-delay: 60` (owner's researcher, 2026-11-21) | Another host; **never contacted** |
| `mid.curitiba.pr.gov.br` (Prefeitura file host: the CGM's "Ouvidoria da CGM – Guia de uso" PDF, since 0.43.0) | 404, IIS HTML "404 - File or directory not found." (checked 2026-11-25 21:55:04 UTC with curl, User-Agent `curitibai-mcp/0.43 (+https://github.com/Bossmann007/curitibai)`; the owner's research desk also read 404 the same day) | No robots.txt, so no restriction (RFC 9309, 2.3.1.3). **Never contacted by the server.** One PDF downloaded by hand once, 2026-11-25 21:55:08 UTC; `city_service_guide` (`ouvidoria`) links it ([how](#city_service_guide-guides-and-official-links-for-services-that-need-a-login-bundled-since-0280)). Read again on 2026-12-09: robots.txt 404 at 02:59:54 UTC, no restriction; a second PDF downloaded by hand once, 02:59:58 UTC, for `sus_medicines` ([how](#sus_medicines-farmácia-curitibana-medicine-list-bundled-since-0970)); still never contacted by the server |
| `156.curitiba.pr.gov.br` (Central 156 site: the category pages, since 0.92.0) | 200, `text/plain`, read 2026-12-09 UTC with curl, User-Agent `curitibai-research`, and again in the same session before the second batch of pages: `User-agent: *` / `Disallow: /APP/` and nothing else | Only `/APP/` is disallowed; nothing below it was requested. 16 pages were read by hand once, 2 s apart, all 200 with no redirect (the services index, the 14 category pages and the "Abrir Pedido" page: [how](#central-156-category-pages-since-0920)). **Never contacted by the server**: the guide text is hand-written |
| `www.curitiba.pr.gov.br` | 200 (robots.txt read on 2026-11-19): `User-agent: *`; disallows `/App`, `/bin`, `/Cache`, `/Imagem`, `/Include` and some extensions (`*.pdf`, `*.asp`, `*.jpg`, ...); `/dadosabertos/` and `/servicos/` are **not disallowed** | **The server never contacts this host**: on 2026-11-19 it was observed answering HTTP 403 to non-browser clients. `city_services_search` (v0.6) reads only a local copy of the `/servicos/` listing pages that you, or an agent you run, save in an ordinary browser session ([ADR 0018](adr/0018-carta-copy-by-owner-agent.md)); no copy is in this repository |
| `servicos.curitiba.pr.gov.br` (Carta de Serviços detail pages) | Checked 2026-11-19: `Disallow: /`; re-read 2026-11-25 21:28:40 UTC, same | **Disallowed. Never contacted by the server**; the local copy holds no detail-page content. One request by hand broke this rule by mistake on 2026-11-25 (`/vale-creche/994`, deleted unread, [details](#city_service_guide-guides-and-official-links-for-services-that-need-a-login-bundled-since-0280)). `city_services_search` returns these URLs (from the local file) only as links for people to open |
| `www.urbs.curitiba.pr.gov.br` | 404 | Out of scope, same reason. Not contacted |
| `www.detran.pr.gov.br` (Detran-PR) | 200 (checked 2026-11-19 with curl, User-Agent `curitibai-dev-check`): `User-agent: *`; disallows, among others, `/core/`, `/profiles/`, `/admin/`, `/search/`, four `/user/...` paths (register, password, login, logout), `/print/`, `/external-print/`, `/noticias/aen/`, `/usuario/`, `/celepar-captcha-audio/`, `/webservices/`, `/virada.html`. `/`, `/unidades`, `/Noticia/`, `/Pagina/` and `/servicos/` are **not disallowed** (no explicit Allow either) | Read by hand once for `detran_pr_info` (v0.4): the home page, `/unidades` and three `/Noticia/` pages. **The server never contacts it**: the data is bundled |
| `turismo.curitiba.pr.gov.br` (Instituto Municipal de Turismo, events calendar) | 200, fetched once on 2026-11-21 with the collector's User-Agent (`text/plain`, no charset, Latin-1 comments, `Last-Modified: Tue, 08 Sep 2026`); its only group is `User-agent: *`, recorded in full under "Events" below | Allowed inside the visit hours. **The server never contacts it.** Only the separate collector `scripts/fetch-events.mjs` (v0.10) does (run by the user or, since v0.18, by the nightly GitHub workflow), 02:00–05:50 UTC, one request per 5 s, after comparing the whole robots.txt group with the recorded one on every run |
| `linhaturismo.curitiba.pr.gov.br` (Prefeitura, Linha Turismo site) | 404 (checked 2026-11-25 05:14 UTC with curl, User-Agent `curitibai-mcp/0.10`) | No restriction (RFC 9309). **Never contacted by the server.** Read by hand once on 2026-11-25 for the bundled `ponto turistico` list of `city_facilities_search` ([how](#ponto-turistico-linha-turismo-stops-bundled-since-0400)) |
| `educacao.curitiba.pr.gov.br` (Secretaria Municipal da Educação, SME) | 200, `text/plain`, read 2026-11-25 02:01:10 UTC (inside its own Visit-time) with User-Agent `curitibai-mcp/0.33 (+https://github.com/Bossmann007/curitibai)`. One group, `User-agent: *`: `Request-rate: 1/5`, `Visit-time: 0200-0600` (UT), disallows `/App_Browsers`, `/App_Themes`, `/bin`, `/Cache`, `/Imagem`, `/Include` and `*.mdb`, `*.pdf`, `*.dll`, `*.log`, `*.asp`, `*.config`, `*.jpg`, `*.gif`, `*.ascx`; allows `*.aspx`, `*.html`, `*.htm`. The owner's research desk read it on 2026-11-23 and named the same `Request-rate`, `Visit-time` and `*.pdf` lines | Pages allowed only 02:00–06:00 UTC, one request per 5 s. **Never contacted by the server or a collector.** Read by hand for v0.33 (school calendar), three requests on 2026-11-25: `/robots.txt` at 02:01:10 UTC, `/` at 02:01:16 UTC and `/evento/calendarios-do-ano-letivo-2026/18401/4180` at 02:01:35 UTC. For v0.42, two more on 2026-11-25: `/robots.txt` and `/conteudo/2026-programa-vale-creche/15690` at 21:28:40 UTC, **outside the Visit-time** (a mistake; the page was deleted unread, [details](#city_service_guide-guides-and-official-links-for-services-that-need-a-login-bundled-since-0280)). The 2026 calendar page has no dates, only links to three PDFs, and the 2027 calendars are one PDF; all are on `mid-educacao.curitiba.pr.gov.br`. `*.pdf` is disallowed here, so v0.33 built no tool; v0.34 reads the 2026 PDFs from that other host (next row) |
| `mid-educacao.curitiba.pr.gov.br` (SME file host: the school calendar PDFs; the Vale-Creche law since 0.42.0) | 404 (reported by the owner's assistant, who downloaded the PDFs on 2026-11-25; checked from this project on 2026-11-25 21:28:06 UTC with curl: 404) | No robots.txt, so no restriction (RFC 9309, 2.3.1.3). **Never contacted by the server.** Three PDFs downloaded by hand once on 2026-11-25, 02:16–02:18 UTC, inside the Visit-time of the page that links them; `city_calendar` carries the dates read from them ([how](#city_calendar-school-calendars-2026-bundled-since-0340)). The Vale-Creche law PDF downloaded by hand once on 2026-11-25 at 21:28 UTC; `city_service_guide` (`vale_creche`) links it ([how](#city_service_guide-guides-and-official-links-for-services-that-need-a-login-bundled-since-0280)) |
| `www.teatroguaira.pr.gov.br` (Centro Cultural Teatro Guaíra, Governo do Paraná, served by CELEPAR) | 200, `text/plain`, `Last-Modified: Fri, 20 Mar 2026 14:42:12 GMT`, fetched 2026-11-22 06:01 UTC with curl, User-Agent `curitibai-mcp/0.7`. One group, `User-agent: *` (Drupal default: allows CSS/JS/images under `/core/` and `/profiles/`, disallows `/core/`, `/profiles/`, `/README.txt`, `/web.config`, `/admin/`, `/comment/reply/`, `/filter/tips`, `/node/add/`, `/search/`, four `/user/...` paths, their `/index.php/` forms, `/print/`, `/external-print/`, `/noticias/aen/`, `/usuario/`, `/webservices/`); no `Crawl-delay`, no `Visit-time`, no `Request-rate` (full group in the `guaira_events` section) | `/calendario-eventos` and `/Evento/` allowed. **Contacted** (v0.17, `guaira_events`); robots.txt is re-read every 24 h by the server, which stops if the calendar becomes disallowed |
| `raw.githubusercontent.com` (GitHub raw file host; this repository's `data` branch) | 404, `text/plain` "404: Not Found" (checked 2026-11-22 06:55 UTC with curl) | No restriction (RFC 9309). **Contacted** (v0.18, `events_search` and `useful_phones`), only for the three fixed files `/Bossmann007/curitibai/data/events/events.json`, `/Bossmann007/curitibai/data/phones/phones.json` and `/Bossmann007/curitibai/data/phones/status.json` (v0.18.1), published by this project's own nightly workflow (below); and (`city_service_guide`, [ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)) `/Bossmann007/curitibai/refs/tags/v<version>/guides/guides.json`, one fixed file at this version's release tag, sha256-pinned, at most once an hour |
| `piloto-cbs.tributos.gov.br` (Receita Federal, pilot "calculadora de tributos do consumo") | 404 (reported in the v0.21.0 brief, 2026-11-23; no rules) | No restriction (RFC 9309). **Contacted** (v0.21, `tax_reform_curitiba`), only fixed `GET` routes under `/servico/calculadora-consumo/api/calculadora/dados-abertos/`, at most one request per 5 s |
| `servicodados.ibge.gov.br` (IBGE, indicators API) | 404, `text/plain` (read 2026-12-09 by the Research Desk, and again at the start of the 0.98.0 build with curl, User-Agent `curitibai-mcp/0.95`) | No restriction (RFC 9309). **Contacted** (0.98.0, `city_statistics`), only the two per-indicator `GET` routes under `/api/v1/pesquisas/indicadores/`, at most one request per 5 s. No other IBGE host is allowed |
| `download.inep.gov.br` (INEP file host) | 404 (read by Boss in a browser on 2026-12-09; re-read 2026-12-09 with curl, User-Agent `curitibai-mcp/0.99 (+https://github.com/Bossmann007/curitibai)`, verification on with the bundled intermediate: 404) | No restriction (RFC 9309). **Contacted** (v0.99, `school_ideb`) from the user's computer, only for `HEAD` and `GET` of `/ideb/resultados/divulgacao_anos_(iniciais|finais)_escolas_<year>.zip` |
| `lp.curitiba.pr.gov.br` (Prefeitura, NFS-e page `/notanacional`) | Has a `Visit-time` 0400-0645 UTC rule (v0.21.0 brief, 2026-11-23) | **The server never contacts it**: `tax_reform_curitiba` carries a fixed, dated note read by hand |
| `www.normasbrasil.com.br` (copy of Decreto 2.385/2025) | 404 (HTML "Página não encontrada", checked 2026-11-24 21:2x UTC with curl, User-Agent `curitibai-mcp/0.7`) | No restriction (RFC 9309). Read by hand once (one page, `/norma/decreto-2385-2025-curitiba_486274.html`). **The server never contacts it**: `city_calendar` carries the dated list |
| `www.legisweb.com.br` (Legisweb news, IPTU 2026 notes) | 200 (checked 2026-11-24 with curl): `User-Agent: *`, `Disallow:` (empty: everything allowed), `Crawl-delay: 10` | Allowed. Read by hand once (`/noticia/?id=32497` and `?id=32939`, 11 s apart). **The server never contacts it**: `city_calendar` carries the dated rule |
| `cvv.org.br` (Centro de Valorização da Vida, CVV; the 188 number in the `caps` and `estabilizacao psiquiatrica` notes, since 0.46.0) | 200, `text/plain; charset=utf-8` (checked 2026-11-25 22:51:21 UTC with curl, User-Agent `curitibai-mcp/0.46 (+https://github.com/Bossmann007/curitibai)`): `User-agent: *`, `Disallow: /wp-admin/`, `Allow: /wp-admin/admin-ajax.php`, a `Sitemap` | `/` is allowed. Read by hand once (the home page `/`, 22:51:32 UTC): "Nosso atendimento é realizado pelo telefone 188 (24 horas por dia e sem custo de ligação)", "Converse gratuitamente com um dos nossos voluntários, em todo o Brasil, 24 horas por dia LIGUE 188". **The server never contacts it** and no link to it is returned: the notes carry the number only |
| `www.gov.br` (Governo Federal portal; the Ministério das Mulheres' "Ligue 180" page, for the 180 and 190 numbers in the `centro de referencia da mulher` note, since 0.52.0) | 200, `text/plain; charset=utf-8` (checked 2026-11-26 00:56:51 UTC with curl, User-Agent `curitibai-mcp/0.52 (+https://github.com/Bossmann007/curitibai)`): a `Sitemap` line, a `Yandex` group and a `User-Agent: *` group whose rules disallow `/economia/pt-br/internet/*`, `/*sendto_form$`, `/*folder_factories$` and paths under `/ebserh/` and `/mre/`; no `Crawl-delay` | `/mulheres/pt-br/ligue180` is not disallowed. Read by hand once (that page, 00:57:01 UTC, 200): "A ligação é gratuita e o serviço funciona 24 horas por dia, todos os dias da semana" and "Em casos de emergência, deve ser acionada a Polícia Militar, por meio do 190"; the page footer says the site's content is under Creative Commons Atribuição-SemDerivações 3.0 (CC BY-ND 3.0). Only the two numbers and their labels are used, the ministry cited. **The server never contacts it** and no link to it is returned; the copy was deleted after reading. Reread 2026-11-27 01:01:44 UTC with User-Agent `curitibai-mcp/0.68 (+https://github.com/Bossmann007/curitibai)` (200, same groups): `/pncp/` is not disallowed; the gov.br/pncp "Dados Abertos" page was read by hand once for the PNCP terms ([v0.89](#procurement_search-mode-plan-pncp-annual-procurement-plans-since-0890)). **Since 0.106.0 contacted by the weekly fuel collector (`scripts/fetch-fuel-prices.mjs`, run by GitHub Actions), never by the MCP server**: robots.txt, then three files under `/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/shpc/qus/`, GET only (HEAD answers 403 there). Read 2026-12-09 05:22:51 UTC by that collector, User-Agent `curitibai-mcp/0.101 (+https://github.com/Bossmann007/curitibai)`: 200, 671 bytes, `Last-Modified` 2024-04-15; its `User-Agent: *` rules do not disallow those paths; the collector checks this on every run and stops before any file when they do ([fuel_prices](#fuel_prices-anp-fuel-price-survey-weekly-copy-since-01060)) |
| `www.legislacao.pr.gov.br` (Paraná legislation) | 404 (checked 2026-11-19 with curl) | No restriction (RFC 9309). Read by hand once (Portaria DETRAN 907/2025 page and its annex PDF). **The server never contacts it** |

Some requests were made to `mid-dadosabertos` and the UFPR mirror while these sources were evaluated, before this rule
was set: directory listings, the start of the 156 CSV, two 30-second throughput tests and one aborted full download
(about 170 MB in total). None have been made since, and the code cannot contact either host.

## Implemented

### `open_datasets_search`: Portal de Dados Abertos de Curitiba catalogue search

| Field | Value |
|---|---|
| URL | `POST https://dadosabertos.curitiba.pr.gov.br/conjuntodado/`, form fields `Parametros.Termo`, `Parametros.IndicePagina`, `cookie=true` |
| Format | HTML. 5 dataset cards per page (detail link `conjuntodado/detalhe?chave=<GUID>`, title, publishing body, description, file formats, "Atualizado em"), a "N resultados" total or "Nenhum resultado encontrado", and a pager |
| API | No REST/CKAN API (`/api/3/action` returns 404, per the prior-art check). The search is a read-only form POST |
| Behavior | Accents match literally: "saude" and "transporte" match; "onibus", "feira(s)", "escola(s)", "lixo", "residuos" return nothing. Filtered pages take 1–6 s. Unfiltered pages 2–3 took 20–40+ s. Rechecked 2026-11-22: "saúde"/"saude" and "educação"/"educacao" both matched; "ônibus", "onibus", "escola", "lixo", "resíduos", "feira(s)" still nothing; "transporte coletivo" found "Transporte Coletivo de Curitiba"; "coleta" and "educação" found unrelated datasets, so they are not synonyms |
| What the server does | When page 1 has no results, retries page 1 once with the accent-free query (if different), then once with the synonym in `src/sources/portalSynonyms.ts` (if any); `note` says which query matched. A failed retry keeps the empty answer as `partial` |
| License / terms | Footer: CC BY 4.0. Usage rules (`/informacoes/regrasutilizacao/5`): free use for any lawful purpose. Conditions: cite the source body, say the data was accessed via the Portal de Dados Abertos de Curitiba, and include the sentence "O Portal de Dados Abertos de Curitiba e o órgão ou entidade de onde foram acessados os dados não garantem sua autenticidade, qualidade, integridade e atualidade após terem sido disponibilizados para uso secundário." |
| Fixtures | `test/fixtures/portal_busca_saude.html` (results block for "saude"), `test/fixtures/portal_busca_vazia.html` ("onibus", no results) |

### `dataset_files`: a dataset's file links

| Field | Value |
|---|---|
| Step 1 | `GET https://dadosabertos.curitiba.pr.gov.br/conjuntodado/detalhe?chave=<GUID>` (HTML, up to ~200 KB). The DOWNLOAD button calls `downloadArquivos('<dataset GUID>', '<extension GUID>')`. The extension GUID was `377f4e23-0e4f-4f11-954f-ae06ba689558` for all three datasets checked (Unidades de Atendimento, 156, Receitas e Despesas), but it is read from the page. Datasets without files have no such call (e.g. "Transporte Coletivo de Curitiba"). An unknown GUID returns HTTP 500 |
| Step 2 | `GET https://dadosabertos.curitiba.pr.gov.br/ConjuntoDado/DownloadArquivos/?conjuntoDadoChave=<GUID>&conjuntoDadoExtensao=<GUID>&pagina=<n>&tamanhoPagina=50` → JSON `{sucesso, tabela, paginacao:{pagina, totalPaginas, total}, erro}`. `tabela` is an HTML table: file link, data-dictionary link, "Atualização" (dd/mm/yyyy hh:mm), "Tamanho". ~0.5 s |
| Output | Name, https link, format (from the extension), dictionary link, update time, size. **The links point to `mid-dadosabertos.curitiba.pr.gov.br` and are returned without being fetched** |
| Example | Unidades de Atendimento: 25 files, 1 page. 156: 676 files, 14 pages, each daily CSV about 130 MB |
| License / terms | As above |
| Fixtures | `test/fixtures/portal_detalhe_unidades.html` (title and button only), `test/fixtures/portal_detalhe_transporte.html` (no files), `test/fixtures/portal_arquivos_unidades.json` (3 of 25 rows, pagination as served) |

### `health_units_search`: Ministry of Health CNES open API

Checked live on **2026-11-19** with curl, User-Agent `curitibai-mcp/0.2`. The PNCP Consulta API (v0.3) was checked the same day with curl and User-Agent
`curitibai-mcp/0.3`.

| Field | Value |
|---|---|
| URL | `GET https://apidadosabertos.saude.gov.br/cnes/estabelecimentos?codigo_municipio=410690&status=1&limit=20&offset=<page-1>` (410690 = Curitiba, IBGE). Optional `codigo_tipo_unidade=<code>`. Unit type labels: `GET /cnes/tipounidades` → `{"tipos_unidade":[{codigo_tipo_unidade, descricao_tipo_unidade}]}` (39 types) |
| Documentation | Swagger 2.0 at `https://apidadosabertos.saude.gov.br/static/swagger.json` (UI at `/v1/`), "DEMAS - API de Dados Abertos", version 1.8.32. Filters: `codigo_tipo_unidade`, `codigo_uf`, `codigo_municipio`, `status` (1 active, 0 inactive), surgical/obstetric centre flags, `data_atualizacao`. **No name filter** |
| Format | JSON `{"estabelecimentos":[...]}`, 37 fields per unit (CNES code, trade and legal names, CNPJ, natureza jurídica code, unit type code, address, CEP, neighbourhood, phone, e-mail, coordinates, opening hours, flags, `data_atualizacao`). No total count. ~0.3–1.2 s per page. `Cache-Control: public, max-age=300` |
| Paging | `limit` ≤ 20 (the docs say so; `limit=21` silently returned 20). **`offset` is a page index, not an item offset**: with `limit=3`, `offset=1` returned items 4–6 and `offset=3` items 10–12. Past the end: `[]`. So the server keeps the page size fixed at 20 and resumes with `next_page` plus `next_skip` (matches already returned from that page) |
| What the server does | Requests active units only (`status=1`), pages until `limit` units match, at most 20 per call and none started after 20 s, through the CNES host gate (`src/hostGate.ts`, ADR 0003: at least 400 ms between request starts from the process, a turn more than 5 s away is `rate_limited`, and after a failure no request for 60 s, a 429's Retry-After when longer, at most 1 hour, or the 10-minute block after a refusal), reports how many records it `discarded` as non-public or incomplete, filters names client-side (accents and case ignored), and resolves `unit_type` text through `/cnes/tipounidades` (one code → sent as `codigo_tipo_unidade`; several → filtered client-side) |
| Person names | A sample of 60 active type-22 units ("CONSULTORIO ISOLADO") had 29 with natureza jurídica `4000` (pessoa física, no CNPJ) whose trade name is the practitioner's name. Names of people also appear under `2135` (empresário individual) and `2232` (sociedade simples). **Owner decision (2026-11-19):** return only units whose natureza jurídica code is `1xxx` (public administration); drop every other group and any record with the code missing or malformed (fail closed). No name detection by text. Private clinics, consultórios and non-profit hospitals (3xxx) are therefore out of scope |
| Fields returned | CNES code, trade name (`nome_fantasia`), unit type code and label, address (street + number), neighbourhood, CEP, unit phone, management sphere (`descricao_esfera_administrativa`). Not returned: legal name, CNPJ, e-mail, coordinates, hours, flags |
| Terms / licence | No terms page for the API itself was found. Three notices disagree, each opened on 2026-11-19: (1) the API's Swagger `info.license` is **MIT** (`https://apidadosabertos.saude.gov.br/static/swagger.json`); (2) the Portal de Dados Abertos do SUS home page says "Todo o conteúdo deste site está publicado sob a licença Creative Commons Atribuição-SemDerivações 3.0" (**CC BY-ND 3.0**, `https://dadosabertos.saude.gov.br/`); (3) the portal's Cartilha de Dados Abertos do SUS (2025) says "Esta obra é disponibilizada nos termos da Licença Creative Commons – Atribuição – Não Comercial – Compartilhamento pela mesma licença 4.0 Internacional" (**CC BY-NC-SA 4.0**; it covers the booklet itself, `https://dadosabertos.saude.gov.br/Cartilha-de-Dados-Abertos-do-SUS_ISBN.pdf`). The Ministry's open-data page (`https://www.gov.br/saude/pt-br/acesso-a-informacao/dados-abertos`) was seen only in a search summary, not opened. Nothing found forbids automated access. **Owner decision (2026-11-19):** treat the data under the strictest notice (attribution, non-commercial, no derivatives): query live, return selected fields with values unchanged, attribute in `license_note` (Ministério da Saúde, CNES, Portal de Dados Abertos do SUS, links to the three notices), and commit no real CNES records |
| Fixtures | **Synthetic**: `test/fixtures/cnes_estabelecimentos_synthetic.json` and `test/fixtures/cnes_tipounidades_synthetic.json` have the real JSON shape with invented values (marked in a `_synthetic` key) |

The repository's Apache-2.0 licence covers the code only, not data from any source.

### `procurement_search`: PNCP Consulta API (contratações of Curitiba municipal bodies)

Checked live on **2026-11-19** with curl, User-Agent `curitibai-mcp/0.3`, before any code was written.

| Field | Value |
|---|---|
| URL | `GET https://pncp.gov.br/api/consulta/v1/contratacoes/publicacao?dataInicial=<yyyyMMdd>&dataFinal=<yyyyMMdd>&codigoModalidadeContratacao=<code>&codigoMunicipioIbge=4106902&pagina=<n>&tamanhoPagina=50` (4106902 = Curitiba, 7-digit IBGE code). No trailing slash (see notice 11/26 below) |
| Documentation | OpenAPI 3.0.1 at `https://pncp.gov.br/api/consulta/v3/api-docs` (UI at `/api/consulta/swagger-ui/index.html`): "API PNCP CONSULTA", `info.version` **1.0**, contact Serpro. No `license` field. The manual at `https://pncp.gov.br/manual/pt-br/latest/` is the *Manual de Integração do PNCP* v. 2.6 (the publishing API); no Consulta-specific manual was found. Several of its pages (sections 4–6 and `contratacao/index.html`) could not be read: the host reset most connections |
| Date range | 365 days is accepted (2025-11-18 to 2026-11-18 answered 200 in 1.9 s for modality 8, 164 pages; rechecked 2026-11-19); a 687-day range answered 422. 366 days was not tried |
| Parameters | `dataInicial`, `dataFinal` (`yyyyMMdd`, required), `codigoModalidadeContratacao` (**required**: without it the API answers 400 "Required request parameter ... is not present"), `pagina` (required, ≥ 1), `tamanhoPagina` (10–50; 51 answered 400 "Tamanho de página inválido"). Optional filters: `uf`, `codigoMunicipioIbge`, `cnpj`, `codigoUnidadeAdministrativa`, `codigoModoDisputa`, `idUsuario`. A date range over 365 days answers 422 "Período inicial e final maior que 365 dias" |
| Municipality / body filter | `codigoMunicipioIbge=4106902` filters by the buying unit's municipality and returns every sphere (federal, state, municipal, other) with a unit in Curitiba. `cnpj=<14 digits>` filters one body (an 8-digit root answered 422 "CNPJ do Órgão/Entidade inválido"), but it was slower (18 s and 37 s per page against 8–13 s). **The server uses `codigoMunicipioIbge` and keeps only the bodies listed below (client-side, exact 14-digit CNPJ, fail closed)** |
| Format | JSON `{data:[...], totalRegistros, totalPaginas, numeroPagina, paginasRestantes, empty}`. **An empty result is HTTP 204 with no body** (modalities 2, 3, 5, 7, 10, 13, 14 in the window below). `Cache-Control: no-cache, no-store`. No rate-limit headers |
| Record fields | Body (`orgaoEntidade`: `cnpj`, `razaoSocial`, `esferaId`, `poderId`), unit (`unidadeOrgao`: `nomeUnidade`, `codigoIbge`, `municipioNome`, ...), `objetoCompra`, `modalidadeId`/`modalidadeNome`, `situacaoCompraId`/`situacaoCompraNome`, `valorTotalEstimado`, `valorTotalHomologado`, `dataPublicacaoPncp`, `dataAberturaProposta`, `dataEncerramentoProposta`, `numeroControlePNCP`, `anoCompra`, `sequencialCompra`, plus `informacaoComplementar`, `justificativaPresencial`, `processo`, `linkSistemaOrigem`, `usuarioNome` (the publishing platform), `amparoLegal`, `fontesOrcamentarias`. **This endpoint has no supplier (fornecedor) field**; suppliers appear in contracts and price-registration minutes, which are not queried |
| Latency | 8–13 s for a page of 50, about 3 s for a page of 10. The host reset roughly half of the connections during the checks (curl error 56) and answered on a retry |
| Rate limits | None documented in the pages that could be read, no rate-limit headers on 200 responses. **But the API answered HTTP 429** once, after about 20 requests in two minutes (headers of that response not captured); the same request answered 200 a minute later. The server sends at most 5 page requests per call, sequentially, and starts none after 20 s (so usually 2 or 3), through the PNCP host gate (`src/hostGate.ts`, ADR 0003: at least 6 s between request starts from the process, so at most 20 in 2 minutes; a turn more than 10 s away is `rate_limited`; after a failure no request for 60 s, a 429's Retry-After when longer, at most 1 hour, or the 10-minute block after a refusal; following `next_page` inside the wait makes no request and returns the same error), and retries a request once after a connection error (not after a timeout). An HTTP 429 is returned as `rate_limited` (the message gives the `Retry-After` wait, or about 1 minute), retried once only when `Retry-After` is 5 s or less. The 20 s count includes any 429 retry wait; when that budget stops the scan, `note` says so. A 429 on a later page keeps the first page as `partial`, with the wait in `note` (also for CNES and the portal search) |
| Terms / licence | No terms of use for the API were found: `https://pncp.gov.br/app/termos-de-uso` is the single-page app's fallback page, and the app bundle has no terms text. The PNCP site on gov.br (`https://www.gov.br/pncp/pt-br`, its "Dados Abertos" page `https://www.gov.br/pncp/pt-br/acesso-a-informacao/copy_of_dados-abertos`) says "Todas as buscas podem ser feitas sem necessidade de cadastro ou login" and its footer says "Todo o conteúdo deste site está publicado sob a licença Creative Commons Atribuição-SemDerivações 3.0 Não Adaptada" (**CC BY-ND 3.0**; it covers the site, and no other licence names the API data). Nothing found forbids automated access. The server attributes the source in `license_note` |
| Notice | gov.br/pncp communiqué Nº 11/26 (2026-11-17): after a Spring Boot update, API URLs must not end with `/` (HTTP 404); in production from 2026-12-17. The URL above has no trailing slash |
| Modality codes | From `GET https://pncp.gov.br/api/pncp/v1/modalidades` (the domain service the manual's section 7.4 points to), 20 codes: 1 Leilão - Eletrônico, 2 Diálogo Competitivo, 3 Concurso, 4 Concorrência - Eletrônica, 5 Concorrência - Presencial, 6 Pregão - Eletrônico, 7 Pregão - Presencial, 8 Dispensa, 9 Inexigibilidade, 10 Manifestação de Interesse, 11 Pré-qualificação, 12 Credenciamento, 13 Leilão - Presencial, 14 Inaplicabilidade da Licitação, 15 Chamada pública, 16 Concorrência – Eletrônica Internacional, 17 Concorrência – Presencial Internacional, 18 Pregão – Eletrônico Internacional, 19 Pregão – Presencial Internacional, 20 Diálogo Competitivo Internacional |
| Status codes | Manual 7.13 (`tabelas_de_dominio/situacao_da_contratacao.html`): 1 Divulgada no PNCP, 2 Revogada, 3 Anulada, 4 Suspensa |
| Public page | `https://pncp.gov.br/app/editais/<cnpj>/<ano>/<sequencial>`: the app's `editais` route with child path `:cnpj/:ano/:sequencial` (read from the app bundle `src_app_pages_consultas_consultas_module_ts`). Built from validated digits; `linkSistemaOrigem` (free text, sometimes without a scheme) is never returned |
| Fixtures | **Synthetic**: `test/fixtures/pncp_contratacoes_synthetic.json` has the real JSON shape. The CNPJs and names of the listed bodies (and of the excluded test body) are the real public ones, because the allowlist needs them; every other value is invented, with planted supplier keys, a CPF, an e-mail, a phone and person names so the tests can prove they never leave |

Research-only requests on 2026-11-19 (not made by the code): `/api/pncp/v1/modalidades`, `/api/pncp/v3/api-docs`, one
`/api/search/` query, the app's JavaScript bundles, the manual pages, and a walk of every result page for modalities 4,
6, 8, 9, 11 and 12 (62 pages of 50, one request at a time), plus page 1 of every other modality code (1–20) to list the bodies below.

**Text search (v0.19.1, checked 2026-11-22 with curl, User-Agent `curitibai-mcp/0.19.1`, GET only, at least 6 s
between requests).** On 2026-11-22 `procurement_search {query:"merenda"}` took 25 s and returned 0 items, partial,
after 4 Consulta pages: the Consulta API has no text parameter (its OpenAPI lists none), so a query was matched
client-side page by page at 8–13 s per page. Findings:

| Field | Value |
|---|---|
| URL | `GET https://pncp.gov.br/api/search?q=<text>&tipos_documento=edital&ordenacao=-data&status=todos&municipios=4006&modalidades=<code>&pagina=<n>&tam_pagina=100` (no trailing slash: both forms answered 200; notice 11/26) |
| Documentation | **None found**: not in the Consulta OpenAPI (`/api/consulta/v3/api-docs`) nor in the *Manual de Integração*. It is the search behind the public site's "Buscar" page: the app bundle's `environment` sets `searchURL:"/api/search"`, and the result panel (`default-src_app_result-panel_...js`) builds exactly these parameters (`q`, `tipos_documento`, `ordenacao` default `-data`, `pagina`, `tam_pagina`, `status`, `anos`, `orgaos`, `unidades`, `esferas`, `poderes`, `ufs`, `municipios`, `modalidades`, ...) |
| Access | No key, no login, no cookie; `access-control-allow-origin: *`; `cache-control: max-age=120`. The app's CAPTCHA (`usarCaptcha`) guards only the detail of a `compras` record (`getDetail` in the `consultas` chunk), never the search, and the server never asks for that detail. gov.br/pncp: "Todas as buscas podem ser feitas sem necessidade de cadastro ou login". robots.txt: 404 (no rules) |
| Filters | `municipios` takes PNCP's own municipality id, not the IBGE code: **Curitiba is 4006** (read from `municipio_id` of records with `codigo_ibge` 4106902). `modalidades=9` returned only modality 9. `q` matches the object and the body name ("FAS" found FUNDACAO DE ACAO SOCIAL FAS). `tam_pagina=100` worked. `q` matches whole words ("merend" does not find "merenda"). No date filter: `anos` filters by the purchase year (`ano`), not the publication date (with `anos=2024&anos=2025` a 2024 purchase published 2026-03-20 came back), so it is not used and the window is applied client-side. A window far in the past therefore needs more pages: every newer match is read first |
| Order | `ordenacao=-data` sorts by `data_atualizacao_pncp`, newest first (publication dates are not in order: an item published 2026-01-07 sat among items of 2026-11-17 because it was updated then). An update is never before publication, so once a page reaches updates older than `from`, no later item can be in the window and the scan stops |
| Latency | 0.45–1.7 s per page of 50–100 (against 8–13 s for a Consulta page of 50) |
| Record fields | Flat: `numero_controle_pncp`, `orgao_cnpj`, `orgao_nome`, `codigo_ibge`, `municipio_id`, `ano`, `numero_sequencial` (strings), `modalidade_licitacao_id`, `description` (the object), `valor_total_estimado`, `situacao_id`/`situacao_nome`, `data_publicacao_pncp`, `data_atualizacao_pncp`, `data_inicio_recebimento_propostas`, `data_fim_recebimento_propostas`, **plus** `fornecedor_*`, `usuario_nome`, `informacao_complementar`, `link_sistema_origem`. `parseSearch` copies only the first group into the Consulta shape and runs the same field-by-field builder, allow-list and modality gate |
| Live "merenda" (2026-11-22) | `municipios=4006`, all modalities: 21 results, none from a listed Curitiba municipal body except one Fundação Cultural inexigibilidade (modality 9, object withheld, so not matched); the others are federal, state and consortium bodies with a unit in Curitiba |
| Connection resets | As on 2026-11-19, most new connections were reset (curl error 56) and answered on a later attempt; after about 40 requests in 40 minutes every connection was reset for several minutes, and the research stopped. The server keeps its single retry after a connection error and the 6 s gate (since v0.19.2 the site search retries on the gate's next turn instead of at once: on 2026-11-22, after v0.19.1, one `{query:"merenda"}` call failed the search with `network error` and fell back, while a plain curl to the same URL right after answered HTTP 200 and the next request to the home page was reset) |

Decision: `procurement_search` uses the site search when `query` is set (same host, same gate, budget, page cap,
cache and fail-closed parsing; a result is kept only when its returned object or body name contains the query, so a
withheld object never matches), and the Consulta API otherwise. The query is sent accent-stripped and lower-cased.
Owner decision (Enzo, 2026-11-22): the endpoint is undocumented and may change, so when the search fails (network
error, timeout or HTTP error after the single retry) or its format fails the strict check (`layout_changed`), the
same call falls back to the Consulta scan (same gate, same 20 s budget for the whole call, same allow-list and
masking) and `note` says the fast search was unavailable. The search request times out after 8 s
(`PNCP_SEARCH_TIMEOUT_MS`; Consulta keeps 25 s), so the scan's first page can still start within the 20 s budget.
That search failure is not remembered by the gate (the Consulta API is another service on the host); after a timeout,
5xx or changed format the search alone is not asked again for 10 minutes in the process (`SEARCH_DOWN_MS`), and calls
go straight to the scan meanwhile; a 4xx for one page or query is not remembered. Since v0.19.2 a connection error
(reset, empty reply, reset while the body is read) is retried once on the gate's next turn (6 s later), skipped when
that turn would start after the 20 s budget minus the 8 s search timeout and 1 s, and the search is remembered as down only
after two connection errors in a row, across calls; a search answer resets that count.
`next_page_source` says which pages `next_page` counts. A 429 or a refusal never falls back: the gate remembers it for the
whole host and the call returns `rate_limited` or the refusal as before.

**Curitiba municipal bodies, read from PNCP.** Every body with a buying unit in Curitiba (`codigoIbge` 4106902) and
`esferaId` `M` in the results published from 2026-10-01 to 2026-11-18 (modalities 1, 4, 6, 8, 9, 11 and 12 had results;
2, 3, 5, 7, 10 and 13–20 answered 204, no results), plus the two municipal companies PNCP lists
with `esferaId` `N`. A body that published nothing in that window is not in the list and its procurement is not
returned until the list is updated:

| CNPJ | Name in PNCP (`razaoSocial`) | `esferaId` |
|---|---|---|
| 76417005000186 | MUNICIPIO DE CURITIBA | M |
| 76417005001743 | MUNICIPIO DE CURITIBA | M |
| 77636520000110 | CAMARA MUNICIPAL DE CURITIBA | M |
| 13792329000184 | FUNDO MUNICIPAL DA SAUDE | M |
| 14682109000160 | FUNDO DE URBANIZACAO DE CURITIBA | M |
| 14814139000183 | FUNDACAO ESTATAL DE ATENCAO A SAUDE - FEAS | M |
| 03518900000113 | INSTITUTO CURITIBA DE SAÚDE - PR | M |
| 07505809000114 | INSTITUTO MUNICIPAL DE TURISMO - CURITIBA TURISMO | M |
| 75123125000108 | FUNDACAO CULTURAL DE CURITIBA | M |
| 76568930000108 | FUNDACAO DE ACAO SOCIAL FAS | M |
| 76582337000116 | INST DE PESQUISA E PLANEJ URBANO DE CURITIBA IPPUC | M |
| 76608736000109 | INSTITUTO DE PREVIDENCIA DOS SERVIDORES DO MUNICIPIO DE CURITIBA | M |
| 78802394000199 | INSTITUTO MUNICIPAL DE ADMINISTRACAO PUBLICA | M |
| 75076836000179 | URBS URBANIZACAO DE CURITIBA S/A | N |
| 76495696000136 | COMPANHIA DE HABITACAO POPULAR DE CURITIBA | N |

Not included: `81374949000153` "PROMOTOR TESTE BNC" (`esferaId` `M`, unit in Curitiba): a test body of a publishing
platform, with objects such as "teste". This is why the filter is an explicit list and not `esferaId == "M"`.

**Person names in `objetoCompra`.** In the real Curitiba sample, one inexigibilidade object names two public servants,
and objects of direct awards can name a contracted natural person (an instructor, an artist). Text cannot be told apart
from a name by a heuristic (the same lesson as the CSV header check), so the server gates by modality.
**Owner decision (2026-11-19):**

- Modalities **8 (Dispensa), 9 (Inexigibilidade), 12 (Credenciamento; added by owner decision 2026-11-21, v0.13.2,
  because an accreditation can name the accredited person), 14 (Inaplicabilidade da Licitação)** and any code not in
  the table above: `object` is `null` and `object_withheld` is `"may_name_a_person"`. Body, modality, estimated value, status,
  dates and the PNCP link are still returned; the official page is one click away.
- All other modalities: `object` is returned as published, except that CPF/CNPJ-shaped digit runs (10 or more digits,
  dots, slashes and hyphens allowed, or CPF/CNPJ groups split by spaces), e-mail addresses and phone numbers are
  replaced by `[masked]`, whitespace is collapsed, and the text is cut at 300 characters (`object_truncated: true`).
  Before masking, hyphens, dashes and minus signs (U+00AD, U+2010–U+2015, U+2212, U+FE58, U+FE63, U+FF0D) become "-",
  invisible characters (U+200B–U+200D, U+2060–U+2064, U+FEFF) are removed, underscores between digits (with any
  spaces) count as one space, and whitespace is collapsed. Number groups may be split by one or two spaces, or by a
  hyphen, slash or dot with spaces around it; a bare DDD (leading 0 allowed) may be followed by a separator and 8 or 9
  glued digits ("41 999998888", "041 33334444"); e-mails may have spaces around "@" (then only the word next to it is
  masked) and must end in a letters-only label. At most 8,000 raw characters are read, and only the first 2,000
  collapsed characters are examined; when the text is cut, the last 400 masked characters are never shown, so an
  identifier split by the cut cannot leak. These are the
  formats covered, not a guarantee.
  These objects can still, rarely, contain a person's name. The masking fails closed and also hides some public
  numbers: amounts with 10 or more digits, long process numbers, two 4-digit numbers joined by a space or hyphen
  (for example "2026-3333"), and 2 digits (or 0 plus 2 digits) followed by 8 or 9 digits. Since v0.13.2 (owner
  decision 2026-11-21) two year-like numbers joined by a space, hyphen or dot ("2025 - 2026", "2026-2027") are masked
  too, because an 8-digit phone can look like that (fails closed; it was an exemption before). "2025/2026", with a
  slash, is not phone-shaped and is kept. The official text is on the linked page.
- The `query` text matches only the object the tool returns (after masking) and the body name, never a withheld object.
- No supplier is ever returned (the endpoint has none, and the output is built field by field).

**Prior art (2026-11-19, `gh search repos "pncp mcp"`):** `mcp-dir/pncp-mcp` (MIT), `pipeworx-io/mcp-brazil-pncp`
(MIT), `marlonnotebooklm-rgb/pncp-mcp` (no licence). Generic national search servers; none applies a host allowlist,
a Curitiba body list or a person-data gate. Not adopted: the tool is about 430 lines inside this server and reuses its
HTTP client, cache and envelope.

### `procurement_search` mode `plan`: PNCP annual procurement plans (since 0.89.0)

Checked live on **2026-11-27** (UTC) with curl, User-Agent `curitibai-mcp/0.68 (+https://github.com/Bossmann007/curitibai)`,
GET only, at least 6 s between requests to the host except where noted, before any code was written.

| Field | Value |
|---|---|
| URL | `GET https://pncp.gov.br/api/pncp/v1/orgaos/<cnpj>/pca/<ano>/consolidado/unidades?pagina=1&tamanhoPagina=500`, then `GET https://pncp.gov.br/api/pncp/v1/orgaos/<cnpj>/pca/<ano>/valorescategoriaitem`. No trailing slash (notice 11/26) |
| Documentation | The PNCP API's OpenAPI at `https://pncp.gov.br/api/pncp/v3/api-docs` (the *Manual de Integração* API): both routes are `GET` with no `security` entry (the user routes, by contrast, list `bearerAuth`). Summaries: "Consultar Planos de Contratação Consolidados das Unidades por Órgão e Ano" and "Consultar Valores de Planos de Contratação de um Órgão por Categoria" |
| Access and terms | No key, no login, no cookie; `access-control-allow-origin: *`; `cache-control: no-cache, no-store`. The gov.br/pncp "Dados Abertos" page (`https://www.gov.br/pncp/pt-br/acesso-a-informacao/copy_of_dados-abertos`, reread 2026-11-27 01:01:54 UTC, 200) says the APIs give "itens do plano de contratações anual, contratos e atas de registro de preço" and "Todas as buscas podem ser feitas sem necessidade de cadastro ou login"; its footer: CC BY-ND 3.0 for the site. No terms for the API data were found. `www.gov.br/robots.txt` reread 01:01:44 UTC (200): `/pncp/` is not disallowed. The PNCP requests below started before that reread; robots.txt of `pncp.gov.br` was read first |
| Licence decision | **Owner decision (Enzo, 2026-11-27):** the CC BY-ND 3.0 licence covers the gov.br site, and the PNCP API has no licence of its own, so mode `plan` returns only aggregate facts (totals per body, category and unit), credited to PNCP with the source link (`license_note`, `source_url`) |
| Units answer | A JSON array, one row per requesting unit: `cnpj`, `razaoSocial`, `anoPca`, `codigoUnidade`, `nomeUnidade`, `sequencialPca`, `quantidade` (items), `valorTotal`, `dataPublicacaoPncp`, `dataAtualizacao`, `dataAtualizacaoGlobalPCA`, `numeroControlePNCP`, `esfera`, `poder`. Município de Curitiba (`76417005000186`) 2027: 31 units (CGM, SMMA and its departamentos, ...), 4,897 items, R$ 4,161,572,267.52, which equals `valorTotal` of `/pca/2027/consolidado` (published 2026-06-26, updated 2026-08-31) |
| Categories answer | A JSON array: `categoriaItemId`, `categoriaItemNome`, `quantidadeItens`, `valorTotal`. Município de Curitiba 2027: Material 4,116 items R$ 172,985,503.18; Serviço 742, R$ 3,044,914,655.75; Obra 39, R$ 943,672,108.59 |
| No plan | IPPUC (`76582337000116`) 2027: units 404 with `"message":"CNPJ do Órgão/Entidade inválido."` (although the CNPJ is a listed body), `consolidado` 404 "Nenhum Plano de Contratações Anual cadastrado para o ano informado.", `valorescategoriaitem` 422 "Nenhum Plano de Contratação Anual cadastrado para o ano informado." The server treats 404 and 422 as no plan and says which status PNCP gave |
| Latency | 0.06–0.17 s per answer; the units answer with `tamanhoPagina=500` was 13,431 bytes |
| What is returned | Totals only: body, year, item count, planned total, first publication, last update, the categories and the units with the largest totals. Item rows (`/pca/<ano>/<sequencial>/itens`: description, quantity, unit price, requesting unit, desired date) are not read: thousands per body, and free text. Unit and body names go through the object mask (CPF/CNPJ-shaped numbers, e-mails, phones) |
| Fixtures | **Synthetic**: `test/fixtures/pncp_pca_units_synthetic.json` and `test/fixtures/pncp_pca_categories_synthetic.json` have the real JSON shape and the real CNPJ of the city; every other value is invented, with an e-mail and a phone planted in a unit name and three rows that must be dropped (another body, another year, no value) |

**Consulta PCA route, not used.** The brief named the Consulta API's PCA routes (`https://pncp.gov.br/api/consulta/v3/api-docs`,
read 00:54:31 UTC, 200): `/v1/pca/atualizacao` (by update date, optional `cnpj`), `/v1/pca/usuario` (needs the
publishing platform's `idUsuario`) and `/v1/pca/` (needs a catalogue class, no CNPJ filter). `GET
/api/consulta/v1/pca/atualizacao?dataInicio=20251127&dataFim=20261126&cnpj=76417005000186&pagina=1&tamanhoPagina=10`
timed out twice at 40 s with no byte (00:55:00 and 00:55:47 UTC) and answered the third time (00:56:34 UTC) in 27.8 s:
`totalRegistros` 9,015, `totalPaginas` 902, items of the 2026 plan first and no year filter. Too slow for a 20 s call.
Its records have no supplier field either.

Requests on 2026-11-27 (UTC), in order: `pncp.gov.br/robots.txt` 00:54:17 (404); `/api/consulta/v3/api-docs` 00:54:31
(200); the Consulta PCA request above, three attempts 00:55:00–00:57:01; `/api/pncp/v3/api-docs` 00:57:21 (200, 4.1 s);
the city's 2027 `valorescategoriaitem` 00:57:45 and `consolidado` 00:57:52 (200); the app's `/app/` page (200) and two
attempts at its `main.*.js` bundle, both reset (curl error 56), about 00:58, to look for a public PCA page route (not
found, so no link is returned); IPPUC's 2027 `valorescategoriaitem` 00:59:05 (422) and `consolidado` 00:59:12 (404);
the city's 2027 units with `tamanhoPagina=10` 01:01:00 (200, 10 rows), one item page of its plan 2
(`/pca/2027/2/itens?pagina=1&tamanhoPagina=10`) 01:01:14 (200; read to decide, not used) and the units with
`tamanhoPagina=500` 01:01:34 (200, 31 rows); `www.gov.br/robots.txt` 01:01:44 and the gov.br/pncp page 01:01:54;
IPPUC's 2027 units 01:02:39 (404).

### `weather_forecast` and `weather_alerts`: INMET forecast and warnings API

Checked live on **2026-11-19** with curl, User-Agent `curitibai-mcp/0.5`, one request per URL, before any code was
written; the built tools were then run against the live API twice each (before and after review fixes), four
requests in all.

| Field | Value |
|---|---|
| Forecast URL | `GET https://apiprevmet3.inmet.gov.br/previsao/4106902` (4106902 = Curitiba, 7-digit IBGE code). 200, `application/json`, 268,045 bytes, 2.4 s |
| Forecast format | `{"4106902": {"dd/mm/yyyy": day, ...}}`, 5 dates starting today (America/Sao_Paulo). **The first two days** are `{manha, tarde, noite}`; **the last three** are one whole-day object with the same fields. Fields per entry: `resumo`, `tempo` (empty when checked), `temp_max`, `temp_min`, `umidade_max`, `umidade_min`, `dir_vento`, `int_vento`, `dia_semana`, `nascer`, `ocaso`, temperature trends (`temp_max_tende`, `temp_min_tende`), `estacao`, `hora`, `fonte`, `uf`, `entidade`, and base64 icons (`icone`, `*_tende_icone`, about 4–21 KB each, most of the body) |
| Forecast output | Per day: `date` (ISO), `weekday` (`dia_semana`); per period (`morning`/`afternoon`/`night`, or `whole_day`): summary (`resumo`), min/max temperature, min/max humidity, wind direction and intensity, sunrise (`nascer`) and sunset (`ocaso`), values as served (a plain numeric string such as "28" or "12,5", if INMET ever sends one, is read as its number). Date keys must be real calendar dates. A whole-day entry is never split into periods. Missing or empty fields are `null`. Not returned: icons, trends, `estacao`, `hora`, `tempo`, `fonte`. An unknown day shape is `source_unavailable` |
| Warnings URL | `GET https://apiprevmet3.inmet.gov.br/avisos/ativos`. 200, `application/json`, 754,179 bytes, 3.6 s |
| Warnings format | `{hoje: [...], futuro: [...]}`, nationwide (4 + 6 warnings when checked). Each warning: `id`, `id_aviso`, `codigo` (urn:oid), `descricao`, `severidade`, `inicio`/`fim` (`"YYYY-MM-DD HH:mm"`, no time zone), `data_inicio`/`data_fim` (midnight with a `Z`, not used), `riscos` and `instrucoes` (arrays of strings, some with trailing spaces), `aviso_cor`, `icone` (base64), `poligono`, `municipios`, `microrregioes`, `mesorregioes`, `estados`, `regioes`, and **`geocodes`: one comma-separated string of IBGE codes** (up to about 31,000 characters). The largest warning was 157 KB. **The same warning (id 56460) was in both `hoje` and `futuro`** |
| Warnings output | Only warnings whose `geocodes` contain exactly `4106902` (split on commas, never a substring match). Fields: `id`, `listed_in` (`today` for `hoje`, `upcoming` for `futuro`: INMET's own lists, not recomputed from dates; both when the warning is in both), `description`, `severity`, `start`, `end`, `risks`, `instructions`, as served (a lone `riscos`/`instrucoes` string becomes a one-item list). A warning in both lists is returned once when its `id` and returned fields are identical; copies that differ in any field are all returned as served. Polygons, area lists, codes and icons are dropped while parsing; only the filtered result is cached (in memory, 10 minutes). A warning that is not an object or has missing, empty or unreadable `geocodes`, or a missing `hoje`/`futuro` list, is `source_unavailable`, never "no warning"; this applies to every warning in the national list, so one unreadable warning elsewhere also fails the call. 5 of the 10 warnings covered Curitiba when checked |
| Guards | 15 s timeout per request; size caps 1 MB (forecast) and 6 MB (warnings, about 40 warnings the size of the largest one seen), over which the tool returns `source_unavailable` with a message naming the cap; HTTP 429 is `rate_limited` with the `Retry-After` wait (no retry). One request per call, at most |
| Documentation | None found: no OpenAPI or manual for `apiprevmet3.inmet.gov.br` was found by search (2026-11-19). The paths and shapes above come from the live responses only |
| Rate limits | None documented, none seen in the response headers (session cookies only, no rate-limit headers) |
| Terms / licence | **No terms of use for this API were found.** By search only (summaries, pages not opened): INMET says its data is public and free, and gov.br pages carry "Creative Commons Atribuição-SemDerivações 3.0" (CC BY-ND 3.0). `https://portal.inmet.gov.br/` timed out (20 s, no response) when opened with curl on 2026-11-19, so no INMET terms page was read and no portal link is given in `license_note`. **Treatment (same rule as CNES):** the strictest notice found applies (attribution, no derivatives): selected fields with values unchanged, no rewording of `descricao`, `riscos`, `instrucoes` or `resumo`, and `license_note` names INMET with the source URL and the fetch time |
| Fixtures | **Synthetic**: `test/fixtures/inmet_previsao_synthetic.json` and `test/fixtures/inmet_avisos_synthetic.json` have the real JSON shape with invented values (marked in a `_synthetic` key): invented texts, polygons, areas and icons, a warning whose geocodes are near misses (`41069020`, `14106902`), and a warning listed in both lists. No real INMET response is committed |

Prior art (2026-11-19, `gh search repos "inmet mcp"`: no results; `gh search repos inmet`): R, Python and Julia
clients and scrapers for INMET station data, a Home Assistant alerts integration and a Telegram bot; no MCP server.
Built: about 300 lines inside this server, reusing its HTTP client, cache and envelope.

### `tax_reform_curitiba`: Receita Federal pilot tax-reform (CBS/IBS) open data

Checked live on **2026-11-23** with curl, User-Agent `curitibai-mcp/0.7`, 12 GET requests 6 s apart, before any code
was written (`versao`; the three rates for 2026-11-23; the NBS, NCM and cClassTrib lists; one NBS, one NCM and one
cClassTrib detail; the federal rate for 2024-01-01 and the municipal rate for 2027-01-01). The built tool was then called live twice, once per topic each time (`rates`, `nbs`, `ncm`, `class_trib`;
`nfse` makes no request): 7 requests per run (`versao`, three rates, three lists), 14 in all, through the 5 s gate.
A cold `rates` call took 19.4 s and 20.6 s.

| Field | Value |
|---|---|
| Base | `https://piloto-cbs.tributos.gov.br/servico/calculadora-consumo/api/calculadora/dados-abertos/`. Routes from `DadosAbertosController.java` (`@RequestMapping("calculadora/dados-abertos")`) and the README of <https://github.com/ReceitaFederal/calculadora-rtc-regime-regular> (MIT), not from third parties |
| Routes used | `versao`; `aliquota-uniao?data=`; `aliquota-uf?codigoUf=41&data=`; `aliquota-municipio?codigoMunicipio=4106902&data=`; `nbs/lista?data=`; `ncm/vigentes?data=`; `classificacoes-tributarias/cbs-ibs?data=`. Only the date (validated) and fixed codes are in the URLs |
| Answers on 2026-11-23 | `versao`: `versaoApp` `1.7.2-0d9b30c1`, `versaoDb` `V0073`, `dataVersaoDb` `2026-11-09`, `ambiente` `apr` (passed through as served, never hardcoded). Rates `{"aliquotaReferencia":0.9}` (CBS), `0.1` (IBS UF, PR), `0.0` (IBS municipal, Curitiba): percent, inferred from the values (the 2026 test-year rates). Lists: NBS 920 items (100 KB), NCM 10,516 (730 KB), cClassTrib 170 (148 KB). 1–6 s per request |
| Checked on 2026-12-09 (app `1.7.3-a286b4b3`, base `V0074` of 2026-11-26; issue 108) | **Release.** The 1.7.3 release has no notes. The diff <https://github.com/ReceitaFederal/calculadora-rtc-regime-regular/compare/1.7.2...1.7.3> touches three files: `CHANGELOG.md`, `pom.xml` (version) and `flyway/sql/manutencao/V0074__ajustes_vigencia_cindop.sql`. That migration only moves validity dates (30/11 → 06/12/2026 and 01/12 → 07/12/2026) in `CLASSIF_NBS_INDOP_LC` and `INDICADOR_OPERACAO_IBS_CBS`. At tag 1.7.3 those tables are read only by the NFS-e service (`IndicadorOperacaoRepository`, `NfseService`), not by `DadosAbertosService`. No controller, output class or rate table changed. So the public 1.7.3 code changes no route, code list or answer shape the tool reads. **Live** (curl, the project User-Agent, 10 GET requests 6 s apart): `versao` as in issue 108. `nbs/lista` 920 items (`codigo`, `descricao`) and the cClassTrib list 170 items with every field `parseList` reads, both for 2026-12-09. The NCM list was not fetched. **Drift not in the public 1.7.3 diff:** CBS `{"aliquotaPropria":11.2,"aliquotaReferencia":11.3,"formaAplicacao":"SUBSTITUICAO"}` and IBS UF (PR) `0.05`, both for 2026-11-23 and 2026-12-09. IBS municipal (Curitiba) is `0.05`, fetched for 2026-12-09 only. The 2026-11-23 check above found 0.9, 0.1 and 0.0 for 2026-11-23. The repo's base at tag 1.7.3 (`B0001__sistema_tributario_completo.sql`) still has 0.90, 0.10 and 0.00 for 2026, and no migration sets 11.3 or 11.2. The hosted base therefore differs from the public repo. The change appeared between 2026-11-23 and 2026-12-09, possibly with the hosted 1.7.3 / V0074 deploy; the cause was not verified. The municipal rate on 2027-01-01 (404 on 2026-11-23) is now `0.05` with `x-warning-dados-simulados: 1`, and the federal one has the same header, so the 2027 rule still holds. The tool code did not change and still parses the answer, but its live answer did: `cbs_pct` for a 2026 date went from 0.9 to 11.3, with `simulated: false`. **Decided (owner, option A, 2026-12-09; v0.121.0):** `cbs_pct` stays the reference rate (11.3); `aliquotaPropria` and `formaAplicacao` are now returned as `cbs_own_pct` (11.2) and `cbs_own_kind` (`SUBSTITUICAO`, which in the Receita code means the own rate replaces the reference rate). For a 2026 date whose values differ from the LC 214/2025 test rates (CBS 0.9%, art. 346; IBS estadual 0.1%, art. 343; read on planalto.gov.br on 2026-12-09), `note` carries a plain warning that the values come from the Receita pilot. Re-checked live on 2026-12-09 before coding (curl, 4 GET requests 5 s apart): CBS `{"aliquotaPropria":11.2,"aliquotaReferencia":11.3,"formaAplicacao":"SUBSTITUICAO"}`, IBS UF `{"aliquotaReferencia":0.05}`, IBS municipal `{"aliquotaReferencia":0.05}`, `versao` `1.7.3-a286b4b3` / `V0074` |
| Not found | HTTP 404, `application/problem+json`, "Alíquota não encontrada" for the federal rate on 2024-01-01 and for the municipal rate on 2027-01-01 (both on 2026-11-23; the municipal one answered `0.05` on 2026-12-09): returned as a `null` rate with a note, not as a host failure |
| Simulated data | The Receita code (`DadosAbertosService.getWarningDadosSimuladosPorData`) marks every date from 2027-01-01 as simulated (`x-warning-dados-simulados` header on the rate routes). The tool returns those values with `simulated: true` and the note "valores simulados pela Receita Federal; não são alíquotas definitivas" (owner decision, 2026-11-23: accept dates from 2027 and flag them instead of refusing); a list answer with the header is flagged the same way. Accepted dates run from 2026-01-01 to 2099-12-31; the upper bound only guards against typos such as 3026, which would send uncached requests to the shared host. Known gap: a missing rate (HTTP 404) is read without its headers, so a simulated mark on it is not seen; the year rule still applies |
| Guards | `fetchText` with the project User-Agent; 15 s timeout; caps 64 KB (versions, rates) and 2 MB (lists); redirects only to the same host and the `dados-abertos` path; JSON only; one host gate (5 s between requests, 30 s queue limit, failures remembered 60 s to 1 hour, an HTML 200 answer included; a missing rate, HTTP 404, is not a failure and is not cached); cache in memory 24 h (lists at most 3). Fail closed on anything else (see `SPEC.md` at tag v0.21.0, "v0.21.0 changes": `git show v0.21.0:SPEC.md`) |
| Terms / licence | The calculator's code repositories are MIT. **No terms of use for the hosted pilot API were found.** Values are passed on unchanged, with the source URL and fetch time in `license_note`, and every answer says "API piloto da Receita Federal; não é orientação fiscal; confirme com o contador" |
| Out of scope | The calculation `POST`, effective-rate arithmetic, any NFS-e or other invoice issuance, Imposto Seletivo data, other cities or states |
| NFS-e note | Fixed text from the owner's v0.21.0 brief, which checked `https://lp.curitiba.pr.gov.br/notanacional` (conferido em 2026-11-23): mandatory issuance on the Emissor Nacional; 01/10/2025 sociedades uniprofissionais, 01/11/2025 Simples Nacional, 01/01/2026 all others; Decreto 1960/2025 and Portaria 33/2025; public lookup `https://www.nfse.gov.br/consultapublica`. Never fetched by the server |
| Fixtures | **Synthetic**: `test/fixtures/receita/*.json`, small, invented codes and descriptions. No real response is committed |

Prior art (2026-11-23, recorded in the brief): build small; tool shape inspired by bispado/mcp-calculadora-rtc (MIT),
ideas only, no code copied.

### `city_statistics`: IBGE indicators API (since 0.98.0)

Checked live on **2026-12-09** with curl, User-Agent `curitibai-mcp/0.95 (+https://github.com/Bossmann007/curitibai)`, 21
requests at least 6 s apart (every one answered 200 with `application/json; charset=utf-8`, except robots.txt, 404):
robots.txt; then 20 `GET`s in two rounds. The first 10, before the first build, read the two routes below (results and
metadata of one id, then of the spec's six ids, then of candidate ids for the topics, and one results request with
`%7C` in place of `|`, made after the first test run showed that a raw `|` fails the URI check). The second 10 (2 + 2 + 2 + 4), for
Enzo's decision of 2026-12-09 to bring back every indicator the first build left out (quoted below), read the same two
routes for the 47001, 60037, 60045, 30255, 30277 and 29169 ids, the results of 30255 and 30277 with both forms of the
locality code (`410690` and `4106902`: `[]` both times), the results and metadata of the IDEB leaves, and four other
routes of the same host, by hand only (the server never asks them): `/pesquisas/38` (the PIB pesquisa),
`/pesquisas/38/indicadores/2` (the parent "PIB per capita" of 47001), `/pesquisas/40/indicadores/1` (the IDEB tree)
and `/pesquisas/37/indicadores/1` (the IDH pesquisa read then: one indicator, 30255; it is the countries' IDH, see 0.98.1 below). The mayor's indicator (29170) was never
requested. Before the pull request the built tool is called live over stdio by independent verification runs (see the
pull request). The list route `/api/v1/pesquisas/indicadores` (every indicator) answered HTTP 500 on 2026-12-09 for the
Research Desk; this project never asks for it.

**0.98.1 (2026-12-09), the IDH fix.** 0.98.0 listed 30255 and said IBGE had no IDH for Curitiba. 30255 is the IDH of
pesquisa 37 "Índice de Desenvolvimento Humano", whose `contexto` is "1000" (countries only), so it can never have a
Curitiba row. The municipal IDH is pesquisa 10111 "Índice de Desenvolvimento Humano municipal" (`contexto` "10"), its one
indicator 329756 "IDH": `/329756/resultados/4106902` answered localidade 410690, 1991 0.640, 2000 0.750, 2010 0.823. The
same fix adds every other indicator of the IBGE "Panorama" pesquisas with a Curitiba figure that was left out. Read live on
2026-12-09 with curl (its default User-Agent, by hand only; 19 requests, one after another with no added spacing): the results and
metadata routes for the 26 candidate ids in one request each (one call per route, ids joined by `%7C`), the metadata
of the 26 ids already listed (to record each one's `pesquisa_id`), `/pesquisas/{id}` for the pesquisas 13, 19, 21, 22,
23, 33, 37, 38, 39, 40, 10058 and 10111 (name and `contexto`), and `/pesquisas/{id}/indicadores` for 21, 22, 40 and 10058
(the trees the new labels are built from). Every added id has a Curitiba row. Not added: the IDEB federal and private
leaves 78190, 78191, 78196 and 78201 (no Curitiba row); the Panorama ids that repeat a fresher one already returned
(60047 PIB 2014, 60041 and 60042 IDEB 2015, 60033 mortalidade 2012-2014, 60038 salário 2015); 29170 (the mayor). Then
the built tool answered all six topics live over stdio with no "Not returned" in any note.

| Field | Value |
|---|---|
| Base | `https://servicodados.ibge.gov.br/api/v1/pesquisas/indicadores/`. IBGE's "API de indicadores" |
| Routes used | `{ids}/resultados/4106902` (the values of Curitiba by year) and `{ids}` (label, unit and notes). `{ids}` is the topic's ids joined with the API's separator `|`, written `%7C` (a raw `|` is not a URI character, and a `source_url` with it fails the URI check of MCP clients; the host answers `%7C` with the same data). Nothing the user types is in a URL: the topic only picks a fixed list of ids |
| Answers on 2026-12-09 | Results: `[{"id": 29171, "res": [{"localidade": "410690", "res": {"<year>": "<text>", ...}, "notas": {"2011": null, ...}}]}]`; values are **text**, one object per id. `localidade` is the six-digit municipality code **"410690"** (not the seven-digit 4106902 of the URL); the parser accepts both and drops any other. Metadata: `[{"id", "pesquisa_id", "posicao", "indicador", "classe", "unidade": {"id": "pessoas", ...}, "nota": [{"periodo", "notas"}], "fonte": [...]}]`; `unidade` is absent for some ids (a null unit). Six ids answered in 1.7 KB (results) and 3.5 KB (metadata). The headers of the first 200 answer, the only ones inspected, carried `cache-control: max-age=...` and no rate-limit header |
| Topics and ids | The mapping is in `src/sources/ibge.ts` (`TOPIC_INDICATORS`). **Decision (Enzo, 2026-12-09, in chat to Boss: "Traz todos os que ficaram de fora deve ter algum jeito"):** bring back every indicator the first build left out; this replaces the first build's "pending Enzo" mapping. Since 0.98.1: `population` 29171, 25207, 29168, 329756 (IDHM, pesquisa 10111); `work_income` 29763, 29765, 60037, 60036; `economy` 28141, 47001, 60048, 29749; `education` 5908, 5913, 60045, 30277 (IDEB) and its leaves 78187, 78188, 78189, 78192, 78193, 78194, 78197, 78199, 78195, 78200; `health` 30279, 60032; `territory` 29167, 95335, 77861, 29169, 60029, 60030, 60031, 93371, 95336, 95337, 87529, 87530, 60409, 91245, 91247, 28120, 28122, 28128, 28130. Each has a Curitiba row (read 2026-12-09) except the IDEB root 30277 (see "No Curitiba row"), and each comes from a pesquisa with municipal figures: 13, 19, 21, 22, 23, 33, 38, 39, 40, 10058 or 10111 (`test/ibge.test.ts` pins each id's pesquisa, so a country-level one such as 30255 cannot come back). **Not included: 29170, the mayor's name.** It is the one item of the decision not done: a mayor is a named natural person, `CONTRIBUTING.md` says a new tool returns no names of natural persons, `docs/privacy.md` and the 0.59.0 to 0.76.0 name filters (`src/sources/nameFilter.ts`) hide lines naming who is in charge, and the worker rules do not let a task brief lift the no-personal-data rule. It was never requested from IBGE. A change needs its own pull request (an ADR and `CONTRIBUTING.md`, reviewed by the Security Reviewer) |
| Labels this project wrote | `OWN_LABELS` in `src/sources/ibge.ts`, only where IBGE's own label is a fragment of its indicator tree, each built from IBGE's own words, with IBGE's raw label kept as `ibge_label` and IBGE's dated notes kept in `notes` (only for these ids). **47001**: IBGE's tree of the PIB pesquisa (`/pesquisas/38`, "Produto Interno Bruto dos Municípios"; `/pesquisas/38/indicadores/2`, read 2026-12-09) has the parent 47000 "PIB per capita" over the leaves 47001 "Série revisada" and 47002 "Série encerrada", unit R$ (IBGE's): label "PIB per capita (série revisada)". The text read does not say "preços correntes", so the label does not. **60037** and **60045**: the label is the formula of the indicator's own dated note (2010) written as a sentence, from IBGE's words (the parenthesised "% do total ..." is this project's gloss of the formula's division and "x 100"): 60037 "[População residente em domicílios particulares permanentes com rendimento mensal de até 1/2 salário mínimo / População total residente em domicílios particulares permanentes] * 100"; 60045 "[população residente no município de 6 a 14 anos de idade matriculada no ensino regular/total de população residente no município de 6 a 14 anos de idade] x 100"; the note stays in the answer with its year (60045 also has a 2022 value; IBGE's note is dated 2010). **IDEB leaves** (78187 to 78199): the labels of the IDEB tree (`/pesquisas/40/indicadores/1`: 30277 "Índice de Desenvolvimento da Educação Básica" > "Ensino fundamental" > "Anos iniciais" > "Pública" > "Municipal", and so on), joined, plus the acronym "(IDEB)" (IBGE's own name for the indicator elsewhere, not in the tree labels). Since 0.98.1: **329756** "IDH" is "Índice de Desenvolvimento Humano Municipal (IDHM)" (the name of its pesquisa 10111; "(IDHM)" is the usual acronym, a gloss); **78195**, **78200** "Federal" are labelled like the other IDEB leaves; **29749** "empenhadas" is "Despesas orçamentárias brutas empenhadas" (its parent in `/pesquisas/21/indicadores`); **28120** "Veículo" is "Frota de veículos" (the name of pesquisa 22) and **28122**, **28128**, **28130** "Automóvel", "Motocicleta", "Ônibus" are "Frota de veículos, tipo: ..." (the tree's "Tipo" node); **95336** "Densamente urbanizada" is "Área urbanizada, densamente urbanizada" (its parent); **95337** "Loteamentos vazios" is "Área de loteamentos vazios" ("Área de" is a gloss from its unit, km²); **60036** "População ocupada" is "População ocupada (% da população total do município)" (its general note: "[pessoal ocupado no município/população total do município] x 100"), so that it does not read as the count 29763. Not used from the first brief's examples: "R$ correntes" (not in IBGE's text), "rendimento nominal mensal per capita" (not in the note) and the term "taxa de escolarização" (not in the note) |
| No Curitiba row | **30255 (IDH)**, listed in 0.98.0 only: the results route answered `[]` because its pesquisa 37 is countries only (`contexto` "1000"); 0.98.0's note that IBGE has no IDH for Curitiba was wrong and is gone. The municipal IDH is 329756 (above). **30277 (IDEB root)**: `[]` the same way, but IBGE has Curitiba rows for eight leaves of its tree (anos iniciais, anos finais and ensino médio, pública, municipal and estadual: 78187, 78188, 78189, 78192, 78193, 78194, 78197, 78199, and since 0.98.1 the federal 78195 and 78200; 78189's last six years are IBGE's "-"), which are returned; the note says the root has no figure. Per-school IDEB is the planned `school_ideb` tool (0.99), not named in any answer because it does not exist yet |
| Not returned | An id whose row is missing, has another `localidade`, or has no label is named in `note`, never invented (an id with a note of its own, above, gets that note instead); no indicator at all is `data_not_available` |
| Guards | `fetchText` with the project User-Agent; the default 10 s timeout; cap 512 KB; redirects only to the same host and `/api/v1/pesquisas/indicadores`; JSON only; one host gate (5 s between request starts, 30 s queue limit, any failure remembered 60 s, a final refusal 10 minutes); two requests per call at most (results, then metadata); results cached 24 h, metadata 7 days, in memory. A 5xx answers `source_unavailable` naming the status; 429 is `rate_limited` with its Retry-After; 401/403 is a final refusal, never retried, never asked again with other headers |
| Terms / licence | See [licences.md](licences.md). IBGE publishes no terms of use specific to the API that were found (Research Desk, 2026-12-09, not re-read here). The rules followed: Decreto 8.777/2016 (open data needs credit to the source), the IBGE Plano de Dados Abertos 2024-2025 (it lists the API as an open-data channel) and, by analogy, the Biblioteca IBGE rule "citar o IBGE como fonte". Every answer cites IBGE, the results URL and the extraction date in `license_note`, says the values are passed on unchanged and that a label may be clarified (`ibge_label` keeps IBGE's) |
| Out of scope | Other cities, SIDRA tables, the list route, the pesquisa and indicator-tree routes (`/pesquisas/{id}`, `/pesquisas/{id}/indicadores/{position}`: read by hand to write labels, never by the server), the Atlas Brasil (named only), the name of a natural person (the mayor, 29170), any figure the server would compute (rates, changes, averages) |
| Fixtures | **Synthetic**: `test/fixtures/ibge/*.json`, the real shape with invented figures. No real response is committed; since 0.98.1 a few single values read live on 2026-12-09 are quoted inline in tests (the IDHM 1991, 2000 and 2010; 78200's years; the text values of 87529, 87530, 60409, 91245 and 91247), each with its date |

### `places_search`: OpenStreetMap via the Overpass API

Checked on **2026-11-21** (02:42–03:35 UTC) with curl, User-Agent `curitibai-mcp/0.7`, one request at a time.
Policies were read the same day. The first pick, `overpass.private.coffee`, did not answer (table above); the owner
decided to switch, and the free public instances on the OSM wiki list were checked again.

| Instance (checked 2026-11-21) | Policy (source) | robots.txt | Result |
|---|---|---|---|
| `overpass-api.de` (FOSSGIS) | <https://wiki.openstreetmap.org/wiki/Overpass_API>: "No more than 10,000 queries per day", "download no more than 1 GB data per day", "Commercial use should use self-hosted or paid Overpass servers". Its manual (<https://dev.overpass-api.de/overpass-doc/en/preface/commons.html>) lists "Setting up an app for more than just OSM mappers and relying on the public instances as backend" as problematic use | `Disallow: /api/` | **Excluded** (robots.txt, and the manual's warning) |
| `overpass.private.coffee` = `overpass.kumi.systems` | <https://overpass.private.coffee/> (terms "last updated 10 April 2026"): "Enjoy free and unlimited access to all features without any rate limits.", "Use our endpoints in any project requiring access to OpenStreetMap data, including commercial use.", "Use a meaningful User-Agent header.", "Prefer POST requests over GET requests where possible." | 404 | Allowed, but **down**: no Overpass answer 02:44–03:20 UTC |
| `maps.mail.ru/osm/tools/overpass` (VK Maps) | Wiki: "There are currently no requests limitations and we will try to keep this approach in the future." | 301 to `https://maps.vk.com/` (an HTML page) | **Not used**: robots rules unreadable |
| `ovp.dresel.systems` | Wiki: "Free to use, no API key. Limit of 4 parallel queries per IP address (counted separately per region), queries up to 16 GB RAM. Data is updated once per night from Geofabrik daily diffs [...] Please send a User-Agent or Referer that identifies your app." Operator page <https://ovp.dresel.systems/> (German, paraphrased): no registration and no API key; 4 parallel per IP and region; batch bulk queries instead of looping; no availability guarantee; blocks on abuse; donations voluntary. Impressum <https://ovp.dresel.systems/impressum.html> (paraphrased): run privately, free of charge, no availability promise; queries limited per IP; sustained load or circumventing limits can lead to a block; no application should depend on it where an outage would cause harm (e.g. navigation or emergency apps); reusers must follow the ODbL ("© OpenStreetMap-Mitwirkende") | 404 | **Chosen** |
| `overpass.nextgis.com` (NextGIS) | Wiki: "Payment **not** required. There are currently no requests limitations." plus "Sign up [...] to get an API key". Terms <https://nextgis.com/terms> §3.4: limits may be set and changed | 404 | **Excluded**: needs an API key |

**Why `ovp.dresel.systems`, South America region (`/api-sa/interpreter`):** robots.txt allows it, it is free with no
key or account, and this use fits its rules: one query per tool call, cached 10 minutes, an identifying User-Agent,
and a lookup tool, not navigation or emergency software (the README says the data may be outdated and the service may
be down). The South America region holds Brazil: the Curitiba area resolved there (below). Its data is updated
nightly, so `osm_data_as_of` is up to about a day old.

| Field | Value |
|---|---|
| Endpoint | `POST https://ovp.dresel.systems/api-sa/interpreter`, form field `data` = the Overpass QL query |
| Rate limits | 4 parallel queries per IP and region (operator). Each server process sends at most one request per tool call and never more than one at a time (calls queue; a call that waited over 20 s gives up with `source_unavailable` without a request), and caches the mapped result for 10 minutes. Several MCP sessions on one machine each run their own process, so a few could run in parallel, still under 4; HTTP 429 (Overpass's documented rate-limit answer) is `rate_limited` with the `Retry-After` wait, no retry, and every queued call answers `rate_limited` without a request until that wait (60 s without Retry-After, at most 1 hour) is over |
| Licence and attribution | ODbL 1.0. OSMF attribution guidelines (<https://osmfoundation.org/wiki/Licence/Attribution_Guidelines>): "Attribution must be to “OpenStreetMap”.", "Attribution must also make it clear that the data is available under the Open Database License." and "The historical forms of attribution “© OpenStreetMap contributors” or “© OpenStreetMap” are acceptable." <https://www.openstreetmap.org/copyright>: "you may link to this copyright page". Every result carries `attribution: "© OpenStreetMap contributors (ODbL 1.0)"` (since v0.13.2; was "© OpenStreetMap contributors, ODbL") and a `license_note` with that text, the ODbL 1.0 URI (<https://opendatacommons.org/licenses/odbl/1-0/>), the copyright URL, the Overpass URL, the fetch time and the OSM data time |
| Freshness | `osm3s.timestamp_osm_base` of each response is returned as `osm_data_as_of` and quoted in `license_note` |
| Area | Every query starts with `area["boundary"="administrative"]["admin_level"="8"]["IBGE:GEOCODIGO"="4106902"]->.cwb;.cwb out ids;` (Curitiba's municipal boundary by its IBGE code) and filters with `(area.cwb)`. The area id is printed first: an answer without it (area not built or tag changed) is `source_unavailable`, never "nothing found" |
| Queries | `places_search`: `nwr["<key>"="<value>"](area.cwb);out center;` for one allowlisted tag (`out center` gives node coordinates and way/relation centres). It carries `[out:json][timeout:25]`. No user text enters a query: the category comes from a fixed map; `name` filters the parsed result |
| Category allowlist | park (`leisure=park`), library, school, community_centre, townhall, bus_station, marketplace (`amenity=<same>`). Left out on purpose: shops, offices, doctors, dentists, clinics, pharmacies and any category whose names can be a person's name; and **hospitals** (owner decision 2026-11-21: public health units are covered by `health_units_search`, CNES). **`police` and `fire_station`** (`amenity=<same>`) are served from a bundled list, never live (see "Police and fire stations" below) |
| Fields returned | Places: OSM type/id, `name`, category, `addr:street`, `addr:housenumber`, `addr:suburb`, `addr:postcode`, `addr:city`, lat/lon (node position or way/relation centre), `opening_hours`, `website`, else `contact:website` (http(s) without credentials only, and dropped whole when the PII guard would mask any part of the tag or of the percent-decoded link, e.g. a `wa.me/55...` link; fail-closed, so long digit runs such as some social-media ids drop a link too), OSM URL. Free text (name, street, suburb, city) passes through the PNCP masking as a guard; `opening_hours`, house number and postcode are structured and returned as tagged (the phone mask would turn "Mo-Fr 0800-1700" into "[masked]"). Phone, e-mail and every other tag are dropped |
| Guards | 25 s server timeout in the query, 30 s client timeout, 3 MB response cap (`source_unavailable` naming the cap). A response with a `remark` (Overpass stopped early: timeout or memory) is `source_unavailable`, never a short list |
| Live sample | 2026-11-21 03:26–03:33 UTC, `ovp.dresel.systems/api-sa`, one request at a time, OSM data as of `2026-11-19T21:22:20Z`. The area query returned area `3600297514` (relation 297514, Curitiba), so `IBGE:GEOCODIGO=4106902` matches. Elements and body size per category: park 1,042 (450,052 bytes, 3.2 s), school 556 (257,013 B), library 56 (24,583 B), community_centre 43 (20,207 B), marketplace 41 (13,537 B), bus_station 30 (21,721 B), townhall 5 (3,723 B; includes "Rua da Cidadania Boa Vista"). Nodes carry `lat`/`lon` and ways a `center` under `out center`. Over these 1,773 places the PII mask changed no value, and of their 225 website values the guard dropped none; one more (`www.pr.gov.br`) has no scheme and is rejected as not a link. The 3 MB cap (3,145,728 bytes) is about 7 times the largest body |
| Fixtures | Trimmed real response: `test/fixtures/osm_library_recorded.json` (all 56 libraries of the answer). Only a fixed keep-list of tags remains: the returned ones plus `amenity`, `operator` and `type`; phone, wikidata, building and the like were removed, and the one multipolygon relation keeps its `members` list. OpenStreetMap data, © OpenStreetMap contributors, ODbL (the file keeps Overpass's `osm3s.copyright` line). Edge cases use synthetic responses (`osm_*_synthetic.json`) |

**Police and fire stations (owner decision 2026-11-21).** The instance's Impressum asks that no application depend on
it where an outage would cause harm (navigation or emergency apps), so these two categories are never queried live.
Order tried:

1. Another free public instance, starting with `overpass-api.de`: rechecked 2026-11-21 03:46 UTC, its robots.txt
   still says `Disallow: /api/`, so the repository rule excludes it whatever its policy says. `overpass.private.coffee`
   (terms allow "any project", no emergency clause) still did not answer the fire-station query (45 s timeout, 03:46
   UTC). VK Maps (robots.txt unreadable) and NextGIS (API key) stay excluded. **No instance qualifies.**
2. **Chosen: a bundled list.** `src/sources/osmBundled.ts` holds the 69 `amenity=police` and 10
   `amenity=fire_station` elements of the Curitiba area, taken from the answers this check already fetched from
   `ovp.dresel.systems/api-sa` on 2026-11-21 (fire stations 03:26 UTC, police about 03:28 UTC; OSM data as of
   2026-11-19T21:22:20Z). Per element: OSM type and id, lat/lon (node position or way centre) and only the tags
   `places_search` returns. The file says, in its header, that it is OpenStreetMap data, © OpenStreetMap contributors,
   under the ODbL, and that the Apache-2.0 licence does not cover it. `amenity=police` is kept as tagged: it includes the Guarda Municipal, identification institutes, Casa da
   Mulher Brasileira and one mis-tagged office ("Sede CRMV-PR"); the list is not hand-edited. The PII mask changed
   none of the 79 entries. Results go through the same mapping and guards as
   live answers, with `fetched_at` 03:28 (police) or 03:26 (fire stations), set `bundled: true` and `checked_at: "2026-11-21"` (Curitiba date of the capture), and their `note` starts with "NOT FOR
   EMERGENCIES: in an emergency call 190 (Polícia Militar) or 193 (Corpo de Bombeiros)"; for `police` it then says the
   category is as tagged in OSM and includes Guarda Municipal, identification institutes and some non-police offices
   (0.8.1). After 180 days (Curitiba
   time) the note says the list may be outdated; refreshing it needs a code update.
3. A local OSM extract file was not considered (owner: ask first).

Prior art (2026-11-20, `gh search repos "overpass mcp"` and `"openstreetmap mcp"`): generic OSM/Overpass MCP servers
(`jagan-shanmugam/open-streetmap-mcp` MIT, `NERVsystems/osmmcp` MIT, `cyanheads/openstreetmap-mcp-server` Apache-2.0,
several small ones). Their descriptions offer general OSM or free Overpass queries for any place; they were not run
and their code was not read. Adopting one would add a second server without the fixed public-place allowlist, PII
guard and envelope this project needs. Built: one tool inside this server, reusing its
HTTP client, cache, masking and error shapes.

### `detran_pr_info`: Detran-PR licensing calendar and units (bundled data)

No network. Every value was read by hand on **2026-11-19** with curl (User-Agent `curitibai-dev-check`) and copied
into `src/sources/detran.ts`, with its source URL and that date. Design choice: the calendar is set once a year by a
portaria, so a live fetch would add a host, HTML parsing and failure modes for data that does not change; the tool
says the data may be outdated once the year in America/Sao_Paulo is past 2026.

| Fact | Source | Notes |
|---|---|---|
| Licensing due date by plate final digit (1=14/8, 2=28/8, 3=9/9, 4=18/9, 5=28/9, 6=9/10, 7=20/10, 8=30/10, 9=13/11, 0=27/11, all 2026) | [Portaria DETRAN 907/2025](https://www.legislacao.pr.gov.br/legislacao/listarAtosAno.do?action=exibir&codAto=375224) (DOE nº 12020, 31/10/2025), Anexo I (PDF attached to that page) | Art. 1º sets the calendar "para o exercício de 2026"; the Anexo I heading says "EXERCÍCIO DE 2025", an apparent typo. The [Detran-PR news page of 2026-10-23](https://www.detran.pr.gov.br/Noticia/Alerta-para-placas-com-final-8-9-e-0-calendario-do-licenciamento-de-2026-esta-perto-da) lists the same ten dates as the 2026 calendar |
| Licensing fee R$ 94,61 | Same news page: "O pagamento é no valor único de R$ 94,61" | The page also says IPVA, fines and other debts must be paid first |
| Enforcement calendar (Anexo II, "PRAZO FINAL PARA RENOVAÇÃO": "1 e 2" "Até setembro", "3,4 e 5" "Até outubro", "6,7 e 8" "Até novembro", "9 e 0" "Até dezembro") | Portaria 907/2025, Anexo II; Art. 2º applies it "para os efeitos de fiscalização da regularidade documental dos veículos" | Quoted literally in the calendar `note`, with the Portaria link, to say that `past` only means the Anexo I due date has passed. Not a field and never turned into dates ("até setembro" as a date would be interpretation) |
| 01ª CIRETRAN – Curitiba, Av. Victor Ferreira do Amaral, nº 2940, Capão da Imbuia, 0800 643 7373; PATRANs Vila Hauer, Almirante Tamandaré, Fazenda Rio Grande, Rio Branco do Sul, Colombo, with their service sentences | [detran.pr.gov.br/unidades](https://www.detran.pr.gov.br/unidades), Curitiba block; the CIRETRAN's `services` sentence from the page legend | Text copied as published (the CIRETRAN `services` text is the legend's sentence for CIRETRANs, not a line of the Curitiba block). The block also lists 11 PSTRANs (service posts run by city halls, city-hall phone numbers); they are not bundled, and `note` points to the page |
| Scheduling: "O atendimento em todas as Unidades é mediante agendamento prévio." | `/unidades` | |
| Hours | `/unidades` footer: "Atendimento presencial por agendamento: de segunda a sexta, das 8h às 16h"; [home page](https://www.detran.pr.gov.br/) footer: "… das 8h às 15h30" | **Conflict, not resolved**: both are returned with `hours.conflict: true`. No hours per unit are published. Older news (2023) gives other hours and is not used |

Output details: with no `plate_final`, all ten dates are returned earliest first; each has `past: true` once its due
date (Anexo I) has passed in America/Sao_Paulo; it only means that payment date has passed, and the calendar `note`
quotes Anexo II for enforcement. Each unit's `city` is derived from the unit name and the Curitiba block (the page
does not state it for Vila Hauer); the CIRETRAN's `services` comes from the page legend; every other unit field is
copied as published from the Curitiba block. The units `note` also says the data may be outdated once more than 180
days have passed since `checked_at` (in America/Sao_Paulo); when both this and the year warning apply, it is one
sentence.

Terms: no terms of use or licence was found on the pages read (home, `/unidades`, three `/Noticia/` pages and the
Portaria page, 2026-11-19); their only related link is a LGPD booklet on `cge.pr.gov.br`. Only public facts about public offices are used, each
with its source URL and check date. Out of scope: fees by vehicle and debts by plate (behind login and CAPTCHA) and
the Qlik statistics panel; none of them was accessed.

Prior art (2026-11-19): GitHub searches for "detran", "detran mcp" and `topic:mcp-server detran` found only plate and
fine lookups for other states or behind payment; nothing covers the Detran-PR calendar or units. Built.

### `city_services_search`: Prefeitura de Curitiba service catalog (local file, not shipped)

No network, and **no catalog content in this repository**. The Carta de Serviços belongs to the Prefeitura Municipal
de Curitiba and no terms of use or licence was found for it (not verified further), so the project neither ships nor
fetches it. The tool reads `carta-servicos.json` from `CURITIBAI_DATA_DIR`, through `src/localfs.ts` with the same
rules as `local_csv_summary` (realpath inside the folder, regular file, read-only open, no symlink out), on every call,
with a 4 MB cap. The file is validated with zod: `captured` must start with a date, `count` must match the items, each
`url` must be a service page on `servicos.curitiba.pr.gov.br` and the numeric ids must be unique. A missing variable
or file is `data_not_available`; anything malformed is `invalid_data`, with a message that names the problem, never
the file's text.

The server never contacts `www.curitiba.pr.gov.br`. `city_services_search` reads only a copy that you save yourself, or that an agent you run saves for you, in an ordinary browser session reading only the public listing pages ([ADR 0018](adr/0018-carta-copy-by-owner-agent.md)), into `CURITIBAI_DATA_DIR/carta-servicos.json`. An earlier local copy (2026-11-19/20) was deleted and is not used.
The copy is of the listing pages of <https://www.curitiba.pr.gov.br/servicos/>. The service pages' host
(`servicos.curitiba.pr.gov.br`) has robots.txt `Disallow: /`. The server contacts neither host.

**Rule for whoever provides `carta-servicos.json` (since v0.13.2, amended on 2026-12-09 by
[ADR 0018](adr/0018-carta-copy-by-owner-agent.md)):** the local copy must be saved by the user, or by an agent the user
runs in an ordinary browser session, reading only the public listing pages of `www.curitiba.pr.gov.br/servicos/` as any
visitor does, at a polite pace (about 2 s between pages). The detail pages on `servicos.curitiba.pr.gov.br` (robots.txt
`Disallow: /`) are never opened. No script, scheduler or capture code is part of this project or documented here, and
none may be added. `scripts/check-no-catalog` keeps any copy out of the repository.

| Field | Value |
|---|---|
| Item shape | `{cat, title, what, url, online}`: the theme (category), the title, the listing's own "O que é?" teaser as published (the site truncates it; some are empty, and those services are found by title only), the detail-page URL and, for some, an online-service link |
| Completeness of the 2026-12-09 copy (saved by the owner's agent, [ADR 0018](adr/0018-carta-copy-by-owner-agent.md); outside this repository) | 769 unique services in 18 categories, captured 2026-12-09 from `categoria=1` (155 listing pages, 5 per page). The site's pager implies 771 rows; the listing's paging is not deterministic, so several passes were merged, and a capture-recapture estimate gives about 770, so **1 or 2 services may be missing**. `node scripts/coverage-report.mjs --carta` on it: reachable 100%, data 44, guide 725 (716 generated), reachable without generated guides 6.9% |
| Completeness of the earlier 2026-11-19/20 copy (deleted) | 756 unique services in 18 categories, 96 of them with an empty teaser. The site suggested about 770, so **a few services may be missing** |
| `checked_at` | The first date in the file's `captured` (`YYYY-MM-DD`; when `captured` holds more than one date, the first), so the 180-day staleness warning, counted in America/Sao_Paulo, starts early rather than late. `license_note` repeats the date part of `captured` and never the rest of that text |
| Terms / licence | None found. Treated under the strictest reading: values returned unchanged (except masked text, below), attributed to "Prefeitura Municipal de Curitiba — Carta de Serviços" with the link and capture date in `license_note` |

Privacy: the catalog describes public services. Online links to the city's obituary system
(`obituarios.curitiba.pr.gov.br` or a subdomain, lists of deceased people) are never returned (matched on the parsed
host), while the catalog entry and `official_url` stay; online links that are not http(s) or carry a username or
password are dropped too. As a guard, summaries pass through the PNCP object masking (`maskObject`); a summary is
returned as published unless the mask actually hides something. On the earlier 2026-11-19/20 copy (deleted) that happens twice, both
public text (an office's institutional e-mail and a social-media handle read as an e-mail), and two services link to
the obituary system. Titles are not masked. The tests use a synthetic catalog
(`test/fixtures/carta_servicos_synthetic/`) with invented services that exercise each of these cases.

Search: `query` is split on anything that is not a letter or digit ("segunda-via" = "segunda via"), and every word
must appear in the title or the returned summary (accents and case ignored). The site's own leading "O que é?" / "O
que são?" label and text hidden by the mask are not searched. Results where every word is in the title come first,
then by title (pt-BR order), then by id. Single letters are not ignored, so "a" matches almost everything. The
categories with counts are returned only when no filter (`query`, `category`, `online_only`) is given.

Prior art (2026-11-19, `gh search repos`): "carta de serviços" found the federal gov.br service-letter model
(`servicosgovbr/cartas-de-servico`) and unrelated agency projects; "curitiba mcp", "curitiba servicos mcp" and
"prefeitura curitiba servicos" found nothing. Nothing covers Curitiba's catalog. Built.

### `bus_lines_search`, `bus_line_stops`, `bus_departures`, `bus_stops_near`, `next_buses_near`: URBS daily exports (local files, not shipped)

No network, and **no URBS file in this repository**. The source is the dataset "Transporte Coletivo de Curitiba" on
the Portal de Dados Abertos de Curitiba (publisher URBS — Urbanização de Curitiba S.A.; portal page
`/conjuntodado/detalhe?chave=ca40f13b-ef61-472b-810f-dd705f85fd2e`, used as `source_url`). Its daily exports are
mirrored at <https://dadosabertos.c3sl.ufpr.br/curitibaurbs/> as `YYYY_MM_DD_<kind>.json.xz`. That host is treated as
disallowed (table above), so the server never fetches them; a person downloads `linhas`, `pontosLinha` and
`tabelaLinha` in a browser, decompresses them with `xz -d` and keeps them in `CURITIBAI_DATA_DIR/urbs/`. Licensed
under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/deed.pt_BR), as linked from the dataset's portal page.
That page's body reads "Dados Abertos - Conteúdo licenciado sob uma Licença Creative Commons." with the by/4.0 badge
(checked 2026-11-21 with one GET). `license_note`
attributes URBS and the dataset and names the file (`bus_stops_near`, since 0.11.0, and `next_buses_near`, since 0.13.0, name every file they read).

`bus_stops_near` (0.11.0) reads the newest `pontosLinha` and the newest `linhas` (their dates may differ; `checked_at`
is the stops file's, and `note` names the lines file when its date differs) and groups the stop rows by `NUM`. On the
2026-11-20 file, 17,496 rows give 7,248 stop numbers (4,231 in more than one row, up to 26 lines at one stop); every
stop has coordinates, and exactly one stop number has rows with different names and coordinates. The tool therefore
takes a stop's name, position and type from its first row in the file with both coordinates, and lists each
(line, SENTIDO) pair once; 297 stops have the same pair in more than one row (another itinerary of the same
direction). Distance is the haversine distance of `city_points_search`. Grouping and distance run on every call;
reading and validating the 4.2 MB file is most of the time.

`next_buses_near` (0.13.0) reads the newest `tabelaLinha`, `pontosLinha` and `linhas` (dates may differ; `checked_at`
is the timetable's, and `note` names the other files when their date differs). It finds the stops within the radius
the way `bus_stops_near` does (same grouping and distance), then makes one pass over the timetable rows, keeping those
at a nearby stop under the day code and time range of the window. On the 2026-11-20 files, of the 896 (line, stop)
pairs in the timetable, 621 (51,849 rows, 73%) are at stops where the stops file lists that line in more than one
SENTIDO (terminals and tube stations), 225 in exactly one and 50 in none; so each departure carries `directions`, every
SENTIDO listed for that line at that stop, not one direction. Timetables cover few stops: within 400 m of seven points
checked (Praça Tiradentes, Rua XV, Batel, Portão, Boqueirão, Santa Felicidade, CIC), 55 of 73, 5 of 31, 2 of 14, 13 of
30, 5 of 15, 0 of 7 and 3 of 12 stops had times, hence `stops_with_times` next to `stops_considered`. The day code,
when not given, comes from today's weekday in Curitiba (America/Sao_Paulo), with the inferred reading below; holidays
are not detected. Since 0.13.1 the window follows the service day (see "Times after midnight" below): past 24:00 it
reads that day's after-midnight rows and the next calendar day's other rows before 04:00 (code inferred the same way);
starting before 04:00 with an inferred day, it reads the previous day's after-midnight rows and today's other rows.
An explicit `day` is the service day: its after-midnight rows are read, the next day's early rows are not, and
`cut_at_midnight` says so. No time is moved between codes; `windows` lists each part with `after_midnight`. Measured on the 2026-11-20 files with the built tool (Apple
M4, 15 calls, 400 m around Praça Tiradentes, 08:00 weekday, 60 min): median 73 ms, first call 134 ms; reading and
validating the three files is most of it.

`bus_route_between` (0.41.0) reads the newest `pontosLinha` and `linhas`, groups the stops as `bus_stops_near` does,
keeps the stops within `radius_m` of each point, and for each (line, ITINERARY_ID) looks for a stop near `from` with a
lower `SEQ` than a different stop near `to` ([ADR 0013](adr/0013-direct-bus-lines-between-two-points.md)). Checked on
the 2026-11-20 file on 2026-11-25: each ITINERARY_ID has one SENTIDO and one line code, no itinerary repeats a SEQ, and
40 of 695 have gaps in SEQ (order unchanged). Measured with the built tool (Apple M4, 9 calls, Rodoferroviária to
Parque Barigui, 500 m): median 31 ms.

Each tool lists the names in `urbs/` (no file is opened to choose), takes the newest valid date for its own kind,
and reads that one file through `src/localfs.ts` with the same rules as `city_services_search` (realpath inside the
folder, regular file, read-only open, no symlink out), on every call, with a 20 MB cap. Rows are validated with zod
row by row (strings of bounded length, `HH:MM` times, digit-only stop numbers and day codes, comma-decimal
coordinates or empty). Fields a tool selects or orders by are required (`COD`, `NOME`, `CATEGORIA_SERVICO` in linhas;
`NUM`, `SEQ`, `SENTIDO`, `ITINERARY_ID`, `COD` in pontosLinha; `HORA`, `DIA`, `NUM`, `COD` in tabelaLinha); the descriptive ones may be missing
or null and become "". Each descriptive field (`NOME_COR`, `SOMENTE_CARTAO` in linhas; `NOME`, `TIPO`, `GRUPO` in
pontosLinha; `PONTO`, `TABELA`, `ADAPT` in tabelaLinha) is filled in at least some rows of the 2026-11-20 files
(`GRUPO` in 2,243 of 17,496, the others in all or nearly all), so when one is empty or whitespace in every valid row of
a file, `note` says it looks missing or renamed and names the result field it feeds (for `ADAPT`, the accessibility
note of 0.8.0, unchanged; for the others, since 0.8.2). A row that fails is skipped and the count is given in `note` and in
`data.skipped_rows`. The file is `invalid_data` only
when it is not UTF-8 JSON, not a non-empty list (within a row cap), more than 5% of its rows are invalid, or over
20 MB; the message names the file and the problem (never the file's text) and says to delete the file or change its
name (for example add `.bad`) so the next newest dated one is read. Extra fields are ignored. On the 2026-11-20 files no row is skipped. Measured on the 2026-11-20 files with the built server: about 4 ms (linhas), 32 ms (pontosLinha)
and 54 ms (tabelaLinha) to read and validate.

| File (2026-11-20) | Rows | Fields | Notes |
|---|---|---|---|
| `linhas` (36 KB) | 309 | `COD`, `NOME`, `SOMENTE_CARTAO` (S/N), `CATEGORIA_SERVICO` (10 values), `NOME_COR` (7) | — |
| `pontosLinha` (4.2 MB) | 17,496 | `NOME`, `NUM`, `LAT`, `LON` (comma decimals), `SEQ`, `GRUPO` (often empty), `SENTIDO`, `TIPO` (shelter type, 14 values, a few empty), `ITINERARY_ID`, `COD` | One `ITINERARY_ID` per direction (most lines have 2, some up to 7); `SEQ` is unique within an itinerary. Four codes have stops but no `linhas` row |
| `tabelaLinha` (8.6 MB) | 71,085 | `HORA` (`HH:MM`, 00:00–23:59), `PONTO`, `DIA`, `NUM`, `TABELA`, `ADAPT` (ELEVADOR, RAMPA ELÉTRICA, RAMPA ELETRICA), `COD` | Times exist for 737 stop numbers (19 of them not in `pontosLinha`), not for every stop |

**DIA codes.** The files do not explain them, and a web search (2026-11-21) found no URBS document that does; the
portal's dataset page was not checked for it. The 2026-11-20 file has only 1, 2 and 3 (33,430, 20,750 and 16,905
rows). The reading 1 weekday, 2 Saturday, 3 Sunday or holiday is inferred from the data: 60 lines have times only
under 1, and the direct and express ones among them are reinforcement lines ("REFORÇO ...", "REF. ...") and one to
the university campus (Centro Politécnico); the 4 lines with times only under 3 run to parks or the Batel/Mossunguê
area (Pq. Lago Azul, Parque Náutico, Cabral / Pq. Tanguá, Batel / Mossunguê); row counts fall from 1 to 3; and URBS's
own timetable pages and the city's holiday notices (seen in the same search) use dia útil, sábado and domingo, with
holidays usually on the Sunday timetable. `bus_departures` therefore returns `day`
(the code, as published) and `day_type` (the inferred label, null for any other code), and its note says the label is
inferred.

**Times after midnight.** `HORA` runs from 00:00 to 23:59, none at 24:00 or later (1,186 rows of the 2026-11-20 file
are before 03:00 and 1,291 before 04:00, under all three codes); no field ties a time after midnight to the previous
evening. The file order does (checked 2026-11-21 on the 2026-11-20 file, 71,085 rows; every count in this paragraph
was measured by hand on the owner's local file of 2026-11-20, which is not in this repository): reading each table (same `COD`,
`DIA` and `TABELA`; its rows are interleaved with other tables' and move from stop to stop) in file order, times rise
through the day, and in 677 tables the sequence drops once, every time from 23:xx to 00:xx (for example a weekday
table going 23:51 then 00:03, at the next stop of the same trip). So URBS files a late-night trip under the day its
service starts, at the end of that day's table. Since 0.13.1 a row before 04:00 that comes after such a drop in its
table is an after-midnight row (`after_midnight: true` in `bus_departures` and `next_buses_near`): 993 of the 1,291
rows before 04:00 (972 of them at 00:xx). The other 298 are read as early trips of their own code's day; the file
does not say so, so this reading is not verified: 36 of them sit in 9 tables with no row at or after 04:00 (all-night
service). Since 0.13.3 only a drop from 20:00 or later to before 04:00 counts as the wrap; any other drop (12:00
then 03:00, for example) does not mark later rows. On the 2026-11-20 file every one of the 677 drops is of that kind,
so the 993 rows are unchanged. Known limit: in that file 9 rows, in 3 tables, come after the wrap at 04:00 or later;
they keep `after_midnight: false` and are read as trips of their own code's day, which the file does not confirm.
These 9 rows are a different set from the 36 rows in 9 all-night tables above. A different count, by position, agrees: 1,063 of the 1,291 rows sit in the second half of their table and
228 in the first. The drop is found over the whole file before any filter, since the row before it can be at another
stop. Times are never moved: each stays under its row's code.

Privacy: lines, stops and timetables are public transport data with no personal data. As a guard, stop names
(`NOME`, `PONTO`) pass through the PNCP object masking (`maskObject`, via `guardedSummary`); a name is returned as
published unless the mask hides something. On the 2026-11-20 files (measured before v0.13.2 widened the mask) that happens to 29 of the 6,841 distinct stop
names in `pontosLinha`, all street-number ranges ("1469-1411") read as phone numbers, and to none in `tabelaLinha`.
Line names, directions and types are not masked.

Search: `bus_lines_search` folds accents and case and requires every query word in the code or name; an exact code
comes first, then pt-BR name order. `category` is compared the same way and must be one of the file's categories.
Line codes are compared case-insensitively. Results are capped at 50 per call, with `offset` paging.

Prior art (2026-11-21, `gh search repos "urbs curitiba"`, `gh search code "pontosLinha tabelaLinha"`): one 2020 GPS
map-matching project (`lucianourgal/BusMapMatching`, no licence), nothing that reads these exports for an assistant.
The GTFS options below need a feed built from the same disallowed mirror. Built.

### `city_points_search`: URBS points-of-interest export (local file, not shipped)

No network, and **no URBS file in this repository**. Same source, mirror, folder, licence and reading rules as the bus
tools above: the newest `YYYY_MM_DD_pois.json` in `CURITIBAI_DATA_DIR/urbs/`, downloaded by a person from
<https://dadosabertos.c3sl.ufpr.br/curitibaurbs/> and decompressed with `xz -d`, read through `src/localfs.ts` with
the 20 MB cap, rows validated with zod one by one (`POI_NAME` and `POI_CATEGORY_NAME` required, `POI_LAT`/`POI_LON`
comma decimals or empty, `POI_DESC` optional, up to 10,000 characters), the same 5% rule, `skipped_rows` and fallback hint (both count every row of the file, excluded categories included). There is no missing-field note for `POI_DESC` (the 0.8.2 check), since real rows almost never fill it. `license_note`
credits URBS and the dataset "Transporte Coletivo de Curitiba" (CC BY 4.0 as linked from its portal page) and names
the file. That the portal page lists the POI export itself was not checked (the server never opens the mirror); the
file sits in the same mirror folder as the bus exports.

| File (2026-11-20) | Rows | Fields | Notes |
|---|---|---|---|
| `pois` (380 KB) | 2,536 | `POI_NAME`, `POI_CATEGORY_NAME` (45 values), `POI_LAT`, `POI_LON` (comma decimals, none empty), `POI_DESC` | `POI_DESC` is empty in 2,499 rows; the other 37 are short notes on where transit cards are sold, URBS office hours, and box numbers for urban equipment. No days or hours for feiras |

**Category allowlist.** Only these URBS categories are returned, each under a short id (counts in the 2026-11-20
file). Category names are compared with accents, case and repeated spaces ignored; nothing else is matched.

| id | URBS category (rows) |
|---|---|
| `feira` | ABAST FEIRA (115) |
| `cambio_verde` | ABAST CAMBIO VERDE (88) |
| `restaurante_popular` | ABAST RESTAURANTE POP (4) |
| `regional_office` | ADM REGIONAL (9) |
| `rua_da_cidadania` | ADM RUA DA CIDADANIA (7), RUA DA CIDADANIA - CARTÃO TRANSPORTE (1) |
| `city_office` | ADM UNID PREFEITURA (49) |
| `library` | BIB CASA DA LEITURA (14), BIB FAROL DO SABER (45) |
| `cemetery` | CEMITERIO (3) |
| `cmei` | EDUC CMEI (184) |
| `cmae` | EDUC CMAE (8) |
| `municipal_school` | EDUC ESCOLA MUNICIPAL (178) |
| `state_school` | EDUC ESCOLA ESTADUAL (158) |
| `special_education` | EDUC ESPECIAL (37) |
| `adult_education` | EDUC JOVENS E ADULTOS (8) |
| `vocational_education` | EDUC PROFISSIONAL (13) |
| `cultural_space` | ESPACO CULTURAL (116) |
| `bus_terminal` | TERMINAL DE TRANSPORTE (23), TERMINAL DE TRANSPORTE - CARTÃO TRANSPORTE (8), ESTAÇÃO TUBO - CARTÃO TRANSPORTE (1) |
| `transit_card_office` | POSTOS DE ATENDIMENTO URBS - CARTÃO TRANSPORTE (8) |
| `health_unit` | Unidade Saude Basica (50), Unidade Saude Familia (54) |
| `urgent_care` | Unidade Saude 24H (1), Unidade Saude CMUM (7) |
| `specialized_health_unit` | Unidade Saude Especializada (7), Unidade Saude Complexa (4) |
| `caps` | SAUDE CAPS (10) |
| `health_district` | SAUDE DIST SANITARIO (9) |

Total 1,219 rows. "Open to the public" is the test, not "publicly owned" (owner decision 2026-11-21: keep these three, with a warning): `cultural_space` also holds commercial cinemas
and private theatres and museums, and `special_education` and `vocational_education` hold private or non-profit
schools. They are institutions open to the public, listed by the city under its own categories, not people.

**Excluded** (1,317 rows), dropped when the file is read, before any search, distance or count: EDUC CRECHE (401),
EDUC ESCOLA PARTICULAR (179), HOTEL (152), IGREJA (108), ABAST SUPER MERCADO (174), ABAST MERCADO (49), ECON SHOPPING
(22), ESPORTE CLUBE PART (58), BANCA DE REVISTA - CARTÃO TRANSPORTE (14), SAUDE HOSPITAL (73), SAUDE LABORATORIO (1),
SEG DEFESA SOCIAL (21), SEG POLICIA CIVIL (44), SEG POLICIA MILITAR (16) (police is in `places_search`, with its
emergency note, and since v0.49 in `city_facilities_search` from IPPUC), EQUIPAMENTOS URBANOS (5), and any category not in the allowlist above, including a new or renamed
one. Reason: these are private businesses, and their names can be people's names. `note` gives the count of dropped
rows and names each category id with no row at all in the file (its URBS names look missing or renamed). It is checked
per id, not per URBS name, because three names have a single row in the 2026-11-20 file (Unidade Saude 24H, RUA DA
CIDADANIA - CARTÃO TRANSPORTE, ESTAÇÃO TUBO - CARTÃO TRANSPORTE) and could vanish without a rename. **Known gap:** a
rename of one URBS name of an id that keeps another name is not warned about, and its rows are dropped as an unknown
category; for example, renaming BIB FAROL DO SABER would drop 45 of the 59 `library` rows of the 2026-11-20 file while
`library` still has 14. To make it visible, a call with no filter returns, for each id, `source_categories` as
`{name, count}` per URBS name (matched as above), so such a rename shows as a 0 there. When any match (on any page) is
in `cultural_space`, `special_education` or `vocational_education`, `note` says that those of them among the matches
may include private or non-profit institutions.

Search: `name` folds accents and case and requires every word in the (guarded) name, so a query cannot probe masked
text. `near` keeps points within `radius_m` (great-circle distance, mean Earth radius 6,371,008.8 m; default 1,500 m,
at most 10,000 m), nearest first, with `distance_m` rounded to whole metres; a point with an empty coordinate never
matches `near`. Otherwise results are in pt-BR name order, then category id; remaining ties keep file order, so paging is stable. Results are
capped at 50 per call, with `offset`. `note` always says the file has no days or hours and that the tool is not for
emergencies (192 SAMU, 193).

Guard: names and descriptions pass through the PNCP masking and are returned as published unless it hides something
or the text is over 300 characters (then cut with "…"; the longest 2026-11-20 name is 95 characters, description 73).
On the 2026-11-20 file (measured before v0.13.2) it changes none of the 1,219 public names and none of their 18 non-empty descriptions.
Measured with the built server on that file: about 11–33 ms to read, validate and filter.

Prior art: same as the bus tools (no project reads these exports for an assistant); `places_search` covers some of the
same kinds of place from OpenStreetMap (libraries, schools, bus stations, marketplaces), as tagged there rather than
in the city's own categories. Built.

### `events_search`: Instituto Municipal de Turismo events calendar (local file written by a separate collector)

- **Source:** <https://turismo.curitiba.pr.gov.br/eventos/>, the public events calendar of the Instituto Municipal de
  Turismo de Curitiba. An ASP.NET HTML site (IIS); no feed or API was found. List pages are
  `GET /eventos/DD-MM-AAAA/N` (10 events per page, about 5 pages, from that date onwards); detail pages are
  `GET /evento/<slug>/<id>`. No licence or terms of use were found, so only facts (title, dates, time, place, address,
  category) and the event link are kept. `attribution`: "Instituto Municipal de Turismo de Curitiba (not affiliated)";
  `license_note`: "the site publishes no licence; facts and links only".
- **Structure seen on 2026-11-21** (one list page and one detail page, fetched at 05:21 UTC inside the visit window
  with User-Agent `curitibai-mcp/0.10`; neither page is in the repository). Both answered `Content-Type: text/html;
  charset=utf-8` (not ISO-8859-1 as expected); the detail description writes accents as named HTML entities.
  - List: the date filter `<input ... value="DD-MM-AAAA" id="cphMasterPortal_txtFiltroDataInicio" />`; one
    `<div class="itemEventoConteudo">` per event with day and month spans (no year), `<span class="categoria">` and
    `<h4><a id="cphMasterPortal_rptEventos_hlkEvento_N" href="/evento/<slug>/<id>">title</a></h4>`; the pager
    `<ul id="cphMasterPortal_ucPaginador_ulsPaginacao">` with page numbers.
  - Detail: spans `cphMasterPortal_lblCategoriaEvento`, `lblTitulo`, `lblDatas` (`DD/MM/AAAA`), `lblHorario` (free
    text such as "10h30.") and, when present, `lblLocal` ("place | address"). Also on the page, and never read:
    `lblDescricao` (free HTML: programme, prices, organiser notes), `lblIngresso`, `lblClassificacao`, `hlkSite` (an
    external link), the image gallery and share buttons.
- **Collector** (`scripts/fetch-events.mjs`, Node built-ins only, run by the user): its own exact host allowlist
  (`turismo.curitiba.pr.gov.br`, not in `src/config.ts` `ALLOWED_HOSTS`), https only, `redirect: "manual"` with any
  3xx treated as a stop, User-Agent `curitibai-mcp/0.10 (+https://github.com/Bossmann007/curitibai)` (v0.13.2 added the contact URL; robots.txt groups are still matched on the `curitibai-mcp` product token), never a browser's. The window (02:00–05:50 UTC, inside the
  robots.txt `Visit-time` with a 10-minute margin) and the 30-minute run deadline are checked before every request;
  15 s per request; at least 5 s from the end of one request to the start of the next, or more when a recorded
  `Crawl-delay` (seconds) or `Request-rate` asks for a longer gap. Before any request the run takes an exclusive lock
  (`events/.lock`, created with `wx`; a lock whose start time is 1 hour old or more is stale and replaced); a run that
  finds a fresh lock exits with `locked` and touches no file. robots.txt is fetched next on every run, decoded as
  Windows-1252 when no charset is declared (the site sends `text/plain` with Latin-1 comments), and the run aborts
  (`robots_changed`) unless the `*` group has exactly the recorded directives: every `key: value` line of the group
  (comments removed, keys in lower case, order ignored, repeats counted), so any added, removed or changed directive,
  `Allow`, `Crawl-delay`, `Sitemap` and unknown keys included, is a change. A group naming `curitibai-mcp` would also
  abort it. The group recorded on 2026-11-21 (`RECORDED_ROBOTS`; the file has no other group):

  ```text
  User-agent: *
  Request-rate: 1/5
  Visit-time: 0200-0600
  Disallow: /App_Browsers
  Disallow: /App_Themes
  Disallow: /bin
  Disallow: /Cache
  Disallow: /Imagem
  Disallow: /Include
  Disallow: *.mdb
  Disallow: *.pdf
  Disallow: *.dll
  Disallow: *.log
  Disallow: *.asp
  Disallow: *.config
  Disallow: *.jpg
  Disallow: *.gif
  Disallow: *.ascx
  Allow: *.aspx
  Allow: *.html
  Allow: *.htm
  Disallow: /es/contenido/*/categoria/*/conteudos/*
  ```

  Each path is
  checked against those rules with an RFC 9309 matcher (`*` wildcard, `$` anchor, longest match wins, Allow wins
  ties; `*.asp` matches any path containing `.asp`) and against two path patterns:
  `^/eventos/\d{2}-\d{2}-\d{4}/\d+$` and `^/evento/[a-z0-9-]+/\d+$`. Any non-200 status (403, 429 and 5xx included)
  stops the run without a retry. At most 10 list pages: a pager showing more stops the run (`layout_changed`) rather than
  writing a partial file. Caps: 512 KB per list page, 256 KB per detail page, 64 KB for robots.txt. The body is
  decoded with the charset from `Content-Type`, else from a `<meta>`; UTF-8 and ISO-8859-1/Windows-1252 only.
- **Dates:** the list date and the file's `list_date` are Curitiba's date (America/Sao_Paulo): a run at 02:30 UTC
  reads the list of the previous calendar day (23:30 in Curitiba). Event dates come only from the detail page's
  `lblDatas`; every valid `DD/MM/AAAA` there is read and the earliest and latest become `start_date` and `end_date`.
- **Kept fields:** `id` (numeric), `title`, `start_date`, `end_date`, `time`, `place`, `address`, `category`, `link`.
  The link is built as `https://turismo.curitiba.pr.gov.br/evento/<slug>/<id>` from the slug and id read from the
  list link and validated (`[a-z0-9-]+`, digits), never copied from an href. Text fields: HTML entities decoded,
  Unicode Cc characters turned into spaces and Cf characters (bidi controls, zero-width, tag characters) removed, NFC,
  whitespace collapsed, the existing PII mask (e-mail, phone, CPF/CNPJ shapes → `[masked]`), then cut at 120 code
  points (title, place, address) or 60 (time, category). `place` and `address` are split at the first " | " of
  `lblLocal`.
- **Detail cache** (`events/details.json`, `{format: 1, details: [{fetched_at, event}]}`): every detail page read is
  added with its read time and the file is rewritten atomically at once, so a run stopped by the deadline, the window
  or an error keeps what it read. A detail is read again when it is missing, its link changed, it is 7 days old or more,
  or the event starts from the list date to 3 days after it, but never when it was read less than 20 hours ago (so a
  second run on the same night keeps the first run's progress). A successful run prunes the cache to the ids it listed.
  `fetched_at` stays in the cache: `events.json` keeps exactly the tool's fields. A cache that is missing, over 4 MB,
  not a regular file or not in this shape is ignored (every detail is read again); invalid entries are dropped.
- **Failure rule:** the old `events.json` is kept, and the script exits 1 with a code, when a page lacks a known
  element or repeats it (`layout_changed`), a field fails validation, the run is cut short (`window_closed`,
  `deadline`, `http_error`, `redirect`, `too_large`, `timeout`, `network`), or the event count is 0 or outside 0.3x–3x
  of the previous file's (`layout_changed`). A day with no events is therefore `layout_changed` too: no empty list page
  has been seen, so it cannot be told from a page the parser no longer understands. `locked` exits 1 without writing
  `status.json`. Since v0.19.3 `window_closed` writes neither status file either, and exits 0 when both steps succeeded
  in the last 24 hours (else 1); `already_collected` (only with `CURITIBAI_COLLECT_ONCE_A_DAY=1`) exits 0 and writes
  nothing. Since v0.19.4, with the same switch, a refusal (`http_error` 401, 403 or 429, or `robots_changed`) recorded in either status file on the UTC date ends the night:
  later runs stop with `refused_tonight`, make no request, write nothing and exit as `window_closed` does; the next
  night tries again. `status.json` records `attempt`, `success` (the last successful run) and
  `code` (and `http_status` when one stopped the run). Since v0.112.0 a `redirect` also records `redirect_from`, the
  path of the request that got it, and `redirect_to`, its Location resolved against that request as scheme + host +
  path only (no query or fragment, URL-safe characters, at most 200; null when absent or not http/https), in the status
  file and the log line; nothing is followed. Output is limited to fixed status lines.
- **Needs a live check** (decided from one sample of each page): the text of an empty list page is unknown, so a
  count of 0 always stops the run; date ranges and multi-date events in `lblDatas`, an event without `lblHorario`, and entities in the
  kept fields have not been seen, nor has the date filter value on list pages 2 and later (the parser expects the
  run's date there too).
- **Tool** (`events_search`, no network): reads `events/events.json` through `openDataFile` and `readAllCapped` (2 MB
  cap), validates it with zod on every call (`invalid_data`: wrong shape, extra fields, a link that is not the event
  page of its own id, `count` not matching), sanitizes the text fields again, and filters by date overlap (default
  today to 7 days ahead in Curitiba), words and category. `checked_at` is the collector's run time; `stale: true` after
  3 days; `data_not_available` after 7 days or when the file is missing.

### `useful_phones`: Instituto Municipal de Turismo "Telefones Úteis" page (local file written by the same collector)

- **Source:** <https://turismo.curitiba.pr.gov.br/conteudo/telefones-uteis/92>, a public page of the Instituto
  Municipal de Turismo de Curitiba (same host as `events_search`). **No licence found**: no licence or terms of use
  were found on the site, so only facts (section, organ or company name, numbers) and the page link are kept.
  `attribution`: "Instituto Municipal de Turismo de Curitiba (not affiliated)"; `license_note`: "the site publishes no
  licence; facts and links only".
- **robots.txt:** the same `User-agent: *` group recorded for `events_search` (read 2026-11-21, unchanged on
  2026-11-22): no rule disallows `/conteudo/`, the visit window is 02:00–06:00 UTC and the rate one page per 5 s.
  The collector (`scripts/fetch-events.mjs`) reads the page once per run, after the events pages, with the same
  client: the same window, robots check, 5 s gap, deadline and User-Agent, and only after the events step ended ok or
  with `layout_changed`. After any non-200 status (403 included), a redirect, a timeout or a network error it makes
  no request in that run. The server never contacts this host.
- **Structure seen on 2026-11-22** (one page read at 02:11 UTC inside the visit window; `Content-Type: text/html;
  charset=utf-8`, 65,449 bytes, CRLF line ends, accents as named HTML entities). The content is the one
  `<div class="listaEdital">` under `<h2>Telefones Úteis</h2>`, made of `<address>`, `<p>` and `<div>` blocks with
  `<br />` line breaks and `<strong>`/`<em>` inside. Section headings are lines ending in ":" with no digits
  ("Emergências :", "Serviços :", "Transporte :", "Centrais de Radiotáxi de Curitiba:"); entries are "- Name: numbers"
  lines; "- Operadoras Pedágio:" is a parent of indented lines; one entry ("- Remoções 24h - UTI Móvel / Aérea/")
  continues on the next line; a number is sometimes split across tags ("(41)</strong><strong>&nbsp;3222-7561").
  Numbers appear as 3-digit public numbers (190, 193, 156), "(41) NNNN-NNNN", bare "NNNN-NNNN" after a "/", and
  "0800 NNNNNNN" or "0800-NNNNNN". The test fixture `test/fixtures/useful_phones/telefones_uteis_trimmed.html` is that
  page trimmed to its content column, markup and CRLF kept; nothing else of the page is in the repository.
- **Kept:** per entry `section`, `name` (an indented line gets its parent's name in front) and `numbers` as published;
  per file `source`, `checked_at`, `count` and `dropped`. Notes next to numbers ("Fax", "(demais cidades)", "(postos de
  saúde ...)"), the address line of the tourist police station and everything else on the page are not kept. The
  2026-11-22 page gives 60 entries in 4 sections; some organs appear in two sections (Aeroclube Bacacheri, DER).
- **Personal data:** every entry on the 2026-11-22 page is a public body or a company (police, emergency services,
  utilities, toll road operators, radio taxi associations), checked by hand; no person's name and no personal phone
  was found, so no entry was dropped. Guards with tests: an entry with a 9-digit mobile number, or whose name holds
  e-mail-, phone- or CPF/CNPJ-shaped text after `cleanField`, is dropped and counted in `dropped`. Names of people
  are not detected (a person's name with a landline number would be kept); the by-hand check above is what covers
  them on this page.
- **Fails closed:** an unknown tag in the block, a number in another format (digits left over), an entry before the
  first heading, fewer than 20 or more than 500 entries, or a count outside 0.3x–3x of the previous file's: status
  `layout_changed`, the previous `phones/phones.json` is kept.
- **Not covered:** the page has no Ouvidoria entry, and it was not compared with the Curitiba App's own list. Since
  0.43.0 `city_service_guide` (`ouvidoria`) answers Ouvidoria questions with the CGM's channels, not a phone (below).

### Published nightly copy of the events and phones files (since 0.18.0)

- **What runs:** `.github/workflows/collect.yml`, crons `37 2`, `17 3`, `59 3`, `37 4` and `13 5 * * *` (02:37 UTC and
  four retries since v0.19.3, all inside the Turismo site's robots.txt `Visit-time` 0200-0600; GitHub can delay or drop a
  scheduled run, and the first one, on 2026-11-23, started 8.5 h late) plus `workflow_dispatch`, on `ubuntu-latest` only (standard GitHub-hosted runner, free in
  public repositories per <https://docs.github.com/en/billing/concepts/product-billing/github-actions>), timeout 35
  minutes (above the collector's 30-minute deadline), concurrency group `data-branch` since 0.21.1, shared with `receita-version.yml` (a run never overlaps another; a queued one waits), job permission
  `contents: write` only (workflow default `contents: read`), actions pinned by full commit SHA, and only on
  `Bossmann007/curitibai` `main` (forks and other branches skip the job). No `npm ci`: the collector uses Node
  built-ins only.
- **Same collector rules:** the job runs `scripts/publish-data.sh`, which runs `scripts/fetch-events.mjs` once with
  `CURITIBAI_COLLECT_ONCE_A_DAY=1` (a run on a UTC date when both steps already succeeded makes no request, writes
  nothing and exits 0: `already_collected`; after a refusal, 401, 403, 429 or `robots_changed`, recorded that UTC
  date it makes no request: `refused_tonight`, so a refusal ends the night and the next night tries again) and otherwise the same rules (window 02:00–05:50 UTC, robots.txt group compared on every run, one request per 5 s, 15 s per request,
  no redirect, no retry, User-Agent `curitibai-mcp/0.10 (+https://github.com/Bossmann007/curitibai)`). Before the
  run it copies the previous `events/events.json`, `events/status.json` and `phones/phones.json` from the `data`
  branch into a temporary `CURITIBAI_DATA_DIR`, so the 0.3x–3x ratio check and "a failed run keeps the previous
  file" work as on a local machine. The detail cache (`events/details.json`) is not published, so every run reads
  every detail page again (about 5 minutes for 50 events).
- **What is published:** only `events/events.json`, `events/status.json`, `phones/phones.json` and
  `phones/status.json` (v0.18.1), committed by
  `github-actions[bot]` to the orphan branch `data` (never `main`; the branch is created by the first run) and pushed
  without force; the commit and push are skipped when none changed (a skipped run, or one stopped by the window, writes
  nothing).
  A typical run takes about 5 minutes; 10 list pages of 10 events would be about 112 requests, each followed by
  the 5 s gap, plus response time: about 10 to 15 minutes; the collector's own 30-minute deadline always comes before the
  35-minute job timeout, so a slow run still stops cleanly and publishes `status.json`. `useful_phones` reads
  `phones/status.json` from the same copy as the phones (local or published; a local file never makes a request) and,
  when the last phones run failed (an attempt not older than the phones), names its `code` (and HTTP status) in the
  note; a missing or invalid status file (strict schema, `code` only lower-case letters and `_`) adds nothing and never
  fails the answer; its failures are remembered for that file only (3 s timeout), except a 429 or a final refusal,
  which stay host failures so a Retry-After is kept. A failed run
  changes only the `status.json` files and the job ends
  with the collector's exit code (red in Actions). The GitHub token goes to `git` only (an HTTP header), never to the
  collector. The branch is public and holds facts and links only, from a site that publishes no licence (owner
  approval, 2026-11-22: facts and links).
- **How the server reads it:** `src/sources/publishedData.ts`. A local file in `CURITIBAI_DATA_DIR` always wins
  (errors included); only when the data folder is not set or has no such file, and `CURITIBAI_REMOTE_DATA` is not
  off (`0`, `off`, `false`, `no`), it reads
  `https://raw.githubusercontent.com/Bossmann007/curitibai/data/events/events.json` or `.../phones/phones.json`:
  fixed URLs, `src/http.ts` allowlist, same host and `/Bossmann007/curitibai/data` path only on redirects, 10 s
  timeout, 2 MB / 512 KB caps, the same strict schemas as the local file (`buildEvents`, `buildPhones`; fail closed),
  the validated result cached 1 hour, and one host gate `src/hostGate.ts` (one request per second at most; no
  request for 60 s after a host failure such as a network error, a 5xx or a 429, or for the 429's Retry-After). A
  file's own failure (404, body over the cap, a redirect, not JSON, schema) is remembered 60 s for that file only, so
  it never blocks the other file. HTTP 404 (before the first run) is `data_not_available`.
- **Freshness:** both tools return the file's `checked_at` and `stale: true` after 3 days, with a note that the
  nightly collection may have stopped; `events_search` refuses a file over 7 days old. GitHub says the `schedule`
  event "can be delayed during periods of high loads" and that "some queued jobs may be dropped", and disables scheduled workflows in public repositories after 60 days
  without repository activity
  (<https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule>,
  checked 2026-11-22); [docs/local-data.md](local-data.md#events-instituto-municipal-de-turismo-calendar-collected-by-a-separate-script) says how to re-enable it.

### Credit to the Instituto Municipal de Turismo in the published files (since 0.21.2)

- **What the files carry:** `events/events.json` and `phones/phones.json` (local and on the `data` branch) start with
  `"credit": "Fonte: Instituto Municipal de Turismo de Curitiba"` next to `source`, the page the facts were read from
  (`https://turismo.curitiba.pr.gov.br/eventos/` and `.../conteudo/telefones-uteis/92`); each event also keeps its own
  `link` to its page on the site. Written by `scripts/fetch-events.mjs` (`CREDIT`). The `data` branch gets the line at
  the next successful nightly collection; nobody pushes to it by hand.
- **Per file, not per row:** installed servers check each event and phone row for exact keys (`EventRow`, `PhoneRow`,
  `.strict()`), so a new row field would make their copy invalid; the file level is not strict, so servers before
  0.21.2 read the new files unchanged (`test/publishedData.test.ts`). The tools' answers keep their `attribution` field;
  no tool output schema changed.
- **Only facts:** title, dates, time, place, address, category and link for events; section, name and institutional
  numbers for phones. Descriptions, images, ticket and rating text are never read (`parseDetailPage`) and never written.
- **Premise (owner decision, Enzo, 2026-11-23), recorded as given:** only facts are republished, under Lei 9.610/98
  art. 8º, incisos V and VI; no licence or terms of use were found on the site (not checked again in this change);
  the Instituto was not contacted, by the owner's decision (see also
  [ADR 0001](adr/0001-facts-and-links-from-unlicensed-sources.md)). The credit line and the link to the source page are kept
  even so.

### Monthly check of the Receita Federal calculator version (since 0.21.1)

Not a tool: a scheduled check so the owner hears when the Receita Federal pilot "calculadora de tributos do consumo"
changes (owner request, 2026-11-23: monthly and automatic).

- **What runs:** `.github/workflows/receita-version.yml`, cron `23 9 1 * *` and `23 9 2 * *` (days 1 and 2 of each month, 09:23 UTC; day 2 retries a day-1 run dropped from the `data-branch` queue and changes nothing when day 1 ran) plus
  `workflow_dispatch`, `ubuntu-latest`, timeout 5 minutes, concurrency group `data-branch` (shared with `collect.yml` since 0.21.1), job permissions
  `contents: write` (push to `data`) and `issues: write` (workflow default `contents: read`), actions pinned by full
  commit SHA, only on `Bossmann007/curitibai` `main`. No `npm ci`: Node built-ins only. The job runs
  `scripts/publish-data-file.sh` (since 0.110.0; before, `scripts/publish-receita-version.sh`), which runs `scripts/check-receita-version.mjs` once.
- **Requests (3 per run):** one GET to
  `https://piloto-cbs.tributos.gov.br/servico/calculadora-consumo/api/calculadora/dados-abertos/versao` (answer on
  2026-11-23: `versaoApp` `1.7.2-0d9b30c1`, `versaoDb` `V0073`, `dataVersaoDb` `2026-11-09`; its `/robots.txt` was 404,
  an HTML page, checked the same day with curl and User-Agent `curitibai-mcp/0.20`: no rules, RFC 9309) and one GET to
  `https://api.github.com/repos/ReceitaFederal/<repo>/releases/latest` for `calculadora-rtc-regime-regular` (then
  `1.7.2`) and `calculadora-rtc-simples-nacional` (then `1.0.2`). User-Agent
  `curitibai-mcp/0.20 (+https://github.com/Bossmann007/curitibai)`, 15 s timeout, no redirect followed, 64 KB cap (4 MB on GitHub), no
  retry, exact host allowlist. The workflow token goes to `api.github.com` only, never to the Receita host.
- **Fails closed:** a Receita error (network, timeout, non-200, redirect, not JSON) or an answer whose `versaoApp`,
  `versaoDb` (letters, digits, `._+-`, up to 64) or `dataVersaoDb` (YYYY-MM-DD) does not match exits 1 and changes
  nothing (red run in Actions). A Receita body over 64 KB (Content-Length or bytes read) is refused (4 MB for GitHub API answers). A failed release lookup
  keeps the previous tag (no false change); on the first run, with no previous tag, it exits 1 and writes nothing. A
  repository with no release (404) is recorded as `null`.
- **What is published:** only `receita/version.json` on the orphan branch `data` (never `main`; `events/` and `phones/`
  untouched), pushed without force (a push rejected because `data` moved meanwhile is redone once on the new tip): `versaoApp`, `versaoDb`, `dataVersaoDb`, `descricaoVersaoDb` (control characters
  removed, 300 characters at most), each repository's release `tag`, `url` and `published_at`, and `recorded_at`. The
  first run records the baseline and opens no issue. Nothing changed (app, base, base date and release tags compared):
  no write, no commit, no issue.
- **When something changed:** one issue in this repository titled
  `Receita: calculadora mudou (app <a>, base <b> (<date>), regular <r>, simples <s> → ...)`, listing what changed, the
  release links and a reminder to review `tax_reform_curitiba` (the Receita marks 2027+ rates as simulated). No issue
  when an open issue already has the same title (up to 1,000 open issues read; more fails the run). The issue is opened before the file is written, so a failed issue (exit 1) is retried
  the next run. The MCP server never reads this file.
- **Turn it off:** see [docs/development.md](development.md#scheduled-workflows).

### Clique Economia: SMSAN grocery prices (local files)

- Dataset page (allowed host, robots.txt 404): <https://dadosabertos.curitiba.pr.gov.br/conjuntodado/detalhe?chave=245ef1b9-f82a-42ed-a711-1dec4ccd4be1>,
  read 2026-12-09: "Clique Economia", publisher SMSAN, daily; prices of about 750 items in medium and large markets.
  Its data dictionary and preview give the 12 columns the reader requires (`data_pesquisa`, `id_empresa`, `rede`,
  `endereco_completo`, `codigo_categoria`, `id_produto`, `descricao`, `preco_regular`, `preco_atacado`,
  `preco_atacado_qtd`, `preco_promocao`, `preco_fidelidade`), dot decimals and `0.00` where no such price applies;
  `id_produto` holds 13-digit barcodes and 6-digit codes, so it is read as text.
- Files `YYYY-MM-DD_Clique_Economia_-_Cotacoes_-_Base_de_Dados.csv` (455 to 867 KB, none on weekends, as listed on
  2026-12-09) are served from `mid-dadosabertos.curitiba.pr.gov.br`, whose robots.txt disallows everything: never
  requested ([ADR 0004](adr/0004-user-downloads-for-blocked-hosts.md)); nor the c3sl mirror or its RSYNC route. The
  user saves them in `CURITIBAI_DATA_DIR/clique_economia/` (the daily `..._Dicionario_de_Dados.csv` is skipped);
  `scripts/check-no-catalog` refuses a tracked copy.
- Licence: CC BY 4.0 (page footer, `PORTAL_LICENSE_NOTE`); credit SMSAN and the portal ([ADR 0017](adr/0017-clique-economia-grocery-prices.md)).
- Not verified: separator, encoding and quoting (`;`/`,`, UTF-8/Latin-1 are read), `0.00` as "not offered".

### `fuel_prices`: ANP fuel price survey, weekly copy (since 0.106.0)

Decision (Enzo, 2026-12-09, chat question "Coletor semanal (Recomendado)"): option (B) of the batch SPEC, a weekly
collector to the `data` branch, instead of letting the server download ANP's 8 MB file on each call (which would have
needed a larger body cap than `MAX_RESPONSE_BYTES` and `www.gov.br` in `ALLOWED_HOSTS`). Neither changed.

| Item | Detail |
|---|---|
| Publisher | ANP (Agência Nacional do Petróleo, Gás Natural e Biocombustíveis), "Levantamento de Preços de Combustíveis", a weekly survey of station prices made by a contracted company (the ANP page's words: "pesquisa semanal de preços realizada por empresa contratada") |
| Page | `https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis` (read once by hand 2026-12-09 05:23:35 UTC, 200, 357,760 bytes; it links the three files below; "Atualizado em 04/12/2026 14h59"); the copy was deleted after reading |
| Files (fixed) | `.../arquivos/shpc/qus/ultimas-4-semanas-gasolina-etanol.csv`, `ultimas-4-semanas-diesel-gnv.csv`, `ultimas-4-semanas-glp.csv` under `https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos`. `;`-separated, UTF-8 (Gate 0: 0 U+FFFD characters in kept fields; a BOM and CRLF line ends are the batch SPEC's reading, not checked here: the collector strips a BOM and accepts CRLF or LF). Header (2026-12-09): `Regiao - Sigla;Estado - Sigla;Municipio;Revenda;CNPJ da Revenda;Nome da Rua;Numero Rua;Complemento;Bairro;Cep;Produto;Data da Coleta;Valor de Venda;Valor de Compra;Unidade de Medida;Bandeira` |
| Method | GET only. HEAD on the three URLs answered 403 (2026-12-09 01:17 UTC, batch SPEC research) and `src/http.ts` would read a 403 as a refusal, so nothing in this project sends HEAD there (a test checks the collector's source). No `Last-Modified` header on the files |
| Kept | Rows with `Municipio` "CURITIBA" and `Estado - Sigla` "PR"; of each, only `Produto`, `Unidade de Medida`, `Bandeira`, `Nome da Rua`, `Numero Rua`, `Complemento`, `Bairro`, `Data da Coleta` (as an ISO date) and `Valor de Venda` (as a number). The row is built from that list of named columns, so a new or renamed column cannot pass through. Each text field passes through the repository's `cleanField` (`src/mask.ts`, as `scripts/fetch-events.mjs` uses it) before it is written: CPF/CNPJ-shaped numbers, phones and e-mails in free text (such as `Complemento`) become `[masked]` |
| Dropped | `Revenda` (the station's company name, razão social), `CNPJ da Revenda`, `Cep`, `Valor de Compra`, the region and the city, as each record is read: never in the output, the server's cache or a log line. A row with an unparsable price or date is skipped and counted (`skipped` per file) |
| Output | `fuel/curitiba.json` on the orphan branch `data`: `format` (1), `license_note`, `dataset_url`, `fetched_at`, per file `{url, last_modified, bytes, records, curitiba_rows, skipped}`, and the rows, newest collection first in a fixed order. Read by the server from `https://raw.githubusercontent.com/Bossmann007/curitibai/data/fuel/curitiba.json` (already an allowed host), cap 512 KB, cached 1 hour; each row must have exactly the collector's keys (any other key in a row: `layout_changed`, nothing returned), and unknown keys elsewhere in the file are dropped, never returned or cached. The text fields pass through the server's masking guard; on the Gate 0 output it changed 0 of 740 rows |
| Fails closed | robots.txt disallowing the paths; a refusal (401, 403, 429: the run stops, no further request); another status or a redirect; a header without a needed column; a body over 32 MB; a file with no Curitiba row; output over 512 KB. Each writes nothing and exits 1, so the previous copy stays and the run shows red |
| Schedule | `.github/workflows/fuel-prices.yml`, Saturday 11:41 UTC and Monday 11:41 UTC (retry), plus `workflow_dispatch`. Chosen from one observation: the page said "Atualizado em 04/12/2026 14h59" (a Friday, 17:59 UTC) and the newest `Data da Coleta` in the files read on Wednesday 2026-12-09 was 2026-12-04, so a new week appears on Friday afternoon. Unchanged rows (no new week yet): nothing written, no commit |
| Licence | See [licences](licences.md): CC BY per the dados.gov.br catalogue entry of the series; attributed as "Fonte: ANP, Levantamento de Preços de Combustíveis, CC BY (dados.gov.br), filtrado por CuritibAI". The gov.br footer of the page says CC BY-ND 3.0. Values are passed on unchanged apart from the format conversions named in `license_note`; no average, minimum or ranking is computed |
| Fixtures | `test/fixtures/anp/synthetic.csv`: the real header with invented stations, a planted company name and CNPJ (tests assert neither reaches the collector output, the server's parsed value or the tool result), a non-Curitiba row, a Curitiba of another state, a malformed price, an impossible date, a quoted field with `;`, a BOM and CRLF. No ANP file or real subset is committed; `scripts/check-no-catalog` fails on any tracked `fuel/` folder |

**Gate 0 run, 2026-12-09** (the collector once against the live files, from the owner's machine, output to a temporary
folder outside the repository; only the header, counts and aggregates were printed). User-Agent
`curitibai-mcp/0.101 (+https://github.com/Bossmann007/curitibai)`, at least 5 s between requests:

| UTC | Request | Status | Bytes | Records | Curitiba rows kept | Time |
|---|---|---|---|---|---|---|
| 05:22:51 | `/robots.txt` | 200 | 671 | | | |
| 05:22:56 | `ultimas-4-semanas-gasolina-etanol.csv` | 200 | 7,966,000 | 46,572 | 475 | 3.7 s |
| 05:23:05 | `ultimas-4-semanas-diesel-gnv.csv` | 200 | 3,565,109 | 20,989 | 106 | 1.8 s |
| 05:23:12 | `ultimas-4-semanas-glp.csv` | 200 | 2,207,983 | 13,012 | 159 | 1.7 s |

Whole run 22.6 s (15 s of it the waits); 740 rows, 0 skipped, 0 U+FFFD characters in kept fields (the files are
UTF-8); output 146,355 bytes. Curitiba products and units: GASOLINA 192, GASOLINA ADITIVADA 112, ETANOL 171, DIESEL S10
90 and DIESEL 12 ("R$ / litro"), GNV 4 ("R$ / m³"), GLP 159 ("R$ / 13 kg"); collection dates 2026-11-09 to 2026-12-04
(14 distinct days, Monday to Friday). Not checked: whether `www.gov.br` serves GitHub's runner addresses as it served
this one; the first scheduled run after merge shows it.

### `vaccination_sites_search`: Prefeitura "Imuniza Já" vaccination sites page

- **Source:** <https://imunizaja.curitiba.pr.gov.br/locaisvacinacao/>, the Secretaria Municipal da Saúde's public list
  of vaccination sites ("Imuniza Já", Prefeitura de Curitiba). ASP.NET HTML page; the owner found no feed, API or dataset with hours
  (not searched again here). No personal data: units, addresses, hours and vaccine groups only.
- **Checked live on 2026-11-21** at 15:50 UTC (curl) and 15:53 UTC (Node.js `fetch`, User-Agent `curitibai-mcp/0.7`,
  the server's own client): 200, `text/html; charset=utf-8`, 299,365 bytes (curl, `Content-Length`), 0.25 s (Node.js
  `fetch`), an `ASP.NET_SessionId` cookie (never
  sent back), no rate-limit headers. The page is **not** in this repository; the parser was run on a local copy outside
  it: 101 units, 10 regionals, 0 skipped, 0 masked fields, coordinates for all 101. One live call of the built tool
  followed at 15:58 UTC (101 sites). Requests to the host on 2026-11-21: robots.txt twice and the page three times. The
  UFPR robots check was three requests (root, `/curitiba/`, `/curitibaurbs/`) within about a second.
- **Structure** (ids of an ASP.NET repeater): per regional `<span id="ContentPlaceHolder1_rptRegionais_lblRegional_R">`
  ("Regional Bairro Novo"); per unit `..._rptUnidades_R_lblUnidadeNome_U` (name), `..._lblUnidadeEndereco_U` (street,
  number and neighbourhood in one string, no separator), a schedule block `..._rptHorarios_U_lblEstrategia_K` followed by
  its sibling `..._lblHorario_K` (empty in all 101), and `<a href="https://maps.google.com/?q=LAT,LON"
  id="..._lblVerNoMapa_U">`. Inside the schedule block, normal-weight spans form hours lines ("Horário (segunda a sexta)
  : Das 7h às 19h"; 93 units 7h–19h, 6 units 7h–17h, one 8h–17h, one 7h–22h) and bold spans form vaccine lines
  ("Vacinas (Zero a 11 anos)", "Vacinas (12 anos ou mais)", "Covid-19 (6 meses a 4 anos)", "Covid (12 anos ou mais)"),
  separated by `<br/>`. The page shows **no update date**. Its header asks people to arrive at least 15 minutes before
  the unit closes. A `<select>` filters by regional on the page itself; the tool filters locally instead.
- **Extraction:** by those ids only, never the whole page text. Regional, name, address and each hours or vaccine
  line go through `cleanField` (control characters to spaces, format characters such as bidi and zero-width removed,
  NFC, PII masking as for events, length caps 60/120/160/100). The prefix "Regional " is dropped from the regional.
  A non-empty `lblHorario` is added as one more hours line. Coordinates are read only when the map link matches
  `https://maps.google.com/?q=<lat>,<lon>` exactly and falls inside a box around Curitiba (lat −25.7 to −25.3, lon
  −49.45 to −49.15); otherwise they are null. **No link from the page is returned**; `source_url` is the page URL. Units
  are counted by their name-span id, whatever the span holds. A unit without a name, regional or hours line (after
  cleaning), with a name or address span that does not match or holds a tag (also as `&lt;`), with a schedule block that does not match the known shape, or with
  a block holding anything other than those spans, is skipped and counted (`skipped_units`); no unit, or more than 5%
  skipped, is `source_unavailable`.
- **Guards:** host in `ALLOWED_HOSTS` exactly, https only, redirects to any other host refused (`sameHostOnly`), and same-host redirects only to `/locaisvacinacao` or a path
  below it, case ignored, no encoded slash or backslash (`redirectPathPrefix`), one
  GET per call at most, the parsed result cached in memory for 6 hours; after a failure no new request for 60 s (after
  a 429, the `Retry-After` wait when longer, at most 1 hour), the same error is returned instead; 1 MB cap, 15 s timeout, `text/html` required,
  HTTP 429 is `rate_limited` with the `Retry-After` wait, same User-Agent as the other tools.
- **Terms / licence:** none found on the page or the site; the page metadata says `copyright: Prefeitura de Curitiba`.
  Only facts are returned, with `attribution` "Prefeitura Municipal de Curitiba, Secretaria Municipal da Saúde,
  "Imuniza Já" (not affiliated)" and the page link.
- **Fixture:** `test/fixtures/imunizaja_locais_synthetic.html` is **synthetic** (invented units, addresses and
  coordinates in the real structure), with planted cases: a phone in a name, bidi and zero-width characters, an
  instruction-like vaccine line, a `javascript:` map link, a map link outside Curitiba, a map link on another host,
  text and a link outside the known structure.
- **Prior art** (2026-11-21, `gh search repos imunizaja` and `"vacinacao curitiba"`): one repository without a
  description (`Arthurrfreire/imunizaja-vacinas`, not opened); the search found no MCP server or API client. Built inside this server, reusing its
  HTTP client, cache, masking and paging.

### `city_facilities_search`: IPPUC GeoCuritiba urban equipment, parks and bike lanes

- **Source:** IPPUC (Instituto de Pesquisa e Planejamento Urbano de Curitiba), GeoCuritiba ArcGIS REST
  services (`currentVersion` 11.5), anonymous GET, `f=json`:
  - <https://geocuritiba.ippuc.org.br/server/rest/services/Publico_GeoCuritiba_Equipamentos_Urbanos/MapServer>:
    169 layers (point feature layers in thematic groups), capabilities `Query,Map,Data`, `maxRecordCount` 2,000,
    native spatial reference SIRGAS 2000 / UTM 22S (EPSG 31982). Every point layer has the same fields: `objectid`,
    `cd_equi`, `tema`, `equipament`, `tipo_equi`, `dep_admin`, `nome_completo`, `nome`, `nome_mapa`, `nome_rua`,
    `num_pred`, `compl_end`, `divulgar_endereco`, `indfiscal`, `cd_bairro`, `bairro`, `regional`, `nm_distrito`,
    `func_manha`, `func_tarde`, `func_noite`, `func_24hr`, `telefone`, `ramal`, `email`, `site`, `dt_inauguracao`,
    `dt_atualiz` (epoch ms), `observacao` (days, hours and notes, lines split by CRLF), `fonte`, `ds_mantenedora`,
    `coord_e`, `coord_n`, `lat_sirgas`, `lon_sirgas`, `globalid` (among others).
  - <https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/CICLOVIA_dashboard/FeatureServer>: layer 0
    "ESTRUTURA CICLOVIÁRIA" (polylines: `nome`, `ctba_tipo_ciclovia`, `ctba_localizacao`, `ctba_bairro`,
    `ctba_regional`, `lenght_km` [sic], `operacional`, `situacaofisica`, ...), layer 1 "PARQUES E BOSQUES" (polygons:
    `nome`, `areaoficial`, `ctba_tipounidprotinteg_smuc`, `ctba_bairro`, `ctba_regional`, ..., plus `created_user` and
    `last_edited_user`, never read), layer 2 "BAIRRO". Neighbourhood, regional and kind are coded values; the codes
    and names are copied into `src/sources/geocuritiba.ts` as published on 2026-11-21, except three neighbourhood
    names written as the urban-equipment layers write them in `bairro` (checked in the Academia ao Ar Livre layer:
    "Prado velho" → "Prado Velho", "Barrerinha" → "Barreirinha", "Sitio Cercado" → "Sítio Cercado"), so one `bairro`
    filter matches both services. An unknown code is `null`.
- **Layers used** (id: name, record count on 2026-11-21): MapServer 2 Mercado Municipal (4), 3 Armazém da Família (33),
  4 Sacolão da Família (13), 5 Câmbio Verde (103), 6 Restaurante Popular (6), 8 Feira (80), 14 Rua da Cidadania (10),
  28 Sanitário Público (37), 34 CRAS (39), 54 Museu (38), 55 Teatro (37), 63 Farol do Saber (43), 64 Biblioteca Geral
  (13), 68 Conselho Tutelar (10), 85 Clube da Gente (5), 86 Centro de Esporte e Lazer (25), 91 Academia ao Ar Livre
  (286), 92 Pista de Skate (37), 114 Cemitério Municipal (5), 116 Ecoponto (12), 117 Ecocidadão (40), 156 Posto de
  Atendimento URBS (11), 162 Posto de Informações Turísticas (3), 163 Feira Turística (27); since v0.20, from the
  Cultura group (counts on 2026-11-23): 50 Centro Cultural (24), 51 Espaço Expositivo de Artes (16), 53 Memorial (11),
  56 Cinema (19), 59 Espaço para Espetáculos ao Ar Livre (4), 62 Gibiteca (1); FeatureServer 0 Estrutura
  Cicloviária (838, all `operacional` 1 and `situacaofisica` 5 "Construída") and 1 Parques e Bosques (53). The
  largest answer was about 250 KB (layer 0 with simplified geometry). Layers left out on purpose: health units (see
  `health_units_search`; layer 134 added in v0.44.0, layers 130, 129 and 131 in v0.45.0, layers 135, 132 and 133 in v0.46.0 and layers 167, 136 and 112 in v0.47.0, below), schools (but the layers 80, 78, 81 and 79, added in v0.53.0, below), bus terminals, police (but the Guarda Municipal layers 139 and 138, added in v0.48.0, and the police layers 143, 146, 147 and 145, added in v0.49.0, and the Instituto de Identificação layer 168, added in v0.50.0, and the registro civil, Junta Militar, Defensoria and Fórum layers 99, 21, 105 and 106, added in v0.51.0, and the social assistance layers 38, 40, 39, 36, 108 and 109, added in v0.52.0, and 31, 35 and 41, added in v0.103.0, below; the shelter and transit-house layers 45, 46 and 164 are never types, their addresses being sensitive, nor are 42 and 43), administrative offices (but the layers 12, 13, 16, 18, 22, 23 and 82, added in v0.95.0, and the regional núcleos and district offices 25, 32, 49, 77, 111 and 128, added in v0.100.0, and the culture head office and libraries 48, 65 and 66, added in v0.103.0, below; layers 17, 20, 24, 26 and 27 stay out) and every other layer not in the
  list (not surveyed).
- **Added in v0.24.0** (checked 2026-11-23, one request every 5 s at most):
  - Sport and leisure, MapServer group 83 "Esporte e Lazer": 84 Núcleo Regional do Esporte, Lazer e Juventude (10),
    87 Centro de Atividade Física (2), 88 Centro da Juventude (2), 89 Centro de Iniciação ao Esporte (2), 90 Centro de
    Referência em Esporte e Atividade Física (2), 93 Pista de Ciclismo BMX (1), 94 Centro de Lutas (1), 165 Pista de
    Patinação (1), 166 Velódromo (1); every record `divulgar_endereco` "Sim", `dt_atualiz` 2024-01-04 to 2025-11-18,
    institutional phones and curitiba.pr.gov.br e-mails (one malformed, `@.curitiba.pr.gov.br`, dropped by the
    allowlist). The SMELJ service the roadmap named
    (`GeoCuritiba/Publico_GeoCuritiba_Equipamentos_Urbanos_SMELJ/MapServer`, one point layer of 372 records) holds the
    same records by `tipo_equi` but has **no `divulgar_endereco`**, so the per-type layers above are read instead.
  - Conservation units, <https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/Publico_Sistema_Municipal_de_Unidades_de_Conservacao/FeatureServer>
    (Sistema Municipal de Unidades de Conservação, Lei Municipal 15.744/2020 and 15.977/2022; polygons, same coded
    fields as Parques e Bosques, `returnCentroid` works with `outSR=4326`): 1 Estação Ecológica (2), 5 Bosque de
    Conservação da Biodiversidade Urbana (8), 6 Refúgio da Vida Silvestre (1). **No update date is published** (no
    date field, `editingInfo` null): `updated` is null and `note` says so. Left out: 2 Parque Natural Municipal (32),
    3 Parque Linear (1), 4 Bosque Municipal (18) and 8 Específicas (2), the exact content of Parques e Bosques
    (`parque`, 53 records); **7 RPPNM (67) as personal data**: 65 are private property (`administracao` 6
    "Privada"), many are named after people (owners or relatives) and `ctba_localizacao` is the street address of the
    private lot; 10 Área de Proteção Ambiental (2) and 11 Área de Relevante Interesse Ecológico (1), which lack the
    bairro, regional and kind fields and cover areas whose centroid gives no useful distance.
  - Credit "Fonte: IPPUC/GeoCuritiba (SMELJ / SMMA)" in `source` for these types only; the other types keep
    "IPPUC / GeoCuritiba".
- **Added in v0.44.0** (type `unidade de saude`): MapServer layer 134 "Unidade de Saúde", the Secretaria Municipal da
  Saúde's municipal health units. Checked on 2026-11-25 with curl and User-Agent
  `curitibai-mcp/0.44 (+https://github.com/Bossmann007/curitibai)`, three requests at least 5 s apart: `/robots.txt`
  at 22:19:03 UTC (404, IIS HTML page: no rules, RFC 9309), the layer's metadata (`134?f=json`) at 22:19:10 UTC
  (feature layer "Unidade de Saúde", `maxRecordCount` 2,000, the same fields as the other point layers;
  `copyrightText` and `description` empty, so **no licence found**: facts only, IPPUC cited, as for the other
  GeoCuritiba layers) and one whole-layer read with the server's fixed query at 22:19:24 UTC (68,823 bytes). 109
  records, all `divulgar_endereco` "Sim", `dt_atualiz` in 2026 (102) or 2025 (7); every `observacao` starts with
  "Atendimento:" and one line of days and hours, all Monday to Friday ("-2ª a 6ª feira, das 7h às 19h" 101 times,
  "das 7h às 17h" 6, "das 8h às 17h" 1, "das 7h às 22h" 1), then notes such as "Unidade equipada com Clínica
  Odontológica."; no Saturday hours are published. `telefone` is a landline for 103 units; 6 publish only a mobile
  number, dropped by the phone allowlist. `email` is `ouvidoria@sms.curitiba.pr.gov.br` for all 109 (kept: a
  curitiba.pr.gov.br subdomain; the `note` says it is the SMS Ouvidoria's, not the unit's own). Unit names are place names, some honouring a person as public homage (e.g. a law
  named in `observacao`); no staff or patient data is in the fields read. The read was parsed offline by the server's
  own parser (0 records skipped) and not kept; the test fixture is synthetic. Hours are returned as published text,
  never parsed into a promise: the type's `note` says a day not listed is not published as open, which is not a
  promise that the unit is closed or open, to check before going by the unit's phone or the 156, and that
  emergencies go to 192 (SAMU) or a UPA. UPAs and hospitals are not in this layer (not read). No new
  host: `geocuritiba.ippuc.org.br` was already contacted, through the same host gate. Since v0.45.0 the note names
  the `upa` and `hospital publico` types and says 192 (SAMU) or 193.
- **Added in v0.45.0** (types `upa`, `hospital publico`, `estabilizacao psiquiatrica`): MapServer layers 130 "Unidade
  de Pronto Atendimento", 129 "Hospital (público)" and 131 "Unidade de Estabilização Psiquiátrica". Checked on
  2026-11-25 with curl and User-Agent `curitibai-mcp/0.45 (+https://github.com/Bossmann007/curitibai)`, seven GET
  requests at least 6 s apart: `/robots.txt` at 22:34:17 UTC (404, IIS HTML page: no rules, RFC 9309), then for each
  layer its metadata (`<layer>?f=json`) and one whole-layer read with the server's fixed query: 130 at 22:34:24 and
  22:34:30 (7,704 bytes), 129 at 22:34:37 and 22:34:44 (7,678 bytes), 131 at 22:34:50 and 22:34:56 UTC (2,521 bytes).
  Each metadata answer: a feature layer, `maxRecordCount` 2,000, the same fields as the other point layers,
  `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited, as for the other
  GeoCuritiba layers). The reads were parsed offline by the server's own parser (0 records skipped in each) and not
  kept; the test fixtures are synthetic.
  - 130: 9 UPAs (Tatuquara, CIC, Pinheirinho, Fazendinha / Albert Sabin, Boqueirão, Sítio Cercado, Campo Comprido,
    Boa Vista, Cajuru), all `divulgar_endereco` "Sim", `func_24hr` "Sim" (the other period flags "Não"), `dt_atualiz`
    2026-04-15, `observacao` "Atendimento de urgência e emergência médica: -Diariamente, 24 horas", three with dental
    urgency hours that are not 24 hours (e.g. "2ª a 6ª feira, das 19h às 23h"). Landlines for all 9; one second
    number written "3357-2823 (Raio X)" is dropped by the phone allowlist (a part not understood). `email`
    `ouvidoria@sms.curitiba.pr.gov.br` for all 9. The UPA Boqueirão is in the bairro Boqueirão; some others are not
    in the bairro of their name (UPA Pinheirinho is in Capão Raso).
  - 129: 10 public hospitals (municipal, state, federal and military, e.g. Hospital do Idoso Zilda Arns, Hospital do
    Trabalhador, Hospital de Clínicas da UFPR, Hospital Geral de Curitiba, Hospital da Polícia Militar, Hospital
    Cindacta), all `divulgar_endereco` "Sim". The flags and hours are **uneven**: 6 have `func_24hr` "Sim", 4 "Não";
    4 have no `observacao`, and some have every flag "Sim" or every flag "Não" whatever their text; `dt_atualiz` from
    2016-07-05 (two records) to 2026-04-15. So the type's `note` says `all_day` false or no hours does not mean closed
    or not open 24 hours, that being listed does not mean walk-in care, and to check `updated` and call the hospital.
    Landlines for all 10; 6 e-mails outside curitiba.pr.gov.br (state, university, army) are dropped by the e-mail
    allowlist, 2 kept, 2 records have none.
  - 131: 1 unit (Casa Irmã Dulce, Tatuquara), `func_24hr` "Sim", "Diariamente, 24 horas", landline, SMS Ouvidoria
    e-mail, `dt_atualiz` 2026-04-15.
  - Every note of these three types starts with "Emergency: call 192 (SAMU) or 193 (Bombeiros). This tool lists
    places, it does not triage or say where to go." The bare `hospital` is not a type: the layer lists public
    hospitals only. Names are places or public homage (e.g. Zilda Arns, Irmã Dulce); no staff or patient data is in
    the fields read; the hospital visiting-hours text names no one. No new host: `geocuritiba.ippuc.org.br` was
    already contacted, through the same host gate. Since v0.46.0 the `estabilizacao psiquiatrica` note adds, after
    that sentence, "Emotional support: CVV 188 (24 hours, free call)." (number read on cvv.org.br, host table above).
- **Added in v0.46.0** (types `caps`, `centro de especialidades medicas`, `centro de especialidades odontologicas`):
  MapServer layers 135 "Centro de Atenção Psicossocial", 132 "Centro de Especialidades Médicas" and 133 "Centro de
  Especialidades Odontológicas". Checked on 2026-11-25 with curl and User-Agent `curitibai-mcp/0.46
  (+https://github.com/Bossmann007/curitibai)`, seven GET requests at least 6 s apart: `/robots.txt` at 22:50:20 UTC
  (404, `text/html; charset=utf-8`: no rules, RFC 9309), then for each layer its metadata (`<layer>?f=json`) and one
  whole-layer read with the server's fixed query: 135 at 22:50:26 and 22:50:33 (10,371 bytes), 132 at 22:50:40 and
  22:50:47 (8,671 bytes), 133 at 22:50:54 and 22:51:00 UTC (3,589 bytes). Each metadata answer: a feature layer,
  `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited,
  as for the other GeoCuritiba layers). The reads were parsed offline by the server's own parser (0 records skipped in
  each; every record keeps at least one landline) and not kept; the test fixtures are synthetic.
  - 135: 13 CAPS (Territorial and Infantil), all `divulgar_endereco` "Sim", `dt_atualiz` 2026-04-15 or 2026-05-04,
    `observacao` such as "Atendimento CAPS Tipo III: -Diariamente, 24 horas" (9 records, `func_24hr` "Sim") or "-2ª a
    6ª feira, das 7h às 19h" / "-Diariamente, das 7h às 19h" (4 records, morning and afternoon flags); three say which
    regionais they serve ("Atende as Regionais ..."), some give a former address or name. Most phones are a landline
    followed by mobiles; the mobiles are dropped by the phone allowlist. `email` `ouvidoria@sms.curitiba.pr.gov.br`
    for all 13. The bairro is often not the one in the name (CAPS Matriz is in Jardim Social; none is in Centro: the
    two nearest to the centre, about 2.6 and 2.9 km from the point -25.4296, -49.2713, are within the eval's 3,000 m radius). The
    note leads with the emergency sentence and CVV 188, says a CAPS listed is not always the one that serves you (ask
    a CAPS Infantil which ages it takes; some list their regionais in `hours`) and to ask the health unit or call the CAPS.
  - 132: 10 records, municipal (Centros de Especialidades Médicas Salgado Filho, Santa Felicidade and Vila Hauer,
    Ambulatório Encantar, Centro de Orientação e Aconselhamento) and state or other (e.g. Centro Psiquiátrico
    Metropolitano, CRAID, Ambulatório Médico de Especialidades Hospital do Trabalhador), all Monday to Friday,
    `dt_atualiz` from 2022-01-19 (three records) to 2026-06-10; some list their specialties. State e-mails
    (`sesa.pr.gov.br`, `pr.gov.br`) are dropped by the e-mail allowlist. No record says how a patient is referred,
    so the note does not say a referral is required: it says being listed does not mean walk-in care, to check with
    the health unit whether a referral is needed, to call before going, and that mental health is type `caps`.
  - 133: 2 municipal dental specialty centres (Sylvio Gevaerd, Portão; Professor Léo Kriger, São Francisco), Monday
    to Friday, landline, SMS Ouvidoria e-mail. One record's `observacao` says "O encaminhamento ao Centro de
    Especialidades Odontológicas se dá por meio das Unidades de Saúde.", so the note says, as the layer publishes,
    that referral is through the health units. Both specialty notes also say not for emergencies, 192 or 193.
  - The bare `centro de especialidades` is not a type (medical or dental), and there is no `caps infantil` or `caps
    ad` alias (no such filter). Names are places, programmes or public homage; no staff or patient data is in the
    fields read. No new host: `geocuritiba.ippuc.org.br` was already contacted, through the same host gate.
- **Added in v0.47.0** (types `vigilancia sanitaria`, `zoonoses`, `hospital veterinario`): MapServer layers 167
  "Vigilância Sanitária", 136 "Centro de Controle de Zoonoses e Vetores" and 112 "Hospital Veterinário Municipal".
  Checked on 2026-11-25 with curl and User-Agent `curitibai-mcp/0.47 (+https://github.com/Bossmann007/curitibai)`,
  ten GET requests at least 6 s apart: `/robots.txt` at 23:06:03 UTC (404, `text/html; charset=utf-8`: no rules, RFC
  9309); three whole-layer reads on a wrong path (`/server/rest/services/GeoCuritiba/Publico_GeoCuritiba_...`, with
  `outFields=*`) at 23:06:10, 23:06:16 and 23:06:23 UTC, each answered with the ArcGIS error 404 "Service not found"
  and no data; one whole-layer read per layer with the server's fixed query, 167 at 23:06:44 (7,838 bytes), 136 at
  23:06:51 (2,692 bytes) and 112 at 23:06:58 UTC (2,451 bytes); then each layer's metadata (`<layer>?f=json`) at
  23:07:36, 23:07:42 and 23:07:49 UTC. Each metadata answer: a feature layer, `maxRecordCount` 2,000, `copyrightText`
  and `description` empty, so **no licence found** (facts only, IPPUC cited, as for the other GeoCuritiba layers). The
  reads were parsed offline by the server's own parser (0 records skipped in each) and not kept; the test fixtures
  are synthetic.
  - 167: 10 Vigilância Sanitária offices of the Secretaria Municipal da Saúde, one per regional (several inside a Rua
    da Cidadania), all `divulgar_endereco` "Sim", "Atendimento: -2ª a 6ª feira, das 8h às 18h", morning and afternoon
    flags, `dt_atualiz` from 2025-08-28 to 2026-04-15. Phones are landlines, some two or three per office ("(41)
    3212-1877 / 3212-5651": both kept); e-mails `visa.<office>@sms.curitiba.pr.gov.br` (kept by the e-mail
    allowlist). One record's `observacao` gives a "Protocolo" phone, which the text mask turns into "[masked]" as for
    every phone inside `hours`. The layer says nothing about what the offices do, so the note says only that hours are
    as published and to call the office or the 156 before going (no office count, which can change).
  - 136: 1 record, the Centro de Controle de Zoonoses e Vetores de Curitiba (Cidade Industrial de Curitiba),
    "-Diariamente, das 8h às 12h e das 13h às 17h", "Nos finais de semana e feriados o atendimento é em regime de
    plantão.", "Também funciona o Centro de Referência para Animais em Situação de Risco.", landline,
    `ccz@sms.curitiba.pr.gov.br`, `dt_atualiz` 2025-10-22. Those lines come back in `hours` as published; the note
    does not restate them (it would go stale if the record changed).
  - 112: 1 record, the Hospital Veterinário Municipal (Parque Municipal São Francisco de Assis, Taboão), with the
    address only: `telefone`, `email` and `observacao` null and all four period flags "Não", `dt_atualiz` 2024-12-18.
    No readable official source says how the hospital works or who it serves: the Prefeitura's pages are on
    `www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br`, which this project never contacts (host table
    above), so none was read. The note says that, when read on 2026-11-25, the layer published the address only (no
    hours, phone, services or who it serves), that empty `hours` or `phones` and all-false `open_periods` mean not
    published, not closed, that the tool cannot say who the hospital serves or what it costs, and to ask the 156
    before going. It promises no free care.
  - No bare `vigilancia`, `veterinario`, `animal` or `pet` alias (they would promise more than these layers). Names
    are places and public homage; no staff or personal data is in the fields read. No new host:
    `geocuritiba.ippuc.org.br` was already contacted, through the same host gate. The link allowlist is unchanged.
- **Added in v0.48.0** (types `modulo da guarda`, `nucleo da guarda`): MapServer layers 139 "Módulo da Guarda
  Municipal" and 138 "Núcleo Regional da Guarda Municipal". Checked on 2026-11-25 with curl and User-Agent
  `curitibai-mcp/0.48 (+https://github.com/Bossmann007/curitibai)`, five GET requests at least 6 s apart: `/robots.txt`
  at 23:22:01 UTC (404, `text/html; charset=utf-8`: no rules, RFC 9309); one whole-layer read per layer with the
  server's fixed query, 139 at 23:22:08 (27,046 bytes) and 138 at 23:22:15 UTC (10,181 bytes); then each layer's
  metadata (`<layer>?f=json`) at 23:22:21 and 23:22:27 UTC. Each metadata answer: a feature layer, `maxRecordCount`
  2,000, `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited, as for the other
  GeoCuritiba layers). The reads were parsed offline by the server's own parser (0 records skipped in each; no
  "[masked]" in any `hours`) and not kept; the test fixtures are synthetic.
  - 139: 40 Guarda Municipal modules (parks, Ruas da Cidadania, squares; "Módulo da Guarda Municipal Parque Tanguá" in
    Taboão among them), all `divulgar_endereco` "Sim", `dt_atualiz` 2026-04-13 or 2026-10-16. Every `observacao`
    starts with "Emergência, ligue 153." (spelling varies); most then say "Diariamente, 24 horas" with only the
    24-hour flag "Sim", two give daytime hours and one gives none. `telefone` is a landline or "153" (11 records;
    kept as a three-digit public number); e-mails `nrgm<regional>@curitiba.pr.gov.br` or `goe@curitiba.pr.gov.br`.
    One module's name honours a guard ("Guarda Municipal Israel Aquino Pimentel"), a public homage kept as published.
  - 138: 10 regional núcleos, one per regional, each named "Núcleo Regional da Defesa Social …" in `nome_completo`
    (hence the aliases `nucleo regional da defesa social` and `nucleos regionais da defesa social`), `dt_atualiz`
    2026-04-09 or 2026-04-13: "Atendimento operacional: -Diariamente, 24 horas", "Atendimento administrativo: -2ª a
    6ª feira, das 8h às 18h", "Emergência, ligue 153." and "Bairros de abrangência: …" (at most 7 lines), landlines and
    `nrgm…@curitiba.pr.gov.br` e-mails. One record also gives its previous address, kept in `hours` as published.
  - Emergency numbers: 153 is in both layers' text. 153 (Guarda Municipal) and 190 (Polícia Militar) are both in the
    "Emergências" section of the Instituto Municipal de Turismo's "Telefones Úteis" page as read on 2026-11-22 for
    `useful_phones` (trimmed copy: `test/fixtures/useful_phones/telefones_uteis_trimmed.html`); that page was not read
    again. Every note for these types starts "Emergency: call 153 (Guarda Municipal) or 190 (Polícia Militar). This
    tool lists places, it does not dispatch help."
  - No bare `guarda`, `guarda municipal` (module or núcleo), `seguranca`, `policia`, `modulo` or `nucleo` alias. No
    staff or personal data is in the fields read. No new host: `geocuritiba.ippuc.org.br` was already contacted,
    through the same host gate. The link allowlist is unchanged.
- **Added in v0.49.0** (types `delegacia`, `policia federal`, `policia rodoviaria federal`, `policia cientifica`):
  MapServer layers 143 "Polícia Civil", 146 "Polícia Federal", 147 "Polícia Rodoviária Federal" and 145 "Polícia
  Científica". Checked on 2026-11-25 with curl and User-Agent `curitibai-mcp/0.49
  (+https://github.com/Bossmann007/curitibai)`, nine GET requests at least 6 s apart: `/robots.txt` at 23:38:47 UTC
  (404, `text/html; charset=utf-8`: no rules, RFC 9309); one whole-layer read per layer with the server's fixed query,
  143 at 23:39:03 (30,325 bytes), 146 at 23:39:10 (2,519 bytes), 147 at 23:39:16 (2,479 bytes) and 145 at 23:39:22 UTC
  (3,589 bytes); then each layer's metadata (`<layer>?f=json`) at 23:39:29, 23:39:35, 23:39:41 and 23:39:48 UTC. Each
  metadata answer: a feature layer, `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence
  found** (facts only, IPPUC cited, as for the other GeoCuritiba layers). The reads were parsed offline by the server's
  own parser (0 records skipped in each; no "[masked]" in any `hours`; every record has an address and a phone) and not
  kept; the test fixtures are synthetic.
  - 143: 49 Polícia Civil units, all `divulgar_endereco` "Sim", `dt_atualiz` from 2024-01-25 to 2025-10-13. Not only
    delegacias: the 13 district delegacias ("Delegacia do 13º Distrito Policial da Capital" in Tatuquara, "2ª a 6ª
    feira, das 8h30 às 18h", among them), specialised delegacias (homicídios, mulher, adolescente, furtos e roubos...),
    the three Centros Integrados de Atendimento ao Cidadão and also divisions and support units (Corregedoria,
    Subdivisão de Transporte e Manutenção, a dog unit, tactical groups). Hence the type's label "Polícia Civil" and the
    note that being listed does not mean a unit takes reports from the public. 17 records have the 24-hour flag "Sim";
    one unit says "Diariamente, 24 horas" with the flag "Não", and two have no `observacao`: the note says the flag
    and `hours` do not always agree. Some `hours` carry a previous address or a service line ("SOS Criança, ligue
    156."), kept as published. Landlines; one record gives two numbers in one field (both kept).
  - 146: 1 record, the Polícia Federal's Superintendência Regional do Paraná (Santa Cândida), "2ª a 6ª feira, das 8h30
    às 12h e das 13h às 17h", two landlines in one field (both kept).
  - 147: 1 record, the Polícia Rodoviária Federal's 7ª Superintendência Regional Paraná, "2ª a 6ª feira, das 8h às
    17h", one landline.
  - 145: 3 records, two Unidades de Execução Técnico-Científica and the Academia de Ciências Forenses do Paraná,
    "2ª a 6ª feira, das 8h às 12h e das 13h às 17h", landlines, no e-mail.
  - **E-mails are not returned for these types.** The layers publish institutional addresses at `pc.pr.gov.br` (48 of
    49 in 143), `pf.gov.br` (146) and `prf.gov.br` (147); the e-mail allowlist keeps `curitiba.pr.gov.br` only, and
    it is unchanged in this release (owner decision: the privacy filters are not widened here), so `emails` is empty
    for every police record.
  - Emergency numbers: 190 (Polícia Militar), 197 (Polícia Civil) and 191 (Polícia Rodoviária Federal) are all in the
    "Emergências" section of the Instituto Municipal de Turismo's "Telefones Úteis" page as read on 2026-11-22 for
    `useful_phones` (trimmed copy: `test/fixtures/useful_phones/telefones_uteis_trimmed.html`), labelled as in the
    note; that page was not read again. One unit's own text in layer 143 also says "Emergência, ligue 190." Every
    note for these types starts "Emergency: call 190 (Polícia Militar), 197 (Polícia Civil) or 191 (Polícia
    Rodoviária Federal). This tool lists places, it does not file police reports."
  - Online reports: the `delegacia` note names the Polícia Civil do Paraná's Delegacia Eletrônica without a link. No
    Polícia Civil host is on the link allowlist and none was opened for this release; the name comes from the task
    brief, not from a page read here.
  - No bare `policia`, `pf`, `dp` or `iml` alias; Polícia Militar units are not in these layers (the note points to
    `places_search`, category `police`, for the OpenStreetMap list). Names are units and places; no staff or personal
    data is in the fields read. No new host: `geocuritiba.ippuc.org.br` was already contacted, through the same host
    gate. The link allowlist is unchanged.
- **Added in v0.50.0** (type `instituto de identificacao`, aliases `rg`, `carteira de identidade` and others):
  MapServer layer 168 "Instituto de Identificação do Paraná". Checked on 2026-11-25 with curl and User-Agent
  `curitibai-mcp/0.50 (+https://github.com/Bossmann007/curitibai)`, three GET requests at least 6 s apart:
  `/robots.txt` at 23:59:21 UTC (404, `text/html; charset=utf-8`: no rules, RFC 9309); the layer's metadata
  (`168?f=json`) at 23:59:28 UTC (10,057 bytes): a feature layer, `maxRecordCount` 2,000, `copyrightText` and
  `description` empty, so **no licence found** (facts only, IPPUC cited, as for the other GeoCuritiba layers), and no
  appointment field among its fields; then one whole-layer read with the server's fixed query at 23:59:40 UTC (9,869
  bytes). The read was parsed offline by the server's own parser (0 records skipped; no "[masked]" in any `hours`;
  every record has an address and a landline) and not kept; the test fixture is synthetic.
  - 168: 12 records, all `divulgar_endereco` "Sim", `dt_atualiz` 2025-10-13 or 2025-11-18: the institute's head
    office in Centro ("Atendimento administrativo: 2ª a 6ª feira, das 8h às 18h", no appointment line), the "001 -
    Central" post, nine posts in Ruas da Cidadania ("037 - Rua da Cidadania Tatuquara", bairro Tatuquara, "2ª e 6ª
    feira, das 8h às 17h", among them) and one in a shopping centre (Jockey Plaza, Tarumã, "2ª a 6ª feira, das 10h às
    19h"). The layer has **no appointment field**: 11 of 12 `observacao` texts end with "Necessário agendamento
    prévio para atendimento.", returned in `hours` as published; the note says a record without that line does not
    mean no appointment is needed. Three posts (Tatuquara, CIC, Cajuru) publish "2ª e 6ª feira",
    kept as written; the note says to call before going. Most posts are named after their Rua da Cidadania, which is not
    always the bairro (Pinheirinho in Capão Raso, Bairro Novo in Sítio Cercado, Boa Vista in Bacacheri).
  - **E-mails are not returned for this type.** Five records publish an `ii.pr.gov.br` address; the e-mail allowlist
    keeps `curitiba.pr.gov.br` only and is unchanged, so `emails` is empty. Phones are Curitiba landlines and are kept.
  - Booking: the note says appointments are booked through the Paraná state Instituto de Identificação's channels,
    without a link. The state booking page is on a state host that is not on the link allowlist; no state host was
    opened for this release.
  - No bare `identidade`, `documento` or `cin` alias. Names are posts and places; no staff or personal data is in the
    fields read. No new host: `geocuritiba.ippuc.org.br` was already contacted, through the same host gate. The link
    allowlist is unchanged.
- **Added in v0.51.0** (types `cartorio de registro civil`, `junta militar`, `defensoria publica` and `forum`):
  MapServer layers 99 "Cartório de Registro Civil", 21 "Junta de Serviço Militar", 105 "Defensoria Pública" and 106
  "Fórum". Checked on 2026-11-26 (UTC) with curl and User-Agent `curitibai-mcp/0.51
  (+https://github.com/Bossmann007/curitibai)`, nine GET requests at least 5 s apart, in this order: `/robots.txt` at
  00:11:55 (404, `text/html; charset=utf-8`: no rules, RFC 9309); one whole-layer read of each layer with the server's
  fixed query at 00:12:00 (99, 4,664 bytes), 00:12:05 (21, 5,113), 00:12:11 (105, 11,824) and 00:12:16 (106, 7,700);
  then each layer's metadata (`<layer>?f=json`) at 00:14:33, 00:14:38, 00:14:44 and 00:14:50 (about 10 KB each): feature
  layers, `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC
  cited, as for the other GeoCuritiba layers). The metadata was read after the layers, not before; nothing in it
  restricts use. The reads were parsed offline by the server's own parser (0 records skipped; no "[masked]" in any
  `hours`; every record has an address) and not kept; the test fixtures are synthetic. No other host was opened.
  - 99: 4 records, the 1º to 4º Cartório de Registro Civil das Pessoas Naturais de Curitiba (three in Centro, one in
    Centro Cívico), `dt_atualiz` 2023-09-29 or 2025-09-15, "2ª a 6ª feira, das 8h30 às 17h30" (one "às 17h"). The
    layer lists four offices; the notes do not claim this is every registry office in Curitiba. Each `observacao`
    ends with "Cartório <surname>.", the office's trade name after a person: **that line is not shown**: any line that mentions "cartório" (any case, anywhere) is replaced by the marker "[a line about the cartório is not shown: it can carry a person's name or a notice; ask the office]" (`hideLine`; a plain substring regex, linear; consecutive markers merged), so no surname is shown and nothing is cut silently; a notice that mentions the cartório ("Cartório Fechado.", "Cartório de plantão aos sábados, das 9h às 12h.") is hidden the same visible way. When read, only the trade-name lines mentioned it. The e-mails are on the
    offices' own domains, one with a person's name in it: dropped by the unchanged allowlist. One landline each, kept.
  - 21: 3 records (Fazendinha, Boqueirão and Cristo Rei, each named by its number and sector), "2ª a 6ª feira, das 8h
    às 12h e das 13h às 17h", "Para fazer o alistamento online é necessário possuir CPF." and an "Atende aos bairros:"
    line of 137 to 503 characters (Centro is served by the Cristo Rei junta). E-mails are unit mailboxes at
    `curitiba.pr.gov.br` (`jsm001@` and similar) and are kept; two landlines each.
  - 105: 14 records, `dt_atualiz` 2025-07-31: posts in fóruns, the Comarca de Curitiba office, the Casa da Mulher
    Brasileira, the Juizado de Violência Doméstica, the Tribunal do Júri and others, with days, hours, the areas
    handled and the bairros covered. E-mails are `defensoria.pr.def.br` and one gmail address: all dropped. 8 of 14
    publish a mobile number, dropped; two of them publish only a mobile, so they come back with no phone, and the
    note says how to reach the Defensoria (its own channels, not linked). The note does not say the service is free.
  - 106: 9 records: the state fóruns (Cível I and II, Criminal, and the regional ones in Sítio Cercado, CIC,
    Boqueirão, Santa Felicidade and Pinheirinho, which list the courts they house and their "Bairros de abrangência")
    and the Fórum da Justiça do Trabalho de Primeiro Grau (its `trt9.jus.br` e-mail dropped), `dt_atualiz` from
    2019-07-04 to 2024-02-05; "2ª a 6ª feira, das 12h às 18h".
  - **Long lines.** The bairro lists run past the 160-character line cut (503, 321, 201 and 186 characters). For
    `junta militar`, `defensoria publica` and `forum` a line over 160 characters is split after its commas into several
    lines of at most 160 (`wrapLines`), so no bairro is cut; masking runs on each part. `bairro` filters by where an
    office is, not by the bairros it serves; the notes say so.
  - No bare `cartorio`, `certidao`, `junta`, `justica` or `tribunal` alias. No new host: `geocuritiba.ippuc.org.br` was
    already contacted, through the same host gate. The link allowlist is unchanged; no Defensoria, court or registry
    office site is linked.
- **Added in v0.52.0** (types `creas`, `centro pop`, `central de encaminhamento social`, `centro de atividades para
  idosos`, `centro de referencia da mulher` and `centro de referencia afro`): MapServer layers 38 "Centro de Referência
  Especializado de Assistência Social", 40 "Centro POP", 39 "Central de Encaminhamento Social", 36 "Centro de
  Atividades para Idosos", 108 "Centro de Referência de Atendimento à Mulher" and 109 "Centro de Referência Afro".
  Checked on 2026-11-26 (UTC) with curl and User-Agent `curitibai-mcp/0.52 (+https://github.com/Bossmann007/curitibai)`,
  13 GET requests at least 5 s apart, in this order: `/robots.txt` at 00:55:10 (404, `text/html; charset=utf-8`: no
  rules, RFC 9309); each layer's metadata (`<layer>?f=json`) at 00:55:15, 00:55:21, 00:55:27, 00:55:33, 00:55:39 and
  00:55:44: feature layers, `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence found**
  (facts only, IPPUC cited, as for the other GeoCuritiba layers); then one whole-layer read of each with the server's
  fixed query at 00:55:58 (36, 4,906 bytes), 00:56:03 (38, 8,645), 00:56:10 (39, 2,520), 00:56:15 (40, 4,146),
  00:56:20 (108, 3,514) and 00:56:26 (109, 2,512). The reads were parsed offline by the built server's own parser (0
  records skipped; no "[masked]" in any `hours`; every record has an address) and deleted; the test fixtures are
  synthetic. The shelter and transit-house layers (45, 46, 164) were not read.
  - 38: 10 CREAS, each named after a regional ("CIC", "Matriz", "Pinheirinho"...), `dt_atualiz` 2026-04-29, "2ª a 6ª
    feira, das 8h às 17h", "Emergências: Central 156." and, for some, previous addresses. No line says which bairros a
    unit serves: the note says so and sends people to their CRAS or the 156, and the citizen question is answered with
    `name`, not `bairro` (the CIC unit's `bairro` is "Cidade Industrial de Curitiba"). Every unit publishes landlines
    and one or two mobiles (dropped); the CIC unit's e-mail is at `curitiba.pr.br` (a typo of the city domain) and is
    dropped by the unchanged allowlist.
  - 40: 3 Centros POP; "Solicitações de atendimento ou emergência são realizadas pelo telefone 156." Two publish only a
    mobile, so they come back with no phone (the note says to call the 156). **One record's text names a transit
    house and its street address**: in these six types and in `cras` any `hours` line that mentions "casa(s) de passagem", "abrigo",
    "albergue", "pernoite", "casa(s) lar", "casa(s)" or "unidade(s)" "de acolhida" or "de acolhimento", "residência(s)
    inclusiva(s)", "acolhimento institucional" or "sigiloso/a" (accents, case, invisible format characters, hyphens and
    repeated spaces ignored; `isShelterLine`, a plain alternation of literals, linear; the whole line is tested, not
    only its first 160 characters, and when such a phrase is split over two lines the whole `hours` becomes the
    marker) is replaced
    by the marker "[a line that may point at a shelter, transit house or confidential unit is not shown; ask the
    156]"; consecutive markers are merged. "Acolhimento" alone (a service, as in the Casa da Mulher Brasileira's list)
    is kept. A city e-mail whose address holds "passagem", "abrigo", "albergue", "acolhi", "pernoite" or "sigilos" is
    dropped. A record of these types whose name, street or complement mentions one is left out and counted in
    `skipped_records`; none did when read. After the review fixes widened this check, the final build re-read layers
    34 (`cras`, 39 records), 36, 38, 39, 40, 108 and 109 on 2026-11-26, seven more GET requests at least 5 s apart
    (01:13:09 to 01:13:43 UTC, same User-Agent, the server's fixed query): 0 records skipped in any layer, and the only
    hidden line in all seven is the Centro POP transit-house line above (no CRAS line changes). The reads were deleted. After
    the second review widened it again, a third round on 2026-11-26: layers 34, 36, 38 and 39 at 01:17:39, 01:17:44,
    01:17:50 and 01:17:57 UTC; layer 40 at 01:18:03 timed out with no bytes; after a pause of more than 60 s, layers
    108 and 109 at 01:19:33 and 01:19:39, then 40, 108 and 109 again at 01:19:55, 01:20:00 and 01:20:06 (ten requests,
    all 200 except the timeout). Same result: 0 records skipped, the Centro POP line the only hidden one, no `hours`
    hidden whole, no e-mail dropped. The reads were deleted.
  - 39: 1 record, the Central de Encaminhamento Social 24 Horas: "Contato: disque 156" and the 156 site's address
    (kept as text, not linked).
  - 36: 5 records, named Espaço ConViver in `nome_completo`, "2ª a 6ª feira, das 8h às 17h" (one with a lunch break).
  - 108: 2 records, the Casa da Mulher Brasileira (24 hours; lists the services inside it) and the CIC centre (no
    `observacao`); both had `divulgar_endereco` "Sim". **When it is anything but exactly "Sim"** (also null or
    another case), a record of this type returns only its name, institutional phones, `updated` and one `hours` line
    "[the address of this place is not published: call its phone if one is shown, or the 180 or the 156]": no
    address, position, `bairro`, `regional`, other hours, e-mail or periods, so `bairro` and `near` never match it
    (synthetic tests with "Não", null and "sim"). Other types keep the older rule (address and position only). The
    note leads with "Emergency: call 190 (Polícia Militar). Central de Atendimento à Mulher: 180 (24 hours, free
    call), both as published by the Ministério das Mulheres. This tool lists places, it does not dispatch help." (the
    `www.gov.br` row above).
  - 109: 1 record, the Centro de Referência Afro Enedina Alves Marques (named after the engineer; a place name),
    "2ª a 6ª feira, das 9h às 19h".
  - The notes promise no service, eligibility or free care: they say who is assisted is not in the layers and to call
    before going. Aliases: `creas` (`centro de referencia especializado de assistencia social`), `centro pop`
    (`centros pop`, `centro de referencia especializado para populacao em situacao de rua`), `central de
    encaminhamento social` (`central de encaminhamento social 24 horas`), `centro de atividades para idosos` (`espaco
    conviver`), `centro de referencia da mulher` (`centro de referencia de atendimento a mulher`, `casa da mulher
    brasileira`), `centro de referencia afro`, and plurals; none was used by another type, and no `abrigo`, `casa de
    passagem` or `acolhimento` name resolves (tested). No new host for the server: `geocuritiba.ippuc.org.br` was
    already contacted, through the same host gate. The link allowlist is unchanged.
- **Added in v0.53.0** (types `escola municipal`, `cmei`, `cmaee` and `cei contratado`): MapServer layers 80 "Escola
  Municipal", 78 "Centro Municipal de Educação Infantil", 81 "Centro Municipal de Atendimento Educacional
  Especializado" and 79 "Centro de Educação Infantil (contratado)". Checked on 2026-11-26 (UTC) with curl and
  User-Agent `curitibai-mcp/0.53 (+https://github.com/Bossmann007/curitibai)`, 9 GET requests at least 5 s apart, in
  this order: `/robots.txt` at 01:52:02 (404, `text/html; charset=utf-8`: no rules, RFC 9309); each layer's metadata
  (`<layer>?f=json`) at 01:52:08 (80), 01:52:13 (78), 01:52:22 (81) and 01:52:27 (79): feature layers,
  `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited,
  as for the other GeoCuritiba layers); then one whole-layer read of each with the server's fixed query at 01:52:41
  (80, 126,751 bytes), 01:52:47 (78, 155,909), 01:52:56 (81, 12,092) and 01:53:02 (79, 113,380). No layer reached
  2,000 records. The reads were parsed offline by the built server's own parser (0 records skipped in each; every
  record has an address; `divulgar_endereco` was "Sim" in all 622) and deleted; the test fixtures are synthetic.
  - 80: 188 escolas. Only 2 publish an hours line; `open_periods` is set for all (97 morning and afternoon, 90
    also evening, 1 afternoon and evening). The note says escolas rarely publish hours and to call. 177 records have a line about the school
    library with its e-mail, which the existing masking shows as "[masked]". 8 records publish only a mobile and come
    back with no phone.
  - 78: 241 CMEIs, 237 with "Atendimento:" and a "2ª a 6ª feira, das 7h às 18h"-style line, plus a unit code such as
    "(CMEI-BV-2)". The question's CMEI Bracatinga (Pilarzinho) returns a landline and its hours line. 7 records come
    back with no phone (mobile only); 8 e-mails at misspelt domains (`sme.curitiba.pr.gov.b` and similar) are
    dropped by the unchanged allowlist.
  - 81: 13 CMAEEs, each with an hours line. One record's description line is about 530 characters: `wrapLines` splits
    it after its commas, and the two parts still longer than 160 characters end with "…".
  - 79: 180 contracted CEIs (private or non-profit centres the Prefeitura contracts). 137 publish an hours line, 23
    have no `observacao`. **131 records have a "Mantenedora: …" line**, and some maintainers are sole proprietors
    named after a person: for this type every line that mentions "mantenedor", "mantido/a por/pela/pelo",
    "proprietário/a", "responsável", "diretor/a", "eireli" or "ltda" (any case or accent) or the word "ME" or "MEI"
    (plain regexes, linear), the line after a bare label (the keyword alone, with or without ":"), and, since v0.54.0,
    the one line after a hidden line not ending in "." or a firm suffix when it looks like the rest of a name (up to 4
    words before a digit or ",", no ":", no hours or service word; since v0.55.0 also av, avenida, fone, período, vagas, berçário, short words as whole words), is replaced by the marker "[the maintainer line is not shown: it can carry a person's name]". E-mails at
    gmail, hotmail, yahoo and other private domains, and mobiles, are dropped by the unchanged filters; the kept
    e-mails are unit mailboxes at `educacao.curitiba.pr.gov.br`. The note says the listing does not confirm
    Vale-Creche accreditation and points to `city_service_guide` (`creche`, `vale_creche`); no link is added.
  - No staff name was found in any `observacao` line (checked for diretor, coordenador, responsável, gestor and
    similar words). Unit names honour public figures, as in the other layers. Aliases: `escolas municipais`; `cmeis`,
    `centro municipal de educacao infantil`, `creche municipal`; `cmaees`, `centro municipal de atendimento
    educacional especializado`; `ceis contratados`, `centro de educacao infantil contratado`, `creche contratada`.
    No bare `escola` (state and private schools are not in these layers) or `creche` (either kind); both stay
    unresolved (tested). No new host for the server and the link allowlist is unchanged.
- **Added in v0.58.0** (types `rodoviaria`, `ferroviaria` and `administracao regional`): urban-equipment MapServer
  layers 159 "Terminal Rodoviário", 160 "Terminal Ferroviário" and 15 "Administração Regional" (not the thematic
  layer 15 that `place_at_point` reads since v0.57). Checked on 2026-11-26 (UTC) with curl and User-Agent
  `curitibai-mcp/0.58 (+https://github.com/Bossmann007/curitibai)`, 7 GET requests at least 5 s apart, in this order:
  `/robots.txt` at 19:43:20 (404, `text/html; charset=utf-8`: no rules, RFC 9309); then for each layer its metadata
  (`<layer>?f=json`) and one whole-layer read with the server's fixed query: 159 at 19:43:26 and 19:43:33 (2,628
  bytes), 160 at 19:43:39 and 19:43:45 (2,765), 15 at 19:43:52 and 19:43:58 (10,401). Feature layers,
  `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited,
  as for the other GeoCuritiba layers). The reads were parsed offline by the built server's own parser (0 records
  skipped; `divulgar_endereco` "Sim" in all 12) and deleted; the test fixtures are synthetic.
  - 159: 1 record, the Terminal Rodoviário de Curitiba (Av. Pres. Affonso Camargo, 330, Jardim Botânico), updated
    2026-10-14. Hours as published: administrative daily 6h to 24h, operational daily 0h to 24h (`func_24hr` "Sim").
    Two landlines; the e-mail is at `urbs.curitiba.pr.gov.br` (kept). The note says these are the terminal's hours,
    not departures, and that intercity departures, platforms and fares are not in this tool; it names the URBS home
    page `https://www.urbs.curitiba.pr.gov.br/`, the link the bus tools already return (on the allowed zone; never
    fetched: that host answers 403 to non-browser clients). The terminal's own page was not looked for or linked.
  - 160: 1 record, the Terminal Ferroviário de Curitiba (same address, "Bloco Ferroviário"), updated 2026-10-14.
    Hours as published for "alta temporada" and "baixa temporada", with no dates: the note says the layer does not say
    which season applies. The e-mail is at a private train operator's domain and is dropped by the unchanged filter;
    one landline is kept. No train times or tickets.
  - 15: 10 records, one Administração Regional per regional, each inside a Rua da Cidadania; updated 2025-06-06 (one
    2025-11-18). Each `observacao` has general and protocolo hours ("2ª a 6ª feira, das 8h às 18h", Tatuquara to
    17h), a "-Telefone: (41) …" protocolo line, which the unchanged free-text mask shows as "[masked]"; it is not always among the
    record's `telefone` landlines (Tatuquara's is not), so the note says it may not be in `phones`, and a "Bairros de abrangência" line; two of those (Matriz, Santa Felicidade) are over 160 characters, so the type sets
    `wrapLines`. One record adds its former address. Landlines and `@curitiba.pr.gov.br` e-mails only.
  - No person's name, mobile or personal e-mail in the 12 records. Aliases: `rodoferroviaria`, `rodoviaria de
    curitiba`, `rodoferroviaria de curitiba`, `terminal rodoviario`, `terminal rodoviario de curitiba`; `terminal
    ferroviario`, `terminal ferroviario de curitiba`, `estacao ferroviaria`; `administracoes regionais`,
    `administracao regional de curitiba`, `sede da regional`. No bare `regional`, `trem` or new `terminal` (tested).
    No new host for the server and the link allowlist is unchanged.
- **Added in v0.59.0** (type `cohab`): urban-equipment MapServer layer 29 "Agência de Atendimento da COHAB". Checked
  on 2026-11-26 (UTC) with curl and User-Agent `curitibai-mcp/0.59 (+https://github.com/Bossmann007/curitibai)`, 4 GET
  requests by hand, in this order: `/robots.txt` at 19:59:13 (404, `text/html; charset=utf-8`: no rules, RFC 9309);
  layer 29 metadata (`29?f=json`) at about 19:59:19; one whole-layer read of layer 29 at about 19:59:27 with the
  server's `outFields` (less `objectid`) and no geometry; and one read of layer 15 (`nome`, `observacao` only, no geometry) at about
  19:59:53, to check the v0.58 regional offices for lines naming a person. Feature layer, `maxRecordCount` 2,000,
  `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited, as for the other
  GeoCuritiba layers). The reads were inspected offline and deleted; the test fixture is synthetic.
  - 29: 9 records, one COHAB-CT agency in each of nine Ruas da Cidadania (Tatuquara, CIC, Fazendinha, Pinheirinho,
    Bairro Novo, Matriz, Boa Vista, Boqueirão, Cajuru), `divulgar_endereco` "Sim" in all, updated 2026-10-14. Hours as
    published ("2ª a 6ª feira, das 8h às 17h", or with a 12h–13h break in four), "Atendimento acessível em LIBRAS." in
    four, and in all a line saying in-person service is booked through the Agenda Online ("Saiba Mais", a link in the
    `site` field, which is never read). Every record lists the same `telefone`, a landline and a toll-free 0800 number,
    and the same `@curitiba.pr.gov.br` e-mail: the note says these are central contacts, not the agency's own. The
    0800 number was dropped by the phone filter until v0.59; it is now kept (below). Three agencies are named after a
    Rua da Cidadania in another bairro (Pinheirinho in Capão Raso, Bairro Novo in Sítio Cercado, Boa Vista in
    Bacacheri), so the note says to search by `name`. The note also says housing applications, the applicant queue
    and anyone's registration are not in this tool; the `PretendentesCohab` dataset stays avoided (below).
  - No person's name, mobile or personal e-mail in the 9 records, and none in the 10 `observacao` texts of layer 15.
    Still, since v0.59 `cohab` and `administracao regional` replace a line that starts with who is in charge or has
    "<role>:" (responsável, diretor(a), administrador(a), gerente, coordenador(a), chefe), and the name on the line
    after such a label however long, with the marker "[a line naming who is in charge is not shown: it can carry a
    person's name]". This reuses the `cei contratado` label and split-name handling in `hourLines` but not its word
    list: that list also hides any line with MEI, ME, Ltda, Eireli or "responsável" anywhere, which would hide office
    service lines ("Sala do Empreendedor: atendimento ao MEI"; tested). The CEI list gains `administrador`. Aliases: `cohab ct`, `cohab curitiba`, `agencia da
    cohab`, `agencias da cohab`, `agencia de atendimento da cohab`, `agencias de atendimento da cohab`. No new host for
    the server and the link allowlist is unchanged (no Agenda Online or COHAB link is added).
- **Added in v0.60.0** (types `mesa solidaria`, `horta comunitaria`, `fazenda urbana`, `nucleo de seguranca
  alimentar`): urban-equipment MapServer layers 7 "Mesa Solidária", 9 "Horta", 10 "Fazenda Urbana" and 1 "Núcleo
  Regional de Segurança Alimentar e Nutricional". Checked on 2026-11-26 (UTC) with curl and User-Agent
  `curitibai-mcp/0.60 (+https://github.com/Bossmann007/curitibai)`, 10 GET requests by hand, at least 5 s apart:
  `/robots.txt` at 20:53:33 (404, `text/html; charset=utf-8`: no rules, RFC 9309); one whole-layer read (`where=1=1`,
  all fields, geometry) of layers 1, 7, 9 and 10 from 20:53:38 to 20:54:00; the metadata (`?f=json`) of layers 1, 7,
  10 and 9 (the last after 20:54:00 and before 20:58:15); and one read of layer 9 with the fixed `where` at 20:58:15 (56 records, 4 fields).
  `copyrightText` and `description` are empty in all four, so **no licence found** (facts only, IPPUC cited, as for
  the other GeoCuritiba layers). The reads were inspected offline and deleted; the test fixtures are synthetic.
  - 7: 4 records (Centro 1, Jardim Botânico 2, Campo de Santana 1). Two only cook ("produção de refeições") and list
    no serving hours; the Centro one (BASE) has a 190- and a 300-character hours line, so the type splits long lines
    at commas (`wrapLines`) and no time is cut. Every record's `telefone` is "WhatsApp (41) 3350-3821", which the
    phone filter dropped; since v0.60 a leading "WhatsApp" word is removed first (every type), so the landline is
    kept, and the note says it is a WhatsApp line. Same `@curitiba.pr.gov.br` e-mail on all. The `site` field (a
    `www.curitiba.pr.gov.br/servicos/` page) is never requested by the server.
  - 9: 233 records, `tipo_equi` "Horta Comunitária Urbana" 56, "Horta Escolar" 109 (inside schools), "Horta
    Institucional" 68 (inside institutions, among them three Unidades de Acolhimento Institucional, a Casa de
    Passagem, a Casa do Piá and a Casa de Semiliberdade, four of them with `divulgar_endereco` "Sim"). Shelters are
    never listed (v0.52), and school and institutional gardens are not open to the public, so the type asks the layer
    for the community gardens only, with a fixed `where` (`tipo_equi = 'Horta Comunitária Urbana'`, never user input;
    `tipo_equi` is not in `outFields`). Of the 56: no `telefone` in any, no `observacao` in 30, no hours in any
    (`func_*` "Não"); the others say who keeps the garden ("Mantida pela Associação de Moradores …", kept), the
    programme ("Programa Integrado de Desenvolvimento Sustentável Eletrosul") or the planted areas. One
    `@curitiba.pr.gov.br` e-mail on all. The note says there is no phone or hours, gives the two other counts and
    says `source_url` is the whole layer.
  - 10: 3 farms (Cajuru, Tatuquara, CIC), hours "2ª a 6ª feira, das 8h às 12h e das 13h às 17h". `telefone`: a
    landline and two mobiles; nothing; one mobile. Mobiles are dropped as always, and the note says to use the e-mail.
    Each `observacao` names two city pages for enrolment in activities (`guia.curitiba.pr.gov.br` and
    `aprendere.curitiba.pr.gov.br`): returned in `hours` as published text, never fetched or added to any allowlist;
    the note says this tool does not enrol.
  - 1: 10 núcleos, one per regional, in the Ruas da Cidadania (Matriz at the Mercado Municipal, Cajuru at the Mercado
    Regional), hours and a landline each, one shared e-mail.
  - No person's name, mobile or personal e-mail in the 4, 56, 3 and 10 records returned: run through the parser, no
    line was hidden. Since v0.63 the `horta comunitaria` filter is an allowlist: a line is shown only when it is a public label (atendimento, horário, funcionamento, endereço, bairro, pomar, cultivo, área de plantio or lavoura, jardins de mel), an hours or number line (a digit or a weekday, after an optional hours label and de, das or aos), the body that keeps or runs the garden ("Mantida pela Associação …", "A SMSAN coordena …"), the city programme, a partner ("Parceria com …"), "Horta com N canteiros" or exactly "Contato pelo e-mail da secretaria", and has no person in it ("contato", "voluntário/a", "quem cuida/coordena", cuidado/coordenado por or pelo/pela a person, Dona, Seu, Sr(a). or Senhor(a), a word other than a body before cuida(m) or coordena(m), any case, and the offices' person filter); any other line, a lower-case name included, is hidden; a name in the rest of a line that starts as a known kind is caught only by those person words. Run over the 56 records as read on 2026-11-26, no line was hidden (Change Reviewer, v0.60–v0.62 reviews).
    The four types use the offices' person-line filter, whose roles gain secretário/a,
    supervisor/a and gestor/a, titular, coordenação and gestão before ':', and "mantido/a por" anywhere or "mantida
    pelo Sr./Sra./Dona" ("Secretaria Municipal de …", "Titular da conta" and "mantida pela Associação …" stay;
    tested). For `cei contratado`, the line after a hidden "…:" label with no comma is hidden unless it starts with a
    digit or a service word (v0.59 hid "-2ª a 6ª 8h" after "Responsável pela matrícula:"). No new host for the server
    and the link allowlist is unchanged.
- **Added in v0.64.0** (types `sine`, `agencia do trabalhador`, `liceu de oficios`, `inss`): urban-equipment
  MapServer layers 150 "Unidade de Atendimento SINE", 151 "Agência do Trabalhador", 149 "Liceu de Ofícios" and 152
  "Agência da Previdência Social". Checked on 2026-11-26 (UTC) with curl and User-Agent `curitibai-mcp/0.64
  (+https://github.com/Bossmann007/curitibai)`, 9 GET requests by hand, 2 s apart: `/robots.txt` at 23:30:06 (404,
  `text/html; charset=utf-8`: no rules, RFC 9309), then the metadata (`?f=json`) and one whole-layer read
  (`where=1=1`, all fields, geometry) of layers 149, 150, 151 and 152, until 23:30:25. `copyrightText` and
  `description` are empty in all four, so **no licence found** (facts only, IPPUC cited, as for the other GeoCuritiba
  layers). The reads were inspected offline and deleted; the test fixture is synthetic.
  - 150: 12 records, `dep_admin` "Público Municipal". Ten units in the Ruas da Cidadania, named after the Rua da
    Cidadania, not the bairro (SINE Pinheirinho is in bairro Capão Raso, regional Pinheirinho), so the note says to
    search by `name`. The SINE Móvel has `divulgar_endereco` "Não" and no street: no address or position is returned,
    and the note says it has no fixed place. "Economia Popular Solidária" is in this layer without "SINE" in its name.
    Hours "2ª a 6ª feira, das 8h às 12h e das 13h às 17h" on most; a landline and a `@curitiba.pr.gov.br` e-mail each.
  - 151: 1 record, the Paraná state agency in the Centro ("Público Estadual"), a landline and hours. Its e-mail is on
    a state domain and names a person: the e-mail filter drops it (every type keeps only `curitiba.pr.gov.br`). The
    state's own Agência do Trabalhador page on `www.parana.pr.gov.br` is never fetched or linked (its robots.txt
    disallows GPTBot, as read by the owner's research on 2026-11-25).
  - 149: 16 records with hours, a landline (one published as "WhatsApp (41) …", kept since v0.60) and a city e-mail;
    the Liceu das Artes (Memorial Paranista) and the Liceu de Ofícios Criativos are among them. One hours line is
    about 330 characters, so the type splits long lines at commas (`wrapLines`) and nothing is cut.
  - 152: 4 records ("Público Federal"), hours, `telefone` "135" (a three-digit service number, kept) and no e-mail.
    The lead note says benefits and appointments go through Meu INSS or the 135, named as text, with no link.
  - The `site` field (`www.curitiba.pr.gov.br/servicos/…` pages, a state page, `meu.inss.gov.br`) is never read. No
    person's name in the hours lines of the 33 records: run through the parser, no line was hidden. The four types
    still use the offices' person-line filter (tested with a "Responsável:" line). No new host for the server and
    the link allowlist is unchanged.
  - **Name filter, v0.70.0** (a follow-up of the 0.64.0 and 0.63.0 reviews). The four work types hide, besides the
    offices' person lines, a line with professor/a, "Prof.", "Profa." or "Prof.ª", instrutor/a, monitor/a,
    orientador/a, educador/a, tutor/a, atendente or contato (plurals too) anywhere in it, word-bounded ("contato"
    followed by a channel, "entre em contato pelo 156", is kept, so the hours after it are not read as a name) ("Atendimento" is not "atendente"), and the line after such a bare label ("Instrutora:"). This is
    broader on purpose than "a role, or a label before ':'": "Atendimento: atendente Fulana" has the word after the
    colon. The other office types keep the narrower filter. The `horta comunitaria` allowlist now keeps a "Parceria
    com …" or "Programa …" line only when, right after the keyword (and an optional ':', article or "de"), comes a
    body word, an organisation (empresa, instituto, universidade, fundação, cooperativa), a public scope (integrado,
    municipal, estadual, federal) or COPEL, Sanepar or Eletrosul. Generic words a name can follow (projeto, ONG,
    hortas) are left out, and there is no capital-letter rule (a name in capitals would pass); a public partner not
    in the list (a university by its acronym) is hidden, on the safe side. Known limit: a name after that word still passes,
    caught only by the person words. Checked on 2026-11-27 (UTC) with curl and User-Agent `curitibai-mcp/0.7
    (+https://github.com/Bossmann007/curitibai)`, 7 GET requests by hand: `/robots.txt` at 02:06:33 (404,
    `text/html; charset=utf-8`: no rules, RFC 9309), then one read of `objectid,observacao` (no geometry) of layers
    150, 151, 149, 152 and 9, 5 s apart; then, after those reads, the MapServer metadata at 02:09:43 (`copyrightText`
    and `description` empty: **no licence or terms found**, as before). Counts as read: 12, 1, 16 and 4 work records
    and, in layer 9, 233 records of every kind, 45 with an `observacao` (the tool asks only the community gardens).
    No line in them named a person or used a role word; the new filters, run on those reads, changed no record's
    `hours` against 0.69.0. Layer 9 has one "Parceria com COPEL." and 17 "Programa Integrado de Desenvolvimento
    Sustentável Eletrosul …" lines, all kept. The reads were inspected offline and deleted; the test fixture is
    synthetic. No new host for the server and the link allowlist is unchanged.
  - **Name filter, second pass, v0.72.0** (the lows of the 0.70.0 review). The four work types also hide a value
    of an "Atendimento:", "Atendimento ao público:" or "Horário de atendimento:" label (at the start of the line or of a
    sentence, every one in the line) that does not read as hours (a digit; "de/das/às" and a digit; a weekday, its
    abbreviation, "dia" or "feriado" that goes on as hours or has a digit later, so "Domingos da Silva" is not hours;
    an appointment, "não é/há …" or "fechado" sentence), on the same line or, after a bare label with or without ':',
    on the next one ("Local de atendimento: Rua …" is not such a label); a line with docente or facilitador/a
    anywhere, or agente or técnico/a before ':', or at the start or after an article or "com/pelo/pela" when a word
    other than "de", "em", "para" … follows ("aperfeiçoar técnicas", read in layer 149, and "a técnica de solda"
    stay; "Agentes comunitários" is hidden, on the safe side); and "contato" not followed by a channel: "Contato:
    3350-0000" (only phones, channel words and punctuation, then the end or hours that start with a word) and "contato
    pelo/via/no 156, telefone, e-mail, site …" stay, "Contato pela Fulana" and "Contato via Fulano" are hidden (0.70.0
    did the opposite for both). An hours line that starts with a weekday and has a digit is never read as the rest of
    a split name, so the hours after "Contato:" and its hidden value stay. The whole field, read joined to catch a
    keyword split across lines, is checked for the words only. On the safe side: an address after a bare
    "Atendimento:" is hidden. Known limit: a name later in an hours or channel line passes, caught only by the role
    words. The `horta comunitaria` allowlist also checks a "Parceria com" or "Programa" later in the line (an entity
    word must follow each), and "mantida pela" not followed by an entity word hides the line anywhere in it; splitting lines
    into sentences was tried and dropped (it missed " - " and hid "R. Inventada"). Checked on 2026-11-27 (UTC) with
    curl and User-Agent `curitibai-mcp/0.72 (+https://github.com/Bossmann007/curitibai)`, 12 GET requests by hand:
    `/robots.txt` at 02:45:18 (404, `text/html; charset=utf-8`: no rules, RFC 9309), then one read of
    `objectid,observacao` (no geometry) of layers 150, 151, 149, 152 and 9, about 5 s apart, until 02:45:51; then the
    MapServer metadata at 02:55:44 (`copyrightText`, `description` and `serviceDescription` empty: **no licence or
    terms found**, as before); after the review fixes, the same five reads again from 03:02:02 to 03:02:24, same
    sizes. Counts as read: 12, 1, 16 and 4 work records and 45 layer-9 records with an
    `observacao`; no line named a person, and the new filters, run on those reads, changed no record's `hours`
    against 0.71.0. The reads were inspected offline and deleted; the test fixture
    (`liceu_de_oficios_synthetic.json`) is synthetic. No new host for the server and the link allowlist is unchanged.
  - **Name filter, third pass, v0.76.0** (the lows of the 0.72.0 review). The filters now live in
    `src/sources/nameFilter.ts` (moved first, with no behaviour change). The four work types keep a value after an
    attendance label made only of service phrases ("por ordem de chegada", "preferencial/prioritário (para idosos,
    gestantes …)", "gratuito", "carteira de trabalho", "seguro-desemprego", "com agendamento/senha") joined by ",",
    ";", "/", "e" or a space, on the same line or after a bare label; anything else in the value keeps it hidden ("por
    ordem de chegada. Fulana", "gratuito pela Fulana", "Fulana, gratuito"). They also hide a line with palestrante, assistente social or psicólogo/a anywhere
    ("Atendimento psicológico" and "Psicologia" stay), and a channel word followed by "da/do/com", or "falar/fale/
    tratar/procurar com", and then a word that is not a unit or channel word, after an optional article ("Contato no
    WhatsApp da Fulana", "Contato pelo telefone com Fulana", "Falar com Fulana de Tal" are hidden; "Contato pelo e-mail
    da unidade", "telefone do Sine", "WhatsApp do CRAS", "Telefone com DDD" and "Falar com a recepção" stay). The `horta comunitaria`
    allowlist checks the partner or programme phrase up to ".", ";" or " - ": "e", "com" or "da/do/das/dos" there must
    be followed by an entity, place (Paraná, Curitiba, vila, bairro …) or topic word (meio ambiente, segurança,
    agricultura …) ("Parceria com a comunidade e a Fulana de Tal" and "Programa Municipal da Fulana" are hidden;
    "Universidade Federal do Paraná", "Secretaria Municipal do Meio Ambiente" and "Programa Municipal de Agricultura
    Urbana e Segurança Alimentar" stay; a bare "de" is not checked). Known limits: a name later in an hours line ("das
    8h às 17h com a Fulana") or after a comma in a partner phrase ("Parceria com a comunidade, Fulana") still passes;
    the office types keep the narrower filter. Checked on 2026-11-27 (UTC) with curl and
    User-Agent `curitibai-mcp/0.76 (+https://github.com/Bossmann007/curitibai)`, 6 GET requests by hand: `/robots.txt`
    at 15:15:58 (404, `text/html; charset=utf-8`: no rules, RFC 9309), then the server's own query (all its fields,
    with geometry) of layers 150, 151, 149, 152 and 9, about 5 s apart, until 15:16:26. Counts as read: 12, 1, 16 and
    4 work records, all with an `observacao`, and 56 community gardens, 26 with one. The parser hid no line in them
    before the change and none after: every record's `hours` is identical. The reads were inspected offline and
    deleted; the tests use synthetic lines. No new host for the server and the link allowlist is unchanged.
  - **Name filter, fourth pass, v0.80.0** (the lows of the 0.76.0 review). Lines the third pass hid by mistake stay
    visible: "a gente", "Regional", "coordenação" and "RH" are unit words after a channel word or "falar/fale/tratar
    com" ("Dúvidas? Fale com a gente pelo 156", "Telefone da Regional: 156", "E-mail da coordenação", "Tratar com o RH
    da empresa"), but only when the rest of the line holds nothing but numbers, "[masked]", punctuation, channel and
    unit words, "empresa" and connectors; any other word keeps the line hidden, as in 0.79.0 ("Tratar com o RH da
    Fulana", "Telefone da Regional: 3350-0000 - Fulana", "Telefone da Regional: 156, de segunda a sexta").
    "Telefone da coordenação: 3350-0000" stays hidden (the "coordenação:" label of who is in charge). "emissão de
    carteira de trabalho" is a service phrase after "Atendimento:". "agendamento" (optionally "prévio" and ",", "(",
    ":" or "-"), then "com" and a word that is not a unit or channel word or an appointment detail (um/uma, no/pelo,
    até, mínimo, antecedência, hora, horário, documentos, comprovante, carteira, CPF, RG, senha), anywhere in the
    line, hides it: "Atendimento: agendamento com Fulana" and a line "Agendamento com Fulana" are hidden;
    "agendamento com a equipe", "agendamento com antecedência", "com no mínimo 48h" and "agendamento pelo 156" stay.
    Known limits: only the first word after "com" is checked ("agendamento pela Fulana", "agendamento com antecedência,
    Fulana" pass), "presencial com Fulana" and a name later in an hours line still pass, and a name alone on the next
    line after "Fale com a gente" was shown (the whole-field check, which joins the lines with spaces, takes the four words as plain unit words; hidden since 0.81.0). No request was made for this version (the layers were not re-read): the change is
    tested on synthetic lines only. No new host for the server and the link allowlist is unchanged.
  - **Name filter, fifth pass, v0.81.0** (the lows of the 0.80.0 review). A keyword split over two lines ("Mantida" /
    "pela Fulana de Tal", "Assistente" / "social Fulana", "Coordenação" / "geral: Fulano") was hidden only by the
    whole-field check, which is skipped once another line of the record is hidden, so the name showed. Every type
    that hides person lines (contracted CEIs, the office and work types) now reads each line together with the one
    before it, joined by a line break, the way the whole-field check reads the record; when that pair hides, the line
    before does not hide alone and the second line does not read as hours or a service, the second line is hidden (the
    first half stays). The multi-word patterns accept a line break wherever they had a space. The whole-field check is
    skipped only when a line hid on its own rules (not by the split check), so a keyword split over three lines still hides the whole field. The
    garden allowlist already hid both halves and is unchanged. Work types: after a line whose contact phrase ends in "a
    gente", "Regional", "coordenação" or "RH" ("Falar com o RH", "Telefone da Regional:"), the split check hides the
    next line unless it is made only of channel, unit, connector and hours words, numbers and punctuation, or is a
    street address. Known limits: other words on that line are hidden too, on the safe side; after a guarded
    phrase ending in ',' or ';' with no name after it the line is hidden, on the safe side; a guarded phrase complete on the
    first of three lines, then a contact line, then the name ("Telefone da Regional:" / "3350-0000" / "- Fulana")
    shows the name; when the line
    before hides on its own ("Responsável: Fulana. Mantida" / "por Fulano de Tal Souza Lima", "Coordenadora" / "geral:
    Fulana") the pair is not read and the name passes, as in 0.80.0. Checked on 2026-11-27 (UTC) with the server's own
    query and User-Agent, one GET per layer to `geocuritiba.ippuc.org.br` (the 12 layers whose type hides person
    lines; 306 records, 253 with an `observacao`), replayed offline before and after the change: 131 hidden-line
    markers before and 131 after, and every record's `hours` is identical (0.79.0 gives the same). The reads were
    deleted after the check; the tests use synthetic lines. No new host for the server and the link allowlist is
    unchanged. **0.81.0 also fixes leaks 0.80.0 introduced** (Security Reviewer, after the merge): a guarded word's
    rest is read for at most 100 steps and may not end in ',' or ';' (a long `liceu de oficios` line cut at commas
    showed "…, Falar com a gente, Fulana"; a 400 KB line took about 4 s); two lines joined by a line break keep the
    guard ("Telefone da" / "Regional Fulana"); a name on the line after any guarded contact phrase or "agendamento com
    o RH" is hidden, the line before read uncut; "agendamento com Dias/Uma/hora/senha" at the end of a line is hidden.
    The whole next line is read ("3350-0000 - Fulana", "pelo 156 ou com a Fulana"), and the split check also reads
    three lines ("Tratar com" / "o RH" / "Fulana"); that line is kept only when it is made of channel, unit,
    connector and hours words, numbers and punctuation, or is a street address. "whats app" now reads one way only (a
    line of repeated "whats app" backtracked exponentially in 0.80.0). The 0.80.0 known limit "a name alone on the next line after 'Fale com a gente' is shown" was wider than 0.80.0 said: it also covered "Telefone da Regional", "E-mail da coordenação" and "RH", lines ending in ':', "pelo 156" or a phone, and next lines such as "Fulana, das 8h às 17h" or "ou com a Fulana". 0.81.0 closes it for all of these (tested). On 29,400 generated lines 0.79.0 shows a name
    in 6,472, 0.80.0 in 18,980 and 0.81.0 in none; nothing 0.79.0 hid is shown.
  - **Name filter, sixth pass, v0.82.0** (work types). After "agendamento com", um/uma, dia(s), hora and senha count
    as appointment details only before their own detail words (um/uma: semana, dia, hora, minuto, mês; dia(s):
    útil/úteis, corridos, antes, "de antecedência/prazo"; hora: marcada/agendada; senha: retirada, prévia, "na/pela"
    and a place or channel), so "agendamento com Dias de Souza", "com Hora pelo 156" and "com Uma 3350-0000" are
    hidden. On the line after a guarded phrase, "dia(s)" after a number counts as hours only before "de", "hora(s)"
    only after a one- or two-digit number, and "útil/úteis" only after "dia(s)": "156 Dias", "8 Dias", "156 Hora",
    "Util" and "Úteis" are hidden there; "2 dias de antecedência", "24 horas" and "Dias úteis" stay. Known limits:
    "8 Hora" still reads as hours; "100 horas" and "2 dias" alone there are hidden, on the safe side. No request was made for this
    version (synthetic lines only). No new host for the server and the link allowlist is unchanged.
  - **Name filter, seventh pass, v0.84.0** (work types). After "agendamento com", um/uma before dia(s) or hora(s)
    counts as a detail only when útil/úteis, corrido(s), antes or "de antecedência/prazo" follows, as for dia(s), or
    hora(s) marcada/agendada or "e meia de antecedência/prazo": "com Uma Dias", "com Uma Dias Silva" and "com Uma Dias
    de Souza" are hidden; "com um dia de antecedência", "com uma hora antes" and "com uma hora marcada" stay. Senha
    also counts before "de atendimento" and "numerada", only before the end, a digit or punctuation ("com senha
    numerada Fulana" is hidden). Known limits: um/uma and dia(s) or hora(s) before any other word ("com uma hora de
    tolerância") is hidden, on the safe side; a name after a full detail passes, as before; "agendamento com senha
    numerada" followed by a line that starts with a word hides the field (the whole-field check joins lines with
    spaces); "30 dias" and "1 dia" alone on the line after a guarded phrase are hidden, on the safe side,
    while "10 horas" there reads as hours (like "24 horas"). No request was made; no new host.
  - **Name filter, eighth pass, v0.86.0** (work types; the 0.84.0 Change Reviewer's Lows and the Security Reviewer's
    R1-R3). After "agendamento com senha numerada" or "… senha de atendimento", the rest of the line must be made only
    of numbers, punctuation, channel, unit and hours words and connectors (the steps of the guarded-phrase rest; a
    step is one word or one character, at most 300): "com senha numerada.", "com senha numerada, das 8h às 17h" and
    "(com senha numerada)" stay; "com senha numerada, Fulana", "… numerada. Fulana", "… numerada (Fulana)" and "…
    numerada 3350-0000 Fulana" are hidden (0.84.0 read only the first character after the words and showed them). The
    whole-field check (lines joined with spaces) reads the rest the same way, so "Agendamento com senha numerada"
    followed by "Segunda a sexta, 8h às 17h" keeps both lines (0.84.0 hid the field) and a name on any later line
    hides the field when that check runs (not when another line hid on its own rules); the split check reads the next
    two lines after such a line (also "com a senha numerada"), up to the third line from it, even when they start with
    a number, so "… senha numerada," / "3350-0000 Fulana" hides the second line when the whole-field check is skipped
    (corrected in v0.88.0: this entry first said only the next line was read). "corrido" alone is no longer a day
    detail ("corridos" is): "agendamento com um dia corrido" is now hidden. Known limits: any other word in the rest
    hides the line or the field, on the safe side ("exceto feriados", "sábados", "domingos", since "Domingos" is a
    name; a later line "Documentos: RG"); a name made only of hours, unit or channel words ("Domingo", "Sexta",
    "Regional") reads as hours and is shown. Checked on 2026-11-27 (UTC) by a one-off script (not the server, so not
    through the host gate; the server's fixed query and User-Agent `curitibai-mcp/0.7
    (+https://github.com/Bossmann007/curitibai)`, one GET per layer, 6 s apart, 19:44:03 to 19:45:16): the 12 layers
    whose type hides person lines (306 records, 253 with an `observacao`), replayed offline with 0.85.0 and 0.86.0:
    131 hidden-line markers in each and every record's `hours` identical; no record has "agendamento com senha". The
    reads were deleted after the check; the tests use synthetic lines. No new host for the server and the link
    allowlist is unchanged.
  - **Name filter, ninth pass, v0.88.0** (work types; the 0.86.0 review follow-ups). No behaviour change. Known
    limits, tested: when another line hid on its own rules, the whole-field check is skipped and the split check reads
    at most the third line from the "agendamento com senha numerada" line, so a name on the fourth line or later,
    after two schedule lines ("Responsável: Beltrano." / "Agendamento com senha numerada" / "Segunda a sexta" / "das
    8h às 17h" / "Fulana"), is shown (the same class as the v0.81.0 limit); with no other hidden line the field is
    hidden. A weekday word alone after "senha numerada" ("senha numerada, Domingo") reads as hours and is shown: a
    rule that read a weekday as hours only next to "a/às", a digit or "fechado" was tried and dropped, because it hid
    ordinary schedules ("segunda-feira a sexta-feira", "sábado de 8h às 12h", "seg-sex, 8h", "sábado (8h às 12h)",
    "sábado e domingo"), now tested as kept. No request was made; no new host.
- **Added in v0.67.0** (types `casa da leitura`, `bondinho da leitura`, `auditorio`, `circo`, `clube de xadrez`):
  urban-equipment MapServer layers 61 "Casa da Leitura", 60 "Bondinho da Leitura", 52 "Auditório", 57 "Circo" and 58
  "Clube de Xadrez". Checked on 2026-11-27 (UTC) with curl and User-Agent `curitibai-mcp/0.67
  (+https://github.com/Bossmann007/curitibai)`, 11 GET requests by hand, 2 s apart: `/robots.txt` at 00:24:30 (404,
  `text/html; charset=utf-8`: no rules, RFC 9309), then the metadata (`?f=json`) and one whole-layer read
  (`where=1=1`, all fields, geometry) of layers 52, 57, 58, 60 and 61, until 00:24:54. `copyrightText` and
  `description` are empty in all five, so **no licence found** (facts only, IPPUC cited, as for the other GeoCuritiba
  layers). The reads were inspected offline and deleted; the test fixture is synthetic.
  - 61: 17 records, all "Público Municipal", each in a different bairro, named after a writer or artist; hours, the
    collection size and the house's history in `observacao` (the queue item said the layers had no hours: most
    records do). None is in Bairro Alto: the nearest is about 3.7 km from its centre, beyond the 3 km `near` limit, so
    q139 is answered "none within 3 km" and the note points at `farol do saber` and `biblioteca`. Five history lines
    over 160 characters are cut with "…" (the hours lines come first and are whole); one birth date in them is masked
    by the generic date mask.
  - 60: 1 record (Centro), hours and the tram's history.
  - 52: 26 records: 20 "Público Municipal", 2 "Público Estadual", 2 "Público Federal" and 2 "Particular", so the
    type carries the mixed-ownership note. Many have no hours. One record's e-mail on a
    `curitiba.pr.gov.br` subdomain is shaped like a person's name; the others are venue or programme addresses or
    outside the city domain (dropped as always). The type returns no e-mail (`noEmails`) and its note says to call.
  - 57: 2 records (Lona Zé Priguiça, Parque Náutico), one programme e-mail; hours on one.
  - 58: 1 record (Centro), hours and a city e-mail shaped like a person's name: no e-mail is returned (`noEmails`).
  - Run through the parser, no line was replaced by a marker and no record was skipped. After review, `clube de
    xadrez` uses the offices' person-line filter (its lines pass it); `auditorio` does not: that filter reads
    "Atendimento Secretaria:" as a role label and would hide the real hours of two records, and no auditorium line
    named anyone. The `site` field is never
    read. No new host for the server and the link allowlist is unchanged. Since the review of
    this version the shared e-mail filter (every type, old and new) also drops a `curitiba.pr.gov.br` address whose
    local part is two or more words joined by ".", "_" or (since v0.74.0) "-" ("fulana.silva"), unless the first
    word is a unit prefix. Since v0.74.0 the first word may be a single letter ("j.silva"), each word may end in
    digits ("maria2.souza", "maria.souza2"), a number may close it ("maria.souza.2", "maria_souza_01") and "-" is a
    separator too ("ana-lima"). Since v0.78.0 separators may repeat ("maria..silva"), a middle word may be a single
    letter when the last has 2+ letters ("ana.c.lima", "joao.e.silva"), and a final
    single letter is a surname initial when the first word and the word just before it have 2+ letters
    ("maria.s", "maria.silva.s", "maria.s.2"; letter codes such as "sme.d.p.e" stay);
    exactly two single letters ("a.b") or a word and a number ("sec.2") never match. The unit prefixes are checked first and
    keep an address whose first word (trailing digits ignored) they are (biblioteca, caps, casadepassagem, ccz, cei, cmae, cmaee, cmei, cras, creas, escola, farol,
    nrgm, regional, ruadacidadania, sine, ubs, upa, us, visa). Known limits: a one-letter code before a sector
    word ("r.cic"), two acronyms joined by "-" ("sme-dpe") and, since v0.78.0, a word and a single letter ("sala.a", "ti.a", "sme.d"), a word, a letter and a number ("sec.e.2") or a connector address ("esporte.e.lazer") are dropped like names (none was read). A one-word local part shaped like a name
    ("fulanasilva") or one ending in a separator ("maria.silva.") , ending in two initials ("joao.p.s", read like the letter code "fas.n.s") or with a word starting with a number ("2maria.silva", "maria.2silva") is not caught by this rule; `noEmails` covers the two types where one was read. The v0.74.0 shapes were
    checked on 2026-11-27 against a re-read of the 89 urban-equipment layers (2,167 records, 1,765 city e-mails, 776
    distinct, one request per layer, read again for the final rule with the same counts): 1,763 are kept before and
    after, none newly hidden. The v0.78.0 shapes were checked the same way on 2026-11-27 (one re-read, same counts): 1,763 kept
    with the old rule and with the first draft of the new one (the final rule drops less than that draft and more
    than the old rule, so the count holds).
  - Live call of the built handler on 2026-11-27 from 00:31:16 UTC (3 processes, 1 request each to layer 61): `casa
    da leitura` near Bairro Alto (-25.4055, -49.2035), `radius_m` 3000: `total` 0 in 562 ms, the note naming `farol do
    saber` and `biblioteca`; with `bairro` "bacacheri": the Casa da Leitura Dario Vellozo, 5 lines, 1 phone, 1 e-mail.
- **Added in v0.95.0** (types `prefeitura`, `secretaria municipal`, `autarquia municipal`, `empresa municipal`,
  `procuradoria geral do municipio`, `arquivo publico`, `conselho municipal de educacao`): urban-equipment MapServer
  layers 12 "Prefeitura Municipal de Curitiba", 13 "Secretaria Municipal", 16 "Autarquia", 18 "Sociedade de Economia
  Mista", 22 "Procuradoria-Geral do Município", 23 "Arquivo Público" and 82 "Conselho Municipal da Educação de
  Curitiba": the first batch of the plan to cover the unused Equipamentos Urbanos layers as more `type` values of this
  tool (no new tool, host or parser, [ADR 0005](adr/0005-extend-a-tool-before-adding-one.md)). Read on 2026-12-09
  (UTC) through the built server itself (its own query, whole layer, `outSR=4326`, its host gate: one request at a
  time, at least 5 s apart; User-Agent `curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)`), one request
  per type from 02:49:06 to 02:49:32, all answered `ok`, no skipped record. Then, with curl and the same
  User-Agent, 8 GET requests by hand, 6 s apart: `/robots.txt` at 02:54:57 (404, `text/html; charset=utf-8`: no rules,
  RFC 9309) and the metadata (`<layer>?f=json`) of the seven layers, 02:55:03 to 02:55:45, all 200: Feature Layers,
  `maxRecordCount` 2,000, `copyrightText` and `description` empty, so **no licence found** (facts only, IPPUC cited,
  as for the other GeoCuritiba layers). The reads were inspected offline and deleted; the test fixtures are synthetic.
  - Records (all with a position): 12: 1 (updated 2019-06); 13: 17 secretariats
    (2025-06 to 2026-08, up to 25 hours lines each: general and protocolo hours, and in 17 lines a phone or e-mail the
    server masks); 16: 4 autarquias (IPMC, IPPUC, IMT and IMAP; 2025-01 to 2026-10); 18: 4 companies (URBS and
    COHAB-CT among them; 2025-06 to 2026-10); 22: 1 (2026-02; the Dívida Ativa and protocolo hours, with dated lines);
    23: 1 (2026-05; a line saying research and visits must be requested formally, split by `wrapLines`); 82: 1 (2023-06;
    its only `observacao` line is its previous address, no hours).
  - Contacts: every record kept a landline and a position; a curitiba.pr.gov.br address (the `pmc.`, `sms.` and
    `urbs.` sub-domains included) is kept in 1, 17, 2 of 4, 2 of 4, 1, 1 and 1 records (layers 12, 13, 16, 18, 22, 23
    and 82: the others had none the filter keeps), and no mobile number was in the answers. No hidden-line marker
    appeared and no line naming a person: the 7 types use the same person-in-charge filter as `administracao
    regional` (since v0.59) in case one comes.
  - Left out, read by the spec worker the same day (not read again here): 17 Fundação (two of its three records repeat layers 31 and 48; the
    third is a servants' pension fund), 20 Organização Social (two contracted management bodies), 24 Núcleo Regional de
    Planejamento, Finanças e Orçamento (no citizen service stated; Enzo's decision of 2026-12-08), 26 Distrito de
    Manutenção Urbana and 27 Usina de Asfalto (the layers say they do not serve the public). Layer 19 (Instituto
    Curitiba de Saúde, approved as `ics`) comes in a later batch.
- **Added in v0.100.0** (types `nucleo regional do urbanismo`, `nucleo regional da fas`, `nucleo regional de arte e
  cultura`, `nucleo regional da educacao`, `nucleo regional do meio ambiente` and `distrito sanitario`): urban-equipment
  MapServer layers 25 "Núcleo Regional do Urbanismo", 32 "Núcleo Regional da Fundação de Ação Social", 49 "Núcleo
  Regional de Arte e Cultura", 77 "Núcleo Regional da Educação", 111 "Núcleo Regional do Meio Ambiente" and 128
  "Distrito Sanitário": the second batch of the plan to cover the unused Equipamentos Urbanos layers as more `type`
  values of this tool (no new tool, host or parser, [ADR 0005](adr/0005-extend-a-tool-before-adding-one.md)). Read on
  2026-12-09 (UTC) through the built server itself (its own query, whole layer, `outSR=4326`, its host gate: one
  request at a time, at least 5 s apart; User-Agent `curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)`),
  one call per type issued from 05:20:01 to 05:20:21 (the gate held each request at least 5 s after the one before),
  all answered `ok`, no skipped record; the tool answers (not the raw layers) were 8,220, 7,097, 7,779, 7,146, 4,756
  and 6,972 bytes. After the last label change the same six calls were made again on the final build, issued from
  05:26:11 to 05:26:31: the same counts and bytes, except 7,121 for layer 32 (its label). Then, with
  curl and the same User-Agent, 7 GET requests by hand, 6 s apart: `/robots.txt` at 05:20:59 (404, `text/html;
  charset=utf-8`, 4,857 bytes: no rules, RFC 9309) and the metadata (`<layer>?f=json`) of the six layers, 05:21:05 to
  05:21:38, all 200 and about 10 KB: Feature Layers, `maxRecordCount` 2,000, `copyrightText` and `description` empty, so
  **no licence found** (facts only, IPPUC cited, as for the other GeoCuritiba layers). The reads were inspected offline
  and kept out of the repository; the test fixtures are synthetic. The `label` of each type is the layer's own name from
  that metadata.
  - Records (all with an address and a position): 25: 9 (updated 2026-02-02; "Atendimento Geral" and "Atendimento do
    Plantão Técnico" hours and a line saying service is booked in advance through the Agenda Online, in all 9); 32: 10
    (2026-04-29; one hours line each); 49: 10 (2025-03 to 2025-11; a line saying it has a room for culture courses, in
    all 10); 77: 10 (2025-11; two records carry a previous-address line); 111: 5, not one per regional (2025-11; the
    Agenda Online line in all 5); 128: 10 (2025-08 to 2026-04; up to 7 lines, 3 phone or e-mail lines masked by the
    server, two previous-address lines).
  - Contacts kept: landlines 13, 10, 10, 11, 8 and 15 and city e-mail addresses 9, 9, 10, 10, 5 and 10 (layers 25, 32,
    49, 77, 111 and 128; layer 128's are on `sms.curitiba.pr.gov.br`). Every phone in the answers is a landline; no mobile
    number was in them.
  - No hidden-line marker appeared and no line names a person in charge, on any of the six (the previous-address lines carry street names only); layer 32 carries the shelter filter
    (`HIDE_SHELTER`, as the CRAS) and not the person filter, which the other five use as `administracao regional`
    (since v0.59). No bare `nucleo` or `nre` alias: the Paraná state Núcleo Regional de Educação is another body.
  - Left out: 24 Núcleo Regional de Planejamento, Finanças e Orçamento (Enzo's decision of 2026-12-08), as in v0.95.0.
- **Added in v0.103.0** (types `fas`, `unidade de atendimento social`, `centro dia`, `fundacao cultural de curitiba`,
  `biblioteca especializada` and `biblioteca tematica`): urban-equipment MapServer layers 31 "Fundação de Ação Social",
  35 "Unidade de Atendimento Social", 41 "Centro-Dia", 48 "Fundação Cultural de Curitiba", 65 "Biblioteca
  Especializada" and 66 "Biblioteca Temática": the third batch of the plan to cover the unused Equipamentos Urbanos
  layers as more `type` values of this tool (no new tool, host or parser,
  [ADR 0005](adr/0005-extend-a-tool-before-adding-one.md)). Read on 2026-12-09 (UTC) with curl and User-Agent
  `curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)`, one GET at a time, at least 6 s apart (a first
  round of six, 05:41:05 to 05:41:37, used a wrong service path and got "Service not found"): the six
  layers whole with every field (`outFields=*`, `returnGeometry=false`, only to check what the filters face), 05:41:48
  to 05:42:21, all 200 (6,647 to 20,995 bytes, no `exceededTransferLimit`); `/robots.txt` at 05:44:58 (404,
  `text/html; charset=utf-8`, 4,857 bytes: no rules, RFC 9309); the metadata (`<layer>?f=json`) of the six layers,
  05:45:04 to 05:45:36, all 200 and about 10 KB: Feature Layers, `maxRecordCount` 2,000, `copyrightText` and
  `description` empty, so **no licence found** (facts only, IPPUC cited). Then through the built server itself (its
  own query, `outSR=4326`, its host gate), one call per type issued from 05:46:21 to 05:46:41, all answered with
  every record and no skipped record; the tool answers were 1,884, 1,837, 1,634, 1,841, 8,137 and 2,410 bytes. After the last source change the same six
  calls were made again on the final build, issued from 05:56:37 to 05:56:57: the same counts and bytes, except 8,086
  for layer 65 (its note). The
  reads were inspected offline and kept out of the repository; the test fixtures are synthetic. The `label` of each
  type is the layer's own name from that metadata.
  - Records (all with an address and a position): 31: 1 (updated 2026-08-31; general and protocolo hours, no
    `telefone`: its only phone is inside the protocolo hours and is masked, so the answer has its e-mail and no phone);
    35: 1 (2026-04-29; hours and two lines saying it is linked to a CRAS and was a CRAS before); 41: 1 (2025-05-21; no
    `observacao`, only the morning and afternoon flags); 48: 1 (2025-01-03; general and protocolo hours, the protocolo
    phone masked, a previous-address line); 65: 10 (2024-12 to 2026-10; five are documentation or research centres,
    two records share one address, one is marked "Temporariamente fechada", most state their subject); 66: 2
    (2025-06-12; one publishes only storytelling sessions, on weekdays by school booking).
  - Contacts kept: landlines 0, 2, 1, 1, 10 and 2 and city e-mail addresses 1, 1, 1, 1, 7 and 2 (layers 31, 35, 41,
    48, 65 and 66; layer 65's other e-mails, on `ippuc.org.br` and `icac.org.br`, are dropped by the allowlist, and one
    record publishes none). Every phone in the answers is a landline; no mobile number was in the layers.
  - No hidden-line marker appeared and no line names a person in charge or points at a shelter, on any of the six.
    Person names appear only as the names of public equipment (libraries and documentation centres named in homage,
    and in two address complements the building next door), as in the health units and schools. Layers 31, 35 and 41
    carry the shelter filter (`HIDE_SHELTER`, as the CRAS), 48 and 66 the person filter of `administracao regional`;
    65 carried no line filter because, read with the person filter, one record's "Atendimento Secretaria:" label and
    its hours were replaced by the marker (as `auditorio`, layer 52, it has none). No bare `fundacao` alias;
    `biblioteca` stays layer 64.
  - **v0.104.0** (defense in depth, the Security Reviewer's G1 on 0.103.0): layers 31, 35 and 41 also hide a line naming
    who is in charge (the person filter of `administracao regional`, with its label and split-name rules), besides a
    shelter line, under one marker that names both reasons; the shelter flag still skips a record naming a shelter and
    drops shelter e-mails. Layer 65 gets the same person filter, read with "Atendimento Secretaria:" taken as a service
    desk label when nothing or hours starting with a digit (a dash before it allowed) follow the colon, so its hours stay; "Secretaria: <name>",
    "Atendimento Secretária: <name>" and "Atendimento Secretaria: <name>" are still hidden. The six layers as read live
    for 0.103.0 (2026-12-09, kept out of the repository; no new request), run through the new filters give exactly the hours of 0.103.0 for all six
    layers, with no marker. The filter functions themselves did not change.
  - **v0.107.0** (the Security Reviewer's F1 on 0.104.0): the layer 65 desk label is kept only when everything after its
    colon, to the end of the text the filter reads, is hours: day numbers (2ª), times (9h, 8h30, 12:00), "às", "a",
    "à", "e", "das", "de", "feira" and punctuation, and it starts with a digit (a dash before it allowed). Since 0.104.0
    one digit was enough, so "Atendimento Secretaria: 9h Fulana de Tal", ": 9h às 12h - Fulana", ": 9h às 12h com a
    Fulana" and ": 2ª a 6ª feira Fulana" showed a name; they are now hidden. Each word is checked on its own (no
    letter class), so a name spelled only with the letters of those words ("Edda") is hidden too. Layer 65 as read for
    0.103.0 gives the same hours. Known per-line limit, as for every type with the person filter: a name alone on its
    own line, two or more lines after the label, after the hours lines, passes when another line of the record was
    already hidden (otherwise the whole record falls back to one marker); weekday-first hours ("-Sábado, …") after
    the label still fail closed to one marker.
  - Left out: 17 Fundação (two of its three records repeat layers 31 and 48), 42 Unidade População em Situação de Rua
    and 43 Unidade de Atendimento ao Migrante e Itinerante (a transit house in substance), as the approved spec says.
- **Query:** one fixed URL per layer: `where=1=1` (since v0.60 `horta comunitaria` sends a fixed `tipo_equi` filter instead), a fixed `outFields` list (`indfiscal`, `dep_admin`, `site`,
  `globalid`, edit users and every other field are never asked for), `outSR=4326` (WGS84), `f=json`; points with
  `returnGeometry=true`; parks with `returnCentroid=true` and no geometry; bike lanes with geometry simplified
  (`maxAllowableOffset=0.00005`, about 5 m, `geometryPrecision=5`). The user's `bairro` and position never enter the
  URL or the cache key: the whole layer is read and filtered in the server. One request per call at most (none when
  cached), 6-hour cache per layer, 2 MB cap, 15 s timeout, JSON content type required, redirects only to the same host
  under `/server/rest/services`.
- **Rate and failures** (the host gate in `src/hostGate.ts`, used by `src/sources/geocuritiba.ts`): at most one request per 5 s to the host from a server process (any layer; a call whose turn is more than 10 s away returns `rate_limited` with the wait, without a request); after a failure no request for 60 s, or a 429's `Retry-After` when longer, at most 1 hour (the same error is returned instead); an ArcGIS `error` with code 401, 403, 498 or 499 (sent with HTTP 200) is a final refusal that blocks the host for 10 minutes (`blockHost` in `src/http.ts`, the same
  block as an HTTP 401/403). A cached layer never waits.
- **Fails closed** (`source_unavailable`, never an empty list) on: an `error` object (ArcGIS answers errors with HTTP
  200; codes 401, 403, 498 and 499 are a refusal, above), `exceededTransferLimit`, a spatial reference other than 4326, no `features` array, 2,000 records or more, or
  invalid JSON.
- **Fields returned:** name (`nome_completo`, else `nome`), address (`nome_rua`, `num_pred`, `compl_end`), `bairro`,
  `regional`, hours (`observacao` split by lines; in every text field 8 to 11 digits with no separator, such as
  "Tel 33334444", are masked first, then each line goes through `cleanField`: control and format characters, NFC, PII
  masking, 160 characters, at most 30 lines), `open_periods` (`func_*`: "Sim" true, "Não" false, else null),
  `updated` (`dt_atualiz` as a Curitiba date), phones, e-mails, position. When `divulgar_endereco` is not "Sim" the
  address **and** the position are null (no record had another value on 2026-11-21). Coordinates outside a box around
  Curitiba (lat −25.7 to −25.3, lon −49.45 to −49.15) are null. Bike lanes not `operacional` = 1, records without a
  name and (since v0.52) social-assistance records whose name or address mentions a shelter are skipped and counted
  (`skipped_records`).
- **Contacts (privacy):** `telefone` and `email` are not masked text but filtered by an allowlist, because some layers
  hold contacts that look personal. Survey of the 24 point layers above on 2026-11-21: Ecocidadão (associations of
  waste pickers) lists mobiles and Gmail/Hotmail addresses; Museu and Teatro list university, company and personal-name
  addresses (e.g. a `firstname.lastname@` university address); CRAS, Mercado Municipal, Sacolão and Biblioteca list
  mobiles next to landlines; Feira has one typo domain (`curitiba.pr.gpv.br`). Kept: three-digit service numbers
  ("156"), Curitiba landlines (DDD 41 or none, 8 digits starting 2–5), formatted "(41) XXXX-XXXX", and (since
  v0.59) toll-free numbers, "0800" and 6 or 7 digits however grouped, formatted "0800 XXX XXXX" or "0800 XXX XXX" (a company's or public body's line,
  never a person's own; the COHAB agencies publish one), at most 8 in all; since v0.60 a leading "WhatsApp", "Whats" or "Zap"
  word is removed from a part first (the Mesa Solidária landline is published as "WhatsApp (41) …");
  e-mails at `curitiba.pr.gov.br` or a subdomain, lowercased, at most 3. Dropped: mobiles, other area
  codes, any part not understood, and every other e-mail domain (state and federal government addresses too). A
  landline of a non-municipal institution (an association, a university) is kept. `ramal` and `site` are not read.
  The kept e-mails of all 24 point layers (136 distinct on 2026-11-21) were listed: role or unit mailboxes (CRAS,
  Conselho Tutelar, Faróis do Saber named after their patrons, cemeteries, regional offices). Known limit: the local
  part of a city address is not checked, and 2 of them could not be told apart from a person's initials and name.
  Owner decision (2026-11-22): all 136 kept, including two that may be personal staff mailboxes; they are official
  addresses published by the Prefeitura on a public map. No name detection is added.
- **Distance:** straight line; to the point, to a park's centroid (not its edge or gate), to the nearest point of a
  bike segment (local flat projection). `radius_m` at most 3,000.
- **Terms / licence:** none found on the services, the REST directory or IPPUC's GeoCuritiba pages (owner's research,
  2026-11-21). Facts only, with `source` "IPPUC / GeoCuritiba", the layer URL and `license_note` "No licence found;
  facts only; IPPUC cited."
  Owner approval (2026-11-21): publishing facts from these layers with no licence found, IPPUC cited.
- **Requests to the host on 2026-11-21:** the two layer lists (once each), 27 count queries and 27 small samples or
  contact surveys while building, three live calls of the built tool (Ecocidadão: 40 records, 26 landlines kept, no
  mobile and no webmail address returned; Parques within 3 km of the centre: 5; Estrutura Cicloviária within 3 km: 215)
  and robots.txt once; at most one request per 5 s.
- **Cultura layers (v0.20, 2026-11-23):** the six layers have the same fields as the other point layers (read from
  each layer's `?f=json`), so they use the same query, parser and contact allowlist. Every record had
  `divulgar_endereco` "Sim" and a name; `observacao` was filled in 55 of the 75 records. They include venues the city
  does not run: the Cinema layer lists commercial cinemas, and the e-mail field holds addresses of a bank's cultural
  centre, associations and cinema companies (all dropped by the allowlist). Criterion for the `mixedOwnership`
  note ("may include private or non-profit venues"): a layer whose survey showed an e-mail domain outside the
  city's (here 50, 51, 56 and 59; Museu and Teatro from the 2026-11-21 survey). Whether each such venue is private
  was not checked: the domain alone does not tell (59's is an institute). The e-mails kept by the built tool were 20
  distinct `curitiba.pr.gov.br` role or unit mailboxes (cultural centres, memorials, the Cinemateca, the Gibiteca, a
  Farol do Saber named after its patron); none was added to the 2026-11-22 owner decision's count above.
  Owner decisions (Enzo, 2026-11-23): those 20 institutional e-mails are approved, in addition to the 136 of the
  2026-11-22 decision; the `mixedOwnership` note ("confirm days and hours with the venue, not the 156") stays,
  including its change to `museu` and `teatro`.
  Requests to the host on 2026-11-23: six layer descriptions, six field surveys and six live calls of the built tool
  (one per new type, one at a time), at most one request per 5 s.
- **Bus terminals and voting places (since 0.27.0, read 2026-11-24):** urban-equipment layers 157 "Terminal Urbano"
  (22 records) and 158 "Terminal Metropolitano" (1, Guadalupe) have the same fields as the other equipment layers;
  every record had `divulgar_endereco` "Sim", `telefone` "156" (or none) and `dt_atualiz` from 2025-10-09 to
  2026-09-16. Their `observacao` lists the integrated lines (Pinheirinho 65 lines, Guadalupe 51), so up to 80 lines are
  kept for them; since 0.27.0 any longer text ends with a line saying how many were cut (before, a silent cut at 30).
  The URBS service's own terminal layer (below) was not used: it has `indfiscal` and no update date.
  Voting places: thematic layer 12 "Locais de Votação" (group Eleição; points; 422 records, all `fonte` "TRE-PR" and
  `data_alteracao` "31/08/2026"; the whole layer is about 177 KB with geometry). Fields read: `nome_local`,
  `endereco`, `bairro`, `regional`, `num_secoes`, `zona_eleitoral`, `data_alteracao`. **Never read:** `num_eleitores`
  (number of voters per place), `codigo`, `cod_tre`, `cod_zona`, `nome_mapa`, `fonte`, `last_edited_date`; the
  zone layer 13 is not used. The place names sampled were schools, colleges, faculties and clubs, no person. A point
  query at -25.4284, -49.2733 returns nothing (points never intersect a point), so the whole layer is read and
  filtered in the server (bairro, `name`, distance), as for the other types. The list cannot tell a voter their own
  place (the note says so).
- **Fixtures:** `test/fixtures/geocuritiba/feira.json`, `rua_da_cidadania.json`, `parques.json` and `ciclovia.json` are
  real records (4, 2, 3 and 4) trimmed to the fields the tool reads (plus geometry or centroid); they hold only institutional contacts ("156", landlines,
  curitiba.pr.gov.br addresses). `ecocidadao_synthetic.json` is **synthetic**, with planted cases: a mobile, a webmail
  address, a phone and an e-mail inside `observacao`, a bidi character in a name, an instruction-like line, an address
  marked not to be shown, a look-alike domain, a point outside Curitiba, 9 landlines and 40 hour lines.
  `centro_cultural_synthetic.json` (v0.20) is **synthetic**: one complete record, one with most fields missing and a
  non-municipal e-mail, and one with no name. `local_de_votacao_synthetic.json` and `terminal_synthetic.json` (v0.27)
  are **synthetic** (invented names; an impossible date; a nameless record; a 65-line `observacao`).
  `teatro.json` (v0.40) holds the real Teatro Ópera de Arame record of layer 55 as read on 2026-11-25 (a public
  venue: address, periods, institutional landline; no `observacao`) and one invented theatre ("Ficticio").

#### `ponto turistico`: Linha Turismo stops (bundled, since 0.40.0)

- **Source:** <https://linhaturismo.curitiba.pr.gov.br/onde-embarcar>, the "Onde Embarcar" page of the Prefeitura's
  Linha Turismo site (developed by the Instituto das Cidades Inteligentes). Its 25 boarding points, in page order, are
  the bundled list `TOUR_STOPS` in `src/sources/linhaTurismo.ts`. The site's own attractions page
  (`/atracoes-turisticas`, and the `POST /atracoes-turisticas/Listar` its script calls) answered "Nenhuma atração
  turística foi encontrada" when read, so the boarding points are the official list used. No licence found; only the
  stop names are kept (no description, image or audio).
- **robots.txt:** `https://linhaturismo.curitiba.pr.gov.br/robots.txt` answered 404 on 2026-11-25 05:14 UTC (no
  restriction, RFC 9309). **The server never contacts this host** (it is not in `ALLOWED_HOSTS`): the list is bundled.
  Read by hand once on 2026-11-25, 05:15–05:18 UTC, with User-Agent `curitibai-mcp/0.10 (+https://github.com/Bossmann007/curitibai)`:
  `/robots.txt`, `/atracoes-turisticas`, `/js/atracaoturistica/index.js`, `POST /atracoes-turisticas/Listar` (empty
  form), `/` and `/onde-embarcar`.
- **Lookups:** each stop's `lookup` (`{type, name}`) was matched by hand on 2026-11-25 to the record of that GeoCuritiba
  layer (museu 54, teatro 55, memorial 53, mercado municipal 2, informações turísticas 162, parks) whose name contains
  every word; 7 stops (Rua 24 Horas, Praça Tiradentes, Rua das Flores, Paço da Liberdade, Centro Cívico, Portal Italiano,
  Santa Felicidade) have no record in those layers and keep `lookup: null`. "Bosque do Papa" points to the Memorial da
  Imigração Polonesa, which the Instituto Municipal de Turismo's "Parques e Natureza" page
  (`turismo.curitiba.pr.gov.br/conteudo/parques-e-natureza/2722`, read the same morning inside its Visit-time) places
  in the Bosque João Paulo II. A test keeps every lookup type one the tool resolves.
- **Not used:** that "Parques e Natureza" page and the "Guia de Museus e Memoriais" (`/conteudo/guia-de-museus-e-memoriais/2723`)
  are prose; neither gives the Ópera de Arame's visiting hours, and GeoCuritiba gives only its periods
  (`func_manha`, `func_tarde`, `func_noite`: yes) and phone. On 2026-11-25 05:14 UTC
  `turismo.curitiba.pr.gov.br/robots.txt` answered 302 to `/Erro/404` (the events collector compares that file on
  every run; not changed here).

### `place_at_point`: IPPUC GeoCuritiba cadastral map (since 0.22.0)

- **Source:** IPPUC, GeoCuritiba ArcGIS REST, anonymous GET, `f=json`:
  <https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/Publico_GeoCuritiba_MapaCadastral/MapServer>
  (`currentVersion` 11.5, native spatial reference EPSG 31982, `maxRecordCount` 2,000; checked 2026-11-23 with curl).
  The same name at the services root (`/services/Publico_GeoCuritiba_MapaCadastral/MapServer`) answers error 499
  "Token Required" with HTTP 200; the tool uses the `GeoCuritiba/` folder only (pinned in a test), since a 499 blocks
  the host for every GeoCuritiba tool. No licence or terms found: live queries only, nothing copied to this repository
  or the `data` branch, credit "Fonte: IPPUC/GeoCuritiba" in `source`.
- **Layers used** (checked 2026-11-23): 2 Bairro (75 polygons; `nome`, `nm_regional`), 41 Áreas - Zoneamento (143
  polygons, in the group "Áreas para Empreendimentos em Parceria com a COHAB-CT (Dec. 297 / 2026)"; `sg_zona`,
  `nm_zona`, `legislacao`, `data_versao`), 36 Zoneamento Lei 15.511/2019 (223 polygons, same fields) and 12 Logradouro
  (polylines; `gtm_nm_logradouro`). Layer 41 covers about 266 of the city's 435 km² (sum of `st_area`): at 9 sample
  points it was empty at 3 where layer 36 gave ZS-2, ZI and UC, and where both answered the zone was the same and 41's
  `legislacao` added "DECRETO Nª 297 / 2026" (e.g. "LEI Nº 15511 / 2019 - DECRETO Nª 297 / 2026"). So 41 is read first
  and 36 only when 41 has no polygon at the point. Layer 3 Regional is not read: layer 2 carries `nm_regional`, and
  layer 3's `sigla` was null at the three points tried. Layer 25 (the Zoneamento group) answers error 400 to a point
  query. Example (Centro, -25.4296, -49.2713): CENTRO, REGIONAL MATRIZ, ZH-1 "ZONA HISTÓRICA 1", version 2020-08.
- **Query:** one fixed URL per layer: `geometry=<lon>,<lat>` (the point rounded to 4 decimals, about 11 m),
  `geometryType=esriGeometryPoint`, `inSR=4326`, `spatialRel=esriSpatialRelIntersects`, a fixed `outFields` list,
  `returnGeometry=false`; the street layer adds `distance=100&units=esriSRUnit_Meter`, `returnGeometry=true`,
  `outSR=4326`, `geometryPrecision=6`, and the nearest line is measured in the server (straight line, local flat
  projection). The rounded point is the only user input in the URL and the cache key.
- **Requests and failures:** in order bairro, zoning 41, zoning 36 (only when 41 is empty), street; none after the
  bairro when no neighbourhood contains the point. Same host gate, timeout (15 s), cap (2 MB), redirect rule and
  refusal handling as `city_facilities_search`; each answer cached 6 hours (at most 500 entries). No request starts
  later than about 20 s after the call began. The bairro layer failing is an error; a zoning or street failure after it
  keeps what was read (`partial: true`). The gate is shared with `city_facilities_search` on purpose: after a zoning
  failure the street layer is not asked (the failure is remembered for 60 s, a refusal blocks the host for 10 minutes,
  and `note` says which), and two calls at once, or a busy host, can make the later layers miss the time budget
  (`partial`; a retry reads the cached layers). The box check runs on the rounded point. A street line keeps vertices
  outside the Curitiba box (a road can run past it); only invalid pairs are dropped.
- **Fails closed** on an `error` object (codes 401, 403, 498 and 499 are a refusal), `exceededTransferLimit`, no
  `features` array, 2,000 records or more, invalid JSON, a non-JSON content type, and, for the street layer only (the
  others return no geometry and no spatial reference), a spatial reference other than 4326.
- **Fields returned:** as published, through the same cleaning and masking as the other GeoCuritiba text fields. A
  missing field is null; a feature with none of the fields read is skipped.
- **Planta Genérica de Valores (since 0.65.0):** the `pgv` field of the `place` part reads layer 0 "Microrregião (PGV
  2025)" of <https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/Publico_GeoCuritiba_Planta_Generica_Valores/MapServer>
  (`currentVersion` 11.5, EPSG 31982, `maxRecordCount` 2,000; read 2026-11-26 23:48 UTC with User-Agent
  `curitibai-mcp/0.65`). The service has two layers: 0, the micro-regions (polygons), and 1 "Indice de Infraestrutura
  Urbana (PGV 2025)", not read. Its `description` and `copyrightText` are empty: no licence or terms found, so facts
  only, live, credit "Fonte: IPPUC/GeoCuritiba". Layer 0's fields: `chave`, `sg_zona`, `nm_zona`, `cd_microbairro`,
  `nm_bairro`, `cd_microrregiao`, `cod_vukt` and `vukt` (alias "VUKT (Valor Unit. Característico de Terreno)"), area
  and perimeter. Requested: `sg_zona`, `nm_zona`, `nm_bairro`, `cd_microbairro`, `cd_microrregiao`, in one point query
  (same URL rules as above), read last so the call budget cuts it first. Never requested: `vukt` and `cod_vukt` (the
  alias names a land unit value, but the layer publishes no unit, date or use, so the tool never shows it and never
  presents anything as the value of a property), `chave` (it is `sg_zona`-`cd_microbairro`-`cd_microrregiao`, e.g.
  "EE-27.0-0"), and no lots (lotes) or parcel layer of any service. `cd_microrregiao` alone is not an identifier: it
  is a small index inside a zone and micro-bairro (0 for 870 of the 1,062 polygons, then 1, 2, 3, and null for 34), so
  the answer gives the zone, micro-bairro and micro-region codes together. To learn this, three whole-layer queries
  without geometry were run by hand once on 2026-11-26 (a count, a count by `cd_microrregiao`, and 12 rows of the codes
  above); the tool never sends a `where` query to this layer. Example (Portão, -25.4766, -49.2925): `EE` "EIXO
  ESTRUTURAL", PORTÃO, micro-bairro 27.0, micro-region 0. Since 0.71.0 the tool also reads `cd_microbairro` as a
  number (returned in its JSON form, 27.0 as "27") and `cd_microrregiao` as text of 1 to 6 digits; the layer's field
  types were not re-read for this (no host contacted). Since 0.77.0 the `microbairro` field description gives that
  returned form ("27"), not "27.0" (no host contacted).

### `service_areas_at_point`: IPPUC GeoCuritiba thematic map, health unit areas and CRAS territories (since 0.23.0)

Since 0.32.0 this is the `service_areas` part of `place_at_point` ([ADR 0011](adr/0011-one-place-facade.md)).

- **Source:** IPPUC, GeoCuritiba ArcGIS REST, anonymous GET, `f=json`:
  <https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/Publico_Interno_GeoCuritiba_BaseTematica/MapServer>
  (`currentVersion` 11.5, layers in EPSG 31982, `maxRecordCount` 2,000; checked 2026-11-23 with curl). The same name
  at the services root answers error 499 "Token Required" with HTTP 200; the tool uses the `GeoCuritiba/` folder only
  (pinned in a test), since a 499 blocks the host for every GeoCuritiba tool. The areas are drawn by the Secretaria
  Municipal da Saúde (`fonte` "SMS-PMC") and the Fundação de Ação Social (`fonte` "Fundação de Ação Social - FAS"). No
  licence or terms found: live queries only, nothing copied to this repository or the `data` branch, credit
  "Fonte: IPPUC/GeoCuritiba (SMS e FAS)" in `source`.
- **Layers used** (checked 2026-11-23): 19 Unidade de Saúde - Abrangência (group Saúde; `nome`, `distrito`, `data`,
  `fonte`, `geometriaaproximada`) and 5 CRAS - Território (group Assistência Social; `nome`, `tipo`, `regional`,
  `data`, `fonte`, `geometriaaproximada`). Not read: `us` (an internal code, e.g. "su0"), `contrato`, `codigo`, area
  and perimeter. Example (Centro, -25.4296, -49.2713): US MÃE CURITIBANA, district MATRIZ, "março/2022", SMS-PMC; CRAS
  MATRIZ, regional MATRIZ, "MAR-2019". At a CIC point (-25.52, -49.32): US TAIZ VIVIANE MACHADO, "fevereiro/2011";
  CRAS NOSSA SENHORA DA LUZ, "MAR-2019". A point in the box outside the city (-25.35, -49.20) matched nothing in
  either layer. `geometriaaproximada` (an integer field) was null at every point tried; the tool reads 1 as true and 0 as
  false.
- **Reference dates vary by area.** `data` is a text field per polygon, not per layer: distinct values on 2026-11-23
  included "janeiro/2019", "junho/2019", "março/2021", "julho/2021" and "março/2022" in layer 19 (and "fevereiro/2011"
  at the CIC point), and "MAR-2019", "DEZ-2023" and "JAN-2025" in layer 5. The tool returns each area's own `data` as
  `reference_date`, unparsed, and its `note` always says the area may have changed since and to confirm with the
  unit, the CRAS or 156.
- **Query:** one fixed URL per layer: `geometry=<lon>,<lat>` (the point rounded to 4 decimals, about 11 m),
  `geometryType=esriGeometryPoint`, `inSR=4326`, `spatialRel=esriSpatialRelIntersects`, a fixed `outFields` list,
  `returnGeometry=false`. The rounded point is the only user input in the URL and the cache key.
- **Requests and failures:** health area, then CRAS territory (2 requests, 5 s apart: both fit the 20 s budget). Since
  0.24.0 a health area means `inside_curitiba` true; when the point has none, the bairro layer (cadastral layer 2, the
  same point query and cache as `place_at_point`) is asked in between and decides (3 requests: slots 0, 5 and 10 s);
  outside, the CRAS layer is not asked. The bairro layer was not put first: that made every call 3 requests, two
  concurrent cold calls then pushed a CRAS slot past the budget, and a gap in the bairro layer would hide a health
  area. The bairro layer failing is an error. Same
  host gate, timeout (15 s), cap (2 MB), redirect rule, refusal handling and fail-closed parser as `place_at_point`;
  each answer cached 6 hours (at most 500 entries). The health layer failing is an error; a CRAS failure after it keeps
  what was read (`partial: true`). Each list has one area per name (the first row kept; a nameless row only when no row
  has a name), sorted by name, at most 3; the boundary note needs two names. A missing field is null; a feature
  with none of the fields read is skipped.
- **Why not in `place_at_point`:** that tool already makes up to 4 requests 5 s apart; two more would put the sixth
  at 25 s, past the 20 s budget, so it would come back partial wherever zoning layer 41 is empty (about 39% of the
  city), and every caller would wait 10 s more (SPEC v0.23.0).
- **Police and fire areas (`areas: "safety"`, since 0.27.0; read 2026-11-24):** layers of the Segurança group, all
  polygons with no description: 26 Polícia Militar - Área do Batalhão (5 areas), 27 Polícia Militar - Área da
  Companhia (13: `nm_comando`, `sg_comando`, `nm_batalhao`, `sg_batalhao`, `nm_companhia`, `sg_companhia`, `fonte`
  "POLÍCIA MILITAR DO PARANÁ, 2025", `data_atualizacao` "09/2025"), 25 Polícia Civil - Área Distrital (13: `tipo`,
  `nm_divisao` "Divisão Policial da Capital", `nm_distrito`, `sg_distrito`, `fonte` "POLÍCIA CIVIL DO PARANÁ"), 21
  Bombeiro - Área da Unidade (19 **statewide** battalions and independent companies; Curitiba is "1° Batalhão de
  Bombeiro Militar - Curitiba"), 42 Bombeiro - Companhia (3) and 41 Bombeiro - Pelotão (9: `batalhao`, `companhia`,
  `pelotao`, `sigla`, `fonte` "Corpo de Bombeiros Militar do Paraná, 2025"). Used: 27 (it carries the battalion of 26),
  25 and 41 (it carries the company and battalion of 42 and 21). Not used: 21 (statewide), 26, 42, `tipo` ("ÁREA DE
  ATUAÇÃO" everywhere), `bbm_cia_pel`, areas, perimeters. Example (-25.4284, -49.2733, Centro): 33º BPM Companhia
  Única; 3º Distrito Policial; Pelotão de Bombeiro Central (1ª Pel. BM, 3º Companhia, 1° Batalhão). A cold `safety`
  call took 16.0 s live (3 requests). Order: PM company first (its 13 areas cover Curitiba only; when empty the
  bairro layer decides `inside_curitiba`), then the Polícia Civil district and the fire platoon, each failure
  `partial`. An area says who covers the point, not where the nearest station is.
- **Registry areas (`areas: "registry"`, since 0.57.0; read 2026-11-26 UTC with User-Agent
  `curitibai-mcp/0.57 (+https://github.com/Bossmann007/curitibai)`):** robots.txt 404 at 19:26:36; layer metadata
  (`/16?f=json` 19:26:42, `/15?f=json` 19:26:48), one point query each in the Batel (-25.4425, -49.288; 19:27:02 and
  19:27:08) and one `returnCountOnly` query each (19:28:55, 19:29:02), at least 6 s apart. Layer 16 "Registro Civil"
  (19 polygons: `codigo`, `servicos`, `fonte`, `nome`, `geometriaaproximada`) and layer 15 "Circunscrição Imobiliária"
  (12 polygons: `codigo`, `circunscricao`, `fonte`, `nome`, `geometriaaproximada`, `created_user`, `created_date`,
  `last_edited_user`, `last_edited_date`). Empty `copyrightText` and `description`: no licence found, facts only,
  IPPUC cited, like the other GeoCuritiba layers. The Batel point answered "4º SERVIÇO DE REGISTRO CIVIL" (`fonte`
  "Leis Estaduais 4667/1962, 5409/1966, 5481/1967, 5809/1968, 8894/1988 e Acordo 10156/2005") and "6ª CIRCUNSCRIÇÃO"
  (`fonte` "Tribunal de Justiça, 1968"); `nome` and `geometriaaproximada` were null. Used: `circunscricao`,
  `servicos` and `fonte` only. Never requested: `nome` (content unknown; it could name a person), the editor fields
  `created_user` and `last_edited_user` (user names) and their dates. The layers name an area, not an office address
  or phone, and the answer is not a certidão. Order: the property layer first (when empty the bairro layer decides
  `inside_curitiba`), then the registro civil layer, whose failure is `partial`. Not in `all`: a cold `all` (care and
  safety) already uses the 5 requests that fit the 20 s call budget. A cold `registry` call of the built server took 5.2 s live
  (2 requests, 2026-11-26 19:32 UTC) and returned the same two areas.
- **Electoral zones (`areas: "civic"`, since 0.66.0; read 2026-11-27 UTC, which was still 2026-11-26 in Curitiba,
  with User-Agent `curitibai-mcp/0.66 (+https://github.com/Bossmann007/curitibai)`):** robots.txt 404 at 00:06:53;
  layer metadata (`/13?f=json`, 00:07:03); one whole-layer query with `where=1=1`, `outFields=codigo,zona_eleitoral,
  num_locais,num_secoes,data_alteracao,fonte` and `returnGeometry=false` (00:07:16), to count the zones and read their
  dates; one point query in the Boqueirão (-25.5036, -49.2386; `outFields=zona_eleitoral,num_locais,num_secoes,
  data_alteracao`, 00:07:22); and one point query of the cadastral bairro layer (`outFields=nome,nm_regional`,
  00:09:39) to confirm the point is in the Boqueirão ("BOQUEIRÃO", "REGIONAL BOQUEIRÃO"); at least 5 s apart.
  `num_eleitores` was never requested. Layer 13 "Zona Eleitoral" (polygons; fields `objectid`, `codigo`,
  `zona_eleitoral`, `num_locais`, `num_secoes`, `num_eleitores`, `data_alteracao`, `fonte`, and shape area and
  perimeter). Empty `copyrightText` and `description`: no licence found, facts only, IPPUC and TRE-PR cited, like the
  voting places (layer 12). 10 zones (1ª, 2ª, 3ª, 4ª, 145ª, 174ª to 178ª), each with `data_alteracao` "31/08/2026" and
  `fonte` "TRE-PR"; `num_locais` 35 to 49 and `num_secoes` 388 to 445, sent as doubles (45.0). The Boqueirão point
  answered "174ª" (45 places, 415 sections). Used: `zona_eleitoral`, `num_locais`, `num_secoes` and
  `data_alteracao` only; the credit names TRE-PR from the voting places' constant, so `fonte` and `codigo` are not
  requested. Never requested: `num_eleitores` (number of voters, the same rule as the voting places). The zone of an
  area is not the zone of a voter, whose título de eleitor names it. Order: the zone layer first (when empty the
  bairro layer decides `inside_curitiba`). Not in `all`: a cold `all` (care and safety) already uses the 5 requests
  that fit the 20 s call budget. A cold `civic` call of the built server took 1.6 s live (1 request, 2026-11-27
  00:14 UTC) and returned the same zone.

### `census_at_point`: IBGE 2022 census by sector, via IPPUC GeoCuritiba (since 0.27.0)

Since 0.32.0 this is the `census` part of `place_at_point` ([ADR 0011](adr/0011-one-place-facade.md)).

- **Source:** the same thematic service, group Censo Demográfico, read 2026-11-24: layer 43 "Setor Censitário - 2022"
  (3,190 sectors, all `nm_mun` "Curitiba", all `situacao` "Urbana"; `supportsStatistics` true). Layers 44
  "Densidade Populacional (IBGE 2022)" and 45 "Renda Média (IBGE 2022)" hold the same sectors with subsets of 43's
  fields, so only 43 is read. Fields read: `cd_setor`, `nm_bairro`, `v0001` (residents), `v0007` (occupied private
  households), `area_km2`, `dens_pop_km2`, `renda_media` (mean monthly nominal income of the household heads with
  income in occupied permanent private households). **Never read:** `v0005` (mean residents per household), `v0006`
  (share of imputed households), `nm_fcu`/`cd_fcu` (favela or community), the other codes and names.
- **Privacy check (2026-11-24, all 3,190 sectors without geometry, 2 pages):** 21 sectors have fewer than 5 occupied
  households, and there IBGE publishes no income (22 null `renda_media` in all); income appears from 6 households up;
  one sector has `v0007 = 1` with `v0005 = 8.0`. 29 sectors have fewer than 20 households. Floor:
  [ADR 0009](adr/0009-census-household-floor.md) (20 households for sector figures and for neighbourhood totals).
- **Queries:** the sector at the rounded point (point query, like the other areas) and, for its neighbourhood, one
  `where=nm_bairro='<name>' AND v0007 >= 20` query with `outStatistics` (sums of `v0001`, `v0007`, `area_km2` and
  the count of sectors), so withheld sectors are not in the sums (checked live: Cidade Industrial de Curitiba, 285 of
  290 sectors, 172,457 residents and 62,819 households, equal to the survey's sums over those 285). The name comes from the sector answer and must be one of the 75 IBGE names bundled in the code (IBGE
  spells "Botiatuvinha" and "Tinguí"); any other name sends nothing. Example (-25.4284, -49.2733): sector
  410690205010084, São Francisco, 231 residents, 129 households, 1,229.99 per km², R$ 4,583.33; São Francisco: 12
  sectors, 5,008 residents, 2,395 households, 1.305 km² (the statistics query matched the sum of the 12 sectors read
  in the survey). A cold call took 5.3 s live (2 requests).

### `place_at_point`, part `risk`: SGB susceptibility maps via IPPUC GeoCuritiba (since 0.90.0)

- **Source:** IPPUC's thematic service (the same host and gate as the other parts), group 46 "Cartas de Suscetibilidade -
  Serv. Geológico do Brasil" (description "New Group Layer"), read 2026-11-26 02:11–02:12 UTC: layer 47 "Suscetibilidade
  à Inundação" (2,088 polygons) and layer 48 "Suscetibilidade a Movimentos de Massa" (50 polygons), both
  `esriGeometryPolygon`, SR 31982, `maxRecordCount` 2000, empty `description` and `copyrightText` (the service's too).
  One `outStatistics` count grouped by every text field, per layer:
  - 47: `classe` Alta 434, Média 862, Baixa 792; every record `processo` "Inundação", `municipio` "Curitiba", `uf`
    "PR", `geometriaaproximada` 0, `ano` 2019, `executor` "IPT", `execucao` "IPT (2014)", `projeto` "Cartas de
    Suscetibilidade a Movimentos Gravitacionais de Massa e Inundações. Tema: Inundação." and one `fonte` sentence
    (modelling validated by field work, see the project's technical note).
  - 48: `classe` Media (no accent) 46, Alta 2, Baixa 2; every record `processo` "Deslizamento e queda de rocha",
    `municipio` "Curitiba", `geometriaaproximada` 0. It has no `ano`, `fonte`, `executor`, `execucao` or `projeto`
    field, so its year is returned as null, never borrowed from layer 47.
- **Fields read:** `classe,ano` (47) and `classe` (48), point query at the rounded point, no geometry. The `fonte` and
  `projeto` sentences are not returned (facts only). `geometriaaproximada` is 0 everywhere, so it is not returned
  either; the note's "approximate boundaries" comes from the map's 1:25,000 scale (the citation below) and the 11 m
  rounding.
- **Year:** the layer says `ano` 2019 and `execucao` "IPT (2014)"; SGB's repository cites the Curitiba map as issued in
  2015 (below). The answer gives the layer's `ano` as published.
- **Licence (read 2026-11-26, rechecked 2026-12-01): no licence found, and no term that forbids reuse.**
  - SGB's repository item for Curitiba (`rigeo.sgb.gov.br/handle/doc/15008`, read through its REST API) has `dc.rights`
    "open", `dc.publisher` "CPRM", `dc.contributor.other` "Instituto de Pesquisas Tecnológicas", `dc.date.issued` 2015 and
    the citation "Instituto de Pesquisas Tecnológicas. Carta de suscetibilidade a movimentos gravitacionais de massa e
    inundação: município de Curitiba - PR. Rio de Janeiro, 2015. 1 mapa, color. Escala 1:25.000." `dc.rights` "open" is
    an access flag, not a licence: the item has no `dc.rights.uri` and no Creative Commons or other licence field.
  - The item's `LICENSE` bundle (`license.txt`, 1,748 bytes, read 2026-12-01) is DSpace's unedited sample deposit text
    ("NOTE: PLACE YOUR OWN LICENSE HERE ... NON-EXCLUSIVE DISTRIBUTION LICENSE ... grants to DSpace University (DSU)"): a
    licence from the depositor to the repository, silent on what a reader may do with the map.
  - SGB's "Dados Abertos" page (`https://www.sgb.gov.br/pt/dados-abertos`, read 2026-12-01) says: "O Serviço Geológico
    do Brasil - SGB, por não estar no escopo definido pelo Decreto nº 8.777/2016, não possui Plano de Dados Abertos
    (PDA)." No open-data licence is declared there. The site footer says "© Copyright 2024 SGB. Todos os direitos
    reservados." (a site-wide notice, not a term on this map).
  - RIGeo's "Termos de uso" page (`/info/end-user-agreement`) is a client-rendered shell: its body was not read, on
    2026-11-26 or on 2026-12-01 (the `/assets/i18n/*/end-user-agreement.html` paths return the same 751-byte shell). The
    32.8 MB map PDF (`CS-Curitiba.pdf`) and the zips of the item were not downloaded, so a reproduction statement in a
    map imprint, if any, was not read. A bounded look for the agreement in RIGeo's lazy script chunks stopped at
    `/runtime.241359287ec42ea0.js` (18:36:47 UTC): it lists about 170 unnamed chunk ids, so the right one cannot be picked
    without downloading them all.
  - Under [ADR 0001](adr/0001-facts-and-links-from-unlicensed-sources.md) the part returns facts only (class, year),
    with SGB, IPT and IPPUC cited in `source` and the notes (`license_note`: "No licence found; facts only; IPPUC, SGB
    and IPT cited."), no copied text, no data file and no link to SGB. Nothing found forbids reuse (if RIGeo's unread terms do, the part is removed), so ADR 0001 is applied as written. The part was written as 0.54.0 under the owner's standing go-ahead of 2026-11-25 and paused; the owner's
    2026-12-01 order was to review it and merge it as 0.90.0. The owner has not otherwise ruled on this licence.
- **Requests by hand (2026-11-26 UTC, curl, User-Agent `curitibai-mcp/0.54 (+https://github.com/Bossmann007/curitibai)`,
  GET only, at least 5 s apart per host):** GeoCuritiba: `/robots.txt` 02:11:14; layers 47 and 48 metadata 02:11:20
  and 02:11:27; the two counts 02:11:38 and 02:11:44; the service and group 46 metadata 02:11:50 and 02:11:57; and one
  built-tool check at (-25.4517, -49.2158) in Cajuru 02:23:25–02:23:35 (3 point queries: bairro, 47, 48; answer:
  inside Curitiba, flood `[]`, landslide Baixa). `www.sgb.gov.br`: `/robots.txt` 02:12:05,
  `/parana-cartas-de-suscetibilidade` 02:12:47 (redirected to `/pt/parana-cartografia-de-suscetibilidade`, which lists
  Curitiba's map as "SIG (vetores), Base Cartográfica, Imagens, Produtos MDE" in RIGeo) and `/pt/dados-abertos`
  02:13:09. `geosgb.sgb.gov.br`: `/robots.txt` 02:12:11. `rigeo.sgb.gov.br`: `/robots.txt` 02:12:17;
  `/handle/doc/15009?mode=full` 02:13:02 and its API record 02:13:22 (Fazenda Rio Grande's map, the wrong item);
  `/handle/doc/15008` 02:13:37 and `/server/api/core/items/0659f493-421c-4c75-8845-9f39fcf41fe3` 02:13:45 (Curitiba);
  `/info/end-user-agreement` 02:15:42 (an empty page shell); `/main.6e4298789704e08b.js` 02:15:57 (2,865,571 bytes,
  searched for the agreement text, not found) and `/assets/i18n/pt-BR.json5` 02:16:16 (548,141 bytes, labels only).
  The downloaded copies were kept only in a temporary folder outside the repository.
  Again on 2026-12-01 UTC (curl, User-Agent `curitibai-mcp/0.90 (+https://github.com/Bossmann007/curitibai)`, GET only,
  at least 5 s apart): `www.sgb.gov.br` `/pt/dados-abertos` 18:19; `rigeo.sgb.gov.br` `/server/api/core/items/0659f493-…`
  18:18:29, `/assets/i18n/pt-BR/end-user-agreement.html`, `/assets/i18n/en/end-user-agreement.html` and
  `/assets/en/end-user-agreement.html` 18:19:00–18:19:13 (the same app shell each), the item's `/bundles` 18:21:11, the
  `LICENSE` and `ORIGINAL` bundles' `/bitstreams` 18:21:21 and 18:21:38, the `license.txt` content 18:21:28, and
  `/robots.txt` of `rigeo` and `www` 18:23:15 and 18:23:21; `geosgb.sgb.gov.br` `/geosgb/about_geosgb_en.html` 18:18
  (no licence or terms text). Copies were kept only in a temporary folder outside the repository.
- **Wording:** never "área de risco": a susceptibility map is not an official risk-area designation. The note says
  "suscetibilidade (carta do Serviço Geológico do Brasil, <ano>)" (the year when a flood polygon gives one), "não é
  laudo; em emergência, Defesa Civil 199" and points to `weather_alerts`. A point in no polygon is `[]`, "no mapped
  susceptibility, not no risk"; a point outside Curitiba asks neither layer.

### `city_calendar`: Decreto 2.385/2025 and IPTU 2026 notes (bundled, since 0.27.0)

- **Holidays:** Decreto 2.385/2025 (Diário Oficial do Município of 2025-11-11), read on 2026-11-24 at
  <https://www.normasbrasil.com.br/norma/decreto-2385-2025-curitiba_486274.html> (robots.txt 404). Art. 1 lists 19
  items for the municipal administration (direct, autarchic and foundational), keeping essential services open; art. 3
  says the SME's schools follow their own school calendar. The text was copied by hand into
  `src/tools/cityCalendar.ts` in its order. An official act (Lei 9.610/1998, art. 8, IV: not protected by copyright).
  Not checked against the Diário Oficial itself (its index pages are on `www.curitiba.pr.gov.br`, 403 to robots); the
  note says to confirm there.
- **IPTU 2026:** two Legisweb notes that mirror Prefeitura releases, read on 2026-11-24 (robots.txt allows all,
  `Crawl-delay: 10`; the two pages were read 11 s apart):
  <https://www.legisweb.com.br/noticia/?id=32497> (2026-02-03: 10% cash discount kept, due 20 March, up to ten
  instalments, about 990 thousand taxable units) and <https://www.legisweb.com.br/noticia/?id=32939> (2026-03-18:
  instalments March to December on day 20; DAM at partner banks, cash machines or internet banking, PIX or automatic
  debit, first debit on 27 March). Marked `secondary_source: true`; facts only, the notes' text is not copied.
- **Dates:** the data is of 2026 only; from 2027-01-01 (Curitiba time) the answer says `expired: true`. No network
  call, no error of its own.

### `city_calendar`: school calendars 2026 (bundled, since 0.34.0)

- **Source:** the Secretaria Municipal da Educação's page "Calendários do ano letivo 2026"
  (<https://educacao.curitiba.pr.gov.br/evento/calendarios-do-ano-letivo-2026/18401/4180>, read in its robots.txt
  Visit-time for v0.33) links three one-page PDFs, each signed "Curitiba, 30 de outubro de 2025":

  | Unit | PDF | sha256 |
  |---|---|---|
  | `escolas` ("Calendário 2026_ESCOLAS") | <https://mid-educacao.curitiba.pr.gov.br/2025/12/pdf/00522557.pdf> | `dd08e4ac591ef2ac96908c9a9fbcff4b99d042fa3c316b680846e7b348ecfe05` |
  | `cmeis` ("Calendário 2026_CMEIs") | <https://mid-educacao.curitiba.pr.gov.br/2025/12/pdf/00522558.pdf> | `1402ddb5c0cb5250c0ea1aa285fb144a2fd7d6a058f9638574a10322bd906e79` |
  | `cmaees` ("Calendário 2026_CMAEEs") | <https://mid-educacao.curitiba.pr.gov.br/2025/12/pdf/00522559.pdf> | `3641c77ea7b678a58c164a1fde340c92e903f54a4f856cf08cfb0571692f478e` |

  The CMAEE file is byte-identical to `.../2026/1/pdf/00522625.pdf`, linked from the same host.
- **How and when:** the owner approved this on 2026-11-24. The owner's assistant downloaded the three PDFs once on
  2026-11-25, 02:16–02:18 UTC (2026-11-24 in Curitiba: `checked_at` is that date), with an honest User-Agent; `mid-educacao.curitiba.pr.gov.br` has no robots.txt
  ([robots.txt findings](#robotstxt-findings)). The PDFs are not committed. `scripts/extract-school-calendar.py`
  (dev only, Python with pdfplumber, not in the package) reads them locally and writes
  `src/tools/schoolCalendarData.ts`: only the dates, holiday names, counts, URL and sha256 (facts of an official act).
- **What the PDF says and how it is read:** the meaning is in cell colours and drawn shapes. The script matches each
  cell fill to a legend swatch of the same PDF and each shape (triangle, diamond, circle, hexagon) to the legend shape
  of the same geometry, and stops on anything unmatched. One exception, reported in its output: the escolas PDF
  paints its "Conselho de Classe Anos Iniciais e Anos Finais" cells in a 50% tint of that legend swatch; a colour is
  accepted as a tint only when it is the tint of exactly one swatch. No cell carries the "Sábado de Integração com as
  Famílias" fill in any of the three PDFs, so no such Saturday is listed. The "Semana de Estudos Pedagógicos" diamond
  marks two single days (2026-02-21 and 2026-08-01), not a week. The printed holiday lists also name
  2026-03-29 (Aniversário de Curitiba, a Sunday), which has no red cell, so it is not a period.
- **School days:** the rule is not printed; it is fitted to the counts. A day with the triangle (início /
  encerramento com crianças e estudantes) is a school day; otherwise Monday to Friday is a school day unless its fill
  is férias, recesso, recessos (feriados), feriados, início/encerramento com professores or Dia do Professor; a
  Saturday is a school day only with the Sábado de Integração or Avaliação dos Parâmetros fill. The script fails
  unless the rule gives each month's printed "Letivos" and the printed total (199) for all three PDFs, and
  `test/cityCalendar.test.ts` checks the bundled copy the same way.
- **Dates:** 2026 only; from 2027-01-01 (Curitiba time) the answer says `expired: true`. No network call.

### `sus_medicines`: Farmácia Curitibana medicine list (bundled, since 0.97.0)

No network. Facts (name, strength, form, condition) copied by hand into `src/sources/farmaciaCuritibana.ts` from one PDF.
No terms of use or licence was found for it, so ADR 0001 applies: facts only, the SMS cited, none of the PDF's prose or
front matter copied (the front matter names municipal staff).

- **Source.** `https://mid.curitiba.pr.gov.br/2026/00464535.pdf`: a 2026 document of the Secretaria Municipal da Saúde
  (SMS), Departamento de Atenção Primária, Coordenação de Enfermagem; 17 pages, PDFium, `Last-Modified` 2026-06-03,
  1,873,085 bytes. Its Anexo 3 ("Lista de Medicamentos Padronizados na Farmácia Curitibana") is pages 8 to 13. **Those
  pages are images of an older leaflet**, "Orientação à população: Medicamentos fornecidos pela Secretaria Municipal da
  Saúde de Curitiba", each stamped "v.4 - 28.02.2024". So the list's own version and date are **v.4 and 2024-02-28**
  (`LIST_VERSION`, `LIST_DATE`), not 2026: the 2026 document only reproduces it. The tool says so, and its note warns
  that the list may be outdated once more than 365 days have passed since that date (it already does today).
- **Requests** (by hand with curl, never by the server), User-Agent `curitibai-mcp/0.94 (+https://github.com/Bossmann007/curitibai)`,
  2026-12-09: `https://mid.curitiba.pr.gov.br/robots.txt` at 02:59:54 UTC, 404 (IIS HTML page), so no rule applies
  (RFC 9309, 2.3.1.3); then the PDF at 02:59:58 UTC, 200, `application/pdf`. Two requests in all, 4 s apart (the
  project's own rule is 5 s: noted, one request per host call otherwise). The host was not contacted again; the
  transcription checks below used the local copy. `saude.curitiba.pr.gov.br` (the 2024 copy of the list) is not used:
  its robots.txt is unreadable (a redirect to an HTML 404 page).
- **Transcription (owner decision 3: by hand, with a second check).** The Anexo 3 list pages are images of about 520 by
  745 pixels (page 8 is the leaflet's introduction, pages 9 to 13 the list under the heading "FARMÁCIA CURITIBANA").
  1. A first reader wrote one verbatim line per bullet, in printed order, from the images extracted from the PDF.
  2. A second reader, a fresh subagent that had not seen the first list, the count or any item, transcribed the same
     five pages again from 2x upscales of the same images, with no network access.
  3. The two lists were compared line by line, as exact strings (digits, units, commas, accents, spacing).
  4. Each difference was settled by zooming into the page image.
  5. A fixed rule then split every line into `name`, `strength`, `form` and `condition` (see the header of
     `src/sources/farmaciaCuritibana.ts`); a test pins the hard cases.
- **Result.** **128 items** (26, 28, 26, 29 and 19 on pages 9 to 13). **1 mismatch** in 128 lines: the first reader
  left out "comprimido" of "Piridoxina, cloridrato 40mg"; the page image shows it. The 127 other lines were identical.
  No character was flagged as unreadable by either reader. The independent verifier, reading all five pages a third time, found one more
  difference that both readers had missed: "Insulina NPH" prints "distribuida" without its accent; the list now keeps it as printed. Both readers used the same low-resolution images, so a shared misreading
  would not show in the comparison: a third check against the page images is part of the pull request's independent
  verification. **The SPEC's 136 to 137 items** (a figure from city news, not read here) **are not reproduced**: this
  list has 128 lines, and no printed line was skipped (counts per page agree between the two readers). Not verified: what the news figure counts.
- **What is kept.** Printed order; the text as printed (`40mg/mL` and `40 mg/ mL` are both as the page shows them); a
  `condition` is the last parenthesis of the line without its parentheses (null when none); a part the line does not
  print is null (for example the form of "Benzilpenicilina"). Not kept: the introduction text, the front matter, the
  rest of the 17 pages (Anexo 1 and 4 and the pages that are not a medicine list for the public).
- **One strength to check on the page.** "Medroxiprogesterona (acetato) + estradiol (cipionato)" prints "25 mg + 0,5 mg" (zoomed
  on the page image, 2026-12-09). It is kept as printed; it was not compared with the product's registration (not verified).
- **Not known.** Whether the SMS has published a newer list than v.4 of 2024-02-28.

### `city_service_guide`: guides and official links for services that need a login (bundled, since 0.28.0)

The steps are written by this project and bundled in `src/tools/guideData.ts`. The server makes no request:
it reads only the user's Carta copy (`carta-servicos.json`, as `city_services_search` does). Links, consent design and
the host allowlist: [docs/tools.md](tools.md#city_service_guide-consent-and-links) and
[ADR 0010](adr/0010-service-guides-consent-at-every-step.md). Since 0.37.0 a guide generated for any Carta service
(`carta_id`) uses fixed steps written by this project and quotes the user's copy, cleaned; no new host and no request
([ADR 0012](adr/0012-generated-carta-guides.md)).

What was requested by hand on 2026-11-24 (curl, User-Agent `curitibai-dev-check`, from the developer's machine, to
write and check the steps; a few requests per host, never by the server):

- `dig` (A records) for `www`, `servicos`, `ecidadao`, `saudeja`, `156`, `central156`, `agendaonline`, `educacao`,
  `www.urbs` and `urbs` under `curitiba.pr.gov.br`, plus `www.detran.pr.gov.br`, `detran.pr.gov.br` and
  `www.gov.br`; `cidadao`, `e-cidadao`, `agenda`, `iptu` and `cartao.urbs` under `curitiba.pr.gov.br` do not
  resolve. `dig NS curitiba.pr.gov.br`: the zone has its own name servers.
- `GET /` (status only) on each host that resolved: `www.curitiba.pr.gov.br` 403, `www.urbs` and `urbs` 403,
  `servicos.curitiba.pr.gov.br` 200 (one probe of `/`; that host's robots.txt is recorded as `Disallow: /` and it is
  still never contacted by the server or used for content), `ecidadao` 302 to `/login` (which redirects to
  `autenticacao-ecidadao.curitiba.pr.gov.br`; `/` there answered 200), `saudeja`, `156`, `agendaonline`, `educacao`
  and `www.detran.pr.gov.br` 200, `detran.pr.gov.br` 302 to `www.detran.pr.gov.br`, `www.gov.br` 301 to `/pt-br`,
  `central156` no answer.
- The page title of `saudeja`, `156`, `agendaonline` and `educacao`, and the menu links of `educacao` ("Cadastro
  Online" points to `cadastro-online.curitiba.pr.gov.br`, which answered 403). `robots.txt` of `saudeja`, `156`,
  `agendaonline` and `educacao`: status 200 only, not read; `ecidadao`: 404.
- `156.curitiba.pr.gov.br/Solicitacao/Abra-sua-solicitacao-servico-informacao-na-prefeitura-de-curitiba` and
  `www.agendamento.detran.pr.gov.br/detran-agendamento/portal`: status 200.
- Read once with a page fetcher: the home pages of `156` (e-Cidadão login, "Abrir Pedido"), `saudeja` (e-Cidadão login
  with "CPF ou número do cartão SUS" and password), `agendaonline` (a script page; its services were not visible) and
  `www.detran.pr.gov.br` (links to `www.agendamento.detran.pr.gov.br`). The Autorização Digital news page and
  `www.urbs.curitiba.pr.gov.br` answered 403 and were not read.

Not verified: which services the Agenda Online schedules; which Educação menu item is the creche-vacancy registration;
what the URBS site offers for the Cartão Transporte; the Autorização Digital page's text (date and summary from the
owner's brief). The guides say so or send the citizen to the official service page.

Lê Digital and EstaR guides (since 0.38.0, written 2026-11-25): the official pages were found by web search only
(the search engine's index, not a request from this project); `www.curitiba.pr.gov.br` was not requested, and one
`curl` status probe of `https://www.urbs.curitiba.pr.gov.br/EstaR` (browser User-Agent) answered 403, as the URBS
site does to non-browser clients. Nothing was read from either site, so each guide's `note` says which page was not
read and falls back to the Carta step and the Central 156. Used:

- `https://www.urbs.curitiba.pr.gov.br/EstaR`: indexed with the title "Est@R - URBS"; the index summary names the
  credentialed apps and sales points. Linked in the EstaR guide (step 3).
- `https://www.curitiba.pr.gov.br/noticias/curitiba-app-ganha-nova-interface-para-facilitar-acesso-aos-servicos-da-prefeitura/85129`
  (2026-09-23): already cited in [docs/tools.md](tools.md#compared-with-the-curitiba-app) for Curitiba Lê Digital
  ("plataforma gratuita acessada pelo aplicativo", more than 200 books), read in a browser on 2026-11-23. Linked in the
  Lê Digital guide (step 3).
- Index summaries of the Prefeitura's EstaR news pages (`/noticias/estar-eletronico-esclareca-suas-duvidas/57271`,
  `/noticias/motorista-que-estacionar-sem-ativar-creditos-do-estar-sera-multado/57220`) and Lê Digital news
  (`/noticias/aplicativo-da-acesso-gratuito-a-200-livros-da-literatura-universal/56086`,
  `/noticias/novas-obras-de-autores-curitibanos-estao-disponiveis-no-curitiba-le-digital/75493`): buy credits in a
  URBS-credentialed app or at a sales point, activate with plate, place and time; Lê Digital is inside the Curitiba
  App, free, with a registration and a download. Not linked. Prices, fines, hours and time limits in those summaries
  are from 2020 and 2021 and disagree, so the guides state no number and point to the street signs and the URBS page.
- Curitiba App store seller (since 0.38.1, web search on 2026-11-25, pages not read): the App Store listing
  `https://apps.apple.com/br/app/curitiba-app/id1447887852` names "Prefeitura Municipal de Curitiba" as seller in the
  index summary; for Android, no Google Play page was in the results, and the third-party tracker
  `https://appgoblin.info/apps/br.org.curitiba.ici.appcuritiba` names the same publisher for package
  `br.org.curitiba.ici.appcuritiba`. The Lê Digital guide (step 4) asks the citizen to check the seller in the store;
  no store link is given.

<a id="procec-guides-alvaras-e-licencas"></a>

PROCEC guides of Alvarás e Licenças (9 guides for 12 Carta services, written 2026-12-09), asked by the
owner for services of that category reached only by the generated guide. Source: the Prefeitura's PROCEC
(`https://procec.curitiba.pr.gov.br/`, robots.txt 404), requested by hand on 2026-12-09 with curl, about one request a
second, with a browser User-Agent; one GET and one POST repeated with curl's default User-Agent got the same answers.
`/Home/Index/<code>` selects a subject; its public detail, shown before login, comes from the page's own requests
`/Home/AssuntoPorCodigo` and `POST /Home/InformacaoAssunto`; subject lists from `POST /Home/Temas` and `/Home/Assuntos`.
The server never contacts PROCEC. Screens after the e-Cidadão login were not seen. Each guide summarizes, in this
project's own words, the documents and rules its subject's detail lists; fee amounts are not given.

| Guide | PROCEC codes | Carta mapping |
|---|---|---|
| `alvara_pj`, `alvara_autonomo` | 6968, 6970 | Carta link carries the code |
| `taxas_alvara` | 6828 (cancelamento), 6829 (restituição) | Two Carta services; links carry the codes |
| `calcada` | 6598 (calçada), 6599 (guia rebaixada) | By name (Carta link: PROCEC home) |
| `mesas_cadeiras` | 6664, 6674 (renovação) | By name; the Plano Massa service (7565, no detail) keeps the generated guide |
| `remanso` | 6662 | By name |
| `bloqueio_parcial` | 6996 | By name (no Carta online link) |
| `guarita` | 7627, 7628 (renovação) | Renewal: link carries 7628; first licence: by name |
| `comercio_ambulante` | 6745 | Authorization: link carries 6745; the licence service: by name |

Read but deferred by the 400-line pull request limit (CONTRIBUTING.md): valet 6667, tapume 6665, arte urbana 7497 and
the seven street vendor changes. Not written: services on `servicodigital.curitiba.pr.gov.br`
(robots.txt `Disallow: /`), `cadastrosincronizado` or `cnd-cidadao` (403 to non-browser clients, not worked around) and
`alvarafuncionamento` (a script page, steps not readable); ETR legal representation and fuel station prior consultation
(no documents in their detail); food truck (6600) and Plano Massa (7565), no detail returned; URBS opinions, Certidão
IAT and Equipamentos Comerciais (not read); services and section pages with no online link.

<a id="procec-guides-alvaras-second-batch"></a>

Alvarás e Licenças guides, second batch (`distrito_midia`, `alvara_publicidade`, `laudos_alvara`, `quadro_socios`,
`recuo_frontal`, `protetor_passeio`; written 2026-12-10). Ported from the closed pull request 176 into
`guides/guides.json` (file-only guides, [ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)): no stub in the
package. The PROCEC detail of subjects 7646 and 7645 (`distrito_midia`), 7059, 6888, 6668 and 6666 was requested again
on 2026-12-10 the way the first batch was (`GET /Home/AssuntoPorCodigo`, `POST /Home/InformacaoAssunto` with the
subject's id, about one request a second, a browser User-Agent, no login) and every fact of the guides checked against
it; the home page of `https://cpp.curitiba.pr.gov.br/` (the SMU's Portal do Requerente) was read the same way for
`alvara_publicidade`: the letreiro exemption of Portaria 01/2026 as the page states it, the e-Cidadão login and the
contact e-mail (the portaria and Decreto 976/2024 were not read). `robots.txt`: PROCEC 404, CPP a 302 to its own 404
page. The server never contacts these hosts. Which Carta service each guide takes comes from pull request 176's reading
of a local Carta copy and was not checked again: `distrito_midia` the anúncio and letreiro services (links carry 7646
and 7645) and the umbrella "Alvará de Publicidade - Distrito de Mídia" (by name); `alvara_publicidade` "Alvará de
Publicidade" (not for "distrito" or "midia"); `laudos_alvara` 7059; `quadro_socios` 6888; `recuo_frontal` and
`protetor_passeio` by name.

Not ported: `eventos` (PROCEC 7338, 7341): pull request 176 said the Carta link of "Alvará Comercial - Temporário
(Eventos)" points to 7794, another service, and left its mapping to the operator; with no Carta copy, it has no source here.

<a id="alvaras-guides-third-batch"></a>

Alvarás e Licenças guides, third batch (`certidao_iat`, `ambulante_ponto`, `ambulante_pessoas`, `valet_tapume`,
`smsan_equipamentos`; written 2026-12-11). File-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value.
Source: the public detail of 16 PROCEC subjects, read by hand with curl between 03:26 and 03:34 (-03), about one request
a second, User-Agent `curitibai-research`: `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>`, then `POST
/Home/InformacaoAssunto` with the `idAssuntoTema` it returns (no login, no form, no protocol, no personal data), and
`GET /Home/Index/<code>` for each linked code and for 7497 (all 200). PROCEC `robots.txt` answered 404. The server never contacts
PROCEC. Nothing from `servicos.curitiba.pr.gov.br`, `autenticacao-ecidadao`, `servicodigital` or
`www.curitiba.pr.gov.br` was read (its `robots.txt` and one page, asked once each later the same morning, answered 403 Access Denied;
the `cadastrosincronizado` and `cnd-cidadao` `robots.txt`, asked once each, answered 403). Each guide says what its
subject says, in this project's own words; no fee amount is given, only the decree each page cites. No page of a
channel of Saúde is linked.

| Guide | PROCEC codes | Carta mapping |
|---|---|---|
| `certidao_iat` | 6663 | By name. The Carta link is `Home/Protocolos#collapse_31`; 31 is the `idAssuntoTema` of 6663, which is noted here, not relied on |
| `ambulante_ponto` | 6751 (desistência), 6752 (afastamento), 6748 (transferência de local), 6750 (troca de ponto) | The Carta e-Cidadão links carry `param=52\|\|<code>` |
| `ambulante_pessoas` | 6747 (preposto), 7468 (autorizado provisório), 6749 (transferência da autorização) | Same |
| `valet_tapume` | 6667, 6665 | By name (Carta link: the PROCEC protocols page) |
| `smsan_equipamentos` | 7545 (permissão de uso), 7808 (espaço público) | Links carry `param=59\|\|<code>` |

Also read and not used: 7796, 7795 and 7793 (defesa prévia, recurso and revogação, Equipamentos Comerciais) and 7497
(arte urbana). The tema and subject lists came from `POST /Home/Secretarias` (a first try with no body answered 411, then
an empty body answered 200), `POST /Home/Temas` (`idSecretaria=2`) and `POST /Home/Assuntos` for themes 8, 9, 10, 17,
24, 27, 29, 30, 34, 35, 36, 48, 52, 53, 78, 79, 115 and 31 (a probe: it is "Projeto Contratado", not the IAT
subject). `AssuntoPorCodigo` for 6600 (food truck) and 7565 (Plano Massa) returned an empty body.

Facts and limits: the ambulante subjects ask the request to be made with the interested person's own login and give the
CPCA, the 60-year and 12-month rule of the autorizado provisório, the death-only rule of the transferência (Lei Municipal
6407/1983, art. 3º, § 5º) and the referral to the Instituto Municipal de Turismo (3250-7741) for artesanato and to the
SMSAN (3350-3800) for feiras livres. The model of the declaration of 6750 (a PDF), the Escola Virtual course of 6747 and
7468, the Portaria 11/2020 declaration of 6665 and the Decreto 729/2024 of 7808 are not linked: none was read. The two
subjects that mention the food-handling course name only the certificate as a document and no Saúde channel. Valet: the
page cites Decreto 2116/2021 for the fee and says an occasional request goes in at least 30 days ahead; the IAT
certificate cites Tabela X of Decreto 1725/2020. `smsan_equipamentos` has `notFor: ["evento", "eventos"]`, so "Eventos e Uso
do Espaço Público" (2089) keeps the generated guide.

Routing, from the local Carta copy captured 2026-12-09 (`captured` in the file; no request), all 769 titles before (main b168bce) and after: 12
titles change, all from the generated guide: 960 (`certidao_iat`); 1948, 1950, 1956, 1957 (`ambulante_ponto`); 1951,
1953, 1955 (`ambulante_pessoas`); 340, 357 (`valet_tapume`); 2059, 2061 (`smsan_equipamentos`).

Left generated, with the reason:

- 2056, 2057, 2060 (defesa prévia, recurso, revogação; 7796, 7795, 7793): each detail is one sentence that repeats the
  title and lists no document, the reason the second PROCEC batch gave for `ligacao_pluvial` (7041).
- 921 (Licença - Arte Urbana, 7497): source conflict. The Carta text says "imóvel público ou privado"; the subject is for
  "imóvel privado".
- 199 (Consulta Prévia de Viabilidade) and 754 (Débitos de Profissionais Autônomos - Consulta): their online hosts
  (`cadastrosincronizado`, `cnd-cidadao`) and `www.curitiba.pr.gov.br` answer 403 to this client, `robots.txt`
  included; not worked around. One web search listed `mid.curitiba.pr.gov.br` PDFs for the CPV, none read: 199 is the
  first candidate for the next batch.
- 382 (food truck): its Carta link carries theme 9 and code 6600; 6600 returned no detail and is not in the theme 9
  subject list, so there is no source. Whether it belongs to a Saúde batch is for the operator to say. 2202 (Plano
  Massa): 7565 returned no detail.
- 2055, 1947, 193, 1012, 139, 216, 2167, 2200, 2330, 2544, 2083: section, enforcement or other pages with no online
  link; not read.
- 171, 212, 706, 707: Serviço Digital (`robots.txt` `Disallow: /`, as recorded by earlier batches; not asked today), not
  read. 213, 361, 126 and the Alvará Comercial
  family (1628, 363, 344, 282, 353, 695, 945): not examined in this batch (400-line limit); the second PROCEC batch
  already noted that 361's link points to 7794 and that 213's detail lists no documents (not read again).

<a id="procec-guides-imovel-e-construcao"></a>

PROCEC guides of Imóvel e Construção (12 guides for 15 Carta services, 14 of that category, written 2026-12-10), asked
by the owner for services of that category reached only by the generated guide. Same source and method as above
(`/Home/AssuntoPorCodigo`, `POST /Home/InformacaoAssunto`, `POST /Home/Temas` and `/Home/Assuntos`, all read-only;
curl, browser User-Agent, about one request a second; one GET and one POST repeated with curl's default User-Agent got
the same answers; robots.txt 404). The PROCEC index HTML shows the e-Cidadão and ISS-Curitiba logins and "Meus
Protocolos". The cerca energizada guide also read the three COSEDI forms its subject links
(`mid.curitiba.pr.gov.br/2026/00464389.pdf`, `00464390.pdf`, `00464394.pdf`), and `correcao_cadastro` the two tables
`mid.curitiba.pr.gov.br/2022/00335160.pdf` and `00335161.pdf`; none is linked by the guides. The subjects of
`correcao_cadastro`, `guia_amarela_drenagem` and `copia_drenagem` list no documents, so those guides say so and ask
for none.

| Guide | PROCEC codes | Carta mapping |
|---|---|---|
| `correcao_cadastro`, `indicacao_fiscal`, `cerca_energizada`, `copia_drenagem`, `guia_amarela_drenagem`, `parecer_smu`, `itbi_volta_centro`, `capc_intervencao` | 7203, 7221, 6929, 6963, 6819, 7307, 7764, 7575 | Carta link carries the code |
| `recurso_cmu` | 7531 (CIL), 7532 (CPV) | By name (Carta links: the PROCEC theme page) |
| `canalizacao` | 7040 | Link carries 7040; "Licença para Canalização de Valas e Córregos" (Obras e Urbanismo): by name |
| `cosedi_autuacao` | 7789 (defesa prévia), 7790 (recurso) | Defesa prévia: link carries 7789 |
| `capc_publicidade` | 7533 | "CAPC - CIL Publicidade": link carries 7533; "Análise de Publicidade": by name |

Not written: alvará de obra and demolição, CVCO, Certidão de Demolição or Aprovação de Projeto, pranchas, lote,
loteamento, CIC properties, potencial construtivo and Prancha Certa (`servicodigital.curitiba.pr.gov.br`, robots.txt
`Disallow: /`); Consulta Informativa de Lote (`guiaamarela.curitiba.pr.gov.br` answered 403, not worked around);
Prancha Autenticada (`geocuritiba.ippuc.org.br`, not an allowed host); SIMA, potencial construtivo DAM and Agenda Online
plantão (not read); ligação de águas pluviais 7041 (a one-sentence detail) and drainage project analysis (its detail,
7202, only points to a `www.curitiba.pr.gov.br` page, which answers 403; its Carta link points to 7309, substituição);
"Dúvidas Frequentes sobre Incentivos para Imóveis Protegidos" (its link points to 7576, potential calculation);
"Cancelamento de Projeto Aprovado" (Carta link: the PROCEC home; not looked up further); "ISS - Informações para
Regularização do ISS de Obras" (its link points to 7763, ISS reduction of De Volta ao Centro) and "Cosedi - Fiscalização"
(its link points to 7790, recurso): title and code disagree; usucapião 7010 (restricted to the registry offices);
impugnação Reurb 7478 (no answer); compromisso de arruamento 7779, recolhimento 10% 7640, events 7340, 7343, 7539, 7677
and subvenção 7775, 7776 (developer, business or event services, left for a later pull request; CAPC CPV 7534, potencial
7576 and autônomos 7765 were written afterwards, see the [second batch](#procec-guides-imovel-second-batch)); section
pages with no online link. The two "IPTU - De Volta ao Centro" services (7762, 7761)
already route to the `iptu` guide, which is about paying the IPTU, not this exemption; left as is and reported.

<a id="procec-guides-imovel-second-batch"></a>

PROCEC guides of Imóvel e Construção, second batch (`iss_autonomos_volta_centro`, `capc_cpv`, `capc_potencial`; written
2026-12-10). Ported from the closed pull request 179 into `guides/guides.json` (file-only guides,
[ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)): no stub in the package. The PROCEC detail of subjects
7765, 7534 and 7576 was requested again on 2026-12-10 (`GET /Home/AssuntoPorCodigo?codigoAssunto=<code>`, then
`POST /Home/InformacaoAssunto` with the `idAssuntoTema` that answer returns, no login, about one request a second, a
browser User-Agent) and every fact of the guides checked against it; `GET /Home/Index/<code>` answered 200 for the three
links, and the index HTML shows "e-Cidadão", "ISS-Curitiba" and "Meus Protocolos". `robots.txt`: PROCEC 404. The server
never contacts the host. None of the three subjects names a fee, so no guide has a payment step. 7765 lists no
documents, only who may ask, so its guide says so and asks for none; the "atendimento preferencial" item of 7534 and
7576 is not a document and is left out. The "Saiba mais" link of 7576 (`www.curitiba.pr.gov.br`) was not fetched.

Which Carta service each guide takes comes from pull request 179's reading of a local Carta copy and was not checked
again: `iss_autonomos_volta_centro` "Atendimento Sobre Isenção de Autônomos - De Volta ao Centro", `capc_cpv` "Patrimônio
Cultural CAPC - Consulta Prévia para Uso Comercial em Imóvel Protegido CPV" and `capc_potencial` "Patrimônio Cultural CAPC
- Cálculo de Potencial Construtivo para Imóvel Protegido" (by name; "Dúvidas Frequentes sobre Incentivos para Imóveis
Protegidos", whose link points to 7576, keeps the generated guide). Package routing is untouched, so the assertions of
pull request 170 about these titles still hold.

Not ported: `ligacao_pluvial` (7041). Pull request 170 skipped it as a one-sentence detail, and its final head already
had the "no documents" form, so pull request 179's reason for reversing the skip (the form came later) does not hold.
Read again on 2026-12-10, the detail is still one sentence ("Direcionar as águas da chuva do seu terreno para galeria de
águas pluviais"), with no condition or document; the skip stands until the owner decides otherwise.

Cartão Transporte guide: balance, blocking, QR code (`cartao_transporte`, written 2026-12-09; backlog item
4 of issue 128). Every URL below was requested once with `curl` (browser User-Agent) on 2026-12-09, or found by web
search (the search engine's index) when the request was refused:

- `https://sbe.curitiba.pr.gov.br/sbe-web/` (balance step): 200 after a redirect to `/sbe-web/login/login.html`, title
  "SBE | Sistema de Bilhetagem Eletrônica URBS". Read: login by CPF and password, a sign-up link and password recovery;
  credits expire one year after purchase (Lei municipal 12.957/2008, art. 26, §3); an internet purchase is released up to
  72 hours after payment; credits must be loaded at a validator within 60 days. The balance screen is behind the login
  and was not seen, so the guide says only that the SBE is where to look.
- `https://www.urbs.curitiba.pr.gov.br/portal/cartao-transporte/` (step 3, where blocking and QR are looked for): 403 to
  `curl`, as the URBS site does to non-browser clients; not read. Found by web search with the title "Cartão Transporte -
  URBS". The older form `/utilidades/cartao-transporte` was also indexed; the `/portal/` form is the one linked.
- `https://www.curitiba.pr.gov.br/noticias/curitiba-app-traz-inovacoes-na-area-do-transporte-e-facilita-vida-dos-passageiros/82605`
  (QR step): 403 to `curl`; not read. The index summary says the Curitiba App shows line timetables, suggests routes and
  tops up transport credits; it says nothing about a QR code or a digital ticket.
- `https://servicos.curitiba.pr.gov.br/perguntas-frequentes-cartao-transporte/1299` (the Prefeitura's service guide, FAQ
  for the Cartão Transporte; not linked): 200, but a script page with no text in the HTML; its data come from an API
  that needs an authentication handshake, which this project did not call. Its index summaries (web search) say: balance
  and latest credits on the URBS site and in the Curitiba 156 app for a card registered in the SBE with a CPF; a lost
  or stolen card is blocked by phone 156, in the app or in person at a URBS service point with a photo ID; an anonymous
  (avulso) card cannot be blocked; a replacement card has a fee.

Not verified, and so not promised by the guide: the balance screen, the blocking channels today, any fee, deadline or
refund (the search summaries disagree: 48 hours against 5 business days, and some are years old), and whether the
Cartão Transporte or the Curitiba App has a QR code or digital ticket for boarding: no official page read or found says
so. The guide's `note` says all of this and `checked_at` is 2026-12-09 with the web-search licence note.

ItiBus guide (`itibus`, since 0.120.0, written 2026-12-09; [ADR 0015](adr/0015-realtime-buses-guide-to-itibus.md)): from
the owner's research of 2026-12-08 (issues 119, 120 and 121 of this repository). This project requested none of these
pages, and the URBS site refuses non-browser clients, so the guide's `note` says the ItiBus page was not read here.
Used:

- `https://www.urbs.curitiba.pr.gov.br/itibus`: the official page. No-login source: a direct browser check on 2026-12-09
  (not by this server, which gets 403 from curl): it loads as "URBS - ItiBus 5" with a map, no password field and the
  Urbs.Onibus.js scripts. Not checked: whether buses render on the map. Undocumented, no licence or terms found. Linked in
  the guide (step 2), for the citizen to open.
- The URBS WebService documentation of 2024-11-26
  (`https://dadosabertos.c3sl.ufpr.br/curitiba/TransporteColetivo/2024-11-26_Documenta%c3%a7%c3%a3o_WEB-SERVICE_%e2%80%93_TRANSPORTE_COLETIVO_DE_CURITIBA.pdf`):
  vehicles report their position every 2 minutes (one source). The guide gives that figure as the document's, not as
  ItiBus's refresh rate; the documentation states no rate limit, and its login is personal and non-transferable.
- `https://www.tabnews.com.br/nigro/fiz-um-mapa-com-localizacoes-dos-onibus-de-curitiba-durante-uma-tarde` (2024-10-02):
  a third-party post, cited only as a reader's pointer to the URBS `/mobile/itibus` URL, not checked. The post does not
  say whether that page needs a login and describes its author's own socket.io server; no refresh figure is taken from
  it. Not used in the guide's text.

LEGISLADOC and Ipardes guides (`legisladoc` and `ipardes`, since 0.127.0, written 2026-12-09; [ADR 0010](adr/0010-service-guides-consent-at-every-step.md), amended). No network call is added. Read once each on 2026-12-09 between 22:04 and 22:09 UTC with curl, User-Agent `curitibai-research`, at least 3 s apart:

- `https://dadosabertos.curitiba.pr.gov.br/conjuntodado/detalhe?chave=4291e3f2-93e7-4921-8d19-618b469c798e`: first request HTTP 500 (empty body), the retry 8 s later 200, 1,024,452 bytes. "Sistema Municipal de Legislação - LEGISLADOC", Secretaria do Governo Municipal (SGM), daily update, last update 09/12/2026 00:10:00, access and use text, a `.CSV` of acts listed as 1,35 GB (2026-12-09), an `ORGAO` and a `SITUACAO_ACAO` file and a data dictionary (`.xlsx`); the file links are on `mid-dadosabertos` and were not followed. The preview shows an act's text with people's names, so there is no data tool and no fixture. The page names no licence; the portal's footer says CC BY 4.0 (as recorded above for the catalogue) and `/informacoes/regrasutilizacao/5` (200) lists the conditions.
- `https://www.ipardes.pr.gov.br/Pagina/Perguntas-Frequentes` (200): the menu path Estatísticas to Caderno Estatístico Municipal, Perfil dos Municípios, Perfil das Regiões; the BDE steps (tema, variável, município and years, download); and the citation rule (public and free if the source is cited, with the original source, the site address and the day of the query). The guide paraphrases it. `https://www.ipardes.pr.gov.br/Pagina/Base-de-Dados-do-Estado` (200): 399 municípios, series from 1997, sources IBGE, state secretariats and ministries. `.../Pagina/Caderno-Estatistico-Municipal` and `.../Pagina/Perfil-dos-Municipios` (200): only a title and menus in the text read.
- The Merenda escolar menus page of the Secretaria Municipal da Educação was not requested: its robots.txt allows visits only 02:00 to 06:00 UTC and the run was at 22:04 UTC. No guide for it.

ISS guide (`iss`, written 2026-12-09; backlog item 11 of issue 128). Read with `curl` on 2026-12-09 (the
server never contacts these hosts):

- `https://mid.curitiba.pr.gov.br/2025/00461106.pdf` ("Guia rápido - Aba Emissão de DAM's 2025", Secretaria Municipal de
  Planejamento, Finanças e Orçamento): the DAM types (normal, NFS-e, NFS-e retenção na fonte, estimativa, avulso) and the
  fields each asks (ano do exercício, mês, data de vencimento or de pagamento). Linked in the guide (step 2). No PIX in it.
- `https://mid.curitiba.pr.gov.br/2025/00461932.pdf` (NFS-e Nacional manual) and `.../00460862.pdf` (NFS-e manual):
  the ISS of the NFS-e is paid by the DAM NFS-e from ISS Curitiba, tab "Emissão DAM's"; the address
  `https://isscuritiba.curitiba.pr.gov.br/iss/default.aspx` and the e-mail for ISS Curitiba questions. No PIX in them.
- `https://isscuritiba.curitiba.pr.gov.br/iss/default.aspx`: HTTP 200, the system's own login page (usuário and senha).
  Linked in the guide (step 3). Not logged into.
- `https://mid.curitiba.pr.gov.br/2025/00461108.pdf` (cadastro guide): "Novo Usuário" asks the Inscrição Municipal and the
  CNPJ or CPF; the user and password are the system's own, not e-Cidadão.
- PIX: the only mention found is the Curitiba App's App Store release notes ("Pagamento da guia de recolhimento do ISS
  via PIX!", 2024; in the two extracts the line sits under version 3.1.35 (2024-06-28) and under 3.1.34 (2024-05-13), so
  its version is not settled), fetched as `https://apps.apple.com/ar/app/curitiba-app/id1447887852?l=en-GB`. It is a store page,
  about the app, and says nothing about the DAM of ISS Curitiba; not linked (host not on the allowlist), not checked in
  the app. No Prefeitura PDF read for this guide has the word PIX (`mid.curitiba.pr.gov.br/2025/` 00461105, 00461106, 00461108, 00460862, 00461111, 00461932; `/2024/00438999`; `/2023/00414861`; `/2021/00324832`).
- Not read: the pages on `www.curitiba.pr.gov.br` (Carta ISS pages /313, /601, /621, /711, the ISS fixo news 81715) answer
  403 to non-browser clients; `servicos.curitiba.pr.gov.br` answers 200 with an empty script shell for any path;
  `damissfixo.curitiba.pr.gov.br` (http only) did not connect. The guide therefore does not link them and does not cover
  ISS fixo.

Emprega Curitiba and Frequência escolar guides (`emprega_curitiba` and `frequencia_escolar`, written
2026-12-09; issue 128, backlog items 7 and 8). The server never contacts these hosts. Read on 2026-12-09 with a plain
HTTP client:

- `https://emprega.curitiba.pr.gov.br/` (200): page title "Emprega Curitiba - Prefeitura Municipal de Prefeitura" and
  description "Confira as vagas de emprego abertas ... Candidate-se online"; the page runs in the browser (a vendor
  portal on the Prefeitura's domain), so only its script text was read: the intro ("Curitiba conecta você ao emprego",
  Secretaria Municipal de Desenvolvimento Econômico e Inovação), a "Candidatar-se" button and cards of in-person
  programs. The card of the Sine Municipal says it offers job and vocational-course listings, referral to interviews and
  to partner training centres and unemployment-insurance support; the Liceu de Ofícios card says "cursos gratuitos".
  Those are the Sine's and the Liceu's, not the vacancy search's, and the guide says so. The cards link
  `servicos.curitiba.pr.gov.br` pages (200, but an empty shell to a plain client), which are not linked. The portal is
  linked in the guide (step 2). The sign-up steps (account and résumé, filter by bairro or regional, apply, follow the selection) and
  "keep phone and e-mail up to date" come from the Prefeitura's news pages as listed by web search
  (`.../noticias/encontre-no-site-emprega-curitiba-a-oportunidade-que-esta-procurando/83447` and others); those pages and
  `aprendere.curitiba.pr.gov.br` answer 403 to non-browser clients and were not read. Not verified: the data the portal
  asks for, deadlines. The Carta word is `emprega` + `curitiba` only (the Sine and the
  Liceu de Ofícios are other services); the guide points to `city_facilities_search` (types `sine` and `liceu de oficios`) for those units.
- `https://educacao.curitiba.pr.gov.br/` (200) and its "Crianças e estudantes" area
  (`/unidade/alunos/18501`, 200): no attendance page. Linked in the Frequência escolar guide (step 3) as the nearest
  official page. No official Prefeitura page on how a parent checks attendance was found; `www.curitiba.pr.gov.br` news
  pages answer 403 to non-browser clients. From web search results, not read: the Curitiba App launch coverage says the
  app shows school-network information including attendance (screen and login not known), and the Governo do Paraná's
  online report card (Dia a Dia Educação / PIÁ, `www.parana.pr.gov.br`, not on the link allowlist, so not linked) is
  said to show absences, to accept municipal-network students and to restrict access to the student and the guardian.
  The guide states these as unverified and sends the citizen to the school. The allowlist is not extended
  ([ADR 0010](adr/0010-service-guides-consent-at-every-step.md)).

Assistência Social guides (`cadunico`, `bpc`, `cras`, `creas`, `mulher_violencia`, `pop_rua`, `crianca_direitos`; written 2026-12-09). Each page was requested with curl on 2026-12-09 (a few more than
once, while reading) and read; the server never contacts these hosts. The Carta pages on `servicos.curitiba.pr.gov.br`
(robots Disallow) were not read, so each licence note says so. Facts and links only, in this project's own words; no
staff names or personal phone lines are copied.

- `https://www.gov.br/pt-br/servicos/inscrever-se-no-cadastro-unico-para-programas-sociais-do-governo-federal`
  (last modified 2025-12-15) and `https://www.gov.br/mds/pt-br/acoes-e-programas/cadastro-unico/paginas/app-cadunico`:
  `cadunico` (in person, free, about one hour, who answers, documents, update every two years, programs that use it).
- `https://www.gov.br/pt-br/servicos/solicitar-beneficio-assistencial-ao-idoso` and
  `https://www.gov.br/pt-br/servicos/solicitar-beneficio-assistencial-a-pessoa-com-deficiencia` (both last modified
  2026-08-12): `bpc` (who may ask, CadÚnico updated within two years, Meu INSS steps, 135). Meu INSS
  (`meu.inss.gov.br`) is not on the link allowlist and is named as text only. The Carta copy's online link for the BPC
  (an MDS page) answered 404 that day.
- `https://fas.curitiba.pr.gov.br/conteudo/protecao-social-basica/2635` and
  `https://fas.curitiba.pr.gov.br/conteudo/fas-para-elas/2038`: `cras`.
- `https://fas.curitiba.pr.gov.br/conteudo/protecao-social-especial-de-media-complexidade/2637` and
  `https://fas.curitiba.pr.gov.br/conteudo/protecao-social-especial-de-alta-complexidade/2638`: `creas` (CREAS and its
  services; older people's shelter starts at a CREAS) and `mulher_violencia` (the women's shelter is confidential).
- `https://www.gov.br/pt-br/servicos/denunciar-violacao-de-direitos-humanos` (Disque 100, last modified 2025-12-15):
  `creas`.
- `https://mid.curitiba.pr.gov.br/2026/00465493.pdf` (the Prefeitura's folder for women, Assessoria de Direitos
  Humanos, PDF of 2026-06-15, 2 pages, read rendered so each number keeps its heading): 153 Guarda Municipal / Patrulha
  Maria da Penha, 180, 190 Polícia Militar, the Casa da Mulher Brasileira (24 h), the Delegacia Eletrônica caveat and
  the Botão do Pânico Virtual. Also the source of 190 in the other risk guides.
- `https://locais.curitiba.pr.gov.br/centro-de-referencia-de-atendimento-a-mulher-casa-da-mulher-brasileira/2117/`
  and `https://www.gov.br/mulheres/pt-br/ligue180`: `mulher_violencia`. CRAM CIC (`notFor` "cic") has its own guide,
  `cram_cic` ([second batch](#assistencia-social-guides-second-batch)).
- The two FAS Média and Alta Complexidade pages (above): `pop_rua` (Centro POP, Casa de Passagem, UAI, shelter of
  adults and families asked by the CREAS and other policies) and `crianca_direitos` (children's shelter asked only by
  the Judiciário, the Ministério Público or the Conselho Tutelar). The FAS contacts page (`/conteudo/contatos/421`) and
  questions page (`/conteudo/perguntas-frequentes/2657`) send street outreach and reports about people living on the
  street to the Central 156 (`pop_rua`).
- The Disque 100 page (above): `crianca_direitos`.
- The Central 156 category page "Abordagem Social - Situação de Rua" (already read for 0.92.0,
  [Central 156 category pages](#central-156-category-pages-since-0920)): SAMU 192 for a person unconscious or hurt
  (`pop_rua`).

<a id="assistencia-social-guides-second-batch"></a>

Assistência Social guides, second batch (`libras`, `cram_cic`, `bolsa_familia`, `pcd_direitos`, `pcd_emprego`,
`migrante`, `pessoa_idosa`, `creafro`; written 2026-12-10). Each page was requested by hand with curl on 2026-12-10,
about one request a second; the server never contacts these hosts. Facts and links only, in this project's own words;
no staff names or personal phone lines are copied (only service lines and institutional e-mails). The Carta pages
(`servicos.curitiba.pr.gov.br`, robots Disallow) and `www.curitiba.pr.gov.br` (403 to bots) were not read.

- `https://pessoacomdeficiencia.curitiba.pr.gov.br/conteudo/central-de-libras/1228`, `.../atendimento-psicossocial/1227`
  and `.../apoio-a-empregabilidade/1233` (no robots.txt): `libras`, `pcd_direitos`, `pcd_emprego` (what each service
  does, phones, WhatsApp lines and e-mails of the service, hours).
- `https://mid.curitiba.pr.gov.br/2026/00465491.pdf` (CRAM folder, PDF of 2026-06-15): `cram_cic` (its misprinted
  phone is not given). The women's folder (re-read): 190 and 153, also 190 in `pcd_direitos` and `creafro`.
- `https://www.gov.br/pt-br/servicos/receber-o-bolsa-familia` (last modified 2026-05-18) and the Cadastro Único
  service page (re-read): `bolsa_familia`.
- `https://desenvolvimentohumano.curitiba.pr.gov.br/conteudo/politicas-para-migrantes/1698` and
  `.../departamento-de-politicas-para-a-pessoa-idosa/1267` (no robots.txt): `migrante` (the page writes CREAS for the
  Centro de Referência de Assistência Social and links the CRAS search; the guide says CRAS) and `pessoa_idosa`.
- `https://locais.curitiba.pr.gov.br/centro-de-referencia-afro-enedina-alves-marques/3153` (robots.txt 404): `creafro`.
- The Disque 100 and Ligue 180 pages (re-read): Disque 100 covers pessoas com deficiência, pessoas idosas,
  discriminação étnica ou racial and migrants.

<a id="assistencia-social-guides-third-batch"></a>

Assistência Social guides, third batch (`gas_do_povo`, `tarifa_social`, `doacao_fundos`; written 2026-12-10). Ported
from the closed pull request 175 into `guides/guides.json` (file-only guides, [ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)):
no stub in the package. Each page was requested again by hand with curl on 2026-12-10 and every fact checked against it;
the server never contacts these hosts. Facts and links only, in this project's own words; no staff names are copied.
The Carta pages and `www.curitiba.pr.gov.br` were not read. `www.gov.br/robots.txt` (200) disallows nothing under
`/mds/` or `/aneel/`; for `desenvolvimentohumano.curitiba.pr.gov.br` the check is the one recorded by the second batch
above on the same day (no robots.txt), not repeated here.

- `https://www.gov.br/mds/pt-br/acoes-e-programas/gas-do-povo/gas-do-povo`: `gas_do_povo` (who may take part,
  automatic monthly selection, where to choose the shop, how to use the voucher, when new vouchers come). Its link to
  `gasdopovo.mds.gov.br` is named, not linked (not on the allowlist).
- `https://www.gov.br/aneel/pt-br/assuntos/tarifas/tarifa-social` (last modified 2025-07-04): `tarifa_social` (who
  has the right, extra requirements, automatic since January 2022). Its discount amounts come from Medida Provisória
  1.300/2025 and are not given: the status of that measure was not checked.
- `https://desenvolvimentohumano.curitiba.pr.gov.br/conteudo/doacoes-aos-fundos-municipais/1679`: `doacao_fundos`
  (the two funds, the 6% and 1% limits, the SMDH Assessoria Financeira line). Its donation forms
  (`servicos-fas.curitiba.pr.gov.br`) are not linked.

<a id="assistencia-social-guides-fourth-batch"></a>

Assistência Social guides, fourth batch (`cmas_inscricao`, `comtiba_oficio`, `ilpi_cmdpi`; written 2026-12-11). File-only
guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`,
never a `service` value. Each is written from the public detail of the PROCEC subject whose code is in its Carta link, read
by hand with curl on 2026-12-11 between 07:27 and 07:29 UTC, a browser User-Agent, about one request a second; the server
never contacts these hosts. GET only, except the read-only `POST /Home/InformacaoAssunto` (no login, form, protocol or
personal data). Nothing from `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br`, `autenticacao-ecidadao`,
`servicodigital`, `portaldosconselhos` or `legisladocexterno` was fetched. No guide names an emergency channel.

- `robots.txt`, read before the first request to each host that day: `procec.curitiba.pr.gov.br` 404 (no rule);
  `fas.curitiba.pr.gov.br`, `desenvolvimentohumano.curitiba.pr.gov.br` and `pessoacomdeficiencia.curitiba.pr.gov.br`
  each a 302 to `/Erro/404`, a 200 "Página não encontrada" page (no rule). Only PROCEC was then read.
- Method per code: `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>`, `GET /Home/Index/<code>` (the link each guide
  gives) and `POST /Home/InformacaoAssunto` with `idAssuntoTema=<id>`, the cookie of the index page and
  `X-Requested-With: XMLHttpRequest`. Codes 7519, 7719, 7720, 6529, 7766 and 7728: every request 200, one `DOCUMENTO`
  entry each. Codes 7753, 7752 and 7711: lookup 200 with an empty body, index 200; the three POSTs that followed were sent
  with an empty `idAssuntoTema` by the reading script and answered 500. They say nothing about the site.
- `cmas_inscricao` (Carta 280): subject 7766 (CMAS, "Inscrição/Renovação CMAS"). The Carta title is plural and its excerpt
  does not open the subject text, so the code in the link is the only tie; the guide says it covers the CMAS only. Facts: the
  Resolução CMAS nº 370/2021 and annexes (named, not read), the models on the Portal do CMAS or the FAS CMAS page (named as
  text, not linked or fetched), the logo, the renovação report and the fundação documents (the page lists no others), the
  Secretaria Executiva e-mail and the phones `3250-7943 / 3250-7411 / 3250-7661 / 3250-7992 (WhatsApp)`, copied as
  written (no area code given).
- `comtiba_oficio` (Carta 1627): subject 6529 (SMDH, tema Criança e Adolescente), whose text the Carta excerpt opens. Facts:
  only the validation of apprenticeship courses; the five documents; what the Plano de Ação holds; Art. 21 of Portaria
  nº 3.872/2023, as written ("CNAP" and "CONAP" kept as the page writes them).
- `ilpi_cmdpi` (Carta 1588, 1589): subjects 7719 and 7720 (SMDH, tema Pessoa Idosa - CMDPI, both "com fins lucrativos"),
  identical texts that the two Carta excerpts open. Facts: the purpose, RDC 502/2021 art. 31, no document list, the
  normativas on the Portal dos Conselhos (named, not read) and the phone `(41) 3350-3576`, 9H to 16H, for doubts about
  attaching documents in PROCEC.
- The `procec` helper's note in each guide names the Central 156 (phone 156), as in every PROCEC guide.
- Skip reasons added (`guides/skip-reasons.json`): 1314 (`source_conflict`: the Carta text is a care service for
  families with disabled or older members, the link opens 7519, the FAS accreditation of elderly shelters); 1780, 1781 and
  1824 (`no_primary_source`: subjects 7753, 7752 and 7711 answer an empty lookup).
- Read and not used: subject 7728 (Carta 1552, accreditation of therapeutic communities, usefulness 1): it matches the Carta
  text but business services are out of this batch.
- Left generated, not examined in this batch: the other Assistência Social entries reached only by the generated guide,
  most with no Carta link (1307, 1310, 1311, 1343, 1357, 1358, 1359, 1447, 157, 1621, 1726, 1762, 1779, 1822, 266, 270, 426,
  582, 664, 785, 803, 811, 843, 846, 961, 971, 972, 981) and 215 (`servicodigital`), 410 and 1451 (`www.curitiba.pr.gov.br`)
  and 499 (`portaldosconselhos`), whose links were not read.
- Carta side, from the local Carta copy of 2026-12-09 (no request): only 280, 1588, 1589 and 1627 change route (all 769
  titles, before and after, with the routing rule of `scripts/coverage-report.mjs`).

<a id="funerarios-guides-first-batch"></a>

Serviços Funerários guides, first batch (`mase_inteiro_teor`, `mase_restituicao`, `mase_sugestao`, `mase_recurso_2a`,
`mase_alteracao_contrato`; written 2026-12-11). File-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value. Each is
written from the public detail of the PROCEC subject whose code is in its Carta link (`param=65||<code>`), read by hand with
curl on 2026-12-11 between 18:35 and 18:40 UTC, a browser User-Agent, about one request a second, no `-L` (redirects off); the
server never contacts these hosts. GET only, except the read-only `POST /Home/InformacaoAssunto` (no login, form, protocol or
personal data). Nothing from `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br`, `autenticacao-ecidadao`,
`servicodigital`, `obituarios.curitiba.pr.gov.br`, `mse.curitiba.pr.gov.br` or `legisladocexterno` was fetched beyond the
`robots.txt` answers below (`www.curitiba.pr.gov.br` not even that). No guide names an emergency, health or sanitary channel, and none gives a fee, a phone, an e-mail,
an address or opening hours.

- `robots.txt`, read before the first request to each host: `procec.curitiba.pr.gov.br` 404 (no rule);
  `mse.curitiba.pr.gov.br` 200 with `Disallow: /` (host not used); `obituarios.curitiba.pr.gov.br` 200 with its own error page
  (no rule; only that file was requested, and the project never returns links to the host, see the privacy rule above); `meioambiente.curitiba.pr.gov.br` 302 to
  `/Erro/404` on the same host, a 200 "Página não encontrada" page (no rule). Then only PROCEC was read, plus the home page of
  `meioambiente.curitiba.pr.gov.br` (200), looked at for a cemetery or burial page: it links none, only `www.curitiba.pr.gov.br`
  pages, which were not requested.
- Method per code: `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>`, `GET /Home/Index/<code>` (the link each guide gives)
  and `POST /Home/InformacaoAssunto` with `idAssuntoTema=<id from the lookup>`, the cookie of the index page and
  `X-Requested-With: XMLHttpRequest`. Codes 7507, 7558, 7559, 7560, 7373, 7371 and 7315: every request 200, one `DOCUMENTO`
  entry each, all with theme "Serviço Funerário" except 7371 ("Ren. Licença Cemitério").
- `mase_inteiro_teor` (Carta 1574): subject 7558, whose text the Carta excerpt opens. Facts: the Leis 12.527/2011 and 13.709/2018
  and Decretos 1135/2012 and 1111/2004; the requerimento naming the document or the process, ofício, auto de infração or
  notificação; the identification, pessoa jurídica and procurador branches; the preferential service under Lei 10741/2003;
  the complementary documents. The page says a fee may apply under a specific decree with yearly adjustment and points to the
  municipal taxes page on `www.curitiba.pr.gov.br` (that host's `robots.txt` answered 403 in earlier batches and was not requested here; the page is not read or linked); the guide says so and gives
  no value.
- `mase_restituicao` (Carta 2551): subject 7507, whose text the Carta excerpt opens. Facts: the two cases (duplicate payment,
  tax not matching the service), the six items, the bank account of the same holder, third-party accounts only with a specific
  procuração, the empenho in the name on the procuração. The title of Carta 431 links this subject too but describes traffic
  fines: it has a skip reason, and the guide says so.
- `mase_sugestao` (Carta 1654): subject 7373, whose text the Carta excerpt opens. Facts: the four kinds of manifestação, the
  third-party services, what a reclamação must refer to, the written description of the facts, the identification, the
  preferential service, the anonymous denúncia ("informar somente os dados da denúncia, contidas no item 1"; the guide
  says it does not explain how that works in the PROCEC login).
- `mase_recurso_2a` (Carta 1717): subject 7560, whose text the Carta excerpt opens. Facts: who may appeal, no lawyer needed, the
  four items (the receipt of the multa pecuniária under art. 15 of Lei 10595/2002 only when that penalty applied), the
  procurador identification marked "(obrigatório)", the laws. Deadline: the page says to check the deadlines and that
  "atualmente" Lei 10595/2002 sets 5 (cinco) dias úteis from the notice that the 1ª instância impugnação was rejected; the guide
  quotes it with that word and the reading date. The page also says the service has no cost; that sentence has no date, so the
  guide does not repeat it and tells the reader to check in the PROCEC.
- `mase_alteracao_contrato` (Carta 1744): subject 7315, whose text the Carta excerpt opens. Facts: art. 19 of Decreto 699/2009
  (prior anuência, cassação do instrumento de outorga), the seven items, art. 17 and item 3 of concorrência pública 018/2008
  (named, not read), the declaration of the incoming sócio. Usefulness 3 in the scoreboard but aimed at concessionárias.
- Skip reasons added (`guides/skip-reasons.json`): 431 and 1335 (`source_conflict`: the Carta text is about traffic fines
  and the title about an environmental infraction, while the links open 7507 and 7559, both Serviço Funerário subjects of
  MASE); 537 and 1517 (`no_primary_source`: the only link is on the obituary system, whose links the project never returns); 1746 (the only link is on
  `mse.curitiba.pr.gov.br`, `Disallow: /`); 1521 (no link, and no burial page found); 1416, 1470, 1513, 1573, 1612, 1653,
  1715 and 1743 (sections with no link and no text).
- Read and not used: subject 7559 (1ª instância defence; it is the link of 1335, the conflict above) and 7371 (renewal of the licence to work in
  cemeteries, Carta 1745): its documents include a vaccination card from the Saúde Já portal and two certificate hosts that were
  not read, so it is left for the batch that reviews health-adjacent steps.
- Left generated, not examined in this batch: 535 (translado de restos mortais; exhumation, so for the batch with the
  sanitary review; its link is on `servicodigital`, which was not read) and 1035 (frequently asked questions; death
  certificate and free-funeral steps, so for the batch with the social-assistance and medical review).
- Carta side, from the local Carta copy of 2026-12-09 (no request): only 1574, 1654, 1717, 1744 and 2551 change route (all 769
  titles, before and after, with the routing rule of `scripts/coverage-report.mjs`). Routing words are `certidao inteiro
  teor mase`, `restituicao valores mase`, `sugestao usuarios`, `recurso instancia infracao mase` and `alteracao contrato social
  concessionaria`; "mase" keeps the funeral and the other MA* titles apart, and no other title of the copy has all the words of
  `sugestao usuarios`. The Meio Ambiente ninth batch left the MASE 2ª instância title (1717) on the generated guide for this
  batch; it now has `mase_recurso_2a`, and the two pins that said otherwise (synthetic 9233 in
  `test/guidesMeioAmbienteNinthFile.test.ts` and `q429`) are updated.

<a id="saude-file-guides"></a>

Saúde guides, file-only (`especialidades`, `dengue`, `medicamentos`; written 2026-12-10, ported from the closed pull
request 178): file-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id`. Each page was requested by hand with curl on 2026-12-10 (about 22:30 UTC), HTTP 200, after
its host's `robots.txt`; the server never contacts these hosts. Facts and links only, in this project's own words;
public service navigation, never medical advice. The Carta pages (`servicos.curitiba.pr.gov.br`) were not read; the six
Carta titles the guides take ("Exames e Consultas Especializadas", "Especialidades e Regulação", "Denunciar Foco de
Dengue", "Combate à Dengue", "Medicamentos", "Consultar medicamentos fornecidos") were checked against a local Carta copy.
No guide names an emergency channel (the file test), so `medicamentos` says "a health service of the SUS Curitiba"
where the procedure lists the units and UPAs.

- `saudeja.curitiba.pr.gov.br/duvidas-frequentes` (`robots.txt` answers a 404 page): `especialidades` (the app books only
  the first visit, also at the unit's reception; confirm a specialist visit or exam in the app, the guide saved there,
  two cancellations, the third leaves the queue).
- `saude.curitiba.pr.gov.br/conteudo/dengue/1434` (`robots.txt`: a 302 to `/Erro/404`): `dengue` (the Central 156 for
  places with standing water, the endemic agents' visits); `.../farmacia-curitibana/1051`: `medicamentos` (the list).
- `https://mid.curitiba.pr.gov.br/2026/00464587.pdf` (`robots.txt` 404; POP.DAPS.CAF.001, issued 2026-03-18, an SMS
  procedure for staff): `medicamentos` (prescription, CPF of who picks up a controlled medicine, cadastro definitivo,
  prescriptions from SUS Curitiba services, the Saúde Já app or SUS-contracted clinics and hospitals; others go through
  a visit at the unit).

<a id="saude-guides-third-batch"></a>

Saúde guides, third batch (`licenca_sanitaria`, `taxas_visa`, `rt_farmacia`, `receituarios`; written 2026-12-11).
File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached
through `carta_id`, never a `service` value. Read by hand with curl between 01:36 and 01:44 (-03), about one request a
second, User-Agent `curitibai-research`; GET only, except the read-only PROCEC lists and details (`POST`, no login, no
form, no protocol, no personal data). The server never contacts these hosts. Nothing from `servicos.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br`, `servicodigital` or `autenticacao-ecidadao` was fetched. Public service navigation, never
medical advice; no guide names an emergency channel (the file test checks this), so none is quoted.

- `saude.curitiba.pr.gov.br` (`robots.txt`: a 302 to `/Erro/404`, as on 2026-12-10): `licenca-sanitaria-digital/1496`
  (`licenca_sanitaria`: who needs the licence, digital filing with e-Cidadão except the Empresa Fácil cases, the optional
  Dispensa, the MEI rule, Resolução SMS nº 02/2018, renewal 30 days before expiry, the 2ª via once up to 10 days, vehicles
  in person at a Distrito Sanitário, the licence shown to the public; the fee amount is not given), `orientacao-para-solicitacao-de-receituarios-e-portarias/2731`
  and `modelos-de-notificacoes-de-receitas-e-termos-pertinentes/1511` (`receituarios`). Also read and not used: the home
  page, `servicos-ao-cidadao/1411`, `central-de-transporte-sanitario-eletivo/2820` and its manual page `.../2878`,
  `pessoa-idosa/2817`, `atendimento-adulto/1470`, `doencas-transmissiveis/1338`, `crianca/1491`, `devolucao-de-taxas-visa/1435`,
  `requerimentos/1584` (lists PROCEC 7664 and 7622), `equipamentos-da-saude-por-distrito/1449`, `consulta-protocolo/1301`, `ingresso-e-baixa-de-rt/2732`
  (lists the RT subjects) and `vacinas-imunizacao/1594`. Five first requests had a space in the URL from a shell quoting
  mistake; curl reported code 000 and no answer was received.
- `mid.curitiba.pr.gov.br` (`robots.txt` 404): `2026/00463500.pdf` (the citizen manual of the PJ licence, version 1.1;
  no staff name is copied), `2026/00466397.pdf` (receituário step-by-step: one protocol per type, the numbering mode, Consultar
  Protocolos) and `2025/00461990.pdf` (document list); `2026/00465813.pdf` (the CTSE staff manual) read and not used.
- PROCEC (`robots.txt` 404): `POST /Home/Secretarias`, `POST /Home/Temas` (`idSecretaria=7`), `POST /Home/Assuntos` for
  themes 95, 25, 60 and 77, and for 7729, 7622, 7664, 7088, 7629, 7630, 7617, 7618, 7503 and 7520 to 7527 one `GET
  /Home/AssuntoPorCodigo` and one `POST /Home/InformacaoAssunto`. Used: 7664 and 7088 (`taxas_visa`), 7617, 7618,
  7629 and 7630 (`rt_farmacia`), 7503 and 7520 to 7527 (`receituarios`: 60-day authorization, PDF/JPG/PNG, the documents by
  who holds the alvará, the talidomida pickup address, hours and phone 3350-9423). The Carta online links of 141, 2486, 2470,
  2476, 137 and 1788 to 1796 carry these codes; 144's is the service the SMS page sends to; 200 has
  no link and is matched by name.
- Routing, from the local Carta copy of 2026-12-09 (no request), all 769 titles before and after: 16 change, all from the
  generated guide: 144 (`licenca_sanitaria`), 141 and 2486 (`taxas_visa`), 137, 2470 and 2476 (`rt_farmacia`), 200
  and 1788 to 1796 (`receituarios`). `licenca_sanitaria` has `notFor: ["equipamento", "isentos"]`: 990 keeps the generated guide, and so does 208
  ("Dispensa de Licenciamento Sanitário - Isentos"), whose Carta text speaks of low-risk activities related to health while
  the SMS page gives the Dispensa to activities not of interest to health.
- Left generated, with the reason. Only staff or clinical material found on the SMS site: 980 (Central de Transporte
  Sanitário: two staff manuals; access is by the unit's request), 984, 1857 and 982 (Atenção Domiciliar: only a clinical
  protocol on `atendimento-adulto/1470`) and 855 (Covid-19 doses: `vacinas-imunizacao/1594` is staff material). 975 (COA)
  and 1011 (Laboratório): the SMS menu links them to `www.curitiba.pr.gov.br/servicos`, the Carta, not read. 977, 1005, 979
  and 2571: no SMS page found in the menu; not searched further. 2454 (Declaração de Nascido
  Vivo, PROCEC 7729): for hospitals, notaries and professionals, and its request carries a pregnant woman's data. 990 (PROCEC
  7622, public bodies only) and 728 (food truck: the page speaks of vehicles, not food trucks): not tied. 1798 (misoprostol,
  PROCEC 7529 not read). The other Vigilância Sanitária titles (food, PROJEVISA, AFE/AE/CBPDA, CVCO, controlled-medicine books,
  processes and appeals): not examined in this batch (400-line limit).

<a id="alimentacao-guides"></a>

Alimentação guides (`restaurante_popular`, `armazem_familia`, `sacolao_familia`, `mesa_solidaria`, `banco_alimentos`,
`mercado_municipal`, `fazenda_urbana`; written 2026-12-10). Ported from the closed pull request 177 into
`guides/guides.json` (file-only guides, [ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), no stub in the
package. The host's `robots.txt` was asked first, then each page requested by hand with curl on 2026-12-10 (default
User-Agent, about one request a second) and every fact checked against it; the server never contacts these hosts.
Facts and links only, in this project's own words; only service phones and institutional e-mails are copied.
`robots.txt` as seen: `locais.curitiba.pr.gov.br` and `bancodealimentos.curitiba.pr.gov.br` 404,
`segurancaalimentar.curitiba.pr.gov.br` a 302 to its own `/Erro/404` (no robots file), `156.curitiba.pr.gov.br` 200 with
only `Disallow: /APP/`. Not fetched: the Carta pages, `www.curitiba.pr.gov.br`, `guia.curitiba.pr.gov.br`,
`aprendere.curitiba.pr.gov.br` and `feiraslivres.curitiba.pr.gov.br` (`Disallow: /` per the closed pull request: no page
of it was fetched here, so the Feirantes and Feiras Livres services stay without a guide).

- Locais portal (addresses, hours, service phones and e-mails): the SMSAN page `secretaria-municipal-de-seguranca-alimentar-e-nutricional/831`
  (35 Armazéns about 30% cheaper for registered families, Sacolão single price per kilo, five Restaurantes Populares at
  symbolic prices); `restaurante-popular-matriz/231`, `-sitio-cercado/258`, `-pinheirinho/1013`, `-capanema/2546`;
  `armazem-da-familia-bairro-alto/49`, `-sabara/817` (hours, stock audit); `sacolao-da-familia-rui-barbosa/2594`,
  `-boqueirao/555`; `mercado-municipal-de-curitiba/766`, `mercado-regional-cajuru/1080`; `fazenda-urbana-cajuru/2770`.
- `https://segurancaalimentar.curitiba.pr.gov.br/conteudo/tabela-armazem-da-familia/2744`: the weekly price table,
  linked only; no price is copied.
- `https://bancodealimentos.curitiba.pr.gov.br/` and `/FAQ`: Decreto 845/2019, who donates and who receives, Alimenta
  Curitiba, e-Cidadão login, WhatsApp and e-mail (`banco_alimentos`); free meals every day, five units, partner phone
  (41) 3350-3831, no unit address or hours (`mesa_solidaria`).
- `https://156.curitiba.pr.gov.br/Servico/Armazem-da-Familia/241/...`: re-read for the pointer to the 156 topic
  `armazem_da_familia` (atendimento, cadastro, conservação, preços, segurança).
- Not given, because no page read states it: the Restaurante Popular meal price (pages say "preços simbólicos"), the
  Sacolão price per kilo, the Armazém income rule, documents and registration phone, the Mesa Solidária addresses.
  The closed pull request found them only on `www.curitiba.pr.gov.br` (403 to bots, not worked around; not asked again
  here) or in search snippets, which are no source here; `armazem_familia` and `mesa_solidaria` point to `city_facilities_search` instead.
- The Carta service each guide takes (16 titles in Alimentação; "Consultar Tabela de Preços" only as that bare title)
  comes from the closed pull request 177's reading of a Carta copy and was not checked again.

<a id="meio-ambiente-guides-second-batch"></a>

Meio Ambiente guides, second batch, waste, sweeping and seedlings (`descarte_lixo`, `varricao_rocada`, `hortos_mudas`;
written 2026-12-10). Ported from the closed pull request 180 into `guides/guides.json` (file-only guides,
[ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)). Every page was requested again by hand with curl on
2026-12-10, GET only, about one request a second, and every fact checked against it; the server never contacts these
hosts. Facts and links only, in this project's own words.

- `robots.txt`: `meioambiente.curitiba.pr.gov.br` answers 200 with its own error page (no robots file), `coletalixo` 404,
  `156.curitiba.pr.gov.br` only `Disallow: /APP/`. Not fetched: the Carta pages, `www.curitiba.pr.gov.br`, `sima`,
  `protecaoanimal` and the PDFs the pages link (calendars, seedling parameters): no date or figure of them is given.
- `meioambiente.curitiba.pr.gov.br/conteudo/`: `sobre-a-limpeza-publica/276`, `cambio-verde/277`,
  `limpeza-publica-outros-servicos/280` (Plano de Varrição, art. 90 of Lei 11.095/2004 as quoted) and
  `hortos-municipais-de-curitiba/1246`. `coletalixo.curitiba.pr.gov.br/`: home, `lixo-toxico`, `lixo-eletroeletronico`
  (undated, 2018 figures, an embedded "Calendário 2020" table that is not used). Central 156 category "Coleta" (limits
  of 5 and 10 wheelbarrows).
- The Carta side comes from the local Carta copy of 2026-12-09 already on disk (no request): the three guides take
  "Limpeza Pública" (bare title), "Limpeza Pública - Varrição" and "- Roçada", "Plantios Comunitários de Árvores",
  "Meio Milhão de Árvores/ Entrega de mudas de árvores" and "Horto Municipal do Guabirotuba - Educação Ambiental".
- Not given, because no page read states it: dates, terminals, Ecopontos, the Plano's streets, the Regionais' seedling
  calendar. The services the closed pull request skipped stay skipped.

<a id="meio-ambiente-guides-procec-batch"></a>

Meio Ambiente PROCEC guides (`bloqueio_hidrossanitario`, `notificacao_hidrossanitaria`, `recurso_hidrossanitario`,
`recurso_malp`; written 2026-12-10). Ported from the closed pull request 180 into `guides/guides.json` (file-only
guides, [ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), with the pages of the
[waste, sweeping and seedlings guides](#meio-ambiente-guides-second-batch) as the Meio Ambiente context. Read again by
hand on 2026-12-10, browser User-Agent, about one request a second; `procec.curitiba.pr.gov.br/robots.txt` answers 404.
The server never contacts PROCEC. Subjects 6998, 7027, 6999 (`bloqueio_hidrossanitario`), 7530, 7078
(`notificacao_hidrossanitaria`), 7080, 7546 (`recurso_hidrossanitario`), 7209 and 7210 (`recurso_malp`).

- Lookups made, nothing else: `GET /Home/Index/6998` and `GET /Scripts/js/etapas.js` (to see which requests the page
  makes); `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>` for each of the nine subjects (one probe with a wrong
  parameter name returned an empty 200); and nine read-only `POST /Home/InformacaoAssunto`, one per subject, whose whole
  body is the numeric `idAssuntoTema` the GET returned, to read the public detail text shown before login. No login, no
  personal data, no form submitted, no protocol created. Read-only PROCEC POST lookups of this kind are allowed (Enzo,
  2026-12-10); any submission and any request to `servicos.curitiba.pr.gov.br` stay forbidden.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): the login link of 6999, 7530, 7078,
  7080, 7546 and 7209 carries `<idTema>||<code>` (for example `15||7080`), 6998 and 7027 link PROCEC directly, and 7210
  has no Carta title of its own, so its step says it was found by name.
- Not given, because no page read states it: a day count for the notices and appeals (7078, 7080 and 7546 give none).
  Left out: the PROCEC mask requirement of the hidrossanitário pages (it looks stale).

<a id="meio-ambiente-guides-third-batch"></a>

Meio Ambiente guides, third batch (`consulta_corte_arvore`, `licenciamento_administrativo`, `mhnci_colecoes`; written
2026-12-10). File-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value.
Read by hand with curl between 23:27 and 23:31 (-03), `GET` and the PROCEC read-only `POST`s of the earlier batches;
the first five requests had no pause between them, the rest about one second; the server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br` was
fetched; no login, form, protocol or personal data.

- `consulta_corte_arvore` (Carta "Árvore - Consulta a Poda e Corte Autorizados"): its Carta link
  (`www.curitiba.pr.gov.br/conteudo/consulta-as-solicitacoes-de-cortes-de-arvores/3134`) and that host's `robots.txt` answered
  403 to curl (not retried, not worked around), so the guide is written from the Secretaria do Meio Ambiente page of the
  same subject, `meioambiente.curitiba.pr.gov.br/conteudo/resultado-das-solicitacoes-de-cortes-de-arvores/271` (Lei
  Municipal 15.376/2019, search by year and month, granted and refused requests with their opinions, QR Code), and
  `.../veracidade-de-documentos-emitidos/272`. The "Pesquisar" link of 271 (`sima.curitiba.pr.gov.br/CorteArvore/Pesquisar`)
  is linked, not read: the `robots.txt` of `sima` is `Disallow: /` (it also sets `Visit-time: 0400-0645` UT and
  `Request-rate: 1/5`). Its home page was requested once, before the `robots.txt` was read, which was a mistake of order:
  it is a script shell, and nothing else of `sima` was requested.
- `licenciamento_administrativo` (Carta "Solicitação de Segunda Via de Parecer Técnico ou de Licença Ambiental", "...
  de Declaração de Nada Consta", "... de Ressarcimento de Taxa Ambiental"): PROCEC subjects 7091, 7090 and 7118 (theme
  "Licenciamento Ambiental"). The three Carta links are the generic PROCEC protocols page, so they are matched by name;
  the Carta text of each ("serviço administrativo") and `.../protocolo-de-servicos-administrativos/2619`,
  which lists these three services and the Certidão de Inteiro Teor, agree. The 2ª via subject's first document item is garbled, and 7091 and 7090 say
  the identity document is the "autuado's": the guide says only what is unambiguous.
- `mhnci_colecoes` (Carta "Solicitar Consulta ao Material Zoológico - MHNCI", "Solicitar Carta de Aceite para Depósito
  de Material Biológico - MHNCI", "Solicitar Depósito de Material Científico - MHNCI"): PROCEC subjects 7417, 7415 and
  7416 (theme "Coleções Científicas"), the codes of the three Carta links (`param=50||<code>`); their Carta text matches
  the subject text.
- Left generated: "Solicitação de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental". Its Carta link is the generic PROCEC protocols page, and PROCEC has one 2ª-instância subject per kind of
  infraction (7087 MALF/CMMA, 7210 MALP, 7471 MAPCF, 7546 hidrossanitário), so the title cannot be matched to one by name
  (7087 was read, then dropped); `test/guidesMeioAmbienteProcecFile.test.ts` already pins it generated. The 1ª instância title is a Serviços Funerários
  entry whose link carries `65||7559`, not the 7086 of the same theme: also generated.
- Not given, because no page read states it: a fee or a deadline for any of the three guides (the PROCEC subjects give
  none; the 2026 fee table of `.../valores-das-taxas-ambientais/269` was read and not used, because it is year-bound),
  e-mail addresses, how to ask for a cut or a pruning, what the SIMA search form shows.
- Lookups made, nothing else. First five, with a curl User-Agent that named this project: `GET` of
  `sima.curitiba.pr.gov.br/` and its `robots.txt`, `meioambiente.curitiba.pr.gov.br/robots.txt` (200, its error page, no
  rule), `www.curitiba.pr.gov.br/robots.txt` and the page 3134 above (403). The 403 host (`www.curitiba.pr.gov.br`) was not asked again with another User-Agent. Then, on other hosts only
  (`meioambiente` and PROCEC, whose `robots.txt` set no rule), with a browser User-Agent, all 200:
  `meioambiente.curitiba.pr.gov.br/` and `/conteudo/` pages `arvores-imunes-ao-corte/730`,
  `licencimento-e-fiscalizacao-ambiental/2044`, `educacao-ambiental-material-grafico/1993`, `rede-de-protecao-animal/757`,
  `aguas-de-curitiba/762`, `curitiba-verde/756`, `contatos/380`, `laudos-tecnicos/3049`, `locais/1258`,
  `reserva-particular-rppnm/1259`, `sobre-pesquisa-flora-e-fauna/282`, `recursos-hidricos/360`, `consultas/2046`,
  `protocolo/2045`, `legislacao-municipal-sobre-meio-ambiente/260`, `resultado-das-solicitacoes-de-cortes-de-arvores/271`,
  `valores-das-taxas-ambientais/269`, `consultar-solicitacao-em-andamento/270`, `consultar-licencas/1247`,
  `veracidade-de-documentos-emitidos/272`, `protocolo-de-licenciamento-ambiental/2043`, `fiscalizacao-ambiental/1791`,
  `protocolo-de-servicos-administrativos/2619`. PROCEC (`robots.txt` 404): `GET /Home/Index/6998`, `GET
  /Scripts/js/etapas.js`, `POST /Home/Secretarias` (411 without a body, then 200), `POST /Home/Temas` (`idSecretaria=4`),
  `POST /Home/Assuntos` for themes 18, 19, 42 and 50, and for 7091, 7090, 7118, 7116, 7087, 7086, 7417, 7416 and 7415 one
  `GET /Home/AssuntoPorCodigo` and one `POST /Home/InformacaoAssunto`. Read and not used: the pages not named in a guide,
  and 7116, 7087 and 7086.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request). Only the seven titles above change
  route; the 1ª and 2ª instância, "Fiscalização Ambiental - Recursos Administrativos" and equipamentos comerciais titles keep the
  generated guide, and "Levantamento de Embargo Ambiental" its package guide.

<a id="meio-ambiente-guides-fourth-batch"></a>

Meio Ambiente guides, fourth batch (`aes_evento_sonoro`, `pgrcc_rgrcc`, `pesquisa_unidade_conservacao`; written
2026-12-11). File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id`, never a `service` value. Read by hand with curl between 00:32 and 00:41 (-03), about one
request a second; the server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` or `sima.curitiba.pr.gov.br` (beyond its `robots.txt`) was fetched; no login, form, protocol or
personal data. The requests up to 00:40:10 sent a User-Agent (set with curl `-A`) that named this project and its repository; from
00:40:22 it was `research-client/1.0`.

- `aes_evento_sonoro` (Carta "Licenciamento Ambiental – Evento com uso de Equipamento Sonoro - AES"): the page
  `meioambiente.curitiba.pr.gov.br/conteudo/protocolo-de-licenciamento-ambiental/2043` lists "AES" with the Carta link of
  this service (id 580) and the form "Memorial Descritivo, Termo de Ciência e Responsabilidade da AES"
  (`mid.curitiba.pr.gov.br/2026/00464285.docx`, whose header says "Instruções para requerer a AES"); the guide is written from both. Its
  Carta link is SIMA, not read. The sister title "AAE - Evento SEM uso de equipamento sonoro" shares most words and keeps the generated guide.
- `pgrcc_rgrcc` (Carta ids 1278, 1279 and 1282): the same page lists them under "Gerenciamento de Resíduos" with these ids;
  the guide is written from its forms `2026/00463670.docx` (PGRCC, requests "Execução de Obras" and "Execução de Demolição") and `00463671.docx` (RGRCC, requests "Parcial de Obras" and "Final de Obras") and the two terms
  `00463672.docx` and `00463699.docx`. Left generated: the generic "PGRCC - Gerenciamento Resíduos Construção Civil" (857, the
  page does not list it) and the carrier registration (1268, usefulness 1). The page lists the RGRCC tied to the CVCO (1281), which is not in the Carta copy.
  The manual `2016/00178995.pdf` was requested; the saved file is 8,388,608 bytes and it was not read.
- `pesquisa_unidade_conservacao` (Carta id 2148): its Carta link is the requerimento
  `mid.curitiba.pr.gov.br/2023/00376954.docx`, read whole (it says "Última atualização: 26/11/2021" and that the filing
  is in person at the Protocolo Geral); address, hours and the Protocolo phone are from `.../contatos/380`.
- Not given, because no page read states it: any fee, any deadline, the SIMA screens, how the Protocolo Geral of the
  document maps to the sector of the Contatos page.
- Left generated, with the reason. Source unreadable: the whole Rede de Proteção Animal group (540, 673, 674, 894, 2326:
  `protecaoanimal.curitiba.pr.gov.br/robots.txt` answered 403, not retried; the Secretaria page `rede-de-protecao-animal/757` gives no steps), the
  educação ambiental services (395, 469, 850, 851, 560, 2001, 2002: the Secretaria has no page for them, only materials and contacts), 577 (podar/cortar árvore: its link is the SIMA
  home; the protocol page names an "ARP" with Carta id 1272, which is not in the copy, so the two cannot be tied), 817
  (Adote uma Árvore: `adoteumapraca` says nothing of it), the SIMA licensing titles that the protocol page lists with no
  per-service text (1244, 1270, 1331, 1083, 1084 and the rest of that list). Stale: 2004 (PROCEC 7116, the registration window of
  the 2026 election, 1 to 20 April 2026, is closed). Plant identification (471): the page defers the how to the Carta. Health or
  emergency, skipped by rule: 963 (Hospital Veterinário Municipal) and 885 (Resgate Animal, emergencies). Not examined (usefulness 2): the rest.
- Lookups made, nothing else. Hosts and what they answered: `meioambiente.curitiba.pr.gov.br` (`robots.txt` 200, its error
  page, no rule) with `/`, four requests to `/conteudo/` (three by a typing mistake, one to see it; its 404 page), and the pages `educacao-ambiental-material-grafico/1993`,
  `curitiba-verde/756`, `arvores-imunes-ao-corte/730`, `licencimento-e-fiscalizacao-ambiental/2044`, `protocolo/2045`, `consultas/2046`, `protocolo-de-licenciamento-ambiental/2043`,
  `sobre-pesquisa-flora-e-fauna/282`, `locais/1258`, `reserva-particular-rppnm/1259`, `rede-de-protecao-animal/757`, `contatos/380`, `estrutura/237`,
  `museu-botanico-municipal-de-curitiba/283`, `museu-de-historia-natural-do-capao-da-imbuia-bosque-municipal-capao-da-imbuia/281`, `colecoes-botanicas/1254`,
  `hortos-municipais-de-curitiba/1246`, `pracas/1265`, `legislacao-municipal-sobre-meio-ambiente/260`, `fiscalizacao-ambiental/1791`,
  `protocolo-de-servicos-administrativos/2619` and `aguas-de-curitiba/762`, all 200; `mid.curitiba.pr.gov.br` (`robots.txt` 404): the six forms above and the manual; `sima`:
  `robots.txt` only (`Disallow: /`); `protecaoanimal` `robots.txt` (403); `adoteumapraca.curitiba.pr.gov.br` `robots.txt` (no rule on `/`) and its home page;
  PROCEC (`robots.txt` 404 in the earlier batches, not requested again today): `POST /Home/Temas` (`idSecretaria=4`), `POST /Home/Assuntos` for themes 15, 18, 19, 23, 41, 42, 51, 65 and 86, and for 7116 one `GET /Home/Index/7116`,
  one `GET /Home/AssuntoPorCodigo` and one `POST /Home/InformacaoAssunto`. Read and not used: the pages not named in a guide.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only the five titles above change
  route (checked against all 769 titles, before and after). The Carta text is truncated to a line in that copy, so none of it is quoted.
- Carry-over from the third batch: `licenciamento_administrativo` gets `notFor: ["debitos"]`, so a title such as "Declaração de
  Nada Consta de Débitos" keeps the generated guide; the only real "Nada Consta" title (Meio Ambiente, 1338) routes as before.

<a id="meio-ambiente-guides-fifth-batch"></a>

Meio Ambiente guides, fifth batch (`ara_estudos_ambientais`, `aat_movimentacao_solo`, `cvc_restricoes_ambientais`; written
2026-12-11). File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id`, never a `service` value. Read by hand with curl between 01:11 and 01:15 (-03), about one request
a second (two to three seconds for the Central 156 pages), User-Agent `research-client/1.0` on every request; the server never
contacts these hosts; nothing from `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br`, `sima.curitiba.pr.gov.br` or
`servicodigital.curitiba.pr.gov.br` (beyond its `robots.txt`) was fetched; no login, form, protocol or personal data.

- What the fourth batch did not have: the fourth batch recorded that the "Protocolo de Licenciamento Ambiental" page lists the
  SIMA licensing titles with no per-service text. This batch read the documents the page lists under "Documentos complementares":
  `mid.curitiba.pr.gov.br/2020/00302953.pdf`, `2021/00329710.pdf`, `2026/00465136.docx`, `2026/00463677.docx` and `2026/00463678.docx`
  (downloaded whole; the two PDFs are text and were read whole; the three Word files were read through `word/document.xml`
  and `word/header1.xml`, whose header gives each form's title: "Termo de Responsabilidade quanto à movimentação de solo",
  "... de atendimento das condicionantes da AEO/LI para obtenção do Certificado de Conclusão de Obra – CVC" and "Declaração de
  responsabilidade técnica pelo estudo/plano/relatório da solicitação de ARA"; the glossary part of the files was not read).
- `ara_estudos_ambientais` (Carta 1098, 1244 and 1261): the page lists them under "Licença e Análise de Risco Ambiental" with
  these ids. Written from `00302953.pdf` (the SMMA term of reference for investigation and environmental diagnosis of fuel
  contamination, titled in the page "Orientações para Execução de investigação/diagnóstico ambiental para a detecção de áreas
  contaminadas com produtos combustíveis derivados de hidrocarbonetos e álcool (Estudo de Passivo)"), `00329710.pdf` (minimum
  guidelines for the geological/hydrogeological report, "Última atualização do documento: 26/11/2021") and `00465136.docx` (the
  technical responsibility declaration for ARA). The term covers the preliminary assessment and the confirmatory investigation; the
  investigação detalhada only by a pointer to Annex VII of Resolução SEDEST 003/2020 and ABNT NBR 15515-3, which were not
  read. The term does say what the investigation and diagnosis reports must contain and that the aim includes delimiting the
  contamination and justifying remediation, so the guide gives that; the health risk assessment and the remediation plan are not
  described. 1244 is the weakest tie of the PR for that reason. Routing uses `needs` so the exact hydrogeological title routes and
  its near twin does not.
- `aat_movimentacao_solo` (Carta 1119): the page lists "AAT" under "Licença e Análise Ambiental de Áreas Verdes", and
  `00463677.docx` is the "Termo de Responsabilidade quanto à execução de corte, aterro e movimentação de solo" of that group. The page does
  not say the term is only for the AAT, and its header does not name the AAT; the guide says so.
- `cvc_restricoes_ambientais` (Carta 1274): the page lists "CVC - Certificado quanto as restrições ambientais (Laudo da SMMA) para
  CVCO da SMU" with this id; `00463678.docx` is the "Termo de Responsabilidade de atendimento de condicionante ambiental para
  obtenção do CVC". The Carta link is a Serviços Digitais page (`robots.txt`: `Disallow: /`), not read. The page also lists a
  CVC that does not depend on the CVCO of the SMU (SIMA, not in the Carta copy) and does not say which of the two the term serves.
- Read and not used: `2026/00463686.pdf`, `00463682.pdf` and `00463705.pdf` are image-only (`pdftotext` returns nothing); they were
  read by OCR (tesseract), which makes errors, so no guide uses a fact from them (candidates for a later batch, after reading them by eye:
  1322 obras ou serviços públicos, 1325 bosque nativo relevante). Also read, not used: `00464021.docx`, `00463679.docx`, `00463680.docx`.
- Left generated, with the reason. Usefulness 3: 1331 (AEO) and 1270 (AAE canteiro): the page lists them with no document or text
  of their own, and the shared documents of the group are not tied to them; 857 (generic PGRCC) and 577 (podar/cortar árvore), 817,
  2001, 395, 469, 850 and 2002: reasons of the fourth batch, not re-examined; 963 (Hospital Veterinário Municipal): health,
  skipped by rule. Usefulness 2, examined now: 1083 and 1084 (AEO, as 1331), 1097 (the page does not list it; it differs from 1261 by
  "Análise de"), 1267 and 1251 (listed, but no document read describes the report or the plan), 2329 (the Central 156 categories
  Animais and Coleta, read, have no type for dead animals) and 373 (the category Pavimentação has a "Manutenção" type, but the Carta
  text was not read, so the tie is unproven), 576 (the page
  `legislacao-municipal-sobre-meio-ambiente/260` is only four links), 986 and 987 (`reserva-particular-rppnm/1259` and
  `reservas-particulares-do-patrimonio-natural-municipal/254` list the decrees and three Carta links, no steps), 892 (its link is
  the e-Cidadão login of `portal-faunasilvestre`), 885 (emergency, skipped by rule). Not examined: the rest of usefulness 2.
- Lookups made, nothing else. `meioambiente.curitiba.pr.gov.br`: `robots.txt` (302 to its `/Erro/404`, 200, an error page with no rule, as
  before), `protocolo-de-licenciamento-ambiental/2043`, `licencimento-e-fiscalizacao-ambiental/2044`, `protocolo/2045`, `consultas/2046`,
  `fiscalizacao-ambiental/1791`, `protocolo-de-servicos-administrativos/2619`, `legislacao-municipal-sobre-meio-ambiente/260`,
  `reserva-particular-rppnm/1259`, `reservas-particulares-do-patrimonio-natural-municipal/254`, `unidades-de-conservacao/1258` and
  `locais/1258` (both answered 200 with the same page, 26,146 bytes), all 200; `mid.curitiba.pr.gov.br`: the eleven files above (five used, six read and not used; all 200);
  `servicodigital.curitiba.pr.gov.br/robots.txt` (200, `Disallow: /`); `sima`'s `robots.txt` was not requested in this batch (the guides rely on the fourth batch's read, `Disallow: /`); `portal-faunasilvestre.curitiba.pr.gov.br`: `robots.txt` (404) and
  `/animal-em-risco` (200, a login prompt); `156.curitiba.pr.gov.br`: `robots.txt` (200, `Disallow: /APP/`) and the category pages Animais (6),
  Coleta (27) and Pavimentação (424), all 200. Read and not used: the pages not named in a guide.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only the five titles above change route
  (checked against all 769 titles, before and after). The Carta text is truncated to a line in that copy, so none of it is quoted.

<a id="meio-ambiente-guides-sixth-batch"></a>

Meio Ambiente guides, sixth batch (`pra_plano_recuperacao`; written 2026-12-11). A file-only guide in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value. Read by hand
with curl (GET) between 03:10:38 and 03:11:00 (-03), about one request a second, User-Agent `research-client/1.0` on every request;
the server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br` (the links inside the
documents were not followed) or `sima.curitiba.pr.gov.br` was fetched; no login, form, protocol or personal data. A mistake of
order: `robots.txt` was requested after the reads, at 03:18:04 to 03:18:07, not before: `meioambiente.curitiba.pr.gov.br/robots.txt`
answered 302 to its error page (200, HTML, no rule, as in the earlier batches; requested twice, once following the redirect) and
`mid.curitiba.pr.gov.br/robots.txt` 404; nothing was read from a host that forbids it.

- Lookups made, nothing else, all 200: `meioambiente.curitiba.pr.gov.br/conteudo/protocolo-de-licenciamento-ambiental/2043` (45,057
  bytes) and eight files of `mid.curitiba.pr.gov.br`: `2023/00376883.pdf` and `2023/00376882.pdf` (used), `2023/00376912.pdf`,
  `2023/00376857.pdf`, `2020/00304768.pdf`, `2026/00463684.pdf`, `2025/00462152.pdf` and `2025/00461511.docx` (read or opened, not used).
- `pra_plano_recuperacao` (Carta 1087): the page lists "PRA - Autorização para execução de Plano de Recuperação Ambiental" under
  "Licença e Análise Ambiental de Áreas Verdes" with this id, and, under "Documentos complementares de Áreas Verdes", the two
  documents. Written from `00376883.pdf` (SMMA orientations for the Plano de Recuperação Ambiental, "Última atualização do
  documento: 06/02/2023") and `00376882.pdf` (orientations for the Plano de Enriquecimento Florestal for small areas), both read
  whole. The page does not say which document serves which request; the Carta title names both ("Áreas Degradadas e Enriquecimento
  Florestal"). The "180 dias" validity of the property registration is written "cento e oitenta dias" in the guide only because
  `test/remoteGuides.test.ts` rejects the digits 180 as an emergency number.
- Left generated because the source diverges from the Carta link: RAP 1327. The page lists it with the "Termo de Referência para
  elaboração do RAP" (`00376912.pdf`, 13 pages, read whole, no update date), whose section 4 says the RAP is delivered on paper at
  the Secretaria (5 printed copies) and in digital form, while the Carta title says "Portal SIMA Online" (not read). No source read
  fits the two together, so no guide cites both. The draft guide is in the history of this branch (commit ca4e9dd) for the owner.
- Read and not used: `00376857.pdf` ("Relação de Documentos Adicionais por Tipo de Atividade", 28/03/2022) names no AFU, LP, LI, LO or
  DLA; `00461511.docx` (Memorial Descritivo, read in part) mentions AFU and LO once, in a note on companies that collect construction
  waste. So the page group alone ties them to the economic-activity titles (1320, 1235, 1340, 1321, 1332, 1238, 1341 listed; 1236,
  1285, 1286, 1287, 1288 not listed), too weak: those stay generated. `00304768.pdf` (LO renewal for fuel storage, SASC; read in
  part) mentions ADA and RET only as steps for such sites, so 1240 and 1241 stay generated. `00463684.pdf` is image-only (no text);
  `00462152.pdf` (SINAFLOR, 2.4 MB) was downloaded and not read.
- Left generated, with the reason. Usefulness 3: none changed; the page still lists 1331 and 1270 with no document of their own and the
  rest keep the reasons of the fourth and fifth batches (963 Hospital Veterinário: health, skipped by rule). Usefulness 2: EIA 1326 (the
  page lists it with no document), FAU 1277, APO 1323, ETR 1329 and AUS 1085 (listed, but no document read describes them; the
  image-only PDFs of the group were not read by eye), AUS 1273 (not listed), DLA 1237 and 1239 (a dispensation, not a licence: the
  "Relação" speaks of "licenciamento"). Not examined: the rest.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only the title above changes route (checked
  against all 769 titles, before and after). The Carta text is truncated to a line in that copy, so none of it is quoted.

<a id="meio-ambiente-guides-seventh-batch"></a>

Meio Ambiente guides, seventh batch (`lic_obras_servicos_publicos`, `lic_empreendimento_bosque`; written 2026-12-11). File-only
guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a
`service` value. Read by hand with curl (GET) between 03:38:30 and 03:40:04 (-03), about one request a second, User-Agent
`research-client/1.0` on every request; the server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br`, `sima.curitiba.pr.gov.br` or `protecaoanimal.curitiba.pr.gov.br` was fetched; no login, form, protocol or
personal data. `robots.txt` was requested first on each host, before any other request to it: `meioambiente.curitiba.pr.gov.br` 302 to
its error page (not followed this time; the earlier batches followed it to a 200 HTML page with no rule), `mid.curitiba.pr.gov.br` 404, `procec.curitiba.pr.gov.br` 404 (PROCEC itself was not
requested), `156.curitiba.pr.gov.br` 200 with only `Disallow: /APP/`, `portal-faunasilvestre.curitiba.pr.gov.br` 404.

- Lookups made, nothing else, all 200 unless said: on `meioambiente.curitiba.pr.gov.br/conteudo/`, `protocolo-de-licenciamento-ambiental/2043`
  (used), `recursos-hidricos/360`, `pracas/1265`, `consultas/2046`, `protocolo/2045` and `locais/1258` (read, not used); on
  `mid.curitiba.pr.gov.br`, `2026/00463705.pdf` and `2026/00463682.pdf` (used), `2026/00463680.docx` (used, the model declaration),
  `2026/00463686.pdf`, `2026/00463679.docx`, `2026/00464021.docx` and `2023/00376857.pdf` (read, not used);
  `portal-faunasilvestre.curitiba.pr.gov.br/animal-em-risco` (read for the wasp title, not used); and one `156.curitiba.pr.gov.br` guess at
  a category URL (`/Servico/Categoria/Animais/6`) that answered 404 and was not retried.
- The three PDFs have no text layer (`pdftotext` returns nothing), so they were read by eye as page images; every figure the guides give
  was read twice (the licence lists of `00463682` repeat as item 7 of the LP in `00463705`, and the plant criteria close both, `00463686`
  among them) except the 90-day registration validity and the 100 m SASC radius, read once, and only the first is given. None of the
  three carries an update date.
- `lic_obras_servicos_publicos` (Carta 1322): the protocol page lists "LP, LI, LO para obras ou serviços públicos - SIMA Online" with
  this id, and `00463705.pdf` ("Documentos complementares para licenciamento ambiental de obras/serviços públicos e critérios para
  apresentação de plantas, projetos e levantamentos") has sections for LP, LI, LO and RLO. The guide summarises them and says the
  document calls itself complementary and that the Carta page and SIMA (Carta link `sima.curitiba.pr.gov.br/tipo-solicitacao`,
  `robots.txt` `Disallow: /`) were not read; nothing in the document names a channel, so it does not contradict that link.
- `lic_empreendimento_bosque` (Carta 1325): the page lists "Licenciamento ambiental de empreendimento imobiliário COM supressão de vegetação
  nativa (Bosque)" with this id and, in the same group, `00463682.pdf` ("Documentos adicionais para projetos com previsão de supressão
  (corte) de vegetação ... Bosque Nativo Relevante", items A to K, "para análise do licenciamento ambiental"). Same SIMA link, same
  reading. The page lists the model `00463680.docx` ("Declaração de inexistência de atingimento por área úmida"); the PDF only says
  "modelo da SMMA", so the guide says the page lists it. The model names AEO and LI as its object, not this licence: no AEO claim is made.
- Left generated, with the reason (72 Meio Ambiente titles were generated-only in the Carta copy of 2026-12-09, not 83). Usefulness 3:
  1331 (AEO; listed with no document of its own, the only document that names AEO is the area-úmida declaration) and 1270 (AAE canteiro;
  listed, no document names it); 577, 857, 817 and the education services (395, 469, 850, 2001, 2002): not re-examined, the reasons of
  the fourth batch stand and nothing read now ties them (the page lists no 577 or 857; its ARP is id 1272); 963 (Hospital Veterinário)
  skipped by rule (health). Usefulness 2: 1323 (APO; the document requires its favourable opinion but does not describe it), 1276 and
  1269 (DIV and DIR; listed, no document), 2142 (ARH; the page lists ARH as 1271, not 2142), 1086, 1083, 1084, 1085, 1277 and 1329
  (listed, no document of their own); 892 (wasps) and 2329 (dead animals): no source read names them; the Rede de Proteção Animal
  group (540, 673, 674, 894, 2326): host unreadable since the fourth batch, not asked again; 885 (Resgate Animal) skipped by rule
  (emergency). Not examined: the rest.
- Health or emergency channels, for the separate batch: 963 and 885; castração and microchipagem (673, 2326, 540) are veterinary
  programmes, not examined.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only the two titles above change route (checked
  against all 769 titles, with the coverage script and with the router, before and after). The Carta text is truncated to a line in that
  copy, so none of it is quoted.

<a id="meio-ambiente-guides-eighth-batch"></a>

Meio Ambiente guides, eighth batch (`recurso_fiscalizacao_ambiental`; written 2026-12-11). A file-only guide in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value. Read by hand with
curl (GET, and the read-only `POST`s of the earlier PROCEC batches) from 04:04 to 04:20 (-03), about one request a second (a few
pairs back to back), User-Agent `research-client/1.0` on every request; the server never contacts these hosts; nothing from
`servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br`, `sima.curitiba.pr.gov.br` or `legisladocexterno.curitiba.pr.gov.br` was fetched;
no login, form, protocol or personal data. `robots.txt` was requested first on each host that was read, at 04:04:30 and after: `meioambiente.curitiba.pr.gov.br`
302 to its `/Erro/404`, followed, 200 HTML (4,171 bytes) with no rule, as in the earlier batches; `mid.curitiba.pr.gov.br` 404;
`procec.curitiba.pr.gov.br` 404; `156.curitiba.pr.gov.br` 200 with only `Disallow: /APP/`. Six guessed hosts for the education services
(`escolasustentabilidade`, `educacaoambiental`, `jardimbotanico`, `aguasdecuritiba`, `sustentabilidade` and `educacao-ambiental`, each
`.curitiba.pr.gov.br/robots.txt`) did not answer (curl code 000, no connection): nothing more was asked of them.

- `recurso_fiscalizacao_ambiental` (Carta 922 "Fiscalização Ambiental - Recursos Administrativos"; its Carta link is empty in the copy). Written
  from PROCEC subjects 7086 (recurso 1ª instância, MALF, the defesa prévia) and 7087 (recurso 2ª instância, CMMA), read by `POST
  /Home/InformacaoAssunto` with their `idAssuntoTema` (120 and 121); the page `meioambiente.curitiba.pr.gov.br/conteudo/fiscalizacao-ambiental/1791`
  ("Protocolo de Fiscalização Ambiental") has a first sentence that, after its first words, is the Carta line's ("atua no atendimento de denúncias de poluição ambiental das atividades"), and lists four requests (atendimento de notificação,
  defesa prévia, recurso em 2ª instância, levantamento de embargo) that PROCEC holds, by name, as the four subjects of its theme "Fiscalização
  Ambiental" (42): 7089, 7086, 7087 and 7502. The first and last are already in `notificacao_ambiental`; the guide takes the other two. The
  subjects give no deadline in days: the guide says "o prazo indicado no próprio auto" and sends the 2ª instância deadline to Lei Municipal
  15.852/2021, which the subject cites; every document item is listed. The tie is by name and by that page, not by a code in a Carta
  link, so the guide says it is not confirmed (the Carta page was not read) and names it in its `note`.
- The third batch left 922 on the generated guide with no reason written (its test pinned the title as generated); this batch changes that pin in
  `test/guidesMeioAmbienteThirdFile.test.ts` on the evidence above, for the owner to confirm.
- The generic 2ª instância title (1336) keeps the generated guide, as the third batch decided: its Carta link is the PROCEC protocols page and
  PROCEC has one 2ª instância subject per kind of infraction (7087, 7210, 7471, 7546). The new theme evidence is for the owner to weigh; this
  batch does not change that title. The 1ª instância title of the page (1335) is a Serviços Funerários entry whose link carries 65||7559 and is not touched.
- Lookups, all 200 unless said. `meioambiente.curitiba.pr.gov.br/conteudo/`: `fiscalizacao-ambiental/1791` (used), `protocolo-de-licenciamento-ambiental/2043`,
  `educacao-ambiental-material-grafico/1993`, `consultar-solicitacao-em-andamento/270`, `consultar-licencas/1247`, `valores-das-taxas-ambientais/269`,
  `recursos-hidricos/360`, `unidades-de-conservacao/1258`, `arvores-imunes-ao-corte/730`, `protocolo/2045`, `consultas/2046` and
  `licencimento-e-fiscalizacao-ambiental/2044` (twice) (read, not used); `contatos/380`, `curitiba-verde/756`, `aguas-de-curitiba/762`,
  `resultado-das-solicitacoes-de-cortes-de-arvores/271` and `pracas/1265` (341 KB) (requested and saved, not read). PROCEC: `POST /Home/Temas`
  (`idSecretaria=4`); `POST /Home/Assuntos` for themes 15, 18, 19, 23, 41, 42, 50, 51, 65 and 86; the two `GET /Home/Index/<code>` pages the guide links (7086 and 7087, 200, 10,237 bytes each, 04:19:36 to 04:19:41); four `GET /Home/AssuntoPorCodigo` (the
  `?codigo=` form for 7086, 7087 and 7089 and the path form for 7086), each 200 with an empty body; five `POST /Home/InformacaoAssunto` that
  answered 500 (one with `codigoAssunto=7086`, four from a shell mistake that sent the parameter empty; the endpoint wants `idAssuntoTema`), then
  one 200 each for `idAssuntoTema` 120 (7086), 121 (7087), 117 (7089) and 123 (7116); 7089 and 7116 were read and not used. `156.curitiba.pr.gov.br`: the home page and
  `/Servico/Veja-todos-servicos-...` (searched for praça, marimbondo, vespa, enxame, morto, jardim, parque, bosque, roçada and vegetação: only
  the tree and Coleta categories answered). `mid.curitiba.pr.gov.br`: `2026/00463679.docx`, `2026/00463680.docx` and `2026/00464021.docx`, read
  through `word/document.xml` and `word/header1.xml`: a negative-property declaration, the area-úmida declaration (it names AEO and LI) and
  the SIMA electronic-request responsibility term, all blank forms.
- Left generated, with the reason (70 Meio Ambiente titles were generated-only in the Carta copy of 2026-12-09 on main 23d4afe, 69 after this
  guide). Usefulness 3: the education services (395, 469, 850, 2001, 2002): the Secretaria has only the page of printed materials (17 PDFs of posters, flyers,
  banners, folders and booklets) and, per the fourth batch, contacts, and the guessed hosts did not answer; the Jardim Botânico page that page 1258 links is on `www.curitiba.pr.gov.br`, which answered 403 to the
  third batch and was not asked again; 577, 817 and 857: the reasons of the fourth batch stand and nothing read now ties them; 1270 and
  1331: the page lists them with no document of their own, and the only Word forms of the group are the blank declarations above; 963
  (Hospital Veterinário Municipal) skipped by rule (health). Usefulness 2: 2004 (PROCEC 7116 re-read: it is still the call of the 2026-2028
  council election, registration 1 to 20 April 2026, closed); 561 (the 2026 fee table of page 269 cites Decreto 2673/2025 and is year-bound, so
  no amount is given; the Carta link, `sima.curitiba.pr.gov.br/licenciamento/pesquisar`, is the list of requested and granted licences that page 1247 describes, not read);
  2142 (page 360 is the hidrossanitário page, and the protocol page lists ARH as 1271, not 2142); 2134 (the protocol page lists the integrated AEO as 1330); 576
  (page 260 is four links, one to the legislation system this project does not use); 358 (page 1258 is a list of links, no text of the service);
  2109 (no Carta text), 718, 719, 720 and 575 (a one-line Carta text and no link; page 2044 is three links, no tie); 892 and 2329 (the Central 156 all-services page, searched by keyword only, has no
  wasp, dead-animal or praça line, and the wasp link is a login); 373 (no source tied). Health or emergency, for the separate batch: 963 and 885;
  castração, microchipagem and the Rede de Proteção Animal group (673, 2326, 540, 674, 894) are not examined. Not examined: the rest.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only title 922 changes route (checked against all 769
  titles with the coverage script's matcher, before and after, main's `guides.json` against this one). The Carta text is truncated to a line in that
  copy, so none of it is quoted. The synthetic ids 9200 to 9202 of `test/eval/world.ts` and 9200 to 9204 of the new test are in catalogs of their own; `test/cityServiceGuide.test.ts` also uses 9201 and 9202 in another catalog, never merged with them.

<a id="meio-ambiente-guides-ninth-batch"></a>

Meio Ambiente guides, ninth batch (`recurso_2a_instancia_ambiental`, `legislacao_ambiental_municipal`; written 2026-12-11) and nine skip
entries. File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`,
never a `service` value. Read by hand with curl (GET, and the read-only `POST`s of the earlier PROCEC batches) from 15:08 to 15:28 (-03, from the file times of the saved responses),
about one request a second, User-Agent `research-client/1.0` on every request, redirects off (no `-L`): the only redirects followed were
by hand, on the same host, after reading their `Location` (the `robots.txt` 302 of `meioambiente` to its `/Erro/404`, and three 301s of
`meioambiente` to its own renamed paths). The server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br`, `legisladocexterno.curitiba.pr.gov.br` or `aguarde.curitiba.pr.gov.br` was fetched, and nothing from `sima` beyond
its `robots.txt`; no login, form, protocol or personal data. `robots.txt` was requested first on each host: `meioambiente.curitiba.pr.gov.br`
503 once (15:08:38), then 302 to `/Erro/404`, followed to see its answer: 200 HTML (4,171 bytes) with no rule, as in the earlier batches;
`mid.curitiba.pr.gov.br` 404 (nothing else was requested from it); `procec.curitiba.pr.gov.br` 404; `sima.curitiba.pr.gov.br` 200 with
`Disallow: /` (nothing else requested); `protecaoanimal.curitiba.pr.gov.br` 403 (nothing else requested).

- Lookups, all 200 unless said. `meioambiente.curitiba.pr.gov.br`: the home page; `conteudo/` pages `legislacao-municipal-sobre-meio-ambiente/260`,
  `leis/2624`, `decretos/2625`, `portarias/2626` and `resolucao/2677` (used), `protocolo-de-licenciamento-ambiental/2043`,
  `licencimento-e-fiscalizacao-ambiental/2044`, `locais/1258` and `rede-de-protecao-animal/757` (used for the skip notes), `contatos/380`,
  `educacao-ambiental-material-grafico/1993`, `aguas-de-curitiba/762`, `curitiba-verde/756`, `eiarima/1244`, `laudos-tecnicos/3049`,
  `limpeza-publica/1255`, `museu-botanico-municipal-de-curitiba/283`, `colecoes-botanicas/1254`, `reservas-particulares-do-patrimonio-natural-municipal/254`,
  and, after a same-host 301 each, `reserva-particular-rppnm/1259`, `sobre-pesquisa-flora-e-fauna/282` and `mudancas-climaticas/758` (read, not used);
  `planos-municipais/1248` (requested and saved, not read); `sitemap.xml` and a `/busca` query answered 503 and were not retried. PROCEC: `POST /Home/Temas`
  (`idSecretaria=4`); `POST /Home/Assuntos` for themes 15, 18, 19, 23, 41, 42, 50, 51, 65 and 86; `POST /Home/InformacaoAssunto` for `idAssuntoTema` 121 (7087),
  142 (7210), 215 (7471) and 266 (7546), used, and 282 (7560, MASE, read, not described); the four `GET /Home/Index/<code>` pages the guide links (7087, 7210,
  7471 and 7546, 200, 10,237 bytes each, 15:27:38 to 15:27:41: the same page shell, the subject text comes from the `POST`s above); and `GET /Home/Protocolos` (the Carta link of 1336),
  which answered 302 to `/`, not followed.
- `recurso_2a_instancia_ambiental` (Carta 1336). Its Carta link is the PROCEC protocols page (not requested), so no code ties it to one subject; the
  third Meio Ambiente batch left it generated, and the eighth confirmed it, because PROCEC has one 2ª instância subject per kind of auto. This
  batch answers that by listing all four, each as its own step, with its own deadline and document list and a `when` that names the kind
  (Fiscalização Ambiental, MALP, MAPCF, hidrossanitário); the guide says it cannot tell which kind the auto is and sends the citizen to the auto and the
  decision of the 1ª instância. Deadlines are only what each subject says: 7087, the Lei Municipal 15.852/2021, no number of days; 7210, "no prazo
  indicado" counted from the ciência of the parecer; 7471, up to 20 dias úteis; 7546, the one in the auto. 7087 and 7210 share a document list; 7471
  has its own; 7546 lists none and points to the "Anexe os Documentos" tab. The twin 1ª instância title (Carta 1335) is filed under Serviços
  Funerários and links MASE subject 7559; theme 65 has a MASE 2ª instância subject (7560, deadline "5 dias úteis" in that subject): neither is
  described, the guide says MASE has its own subject, and both titles keep the generated guide. This reverses the earlier decision to leave
  1336 generated; the owner may revert it by removing the guide.
- `legislacao_ambiental_municipal` (Carta 576, no online link). The Secretaria page 260 names the same acts the Carta line says the citizen
  can consult ("alguns dos atos normativos", in four lists); the guide opens the page and the four lists and gives the content of no act, fee or
  penalty. The list items link to `legisladocexterno` (not opened) or to `mid.curitiba.pr.gov.br` PDFs (not opened), in different proportions in each list.
- Skip entries (`no_primary_source`), each checked in this batch: 2001 and 2109 (Carta sections with no link and no text, from the local copy);
  674 (`protecaoanimal` `robots.txt` 403; page 757 only mentions periodic adoption
  events); 1086, 1269, 1270, 1276, 1277 (Carta link on `sima`, `Disallow: /`; the protocol page 2043 lists each with no document of its own; for 1086
  and 1270 the portaria on AAE is on `legisladocexterno`); 1329 (Carta link on `servicodigital`, `Disallow: /` read in earlier batches, not requested here;
  same page 2043).
- Left generated, with the reason. Usefulness 3: 2002, 395 and 469 (page 380 lists the Departamento de Educação Ambiental with a phone and an
  e-mail, but no page read says these services are requested there; page 282 says visits are booked in advance without a channel; the Jardim
  Botânico page is on `www.curitiba.pr.gov.br`, not read); 850 (page 762 describes the project and its materials and offers nothing to request); 1331
  (page 2043 lists it with no document of its own, and the only document of the group that names AEO was read in the seventh batch);
  577, 817 and 857 (the reasons of the fourth batch stand, nothing read now ties them); 963 (Hospital Veterinário, health, skipped by rule).
  Usefulness 2: 986 and 987 (page 1259 lists the RPPNM services as links to the Carta, page 254 lists decrees on `legisladocexterno`: no procedure text);
  471 (page 283 sends the identification request to the Carta page on `www.curitiba.pr.gov.br`, not read, and its e-mail is for scheduling research visits);
  2004 (PROCEC 7116 was not read again); 718, 719, 720 and 575 (one-line Carta text, no link, page 2044 is three links); 561, 1083, 1084, 1085, 1273,
  2134, 2142 and the licence, AFU, DLA and ARA titles on `sima` (not re-examined; their reasons in the earlier batches stand); 892, 2329, 373,
  560 and 851 (no source read names them); 358 (page 1258 is nine links with no text of the service, but four of them are same-host pages not
  read for it, such as the list of praças, so "no source" is not confirmed). Health or emergency, for the separate batch: 963 and 885; the
  castração, microchipagem and Rede de Proteção Animal titles (673, 2326, 540) are veterinary programmes, not examined; 894 (banco de ração) is
  not examined either and is not filed as health. Not examined: the rest.
- Reversals, for the owner to confirm. 1336 (above) and 576: the eighth batch left 576 generated because the page it found led to the
  legislation system; here the four lists are pages of the Secretaria's own host, the guide opens only those and gives the content of no act. Pins
  changed with them: the 2ª instância title is now served by the new guide in `test/guidesMeioAmbienteThirdFile.test.ts`,
  `test/guidesMeioAmbienteProcecFile.test.ts` and `test/guidesMeioAmbienteEighthFile.test.ts`, and eval question q395 now expects
  `recurso_2a_instancia_ambiental` (its text changed too: it no longer asks about the Fiscalização guide).
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only titles 576 and 1336 change route (all 769 titles run
  through `titleRoutesTo` with main's `guides.json` and this one). The Carta text is truncated to a line in that copy, so none of it is quoted.
  The synthetic ids 9230 to 9234 of `test/eval/world.ts` and 9230 to 9236 of the new test are in catalogs of their own.

<a id="imovel-guides-third-batch"></a>

Imóvel e Construção guides, third batch (`cvco_demolicao`, `alvara_obra_projeto`, `evento_grande_porte`,
`evento_esportivo_area_publica`; written 2026-12-11). File-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value. Read
by hand with curl on 2026-12-11, a browser User-Agent, about one request a second; the server never contacts these hosts;
nothing from `servicos.curitiba.pr.gov.br` was fetched; no login, form, protocol or personal data.

- `cvco_demolicao` (Carta 362 "Certificado de Vistoria Conclusão Obras - CVCO", 189 "Certidão de Demolição"): the
  Secretaria Municipal do Urbanismo page `urbanismo.curitiba.pr.gov.br/Conteudo/manuais-e-modelos-uce/353` lists the
  "Manual do Usuário" of the CVCO and of the Certidão de Demolição as `mid.curitiba.pr.gov.br/2021/00320285.pdf` (38 pages,
  "3ª edição, julho de 2021"), read except the last two pages (error messages).
- `alvara_obra_projeto` (Carta 175 "Alvará de Obra - Emissão Eletrônica", 944 "Certidão de Aprovação de Projeto - Emissão
  Eletrônica"): the same page lists `mid.curitiba.pr.gov.br/2020/00304555.pdf` (86 pages, "3ª edição, setembro de 2020"); read
  in part: the introduction, the first stage, the lot and project tabs in summary, the owners and responsibility terms and the
  follow-up. The field-by-field chapters of the project tab and the sublote de condomínio chapter were not read.
- Both manuals carry an all-rights-reserved notice and are 2020 and 2021 editions: the guides paraphrase, quote nothing,
  name the edition, and say the rules may have changed. The page itself says to follow its links for the current file. No fee
  amount and no deadline in days is given. The Carta links of the four titles are the Serviço Digital portal
  (`servicodigital.curitiba.pr.gov.br/robots.txt`: `Disallow: /`), not read, so its screens are not described. An earlier note
  of this file (PROCEC guides of Imóvel e Construção, "Not written") left these services out for that reason; the manuals are
  the new source, the portal is still unread.
- `evento_grande_porte` (Carta 2092) and `evento_esportivo_area_publica` (2095): PROCEC subjects 7340 and 7343 (tema Eventos,
  Urbanismo), whose Carta links carry the code and whose Carta text matches the subject. Each: `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>`,
  then `POST /Home/InformacaoAssunto` with the body `idAssuntoTema=<id>`; `GET /Home/Index/7340` and `/7343`, the links the guides give, answered 200. The first POST of every code, with the bare number as
  body, got an HTTP error page (no data; 13 requests in all) and was repeated with the parameter name. Same method for 7539, 7677, 7775,
  7776, 7779, 7640, 7010, 7790, 7041, 7309 and 7763 (read, not written, below); for 7478 the GET returned an empty body.
  Both subjects state no analysis fee, and name an e-mail for questions. They list an ambulance contract and the Corpo de Bombeiros,
  Polícia Militar and DEMAFE consents as documents of the organizer: the guides give no emergency contact.
- Other requests: `urbanismo.curitiba.pr.gov.br` (`robots.txt` redirected to its 404 page, no rule): `/`, `conteudo/controle-de-edificacoes/3031`,
  `conteudo/solicitacao-de-servicos-online/218`, `conteudo/legislacao-smu/229` (not used); `mid.curitiba.pr.gov.br/2020/00304556.pdf`
  (the generic Licenciamento Urbano manual, 23 pages, read and not used: it gives the flow, no per-service rule);
  `robots.txt` of `mid` and `procec` (both 404) and of `servicodigital` (above); refused to curl: `www.curitiba.pr.gov.br` (`robots.txt` and
  `conteudo/analise-de-projetos-de-drenagem/621`, 403) and `guiaamarela.curitiba.pr.gov.br` (403), not worked around.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): only the six titles above change route
  (checked against all 769 titles, before and after, with the routing rule of `scripts/coverage-report.mjs`); `notFor`
  keeps retificação, segunda via, cancelamento, prorrogação and transferência titles on the generated guide.
- Left generated, with the reason. Carta text and link disagree: 689 "Cosedi - Fiscalização Segurança de Edificações" (text:
  report cracks; link: PROCEC 7790, the appeal) and 2090 "Carta de ciência - editais culturais" (text: events on private property;
  link: 7539, the carta de ciência). Portal unreadable and no manual rule per service: 176, 178, 700, 177, 179, 180, 699, 701 to
  704 (Licenciamento Urbano), 819, 820, 943, 2557 (potencial construtivo), 527, 528, 903, 904, 220. Hosts not read: 925 and 926 (`potencialconstrutivo*`), 764 (`geocuritiba.ippuc.org.br`), 1318 (Agenda Online). Other: 197 (403), 1275 (SIMA
  environmental CVC), 919 (link: a PROCEC service page on `www.curitiba.pr.gov.br`, 403), 124 (7041, one sentence), 285 and 918 (links point to 7763, the De Volta ao Centro ISS reduction,
  and 7309, the substitution of drainage projects), 2357 (7010 is for the registry offices only), 2350 (no answer), 391, 1925, 2314 (no link). Read, the Carta text
  matching, and left for a later batch to keep this pull request within 400 lines: 1899 (7640) and 2500 (7779). Business
  subjects, 7677 read and 7775, 7776 only fetched (2495, 2388, 2389; their Carta text was not compared). Not examined: the rest of the 63.
- Not given, because no page read states it: any fee, any deadline in days, what the Serviço Digital screens ask today.

<a id="imovel-guides-fourth-batch"></a>

Imóvel e Construção guides, fourth batch (`recolhimento_10_area_liquida`, `termo_execucao_obra_viaria`,
`subvencao_economica_centro`, `domingo_centro_patrocinio`; written 2026-12-11). File-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value. Each is
written from the public detail of one or two PROCEC subjects, read by hand with curl on 2026-12-11, a browser User-Agent,
about one request a second; the server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br` was fetched;
no login, form, protocol or personal data.

- Method per code: `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>` (200), `GET /Home/Index/<code>` (200, the link each
  guide gives) and `POST /Home/InformacaoAssunto` with `idAssuntoTema=<id>`. The first two POSTs, for 7640 and 7779, sent
  without the cookie of `GET /Home/Index/<code>` and without `X-Requested-With: XMLHttpRequest`, got HTTP 500 (an error page,
  no data); with both, every POST answered 200 with one `DOCUMENTO` entry, and no other PROCEC request failed.
  `procec.curitiba.pr.gov.br/robots.txt` answered 404 on 2026-12-10 ([second batch](#procec-guides-imovel-second-batch)); not asked again.
- `recolhimento_10_area_liquida` (Carta 1899): subject 7640 "Recolhimento de valores - 10% área líquida / e-SUP" (Urbanismo,
  tema Cadastro Técnico). The Carta link carries 7640 and the start of the Carta excerpt is the start of the subject text. Facts: the
  CMU decision, art. 15, II of Decreto Municipal 255/2026, the valuation by the SMF reference value used for the ITBI, the
  protocol resulting only in the guia de recolhimento, indeferimento without CMU anuência. No documents, fee amount or
  deadline is given.
- `termo_execucao_obra_viaria` (Carta 2500): subject 7779 "Compromisso execução arruamento / e-SUP" (same tema). The Carta
  entry has no link (`online` null), so the guide is matched by name and says so; the start of the Carta excerpt is the
  start of the subject text. Facts: the model of Decreto 255/2026, the garantia over remaining lots equal to the budgeted works,
  analysis by the SMU with possible complementações.
- `subvencao_economica_centro` (Carta 2388, 2389): subjects 7776 and 7775 (Subvenção Econômica, secretaria "De volta ao
  Centro"), the codes in the two Carta links; their texts are identical (3,506 characters after removing tags) and the
  Carta excerpts open them. Facts: up to 25% and up to 50% reimbursement, the mandatory and optional documents, the lists
  by kind of owner and proponent, consórcio. The Edital and the Anexo IV are not linked by the subject and were not read;
  the page gives no dates, so the guide does not say whether registrations are open.
- `domingo_centro_patrocinio` (Carta 2495): subject 7677 (SGM, tema Cópia de Protocolos 156), the code in the Carta link, the
  Carta excerpt equal to the subject's opening. Facts: sponsors, no financial transfer, publicity as the only counterpart,
  the document list (it ends at the licença sanitária) and the sponsor's duties. Corpo de Bombeiros and Vigilância Sanitária
  appear only as licences the sponsor must obtain: the guide gives no emergency contact.
- Read and not used. The Secretaria Municipal do Urbanismo page `urbanismo.curitiba.pr.gov.br/Conteudo/manuais-e-modelos-uce/353`
  (200), re-read for per-service sources: the seven `.docx` authorization models of 2024 (`mid.curitiba.pr.gov.br/2024/00429236`
  to `00429242`, 200), the 2025 PDF tutorial of project files (`2025/00461646.pdf`, 37 pages, 200), and again the 2020
  Licenciamento Urbano manual (`2020/00304556.pdf`, 25 services listed, one generic flow). Each model says only who signs and
  what is authorized, never when it is required, and the manual gives no rule per service, so no guide was written for
  176, 178, 180, 699 to 704 and 179. The tutorial is about printing project PDFs, not a Carta service. `robots.txt` of `urbanismo` and `mid` as recorded in the
  [third batch](#imovel-guides-third-batch) (404 or a redirect to the 404 page, no rule); not asked again.
- Fetched by mistake: the annex of the decree that subject 7779 names is on `legisladocexterno.curitiba.pr.gov.br`. It was
  requested once before that host's `robots.txt` was read, and `robots.txt` says `Disallow: /`, against CONTRIBUTING's
  robots rule. The response was deleted after its first 2,500 characters were printed; nothing from it is used, quoted or
  linked, and the guide only says the subject page tells where to get the model.
- Decided by the operator on 2026-12-11: 702, 703, 180 and 704 stay on the generated guide, with no guide that only lists
  the 2024 authorization models, because those models do not say when each one is required.
- Left generated, with the reason. Usefulness 3 (the nine are 176, 178, 197, 391, 689, 700, 819, 1925 and 2314; the reasons are the
  third batch's, and today only their Carta links were read again, plus the Carta text of 176, 178 and 700, nothing new found):
  176, 178, 700, 819 (Serviço Digital portal, robots `Disallow: /`, not read; no per-service rule in any source
  above), 689 (link: PROCEC 7790, the appeal, which the third batch found not to match the Carta text; not re-read), 391,
  1925, 2314 (no Carta link), 197 (link `guiaamarela.curitiba.pr.gov.br`, 403 in the previous batch, not retried). Usefulness 2: the rest of the
  63 as listed in the [third batch](#imovel-guides-third-batch), unchanged; 959 keeps the generated guide for the reason
  given in the second batch. Nothing in this batch involves health or emergency channels.
- Not given, because no page read states it: any fee amount, any deadline, the dates of the edital and of the
  subvenção, what the screens after the login ask.
- Carta side, from the local Carta copy of 2026-12-09 (no request): only the five titles above change route (checked
  against all 769 titles, before and after, with the routing rule of `scripts/coverage-report.mjs`); `notFor` keeps
  cancelamento, retificação and prorrogação of the termo, and prestação de contas and recurso of the subvenção, on the
  generated guide.

<a id="imovel-guides-fifth-batch"></a>

Imóvel e Construção guides, fifth batch (`lote_cadastramento_regularizacao`, `prancha_autenticada_lote`,
`consulta_informativa_lote`; written 2026-12-11). File-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value. Written
from pages of the Departamento de Cadastro Técnico (UCT) of the Secretaria Municipal do Urbanismo and two of its manuals, read by
hand with curl on 2026-12-11 (browser User-Agent, about one request a second, no redirect followed on a page); the server never contacts
these hosts; nothing from `servicos.curitiba.pr.gov.br` was fetched; no login, form, protocol or personal data.

- `robots.txt` per host, asked on 2026-12-11 before the host's first page: `urbanismo.curitiba.pr.gov.br` 302 to `/Erro/404` (an error
  page, no rule, as in the [third batch](#imovel-guides-third-batch)), `mid.curitiba.pr.gov.br` 404 and `procec.curitiba.pr.gov.br` 404:
  read. `servicodigital.curitiba.pr.gov.br` 200 `Disallow: /`, `guiaamarela.curitiba.pr.gov.br` 403 and `sima.curitiba.pr.gov.br` 200
  `Disallow: /`: not read. Asked, no page requested: `centro.curitiba.pr.gov.br` 302 to `/Erro/404`, `ippuc.org.br` 200,
  `geocuritiba.ippuc.org.br` 404 and `potencialconstrutivo.curitiba.pr.gov.br` 404 over http (https gave no answer); the guides only
  name the Mapa Cadastral, which is not on the link allowlist.
- Pages read on `urbanismo` (all 200): `/conteudo/cadastro-tecnico/3032`, Lote Resolvido (`/Conteudo/regulamentacao-da-documentacao-lote-resolvido/350`),
  Prova de Domínio (`/351`), Parcelamento do Solo (`/352`), Manuais e Modelos UCT (`/349`), Alvarás Cadastrados no Lote (`/452`) and
  Plantão Técnico (`/conteudo/plantao-tecnico-como-agendar-seu-atendimento/219`, contact lines). Read, not used: the home page and four
  other pages (Uso do solo, Solicitação de parecer, Fiscalização, Potencial Construtivo). Links to `servicos`, `www.curitiba.pr.gov.br`
  and `legisladocexterno` found in these pages were not fetched.
- Documents on `mid` (200): `2025/00460700.pdf`, Manual do Usuário - Parcelamento do Solo (April 2025, 29 pages of screens read as
  images; the UCT page lists "versão maio/2025"; no rights notice seen); `2022/00336019.pdf`, Consulta de Plantas de Loteamento e
  Projetos de Parcelamento Aprovados (2nd edition, February 2022, 12 pages, all rights reserved: paraphrased, nothing quoted);
  `2022/00345177.pdf`, Mapa Cadastral tutorial (May 2022, read, not used). `procec`: `GET /` (200), `GET /Home/Protocolos` (302, not followed).
- `lote_cadastramento_regularizacao` (Carta 903, 904): the Lote Resolvido page links Carta 903's and 904's service pages (the identity
  check, without reading them) and defines regularização and retificação administrativa; the Parcelamento do Solo page defines
  cadastramento; the 2025 manual's unificação example gives the form (indicação fiscal, matrícula of at most 90 days, termo, answers on
  the project, ART, signed project), the guia de recolhimento (analysis starts after payment, up to 3 business days to clear, overdue
  guide cancels), pendências and outcomes. The requester is the responsável técnico. Not given: any fee amount, the analysis deadline,
  the documents of each modality (Guia de Serviço pages not read), what the portal asks today.
- `prancha_autenticada_lote` (Carta 764): the Lote Resolvido page (the authenticated copy comes from the Mapa Cadastral, no protocol)
  and the 2022 manual (search, Planta and Projeto tabs, croqui foreiro by e-mail); the manual does not say its download is the
  authenticated copy, and the guide says so.
- `consulta_informativa_lote` (Carta 197): the Lote Resolvido and Alvarás Cadastrados pages (compare the CIL with matrícula and plantas;
  alvará situations), the 2022 manual (CIL issued from the lot in the Mapa Cadastral) and the 2025 manual (CIL available when the
  indicação fiscal is active). The Carta link (`guiaamarela`) was not read; the guide says so.
- Left generated, with the reason. Skip entries added (notes in `guides/skip-reasons.json`; the `source_conflict` ones are a choice of
  this batch, the kickoff named only `no_primary_source`): 285, 918 and 689, whose link opens a PROCEC subject (7763, 7309, 7790;
  `GET /Home/Index/<code>` and `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>`, both 200) titled differently from what the Carta
  text describes (only the title was read), and 2350 (7478: 200 with an empty body, twice). Read for the same check, not written: 2357
  (7010, plus one `POST /Home/InformacaoAssunto`, `idAssuntoTema=154`: "acesso exclusivo para os serviços de registros de imóveis") and
  124 (7041, one sentence, as in the third batch). Not written: 220 (only a definition and the prova de domínio page) and 760 (only a
  `.docx` model). Usefulness 3, left generated: 700, 176, 178, 819 (Serviço Digital portal, `Disallow: /`, and the reasons of the
  [third](#imovel-guides-third-batch) and [fourth](#imovel-guides-fourth-batch) batches, not re-read) and 391, 1925, 2314 (no Carta
  link; no source looked for here). The other portal-only services (177, 179, 180, 699, 701 to 704, 820, 943, 2557, 527, 528), 959,
  1275 and 1324 keep those reasons; every other generated-only service was not examined. Nothing here involves health or emergencies.
- Carta side, from the local Carta copy of 2026-12-09 (no request): only the four titles above change route (checked against all 769
  titles, before and after, with the routing rule of `scripts/coverage-report.mjs`); `notFor` keeps cancelamento, retificação and
  CIL alertas titles on the generated guide.

<a id="cohab-guides-first-batch"></a>

Cohab guides, first batch (`cohab_alvara_simplificado`, `cohab_segunda_via_boleto`, `cohab_transferir_financiamento`, `cohab_escritura`;
written 2026-12-11). File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached
through `carta_id`, never a `service` value. Written from pages of the Cohab site (`cohab.curitiba.pr.gov.br`), read by hand with curl
on 2026-12-11 (User-Agent `curitibai-mcp/0.135 (+https://github.com/Bossmann007/curitibai)`; the robots checks and the first pages were requested back to back, the later pages about two seconds apart); the
server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br` or `www.curitiba.pr.gov.br` was fetched; no login, form,
protocol or personal data.

- `robots.txt` per host, asked on 2026-12-11 before the host's first page: `cohab.curitiba.pr.gov.br` 302 to `/Erro/404` (followed
  once to see the answer: 200 HTML error page, no rule, as `urbanismo` in the [fifth Imóvel batch](#imovel-guides-fifth-batch)): read.
  `mid.curitiba.pr.gov.br` 404 and `procec.curitiba.pr.gov.br` 404: asked, no page requested here. Not asked, no page requested:
  `www3.cohabct.com.br` and `www2.cohabct.com.br` (the Carta links of services 73, 87, 1094 and 2107; not on the link allowlist, so
  the guides never link them), `agendaonline.curitiba.pr.gov.br` (named only as the Agenda Online guide). Redirects: only the page
  `/conteudo/imoveis-cohab/1933` answered 301 to `/conteudo/empreendimentos-cohab/1933` on the same host, requested by hand; no
  redirect was followed on any other page and no `aguarde` host was reached.
- Pages read on `cohab` (all 200), each saved by the author for the PR: home (its `/conteudo/` links were listed to find
  the pages below), address and Contatos pages (`/conteudo/enderecos-de-atendimento/1868`, `/conteudo/contatos/411`), Dúvidas
  Frequentes (`/conteudo/duvidas-frequentes/1869`), Transferência (`/conteudo/transferencia/1862`), Quitação (`/conteudo/quitacao/1861`)
  and Projetos gratuitos para construção e ampliação (`/conteudo/projetos-gratuitos-para-construcao-e-ampliacao/1860`). Pages 1860
  and 1862 are not in the home menu; 1862 is linked from the Dúvidas page, 1860 from none of the pages read (a web
  search restricted to the Prefeitura hosts gave its address; nothing from the search summary is used) and it shows no date, which
  the guide note says. Read, not used: Fila de Inscritos (`/1907`), Como conquistar seu imóvel (`/1842`), Tabela de Tarifas (`/1867`,
  the table ties no item to a service), Empreendimentos (`/1933`) and Convocados (`/1889`; it lists classified applicants by month, by title
  only: no list was opened), Sobre (`/1793`, fetched, not read).
- `cohab_alvara_simplificado` (Carta 89, 642): the page 1860 for the conditions, the two documents it lists, the contact lines, the
  45-day average and the CVCO; the Alô Cohab line from the Contatos and Dúvidas pages (the cellphone number from Quitação). `cohab_segunda_via_boleto` (Carta 87): the Dúvidas page
  (Prestações: the three channels, the CNR and where to find it, double payment) and the address page. `cohab_transferir_financiamento`
  (Carta 173): the Transferência page (documents, conditions, Agenda Online) and the Dúvidas page (Compra de terceiros).
  `cohab_escritura` (Carta 102, 2347): the Dúvidas page and the Quitação page (Carta de Encaminhamento, which that page ties to the FCVS discount of contracts before 31 December 1987 and to negotiated debts). Not given: any fee, any
  deadline other than the 45-day average, opening hours of the Setor de Aprovação de Projetos, the full document lists, what the
  `www2` system shows today.
- Left generated, with the reason. Not written, source gives too little: 100 (renegociar; the Dúvidas page has one sentence and a
  phone, no page of its own), 103, 104, 105 and 168 (no process page; the Dúvidas page only mentions the seguro and the tariff table
  lists items without a service). Not written, the Cohab pages disagree or the guide would state who qualifies: the fila group, 73, 82,
  74, 1094, 2107, 81 and 2104 (the Fila page says families above R$ 2.000 are called, age 18, CADMUT and in-person scheduling through Alô Cohab; "Como conquistar
  seu imóvel" says R$ 2.850, WhatsApp and Agenda Online; the Dúvidas page names Minha Casa Minha Vida and age 16 if emancipated), 999, 1912, 2187 and
  2188 (program and faixa 1 criteria "being regulated"). Not examined: 71, 1914, 1889, 842, 2344, 2346, 2358 and 2359, the credenciamento
  services (usefulness 1) and every other generated-only service. No skip entry added: each is a choice of this batch, not a missing
  source. Nothing here involves health or emergencies or a social-assistance decision.
- Carta side, from the local Carta copy of 2026-12-09 (no request): only six titles change route (checked against all 769 titles,
  before and after, with the routing rule of `scripts/coverage-report.mjs`): Carta 87, 89, 102, 173, 642 and 2347.

<a id="imovel-guides-sixth-batch"></a>

Imóvel e Construção guides, sixth batch (`cancelamento_parcelamento_solo`, `pavimentacao_projetos_vistorias`; written
2026-12-11). File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached
through `carta_id`, never a `service` value. Read by hand with curl on 2026-12-11 (browser User-Agent, about one request a
second, no redirect followed on a page); the server never contacts these hosts; nothing from `servicos.curitiba.pr.gov.br`
or `legisladocexterno` was fetched; no login, form, protocol or personal data. Both guides are usefulness 2 and 3 in the
scoreboard's terms (760 is 2, 391 is 3); the batch is two guides because no other service had a source this session could use.

- `robots.txt`, asked before the first page of each host, with redirects off: `procec` 404 and `mid` 404 (no rule, read);
  `urbanismo` 503 on five tries over several minutes, then 302 to `/Erro/404` (whose page, "Página não encontrada", answers 200:
  no rule, as in the [third](#imovel-guides-third-batch) and [fifth](#imovel-guides-fifth-batch) batches), so no urbanismo page was
  requested during the 503s; `obras` 302 to `/Erro/404` and `centro` 302 to `/Erro/404` (503 on the first ask). The `obras` home page
  was requested after the 302 and before its target page was read (read right after, same answer as `urbanismo`); no `centro`
  page was requested. `www.curitiba.pr.gov.br` 403 and `servicodigital.curitiba.pr.gov.br` 200 `Disallow: /`: not read.
- PROCEC requests (all read-only, no login): `GET /` (200) and its two scripts `/Scripts/js/etapas.js`, `/search.js` (200), read to
  learn the read-only endpoints; `POST /Home/Secretarias` without a body (411, nothing returned); `POST /Home/AssuntosParteNome` with
  about 25 name fragments (vistoria, condom, pavimenta, viabilidade, fra, obra, alvar, habite, demoli, cadastro, imobili, potencial,
  cepac, reurb, unifica, subdiv, loteamento, asfalt, muro, lote, edifica, cvco, matr and similar); `POST /Home/Temas` for
  secretarias 2 (16 temas) and 3 (1) and `POST /Home/Assuntos` for each (63 subjects of Urbanismo and Obras); and, per subject
  read, `GET /Home/Index/<code>`, `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>` and `POST /Home/InformacaoAssunto` with
  `idAssuntoTema=<id>` (X-Requested-With header, the cookie of `GET /Home/Index`), all 200: 6993 (written), and 6913, 7104, 6736,
  6735, 7435, 7437, 7042, 7577, 6638, 7041, 7202 (read, not used: none is tied to a generated Carta title).
- Pages read (all 200): `urbanismo`: `/`, `/conteudo/cadastro-tecnico/3032`, `/Conteudo/parcelamento-do-solo/352`, `/conteudo/uso-do-solo/3034`,
  `/conteudo/controle-de-edificacoes/3031`, `/conteudo/fiscalizacao/3035`, `/Conteudo/projeto-simplificado/354`,
  `/conteudo/potencial-construtivo-legislacao-especifica/610`; `obras`: `/` and `/conteudo/pavimentacao-projetos-e-vistoria/196`;
  `mid`: `/2019/00274129.pdf`. No link in them to `www.curitiba.pr.gov.br`, `legisladocexterno` or a `www5` page was fetched.
- `cancelamento_parcelamento_solo` (Carta 760 "Cancelamento de Projeto Aprovado"): PROCEC subject 6993 "Cancelamento projeto
  parcelamento do solo" (Urbanismo, tema Cadastro Técnico), found in that catalogue. The Carta link is the PROCEC protocol list with
  no code; identity rests on item 10 of the subject, which points to the Carta page of this service (760), and on the Carta excerpt,
  which is the subject's first sentence. This replaces the [first batch](#procec-guides-imovel-e-construcao) note ("not looked up
  further") and the fifth batch's "760: only a `.docx` model". Facts: only unificação and subdivisão, not yet taken to the Registro de
  Imóveis; owner on the matrícula or procurador; all owners' signed authorization (model linked by the page on `www.curitiba.pr.gov.br`,
  not opened); possible IPTU supplement; debts of the current year may be required; one complementação within 30 days of the parecer;
  indeferimento and a new fee on a new protocol; new indicações fiscais, the old one not restorable. Not given: any fee amount or
  analysis deadline, other documents, what the screens after the login ask.
- `pavimentacao_projetos_vistorias` (Carta 391 "Pavimentação - Projetos e Vistorias", no Carta link): the SMOP page
  `obras.curitiba.pr.gov.br/conteudo/pavimentacao-projetos-e-vistoria/196` (200; its title and first paragraph are the Carta title and
  excerpt) and the PDF it links, `mid.curitiba.pr.gov.br/2019/00274129.pdf` (200, "Revisão junho/2019", text extracted, annex II is
  a drawing). From the page: the SMOP analyses and approves and does the vistorias, the cost per km for the guarantee that the page
  attaches to Decreto 255/2026, the decree of the parcelamento do solo (R$ 8,5 and R$ 14,5 million per km; the page does not say to
  whom it applies, so the guide says that), the protocol address, the two phones and the hours, the fines for work without
  authorization. The page speaks to the responsável técnico; the PDF calls who files requerente, empreendedor or interessado, and
  the guide says both. In the PDF only the doação da área da rua ("quando for o caso") and the sinalização semafórica ("se exigido")
  are conditional; the iluminação item asks for a written consult to the SMOP and its parecer attached. From the PDF: the item 1 document list, the 30-day analysis rule, the Termo de Responsabilidade, SEPLAD
  registration, 15 days' notice of start, the Termo de Recebimento (provisório, definitivo after 90 days). The PDF predates the Decreto
  and gives another phone (3350-9704); the guide says so and gives the page's. Annexes and the PDF's minimum project elements are
  not described, only named. The Decreto itself is on `legisladocexterno` and was not opened.
- Skip entries added (`no_primary_source`): 176, 178, 700 and 819 (their only Carta link is `servicodigital`, `Disallow: /`, read
  today). Leads followed today from the saved Controle de Edificações page: "Projeto Simplificado"
  (`urbanismo.curitiba.pr.gov.br/Conteudo/projeto-simplificado/354`, 200: the Decreto 799/2020 model of drawing, and it sends the
  request for an alvará or certidão de aprovação to the service portal, with no steps) and `potencial-construtivo-legislacao-especifica/610`
  (200: a list of laws and decrees, no steps; the laws live on `legisladocexterno`, not opened); "Consulta Individual Alvará/CVCO"
  (`consultardadosalvaraconstrucao`) and "Relatório Mensal" (`www5`) are look-up tools on other hosts, not the services, and their
  robots.txt were not read, so nothing there was used. The manuals of the [third](#imovel-guides-third-batch) to
  [fifth](#imovel-guides-fifth-batch) batches give one generic licensing flow. 1925 and 2314 are sections with no link and no text.
- Left generated, with the reason. Read here and not usable: 195 and 749 (no Carta link; the urbanismo pages read today, Cadastro
  Técnico, Parcelamento do Solo, Uso do Solo, Controle de Edificações and Fiscalização, have no text for them; PROCEC 6913 "Instituição
  de condomínio" is an IPTU subject, not tied to 195, so it was not used), 919 (link on `www`, 403; PROCEC 7042 is two sentences and
  not tied to it) and 959 (link opens 7576, a calculation subject, as in the second batch). Not examined today: the other portal-only
  services (177, 179, 180, 699, 701 to 704, 820, 943, 2557, 527, 528, 1318), 925, 926, 1275, 1324 and the sections (they keep the reasons of
  the earlier batches), 996 and 2491 (centro host, not requested). Nothing here involves health or emergencies.
- Carta side, from the local Carta copy of 2026-12-09 (no request): only the two titles above change route (checked against all 769
  titles, before and after, with the routing rule of `scripts/coverage-report.mjs`); `notFor` keeps alvará, demolição and pranchas
  titles on the generated guide for 760.

<a id="transito-guides-first-batch"></a>

Trânsito guides, first batch (`alerta_autuacao_pj`, `extrato_debitos_veiculo`, `pontuacao_cnh`; written 2026-12-10).
File-only guides in `guides/guides.json` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached
through `carta_id`, never a `service` value. Each is written from the page its Carta entry links (the `online` field of
the local Carta copy of 2026-12-09), read by hand on 2026-12-10 with curl `GET` (redirects followed, no cookie kept),
plus the Carta text of the service in that copy. The server never contacts these hosts; no login, form, captcha or
search was submitted; nothing was fetched from `servicos.curitiba.pr.gov.br`.

- `alerta_autuacao_pj` (Carta "Multa - Alerta de Autuação para Pessoa Jurídica"): `GET
  https://www.detran.pr.gov.br/servicos/Infracoes/Alerta-de-autuacao/Solicitar-Adesao-ao-Servico-Alerta-de-Autuacao-lqNJ9nox`
  (the Carta link) answers 200 after a redirect to `.../Infracoes/Adesoes-e-convenios/Solicitar-Adesao-ao-Servico-Alerta-de-Autuacao-lqNJ9nox`,
  the address the guide links. The page states what it is, who may ask (pessoa jurídica proprietária do veículo), where
  and how (electronic form, "Clique em Solicitar"), the five documents, the "caráter informativo" warning, the 30-day
  analysis time, "Gratuito" and the Detran-PR central 0800-6437373. It does not name the Prefeitura de Curitiba. Not
  given: an address (the page shows "Tarumã" and "Capão da Imbuia" for the same street number), what happens after
  sending, how to follow the request.
- `extrato_debitos_veiculo` (Carta "Extrato de débitos de multa do veículo"): the Carta link
  `http://www.detran.pr.gov.br/servico/extratodebito` is http, so the generated guide leaves it out (the link allowlist
  takes https only). `GET https://www.detran.pr.gov.br/servico/extratodebito` answers 301 to
  `https://www.extratodebito.detran.pr.gov.br/detranextratos/geraExtrato.do?action=iniciarProcesso` (200, a host the
  allowlist does not hold, so the guide links the `www.detran.pr.gov.br` address). That page is titled "Consulta
  Consolidada do Veículo" and holds a "Renavam" field, an "Imagem de Controle" field ("Digite o texto da imagem"), the
  buttons "Pesquisar" and "Limpar" and the button "Autenticar - Pesquisa Completa". Not given: what the extrato shows,
  what the "Pesquisa Completa" adds (nothing was typed or sent), what "Limpar" does.
- `pontuacao_cnh` (Carta "Multa - Consulta Pontuação na Carteira Nacional de Motorista"): the Carta link
  `http://www.detran.pr.gov.br/servicos/consultar-a-pontuacao-da-cnh/` redirects to https, then to
  `www.extratodebito.detran.pr.gov.br/detranextratos/gerarExtratoPontuacao.do?action=viewExtract`, then to the Central
  de Segurança of the Estado do Paraná (`auth-cs.identidadedigital.pr.gov.br/centralautenticacao/login.html`, 200, page
  title "Central de Segurança"). Only that is given. Not given: the ways to sign in (the login URL carries
  `modulosDeAutenticacao=btnCpf,btnCentral` and `captcha=false`, so the page's template may show options that this
  service hides; its script was not read), and anything after the login. A `HEAD` with redirects ended at an
  `unauthorized_client` error page instead; the three `GET`s ended at the login screen.
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): the service descriptions ("consultar
  e emitir o extrato de débitos relacionados ao veículo", "consultar a pontuação registrada na sua Carteira Nacional de
  Habilitação"). Each Carta title routes to exactly one guide and to no other service of the copy.
- Lookups made, nothing else (all read-only, no login, no form, no personal data): `GET` of the three Detran-PR pages
  above and `robots.txt` of `www.detran.pr.gov.br` (200, none of the paths read is disallowed),
  `www.extratodebito.detran.pr.gov.br` (404) and `auth-cs.identidadedigital.pr.gov.br` (404), fetched after the first
  page of each host, not before; one guessed Detran-PR address (`/servicos/Veiculo/Guias-para-pagamento-e-taxas/Consultar-extrato-de-veiculo`,
  404, not used). For the services that were skipped: `GET` of the `online` link of each of the Carta entries below,
  to see whether it holds text (`robots.txt` was not read for these hosts): `procec.curitiba.pr.gov.br` (`/Home/index/7777`
  and `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>` for 7776, 7777, 7778, 7579, 7599, 7583, 7644, 7413 and 7412,
  which return only the subject name, theme and secretaria; 7776 is a subject of another service, read by mistake),
  `portal-autorizacaotransito.curitiba.pr.gov.br` (redirects to the e-Cidadão login screen), `git-processos.paas.pr.gov.br`
  (home and its one script bundle: no user-visible text of the services), `gitcidadao.paas.pr.gov.br` and
  `www.gitcidadao.pr.gov.br` (script shell), `www.geproc.pr.gov.br` (two routes, script shell),
  `portalservicos.senatran.serpro.gov.br` (script shell) and `www.curitiba.pr.gov.br/boletimtransito/` (403 Access
  Denied; asked once more with curl's default User-Agent, same answer; nothing was read and the block was not worked
  around). `HEAD` requests with redirects (to see where each link ends) were also made on some of these links.
- Skipped, with the reason: see the pull request body (the other Trânsito entries link a login-only page, a script-only
  page, a host the allowlist does not hold, or no page at all).

<a id="transito-guides-procec-batch"></a>

Trânsito PROCEC guides (`alerta_guia_amarela`, `via_local_projeto`, `arruamento_projeto`, `termo_referencia_pgt`,
`sinalizacao_projeto_geometria`, `sinalizacao_guia_rebaixada`, `sinalizacao_vaga_condominio`; written 2026-12-10).
Second batch of Trânsito, after the [first](#transito-guides-first-batch): file-only guides in `guides/guides.json`
([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)), reached through `carta_id`, never a `service` value.
Written from the public detail of the PROCEC subjects the Carta entries link, read by hand on 2026-12-10 with curl;
`procec.curitiba.pr.gov.br/robots.txt` answers 404. The server never contacts PROCEC. Subjects 7599, 7579, 7583, 7644,
7777, 7778, 7412 and 7413.

- Lookups made, nothing else: `GET /Scripts/js/etapas.js` (to see which requests the page makes);
  `GET /Home/AssuntoPorCodigo?codigoAssunto=<code>` for each of the eight subjects (secretaria and theme: 7599, 7579,
  7583 and 7644 are IPPUC, Sistema Viário; 7777, 7778, 7412 and 7413 are SETRAN, Sinalização); eight read-only
  `POST /Home/InformacaoAssunto`, one per subject, whose whole body is the numeric `idAssuntoTema` the GET returned, to
  read the public detail text shown before login; one read-only `POST /Home/Assuntos` with `idTema=69` (Sistema
  Viário), which lists five subjects. No login, no personal data, no form submitted, no protocol created; nothing
  fetched from `servicos.curitiba.pr.gov.br`. Read-only PROCEC POST lookups of this kind are allowed (Enzo,
  2026-12-10).
- Carta side, from the local Carta copy of 2026-12-09 already on disk (no request): the `online` link of each entry
  carries the subject code (`<idTema>||<code>` or `/Home/index/<code>`). 7579 serves "Aprovação - Projeto de Via Local"
  and "Protocolar projeto de via local (geométrico e calçamento)"; 7777 and 7778 serve the two "Solicitar análise de
  projeto sinalização" titles, one guide with both subjects.
- None of the eight subjects states a fee, a deadline, a phone or an e-mail, so the guides give none. The two Viário
  subjects (7579, 7583) list no documents: they name the two projects to approve and the directives and models they
  link (PDFs on `mid.curitiba.pr.gov.br`, not linked or described here: the same file is under several labels).
- The signage subjects say the manuals and the caderno de encargos are on `transito.curitiba.pr.gov.br` (7413 and 7412
  give a path under it); that site was not read and no link to it is given.
- Not given: what happens after the login (the screens after it were not seen), the content of the directive and model
  PDFs.
- Left on the generated guide, with the reason: "Aprovação - Projeto Viário" (its Carta text is about IPPUC approval of
  road-engineering projects, but its link is subject 7778, a SETRAN signage subject; subject 7583 mentions "aprovação de
  Projetos Viários" and is a candidate for a later decision); "Diretriz de Arruamento - Informações" (the link is the
  PROCEC "Meus protocolos" page with no subject; the one arruamento-directive subject of the theme, 6609, is
  "cancelamento ou alteração de diretriz de arruamento", not the information the Carta text describes).

<a id="meio-ambiente-guides"></a>

Meio Ambiente guides (`arvore_rua`, `animais_156`, `fauna_silvestre`, `adote_praca`, `ressarcimento_arvore`,
`notificacao_ambiental`, `infracao_animais`; written 2026-12-10). Each page was requested by hand with curl on
2026-12-10, about one request a second; the server never contacts these hosts. Facts and links only, in this project's
own words. The Carta pages (`servicos.curitiba.pr.gov.br`, robots Disallow) were not read.

- Central 156 (robots.txt: only `/APP/` disallowed): the home page (phone 156, 24 hours, every day), the services
  index and the category pages `Arvore/9` and `Animais/6` (`arvore_rua`, `animais_156`; same text as read for 0.92.0)
  and `Coleta/27` (re-read, not used: no Meio Ambiente title maps to it).
- `https://faunasilvestre.curitiba.pr.gov.br/conteudo/o-que-e-o-portal-fauna-silvestre-de-curitiba/1001` and
  `https://portal-faunasilvestre.curitiba.pr.gov.br/animal-em-risco` (robots.txt 404): `fauna_silvestre` (register with
  photos, videos or audio and the location, orientation on whether to take the animal to the CAFS, CAFS address and
  hours; registering needs the e-Cidadão login). A WhatsApp number in the page code has no label and is not given.
- `https://adoteumapraca.curitiba.pr.gov.br/` (robots.txt allows it): `adote_praca`.
- PROCEC (robots.txt 404), as for the [Alvarás e Licenças guides](#procec-guides-alvaras-e-licencas): the page's own
  read requests (`POST /Home/Secretarias`, `/Home/Temas`, `/Home/Assuntos`, `/Home/InformacaoAssunto`, `GET
  /Home/AssuntoPorCodigo`) with a browser User-Agent, for the Meio Ambiente secretariat. Subjects 7679 (the only one of
  theme "Ressarcimento de Danos"), 7089 and 7502 (MALF), 7470, 7471 and 7472 (MAPCF). Nothing was submitted.
- Not read: `protecaoanimal.curitiba.pr.gov.br` (403 to curl, not worked around), so castração, adoção, microchipagem
  and banco de ração keep the generated guide; `sima.curitiba.pr.gov.br` (robots.txt `Disallow: /`; its home page was
  requested once before the robots.txt was read, and nothing else).

<a id="saude-guides"></a>

Saúde guides with an emergency first step (`urgencia`, `saude_mental`, `dentista`, `zoonoses`; written 2026-12-10,
ported from the closed pull request 178): bundled in the package, since a guide whose first step is an emergency step
stays there ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)). Each page was requested by hand with curl on
2026-12-10 (about 22:30 UTC), HTTP 200, after its host's `robots.txt`; the server never contacts these hosts. Facts and
links only, in this project's own words; public service navigation, never medical advice (first-aid text on the pages
is left out). The Carta pages (`servicos.curitiba.pr.gov.br`) were not read; the eight Carta titles the guides take were
checked against a local Carta copy (base and head routing: only those eight change, each from the generated guide).

- `saude.curitiba.pr.gov.br/conteudo/` (`robots.txt`: a 302 to `/Erro/404`, so no rule applies): `saude-mental/1953`
  (`saude_mental`: Unidade de Saúde first, CAPS for severe and persistent cases, SAMU 192 and UPAs 24h for risk to
  life, psychiatric beds requested by health services), `saude-bucal/1563` (`dentista`: dental urgency at the unit in
  its hours, the UPAs Boa Vista, Cajuru, Fazendinha and Sítio Cercado when it is closed) and
  `zoonoses-e-vetores/1603` (`zoonoses`: UVZ address and hours for rabies vaccination, "ligar 156" for the listed
  requests).
- `saudeja.curitiba.pr.gov.br` (`robots.txt` answers a 404 page): `atendimento-urgencia` (SIATE 193),
  `atendimento-urgencia/menu` (192 for someone not breathing, bleeding heavily or not responding), `.../clinica` (the 9
  UPAs), `.../odontologica` and `duvidas-frequentes` (the app books only the first visit, never a UPA; urgency at the
  UPA in person).
- `https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/suicidio-prevencao` (Ministério da Saúde; `robots.txt` has
  no rule for `/saude`): CVV 188, free call from any phone, 24 hours, in `urgencia` and `saude_mental`. `cvv.org.br`
  (read the same day) says the same. Neither page is linked by the guides (the Ministério link step was left out to keep
  4,000 packed bytes spare; `cvv.org.br` is not on the link allowlist).
- `156.curitiba.pr.gov.br` home (`robots.txt` disallows only `/APP/`): "Estamos on-line 24 horas"; `zoonoses` does not
  repeat the older "24 horas, todos os dias, inclusive feriados" wording, which this read did not show.

Defesa Civil alerts guide (`defesa_civil`, since 0.39.0, written 2026-11-25). Found by web search, then read once
each with a web fetch on 2026-11-25 (the server never contacts these hosts):

- `https://www.parana.pr.gov.br/servicos/Seguranca/Defesa-Civil/Receber-alertas-da-Defesa-Civil-por-SMS-ERrZ4PN6`
  ("Receber alertas da Defesa Civil por SMS", Governo do Paraná): "Basta enviar SMS com o CEP da sua região para o
  número 40199", "A Defesa Civil responde com mensagem de confirmação do seu cadastro", "Gratuito". Source of the
  SMS steps (6 and 7 since 0.39.1). Not linked: `www.parana.pr.gov.br` is not on the guide's link allowlist, and the allowlist was not widened.
- `https://www.gov.br/anatel/pt-br/dados/utilidade-publica/alertas-de-desastres/defesa-civil-alerta` ("Defesa Civil
  Alerta", Anatel, modified 2025-11-17): alerts reach "celulares compatíveis, conectados às redes 4G ou 5G" as a pop-up
  on the screen; its rollout table lists "04/12/2024 | Sul e Sudeste | Todos os municípios | Sistema disponível".
  The parent page `https://www.gov.br/anatel/pt-br/dados/utilidade-publica/alertas-de-desastres` says it was
  implanted for good in the South and Southeast in December 2024. Linked in step 4 (host `www.gov.br`, already allowed).
- `https://www.gov.br/pt-br/servicos/solicitar-cadastro-para-recebimento-de-avisos-e-alertas-de-desastres` (since
  0.39.1; found by web search, read once with a web fetch on 2026-11-25): its title is "Solicitar o recebimento de
  avisos e alertas de riscos de desastres e eventos adversos, da Defesa Civil", a service of the Ministério da
  Integração e do Desenvolvimento Regional, modified 2025-12-15; SMS: "Envie mensagem para o número 40199, com o CEP
  da área de interesse"; it also lists WhatsApp, Telegram and pay TV. Linked in step 5, a step of its own (host
  `www.gov.br`, already allowed), so the CEP step still opens nothing.
- Not used (not verified on an official page that loaded): a WhatsApp sign-up number, the `CONSULTAR` and `SAIR`
  SMS commands and silent-mode behaviour, seen only in news results (Bem Paraná, Correio Braziliense, Olhar Digital).
  The Prefeitura's Defesa Civil news pages (`/noticias/defesa-civil-de-curitiba-alerta-para-fortes-chuvas-nesta-sexta-feira/84977`,
  `/noticias/populacao-aprende-com-a-defesa-civil-de-curitiba-como-agir-em-extremos-climaticos/85650`) answered 403 to
  the fetch and were not read.
- INMET's warnings portal, named in the `weather_alerts` note as plain hosts with no scheme (since 0.39.1, so clients
  do not autolink a page that was not read): `avisos.inmet.gov.br`, named as "o portal oficial de AVISOS" by INMET's
  news "INMET aprimora interface de avisos meteorológicos"
  (`https://portal.inmet.gov.br/noticias/inmet-aprimora-interface-de-avisos-meteorol%C3%B3gicos`, published
  2026-06-09, read with a web fetch on 2026-11-25); and the older `alertas2.inmet.gov.br`, named in older INMET news in
  web search results, whose connection was reset by the server on 2026-11-25 (curl and web fetch). Neither portal was
  read; the server never contacts them.

Vale-Creche guide (`vale_creche`, since 0.42.0, written 2026-11-25). Requested by hand on 2026-11-25 with curl,
User-Agent `curitibai-research/1.0 (read-only; +https://github.com/Bossmann007/curitibai)`, from the developer's
machine (never by the server):

- `https://mid-educacao.curitiba.pr.gov.br/robots.txt` at 21:28:06 UTC: 404, so no rule applies (RFC 9309, 2.3.1.3).
  Then `https://mid-educacao.curitiba.pr.gov.br/2025/4/pdf/00517415.pdf`: 200, `application/pdf`, 97,747 bytes, 2
  pages, created 2025-03-11. It is **Lei municipal nº 16.492** of 11 March 2025 (Palácio 29 de Março, signed by the
  Prefeito), which creates the Programa Voucher Educacional "Vale-Creche". An official act, not protected by copyright
  (Lei 9.610/1998, art. 8, IV). Used, in the guide's own words: art. 1 (children 0 to 3 years, "em caráter
  excepcional, que estejam na fila de espera"), art. 3 (the family picks and enrols in a private school with its
  regulatory acts in force; §1 the family cannot choose between voucher and place, the SME decides by criteria set
  by decree; §2 a child moves to a CMEI place at the end of the school year), art. 4 (value set every year by decree;
  no value is stated) and art. 6 (priority: family income up to 3 state minimum wages, registered in the SME's online
  system, greater social vulnerability). Linked in step 4; the server never contacts the host. Its publication date
  in the Diário Oficial was not checked.
- Not verified: whether the program is open in 2026, its current value (a Decreto 1.030 appears in search results and
  was not read), the age range and deadlines in force, and how families are called. A web search on 2026-11-25 (the
  search engine's index) listed an SME page titled "2026 - Programa Vale - Creche"
  (`educacao.curitiba.pr.gov.br/conteudo/2026-programa-vale-creche/15690`) and a Carta page "Vale-Creche - Serviços"
  (`servicos.curitiba.pr.gov.br/vale-creche/994`); nothing from their index summaries (a value, an age, a deadline, a
  phone or an e-mail) is bundled. The guide links the Educação portal root, not the 2026 page.
- **Two requests broke this project's robots rules, by mistake, and their content was not used.** In the same command
  as each robots.txt request, before reading it, at 21:28:40 UTC: `GET /conteudo/2026-programa-vale-creche/15690` on
  `educacao.curitiba.pr.gov.br` (200, 36,141 bytes; the path is allowed, but the request was outside that host's
  `Visit-time: 0200-0600` UT, row above) and `GET /vale-creche/994` on `servicos.curitiba.pr.gov.br` (200, 4,371 bytes;
  that host is `Disallow: /`, re-read at the same time: `Request-rate: 1/5`, `Visit-time: 0400-0645`, `Disallow: /`,
  extension rules, `Allow: *.html`). Both files were deleted unread and neither page was requested again. The
  `educacao` robots.txt read at 21:28:40 UTC was the same as the row above.

Ouvidoria guide (`ouvidoria`, since 0.43.0, written 2026-11-25). Requested by hand on 2026-11-25 with curl,
User-Agent `curitibai-mcp/0.43 (+https://github.com/Bossmann007/curitibai)`, from the developer's machine (never by the
server):

- `https://mid.curitiba.pr.gov.br/robots.txt` at 21:55:04 UTC: 404, so no rule applies (RFC 9309, 2.3.1.3). Then
  `https://mid.curitiba.pr.gov.br/2024/00446690.pdf` at 21:55:08 UTC: 200, `application/pdf`, 318,716 bytes, 4 pages,
  created 2024-05-10 (Microsoft Word). It is "Ouvidoria da CGM – Guia de uso", from the Controladoria Geral do
  Município (CGM). An official document: only facts and the link are used, in this project's own words. Used: the
  Ouvidoria takes requests for information, suggestions, complaints, praise and denúncias; by subject, public
  services (Saúde, Educação, Ação Social, Meio Ambiente and others) go to the Portal Curitiba Ouve
  (`https://www.curitiba.pr.gov.br/lei13460/`) and illicit acts against the municipal administration or unethical
  conduct of servants to `falecomacgm@curitiba.pr.gov.br` (an institutional address); the three forms (identified:
  e-Cidadão account and a Central 156 protocol; confidential: e-Cidadão, personal data kept secret, the answer by the
  registered e-mail; anonymous: no account, no answer or follow-up); a denúncia can also be registered on the
  Curitiba Ouve site, where the citizen picks the identified or anonymous form (the only two the PDF's site steps
  show) and may attach photos and documents; the CGM answers within 30 days (Lei federal 13.460/2017), extendable once when
  announced. **The PDF gives no phone number for the Ouvidoria**; the guide says so and gives none. The PDF was
  deleted after reading; it is not in the repository.
- Not opened: the Portal Curitiba Ouve page (`www.curitiba.pr.gov.br`, which the project never contacts); its address
  is the one the PDF gives, and the guide's consent for that step says it was not opened. Not verified: whether these
  channels are unchanged since 2024, and whether the "Ouvidoria da CGM" is what a citizen calls the
  "Ouvidoria-Geral do Município" (the PDF does not use that name).

Ouvidoria anonymity follow-up (`ouvidoria`, since 0.69.0, written 2026-11-27). **No request was made**: no host was
contacted, by hand or by the server, so no robots.txt or terms were re-read; `mid.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br` were not opened. Everything comes from the 0.43.0 record
above:

- The CGM e-mail spelling `falecomacgm@curitiba.pr.gov.br` matches the 0.43.0 record (and the constant `CGM_EMAIL`
  written from it); the PDF was not re-read.
- Registration: the record says the identified and confidential forms need an e-Cidadão account and the anonymous form
  none, and that the Curitiba Ouve site steps show only the identified and anonymous forms. The guide says so and
  says what the site asks today was not verified.
- The record gives the three forms with the denúncia channels; whether a plain reclamação (not a denúncia) can be
  anonymous is not in it, and the guide says that was not verified.
- That an e-mail shows the sender's address, so e-mail is not an anonymous channel, is this project's own
  observation, not a fact from the PDF; the guide's `what`, step 5 and `note` say so.

Ouvidoria anonymity wording (`ouvidoria`, since 0.75.0, written 2026-11-27; the Security Reviewer's R1-R5 on
0.69.0). **No request was made**: no host was contacted, by hand or by the server; `mid.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br` were not opened, and the PDF was not re-read. Each changed
sentence rests on the 0.43.0 record above or is marked as the project's own:

- Step 6, "a denúncia é registrada, mas sem resposta nem acompanhamento" (was "é apurada"): the record says a denúncia
  "can also be registered" and the anonymous form has "no account, no answer or follow-up"; it does not say the
  denúncia is investigated.
- `what`, "forma anônima (sem resposta nem acompanhamento)", and step 8, "(não vale para a forma anônima, que não
  recebe resposta)" after the 30 days: the record's "anonymous: no account, no answer or follow-up".
- Step 5, "segundo o guia de 2024, que o CuritibAI não conferiu hoje no site": the record's anonymous form is the
  PDF's; the site was not opened (the "Not opened" line above).
- Step 4 and the `note`, that the anonymous form skips the registration but what the citizen writes or attaches (name,
  address, phone, a face, the location saved in a photo, the file name) can identify them: this project's own
  observation, marked "(observação do CuritibAI, não do guia de 2024)"; the record only says photos and documents
  may be attached. Since 0.79.0 step 4 says the "no registration" part in its own sentence, as the 2024 guide's
  (below).

Ouvidoria anonymity wording, second pass (`ouvidoria`, since 0.79.0, written 2026-11-27; the Security Reviewer's
R1-R3 on 0.75.0). **No request was made**: no host was contacted, by hand or by the server; `mid.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br` were not opened, and the PDF was not re-read. Each changed
sentence rests on the 0.43.0 record above or is marked as the project's own:

- Step 4, "Pelo guia de 2024, a forma anônima não pede cadastro e não recebe resposta nem acompanhamento (o CuritibAI
  não conferiu isso hoje no site)": the record's "anonymous: no account, no answer or follow-up". It is the 2024
  guide's, not the project's; the Curitiba Ouve site was not opened, so what it asks today is not verified.
- Step 4, a separate sentence that starts "Observação do CuritibAI, não do guia de 2024": the text and the
  attachments (name, address, phone, a face, the location saved in a photo, the file name) can identify the
  citizen. This project's own observation; the record only says photos and documents may be attached.
- `what` ("Mesmo na forma anônima, o texto e os anexos podem identificar o cidadão") and step 5 ("O texto e os anexos
  do e-mail também podem identificar o cidadão"): the same observation, marked "(observação do CuritibAI, não do
  guia de 2024)"; the `note` says it is the project's own for the summary and steps 4 and 5.
- Tested: each step 5 sentence that names anonymity or identification (`/anônim|identific/`) carries either the
  2024-guide hedge or the project's own marker.

Ouvidoria anonymity wording, third pass (`ouvidoria`, since 0.83.0, written 2026-11-27; the Security Reviewer's R1-R2
on 0.79.0). **No request was made**: no host was contacted, by hand or by the server; `mid.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br` were not opened, and the PDF was not re-read. Both changed
sentences are marked as the project's own:

- Step 4, R1: the observation now names what to leave out instead of "deixe isso de fora": "o texto e os anexos podem
  identificar o cidadão; para continuar anônimo, deixe de fora nome, endereço, telefone, rosto, a localização gravada
  na foto e o nome do arquivo". The same list as the 0.79.0 sentence, still marked "Observação do CuritibAI, não do
  guia de 2024"; the record only says photos and documents may be attached.
- Step 4, R2, a new sentence: "Observação do CuritibAI, não do guia de 2024: a forma anônima não garante anonimato, e
  o CuritibAI não sabe o que o site registra sobre o acesso." This project's own observation: the record describes
  the anonymous form (no account, no answer or follow-up), not what the site logs, and the site was not opened. The
  `note` says so.
- Tested: the step 4 sentences are pinned with their marker, and no text of the guide says "deixe isso de fora".

Ouvidoria anonymity wording, fourth pass (`ouvidoria`, since 0.85.0, written 2026-11-27; the Security Reviewer's
R1-R4 on 0.83.0). **No request was made**: no host was contacted, by hand or by the server; `mid.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br` were not opened, and the PDF was not re-read. Each changed
sentence rests on the 0.43.0 record above or is marked as the project's own:

- Step 4, R1-R2: "para reduzir o risco de ser identificado, deixe de fora o que a denúncia não precisa: nome,
  endereço, telefone, rosto, a localização gravada na foto, o nome do arquivo, nomes ou rostos de outras pessoas,
  placas de carro, números de documentos, e-mail, datas ou lugares e qualquer detalhe que só você conheça" (was "para
  continuar anônimo, deixe de fora …" with the first six items). "o que a denúncia não precisa" keeps the facts a
  denúncia needs (who, when, where) out of the list (review of this PR). Still in the sentence marked "Observação do CuritibAI, não do guia de
  2024"; the record only says photos and documents may be attached.
- Step 4, R4: "Observação do CuritibAI, não do guia de 2024: o CuritibAI não pode garantir que a forma anônima
  proteja a sua identidade, e não sabe o que o site registra sobre o acesso" (was "a forma anônima não garante
  anonimato"). This project's own observation; the record describes the anonymous form, not what the site logs.
- `what`, R3, a new sentence: "O CuritibAI não pode garantir que a forma anônima proteja a identidade do cidadão
  (observação do CuritibAI, não do guia de 2024)". The same observation; the `note` names the summary and step 4.
- Hedges where a sentence named anonymity or identification without one: step 4 joins its two "Pelo guia de 2024"
  sentences into one, "o cidadão escolhe a forma (identificada ou anônima) e pode anexar fotos e documentos, e a forma
  anônima não pede cadastro e não recebe resposta nem acompanhamento (o CuritibAI não conferiu isso hoje no site)";
  `what` says "no Portal Curitiba Ouve (o CuritibAI não conferiu isso hoje no site)" after the 2024 guide's denúncia
  clause. Both rest on the record's three forms and the "Not opened" line above.
- Tested: each sentence of `what` and step 4 that names anonymity or identification (`/anônim|identific/`) carries
  either the 2024-guide hedge in the same clause ("guia de 2024 … o CuritibAI não conferiu hoje no site", no ";"
  between) or the project's own marker; no text of the guide says "continuar anônimo" or "não garante anonimato".

Ouvidoria anonymity wording, fifth pass (`ouvidoria`, since 0.87.0, written 2026-11-27; the review follow-ups of
0.85.0, PR #100). **No request was made**: no host was contacted, by hand or by the server; `mid.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br` and `servicos.curitiba.pr.gov.br` were not opened, and the PDF was not re-read. Each changed
sentence is marked as the project's own, as before:

- Step 4: "datas ou lugares" becomes "datas ou lugares que identifiquem o cidadão". The denúncia itself needs who,
  when and where (the 0.85.0 entry above), so only the dates and places that point to the citizen are left out.
- Step 5, after the sentence that sends a citizen who does not want to be identified to the anonymous form: "; o
  CuritibAI não pode garantir que a forma anônima proteja a identidade do cidadão (observação do CuritibAI, não do
  guia de 2024)". The same observation as in the summary and step 4; the `note` now names the summary and steps 4
  and 5.
- One grammatical person: the summary and steps 4 and 5 speak of "o cidadão" (step 4's "a sua identidade" becomes
  "a identidade do cidadão", "deixe de fora" becomes "o cidadão pode deixar de fora", "só você conheça" becomes "só o
  cidadão conheça"). The task brief offered "que identifiquem você"; "o cidadão" was chosen because the summary and the other
  steps already use it.
- Tested: no text of the guide (title, summary, note, every step's action and consent) promises anonymity, even in a
  sentence with the project's marker: an indicative "garante", "assegura" or "protege" before "anonimato", "você", "o
  cidadão" or "identidade", "ninguém saberá", "ninguém vai saber", "totalmente anônim" or "100% anônim" fails it, and
  the guide's own "não pode garantir que … proteja" does not (infinitive and subjunctive). The summary and steps 4
  and 5 never say "você", "deixe", "sua identidade" or "seu nome" (checked with Unicode letter boundaries, since `\b`
  misses "você").

Prior art for 0.43.0: the existing `city_service_guide` (a new guide id in the same table, the same consent steps,
`fromDocument` from 0.42.0) and `useful_phones` (no Ouvidoria entry) are reused. No outside search for an
Ouvidoria tool was made: the change is one guide entry in an existing table.

Prior art for 0.42.0: the existing `city_service_guide` and its `creche` guide are reused (a new guide id in the same
table, the same consent steps); no tool or library for Curitiba's Vale-Creche exists to adopt.

Prior art for 0.39.0 (web search 2026-11-25, "INMET avisos alertas API MCP server"): no MCP server or library for
INMET warnings, Alerta-AS or Defesa Civil alerts; a hosted INMET MCP listing covers stations, forecasts and imagery,
not warnings; `Felipeandradee/INMET-API-REST` wraps station data. INMET's warnings are already read by
`weather_alerts` (since 0.5). Decision: reuse `weather_alerts`, build the guide.

Prior art (2026-11-24): `gh search repos "mcp server government services guide"` found nothing;
`gh search repos "topic:mcp-server gov.br"` found only unrelated general projects. Decision: build.

### Central 156 category pages (since 0.92.0)

`city_service_guide` with `service` `156` and `topic` (owner's choice of item 1 on issue #128, 2026-12-08). The text is
written by this project in `src/tools/guide156Topics.ts` from pages read by hand on 2026-12-09 UTC; the server never
requests them ([ADR 0001](adr/0001-facts-and-links-from-unlicensed-sources.md): facts and links, in this project's
words; [ADR 0010](adr/0010-service-guides-consent-at-every-step.md): the citizen acts, with consent at every step).

Requested once each, one pass, 2 s apart, curl with User-Agent `curitibai-research`, all 200 and no redirect;
`robots.txt` read first (200, `User-agent: *` / `Disallow: /APP/`) and again before the second batch, unchanged:

- The services index, `/Servico/Veja-todos-servicos-para-atender-cidadao-da-central-156-prefeitura-curitiba`. It has two
  tabs: "Todos" (14 categories) and "Principais Serviços" (10 of them: ids 52, 88, 63, 27, 58, 9, 33, 6, 121 and 424,
  that is Fiscalização do comércio estabelecido, Calçadas, IPTU, Coleta, Iluminação Pública, Árvore, Disque
  Solidariedade, Animais, Trânsito and Pavimentação). Abordagem Social, Acessibilidade, Alvará Comercial and Armazém da
  Família are only in "Todos". The 14 and their ids: Abordagem Social - Situação de Rua 440,
  Acessibilidade 373, Alvará Comercial 438, Animais 6, Armazém da Família 241, Calçadas 88, Coleta 27, Disque
  Solidariedade 33, Fiscalização do comércio estabelecido 52, IPTU 63, Iluminação Pública 58, Pavimentação 424,
  Trânsito 121 and Árvore 9. Neither tab gives a frequency or ranking of any kind, so the guides say "Principais
  Serviços" only for the 10 and label the other 4 as from the full list, never "most requested" or "most common".
- The 14 category pages, `/Servico/<Name>/<id>/Veja-todos-tipos-servicos-para-atender-cidadao-da-central-156-prefeitura-curitiba`.
  The name segment was requested without accents (`Arvore`, `Iluminacao-Publica`; the index writes them with accents);
  only the ASCII forms were requested, and they are the links the guides give. Each page has a category description
  and its request types with an "Abrir Pedido" button. Counted again by hand: Abordagem Social 3, Acessibilidade 6,
  Alvará Comercial 5, Animais 2, Armazém da Família 5, Calçadas 3, Coleta 5, Disque Solidariedade 1, Fiscalização do
  comércio estabelecido 5, IPTU 1, Iluminação Pública 1, Pavimentação 3, Trânsito 4 and Árvore 7: **14 categories, 51
  types**. A test fails if the table and these counts differ.
- The "Abrir Pedido" page, `/Solicitacao/Abra-sua-solicitacao-servico-informacao-na-prefeitura-de-curitiba`: the first
  option of its chat selector reads "Serviços de pavimentação, coleta de resíduos vegetais, iluminação pública e
  horário de ônibus" (a chat selector, not a ranking).

What each guide takes from its page: the type names as the page writes them, what each type covers, what the page says
to inform (only Coleta's two "Atendimento" types name it: the street of the truck's route and the collection time;
five Árvore types ask for photos; Trânsito's "Fiscalização Programada" asks for a detailed description), limits
(Coleta: 5 carrinhos de mão for caliças and entulhos, 10 for vegetais, material outside the property; Árvore: fallen trees on public
roads only, pruning of sidewalk trees only and at most 50% of the green mass, stumps taller than 60 cm go to the evaluation type; Trânsito: open the
protocol only at the time of the occurrence; Pavimentação: implantação and revitalização depend on technical analysis
and budget; Disque Solidariedade: someone who wants to receive a donation goes to a CRAS) and notices (Abordagem Social:
person unconscious or hurt, call SAMU 192; person disoriented or lost, the requester waits for the team; IPTU:
revision, tax benefits and change of owner or address only through PROCEC). The pages give no deadline, so the guides
promise none. The Árvore page sends pruning waste to the Coleta category, type Vegetais, and the guide says so.

Pages the category pages themselves name, told as host/path text with no scheme in the explanation step (never as a step or a clickable
link, so no consent step depends on them) and **not opened by this project**: the Prefeitura's alvará FAQ
(`www.curitiba.pr.gov.br/servicos/alvara-comercial-perguntas-e-respostas-frequentes/695`) on the Alvará Comercial page,
and `procec.curitiba.pr.gov.br`, `financas.curitiba.pr.gov.br` and `isscuritiba.curitiba.pr.gov.br/GtmConsultaDebito/`
on the IPTU page. All are in the Prefeitura's zone, so they pass the allowlist (a test checks it).

Wording: every description, what-to-inform and limit was written in this project's words and compared with the saved
page text by a script (no run of 7 or more shared words, and under half of the 4-word groups shared in any text of 8 or
more words); the page's type names and short labels match it by nature. Not verified: the fields each form asks for (the form is behind the e-Cidadão login and `/APP/`, never requested); that
a category's types stay as read; whether the accented and the ASCII category links lead to the same page for every id
(only the ASCII forms were requested); whether the site asks for the login before or after the type. The guides' `note`
says the types may have changed and to follow the official page.

Prior art for 0.92.0: the existing `city_service_guide` and its `156` guide are reused (one optional selector on an
existing tool, [ADR 0005](adr/0005-extend-a-tool-before-adding-one.md); no new guide id, so the Carta routing of
[ADR 0012](adr/0012-generated-carta-guides.md) is unchanged). No outside search was made: the change is a hand-written
table in the same tool.

### URBS transport layers on GeoCuritiba (evaluated 2026-11-24, not used by the bus tools)

- **Source:** <https://geocuritiba.ippuc.org.br/server/rest/services/GeoCuritiba/URBS_Transporte_Publico/MapServer>
  (document title "URBS_Transporte_Coletivo", no description, no update date in the service or layer metadata):
  layer 0 Terminal (23 points, with `indfiscal` and `dt_inauguracao`, no `dt_atualiz`), 1 Parada de Ônibus (7,249
  points: `nome_ponto`, `num`, `lat`, `lon`, `tipo`), 2 Linha de Ônibus (665 polylines: `cod`, `nome_linha`,
  `somente_cartao`, `categoria_servico`, `nome_cor`, `shp`).
- **Compared with the URBS export of 2026-11-20** (the owner's local files): stops 7,249 against 7,248 distinct
  `NUM` in `pontosLinha`; the first 2,000 GeoCuritiba stops (by `objectid`) were all in the export (the other
  5,249 were not compared). Lines: 311 distinct codes against 309 (in the export only: X37, X43; on GeoCuritiba only:
  370, 811, X50, X51).
- **Not used:** GeoCuritiba has no timetable (`tabelaLinha`), no stop order per line and direction (`pontosLinha`
  `SEQ`, `SENTIDO`, `ITINERARY_ID`) and no update date, so `bus_departures`, `bus_line_stops` and `next_buses_near`
  still need the export, and freshness cannot be proven from the metadata. The terminals come from the
  urban-equipment layers 157 and 158 instead (above). Layer 0 is never read (it carries `indfiscal`).
- **Used since v0.29.0 by `bus_stops_near`, only when no local `pontosLinha` file exists and
  `CURITIBAI_REMOTE_DATA` is not off (`0`, `off`, `false`, `no`; since v0.30.0):** layer 1, fixed query
  `where=1=1&outFields=num,nome_ponto,tipo&returnGeometry=true&outSR=4326&geometryPrecision=6&orderByFields=objectid`
  with `resultOffset` 0, 2,000, 4,000, 6,000 and `resultRecordCount=2000` (`maxRecordCount` 2,000, pagination
  supported). Re-checked on 2026-11-24 before coding: `robots.txt` answers 404 (IIS "Not Found" page, so no rule
  applies); `returnCountOnly` gave 7,249; the four pages gave 2,000, 2,000, 2,000 and 1,249 features (311 KB, 310 KB,
  307 KB and 197 KB, 0.8–3.2 s each, 5 s apart), `exceededTransferLimit: true` on the three full pages only,
  spatial reference 4326; 7,248 distinct `num` (one repeated), every record with a name and a position inside the
  Curitiba box, 18 with `tipo` null. Guards: a short page that still says `exceededTransferLimit`, a fifth page that
  is still full, an `error` object, a spatial reference other than 4326 or anything not JSON fails closed
  (`source_unavailable`), and so does a layer that yields no stop or more than 5% unusable records (a changed shape);
  the tool never answers from part of the layer. Same host gate, cache period (the assembled layer, 6 hours) and time
  budget as the other GeoCuritiba reads; pages are kept 10 minutes so a call stopped by the budget resumes, and one
  answer never joins pages read further apart. A record without a positive integer `num`, a name or a position in the Curitiba box
  is skipped and counted; a repeated `num` keeps its first record (by `objectid`). The tool says in `data.source`
  and `note` which source answered, and that freshness cannot be proved.
- **Live check, built server, 2026-11-24** (stops within the radius; same counts from the export of 2026-11-20 and
  from the layer): Praça Tiradentes (-25.4296, -49.2713) 38 / 72 / 217 within 200 / 400 / 1,000 m, nearest stop
  101012 at 25 m; Terminal Pinheirinho (-25.5126, -49.2954) 48 / 51 / 95, nearest 105702 at 20 m. First layer call
  15.3 s (4 pages), later calls under 10 ms; export calls 35–52 ms.

### `river_levels`: ANA telemetry (stations operated by IAT-PR)

Owner approval: 2026-11-22 (river levels and rain from ANA's public telemetry; no licence found, facts only, ANA
cited, the approach the owner approved for no-licence sources).

- **Source:** ANA (Agência Nacional de Águas e Saneamento Básico) telemetry web service
  <https://telemetriaws1.ana.gov.br/ServiceANA.asmx> (ASP.NET `.asmx`, anonymous GET, XML, no key). Operation used:
  `DadosHidrometeorologicos?codEstacao=<code>&dataInicio=dd/mm/yyyy&dataFim=dd/mm/yyyy`. Answer: an ADO.NET
  `DataTable` (`xmlns="http://MRCS/"`) with an inline XML schema and one `DadosHidrometereologicos` [sic] row per
  15-minute reading, newest first: `CodEstacao`, `DataHora` ("2026-11-22 02:00:00 ", Brasília time, UTC−3, no
  daylight saving since 2019), `Vazao` (flow, m³/s), `Nivel` (level, cm), `Chuva` (rain of the interval, mm). An
  empty element (`<Vazao />`) is no value. A station with no rows answers HTTP 200 with an `ErrorTable`: "Sem dados
  para esta estação (Código: X) no período solicitado!" (the same text for a code that does not exist).
- **Scheme:** the owner's research (2026-11-21) found plain http only. On 2026-11-22 `https://` answered 200
  `text/xml; charset=utf-8` with a valid certificate (curl on macOS and Node.js 26 `fetch`), so the server uses https
  like every other host and the https-only allowlist is unchanged. If https stops working the tool returns
  `source_unavailable`; it never falls back to http.
- **robots.txt:** 404 (no rules). `dadosabertos.ana.gov.br` has `Crawl-delay: 60`; it is a different host and is not
  used. **Licence:** none found: "No licence found; facts only; ANA cited." (owner decision, 2026-11-22).
- **Live check on 2026-11-22** (one request per ≥ 5 s, period 21–22 Nov): 65010000 Fazendinha (rio Pequeno) and
  65019980 ETE Araucária (rio Iguaçu) sent 105 rows each, latest 02:00 (05:00 UTC, fetched 05:50 UTC); 02549127,
  65009000, 02549086, 02549090, 65006040 and 02549125 answered "Sem dados". The owner's researcher found 4 of 8
  stations with readings on 2026-11-21. Many stations send nothing on a given day.
- **Station list (bundled, `STATIONS` in `src/sources/ana.ts`):** never downloaded at runtime. Built once on
  2026-11-22 from `ServiceANA.asmx/ListaEstacoesTelemetricas?statusEstacoes=&origem=` (4,048,777 bytes, 5,477
  stations): every station with latitude −25.75 to −25.25 and longitude −49.55 to −49.00 (25 stations, all operated by
  IAT-PR, all "Ativo"), with `NomeEstacao`, `CodEstacao`, `NomeRio` (empty for the 0254xxxx rain gauges: `river`
  null) and `Municipio-UF` without "-PR", coordinates as published. To rebuild: download the list once, filter by
  that box (e.g. Python `xml.etree` over the `Table` rows), and replace the array with the date.
- **Matching:** `station` is a code (leading zeros optional, or the start of a code) or text in the name, river or
  municipality; nearest to `near` (default Praça Tiradentes) first; without `station`, river stations (which report a
  level) come before the 0254xxxx rain gauges.
- **Query:** one URL per station: its bundled code, `dataInicio` yesterday and `dataFim` today as Curitiba dates
  (at least 24 h of rows). User text and position never enter the URL or the cache key (`ana:<code>`).
- **Limits:** at most **3 stations per call** (N = 3): uncached, the requests start at 0, 5 and 10 s. Time budget
  (v0.18.1): no request starts later than 20 s after the call began, plus 1 s of slack for the call's first request
  starting a few ms late (only requests of other calls sharing the gate
  can push a slot that far); stations left out are listed first in `more_matches` with `partial: true` and a note.
  A station the gate refuses mid-call (`rate_limited`, v0.18.2) is handled the same way when at least one station was
  read in the call or is cached (later stations are still tried, so cached ones are returned); the call returns
  `rate_limited` only when none is available. Since v0.18.3 a final refusal (401/403 or a CAPTCHA) on a later station
  is handled the same way: the stations read are returned with `partial: true` and a note that the host refused (the
  10-minute block stays in force); `source_unavailable` only when none is available. A
  request already started is never cut, so the bound is 21 s plus the 10 s timeout. A call that joins another call's
  in-flight load of a station (or, for `guaira_events`, of robots.txt), which ran out of that other call's budget, asks
  again under its own (`underOwnBudget` in `src/hostGate.ts`). Cache 15 minutes per station; 512 KB cap (two days were about 34 KB);
  XML content type required; redirects only to the same host under `/ServiceANA.asmx`.
- **Rate and failures** (`src/hostGate.ts`, the same gate as GeoCuritiba): at least 5 s between request starts to the
  host; a call whose turn is more than 10 s away gets `rate_limited` without a request; after a failure no request
  for 60 s (a 429's `Retry-After` when longer, at most 1 hour) and the same error is returned; 401, 403 and a CAPTCHA
  429 block the host for 10 minutes (`src/http.ts`). Never retried in a loop. Inside the gate (v0.18.1), an answer
  that is not ANA's XML document (a non-XML content type, an empty body, no XML declaration, a DOCTYPE, ENTITY or
  CDATA, a root other than `DataTable xmlns="http://MRCS/"`, a truncated document; for example an HTML maintenance,
  WAF or CAPTCHA page sent with HTTP 200) is a host failure: remembered 60 s like an HTTP error, and a page with the
  CAPTCHA or challenge markers of `src/http.ts` blocks the host for 10 minutes. An XML document whose content cannot
  be read (below) marks only that station `unavailable`, is not cached, and that station is not asked again for 60 s;
  other stations are still read. A transfer or host failure (v0.18.4) leaves its station and the stations after it
  unread (the failure is remembered 60 s): the stations already read or cached are returned with `partial: true`, the
  failed ones first in `more_matches` and a note naming the failure; `source_unavailable` only when none is
  available. A station that was not read is never shown as `no_recent_data`. While the host is blocked after a
  refusal, an uncached station fails before the gate (no slot, no wait, no request).
- **Fails closed** (station `unavailable`, values null) on, inside ANA's XML document: an `Error` other than the
  exact "no data" text for the requested code, an error table next to rows, a row for another station, a row with
  nested markup or over 2,000 characters, an unparsable date or number (comma decimals included), or neither rows nor
  an error table.
- **Fields returned:** station facts from the bundled list, `reading_time` (the newest row with at least one value,
  by time, row order not trusted; rows more than 15 minutes after the read time are ignored; Curitiba time with
  `-03:00`), `level_cm`, `flow_m3s`, `rain_mm` of that reading; `rain_1h_mm` / `rain_24h_mm` (sum
  of the readings in (latest − 1 h, latest] / (latest − 24 h, latest] that have a rain value; null when none, or when
  the window starts before yesterday 00:00; gaps are not filled, so the sum is a lower bound); `stale` (latest reading
  older than 2 h, computed at answer time, not cached); `status` `no_recent_data` for the "Sem dados" answer.
- **Data quality (v0.16.1, owner request 2026-11-22):** readings are automatic telemetry that nobody has checked (ANA also
  publishes validated (consistidos) series after deeper analysis, <https://www.gov.br/ana/pt-br/assuntos/noticias-e-eventos/noticias/agencia-disponibiliza-series-historicas-de-dados-de-niveis-e-vazoes-de-estacoes-em-todo-o-pais>;
  this tool reads only the raw telemetry); a station can stop or send wrong values (stuck sensor,
  spikes, maintenance). `quality` (`ok` | `suspect` | `unknown`) and `quality_reasons` come only from the readings of
  the 24 h ending at the latest one, already read (no new request); values are never changed. Checks
  (`assessQuality` in `src/sources/ana.ts`): `out_of_range` (negative level, flow or rain, or rain over 150 mm in one
  reading; a negative level can be a legitimate gauge zero in a dry spell; the flag errs on the side of caution), `level_spike` (a jump over 100 cm between readings ≤ 15 minutes apart that comes back within 50 cm within
  1 h), `level_jump_unconfirmed` (that jump in the last hour, not back yet), `level_stuck` (identical level for ≥ 6 h and ≥ 20
  readings while ≥ 10 mm of rain fell). `unknown`: no reading, or under 8 readings in the 24 h (`too_few_readings`; level readings for a station that reports a level).
  Level and flow are not cross-checked (flow is missing at ETE Araucária and follows the level at Fazendinha). The
  thresholds are judgement calls; both real samples stay `ok` (ETE Araucária moves up to about 40 cm in 15 minutes).
  `ok` does not prove a value is right. `ok` does not cover a jump that stays (for example a flood wave rising 150 cm
  in 15 minutes, then receding slowly) or a spike whose return takes over 1 h. Not for emergencies (Defesa Civil 199); official flood alerts come from
  Defesa Civil and INMET (`weather_alerts`).

### `guaira_events`: Centro Cultural Teatro Guaíra calendar (live)

- **Source:** <https://www.teatroguaira.pr.gov.br/calendario-eventos>, the public events calendar of the Centro
  Cultural Teatro Guaíra (Governo do Paraná), a Drupal view: 15 cards per page with a "Carregar mais" link
  (`rel="next"`, `?combine=&field_categoria_target_id=All&celepar_evento_periodo_filter=All&page=N`). On 2026-11-22:
  32 cards on 3 pages (15, 15, 2; page 2 has no next link), starts from 12/11/2026 to 21/02/2027, one card in
  Cascavel (a Balé Teatro Guaíra tour), the rest in Curitiba. The listing is ordered by start and includes events
  that started earlier and are still running.
- **Listing fields read** (each card, `<li class="card ...">`): the title link `<h3><a href="/Evento/<slug>">title</a></h3>`,
  `Início: dd/mm/yyyy - HH:MM`, `Término: dd/mm/yyyy - HH:MM` and `Local: <city>- <UF>`. The listing's `Local` is the
  **city**, not the venue. The card image is never read. Titles carry HTML entities (`&quot;`), decoded before
  cleaning.
- **Event page fields read** (`/Evento/<slug>`, about 65 KB): only three lines of the body field
  (`field--name-field-texto`): `Local:` (written `<strong>Local:</strong>` or `<strong>Local</strong>:`; the same for the other two) (the venue, e.g. "Auditório Salvador de Ferrante (Guairinha)", "Auditório
  Bento Munhoz da Rocha Neto (Guairão)"), `Classificação etária:` (e.g. "14 anos") and `Ingressos:` (e.g.
  "R$20,00 (inteira) | R$10,00 (meia-entrada)"). The same body lists cast, directors, guest soloists and the
  programme; they are never read. The page also has `<time datetime>` start and end in UTC, the address of the
  venue and a "Categoria" link, not used. No JSON-LD, no .ics, no API.
- **Requests** (`src/sources/guaira.ts`): robots.txt first (cached 24 h); then the listing pages at fixed URLs only
  (the bare path, `?page=1`, `?page=2`; the next link is checked to point to the next page, never followed), at most 3
  per load, the whole listing cached 1 hour; then at most 2 uncached event pages per call, only for the items of the
  page being returned, cached 6 hours each (at most 500 pages: expired ones are swept and the oldest evicted on
  insert). The user's `text`, `city` and dates never reach the source. 1 MB cap
  (robots.txt 512 KB), 15 s timeout, `text/html` required (robots.txt `text/plain`), redirects only to the same host
  under the requested path. Time budget (v0.18.1): no event page (nor robots.txt for it) is asked for later than 20 s after the call began, plus 1 s of slack;
  those items stay `details: "not_read"`. Since v0.18.2 the listing is the complete answer and event-page details
  are an optional enrichment: items not read yet (budget, the 2-page cap, a refusal) are counted in `details_pending`
  with a note to call again for venue and price, and `partial: true` means only that listing pages are missing
  (`truncated`); since v0.18.3 `partial` is documented as a deprecated alias of `truncated`. The listing load (robots.txt and up to 3
  pages, starts at 0 to 15 s) is never cut, since a partial listing would be cached 1 hour, and a request already
  started is never cut. A cold call: 5 requests 5 s apart (the first event page at 20 s, the second left for the
  next call), about 20 s plus network time; the bound is 21 s plus the 15 s timeout.
- **Rate and failures** (the shared gate `src/hostGate.ts`, one per host): request starts at least 5 s apart per
  server process; a request whose turn is more than 10 s away is not made (`rate_limited`); after any failure inside
  `gate.run` (an HTTP error, a layout change, or a 200 event page that is not a page of the site, such as a WAF page
  without Drupal's settings script) no request for 60 s, or a 429's `Retry-After` when longer, at most 1 hour; 401,
  403, a CAPTCHA 429, or a 200 page that does not parse, is not a Drupal page of the site (no
  `drupal-settings-json` script) and matches the same CAPTCHA/challenge markers (none on the real pages) blocks the
  host 10 minutes (`blockHost`), and the gate then remembers that refusal for 10 minutes from when it saw it (it can
  outlast the `src/http.ts` block; conservative on purpose). Never retried. A robots.txt 404/410 means no rules;
  any other 4xx, a 5xx, a network error or a non-text answer fails closed (stricter than RFC 9309 on purpose). If robots.txt disallows `/calendario-eventos` the tool
  returns `source_unavailable` ("robots.txt now disallows the calendar"); if it disallows `/Evento/`, no event page
  is read.
- **Fails closed** (`layout_changed`, nothing returned) when a listing page has no single `view-content` block, no
  card, a card without exactly one title link, start, end and city, a date not `dd/mm/yyyy - HH:MM` or not real, an
  end before the start, a slug outside `[A-Za-z0-9-]`, markup inside a title, two different event links in a card, or
  a next link that does not point to the next page, a pager or "Carregar mais" without that `rel="next"` link, or a
  second `<ul>` inside the card list. Markup after the card
  list's `</ul>` is not read. A page 3 that still has a next link is returned with
  `truncated: true` and `partial: true`. An event page without exactly one body field, or with a nested `<div>` inside it, is `details: "not_recognised"`; a 404/410 page is
  `unavailable` for that event only (cached 6 h, no host failure); any other failure is `unavailable`, is remembered
  by the gate and ends event-page reading for that call (later items stay `not_read`).
- **Strict event-page values:** `venue` only when exactly one `Local:` line that ends at a line break or the end of the paragraph, list item or cell; `age_rating` only "Livre" or "N anos" (the whole value);
  `price` only a run of `R$` amounts with an optional short label in parentheses, separated by `|`, or "Gratuito",
  "Entrada gratuita", "Entrada franca"; the value must be the whole text up to a line break or the end of the
  paragraph, list item or table cell, or end a sentence (". ") before any inline tag, so "R$ 40,00 /
  R$ 20,00", "R$ 30,00 e R$ 15,00" or "Gratuito para menores..." give null, never a part; anything else (for
  example "Consulte a bilheteria") is null.
- **Privacy:** returned fields are title, start, end, city, state, venue, age rating, price and link only; every text
  goes through `cleanField` (control and format characters, NFC, the PII mask, caps of 120 characters).
- **Terms / licence:** none found on the site (owner's research and this check, 2026-11-22). Facts and links only,
  `source` "Centro Cultural Teatro Guaíra / Governo do Paraná", `license_note` "No licence found; facts and links
  only; Teatro Guaíra / Governo do Paraná cited." Owner approval (2026-11-22, task brief for v0.17.0): publishing
  facts and links from this no-licence source with that citation.
- **robots.txt** (fetched 2026-11-22 06:01 UTC; comments above the group left out):

  ```text
  User-agent: *
  # CSS, JS, Images
  Allow: /core/*.css$
  Allow: /core/*.css?
  Allow: /core/*.js$
  Allow: /core/*.js?
  Allow: /core/*.gif
  Allow: /core/*.jpg
  Allow: /core/*.jpeg
  Allow: /core/*.png
  Allow: /core/*.svg
  Allow: /profiles/*.css$
  Allow: /profiles/*.css?
  Allow: /profiles/*.js$
  Allow: /profiles/*.js?
  Allow: /profiles/*.gif
  Allow: /profiles/*.jpg
  Allow: /profiles/*.jpeg
  Allow: /profiles/*.png
  Allow: /profiles/*.svg
  # Directories
  Disallow: /core/
  Disallow: /profiles/
  # Files
  Disallow: /README.txt
  Disallow: /web.config
  # Paths (clean URLs)
  Disallow: /admin/
  Disallow: /comment/reply/
  Disallow: /filter/tips
  Disallow: /node/add/
  Disallow: /search/
  Disallow: /user/register/
  Disallow: /user/password/
  Disallow: /user/login/
  Disallow: /user/logout/
  # Paths (no clean URLs)
  Disallow: /index.php/admin/
  Disallow: /index.php/comment/reply/
  Disallow: /index.php/filter/tips
  Disallow: /index.php/node/add/
  Disallow: /index.php/search/
  Disallow: /index.php/user/password/
  Disallow: /index.php/user/register/
  Disallow: /index.php/user/login/
  Disallow: /index.php/user/logout/

  Disallow: /print/
  Disallow: /index.php/print/

  # Noticias Externas
  Disallow: /external-print/
  Disallow: /noticias/aen/

  # Login personalizado
  Disallow: /usuario/

  # Webservices
  Disallow: /webservices/
  ```

- **Requests to the host on 2026-11-22:** robots.txt, the three listing pages and two event pages, once each, at least
  5 s apart (curl, GET); then one cold call of the built tool (robots.txt, 3 listing pages, 2 event pages; 25.5 s):
  22 Curitiba events from 2026-11-22 to 2026-12-22, 1 Cascavel row left out, venue, age rating and price read for the
  first two. After the review fixes, a second cold call (`offset: 2`, `limit: 2`, 25.4 s) read two other event
  pages: the concert page gave venue, "7 anos" and "R$20,00 (inteira) | R$10,00"; the Festival Mia Cara page gave
  the venue only, because it writes `Classificação etária</strong>: Livre` (colon after the tag, now accepted) and
  `Entrada gratuita, com distribuição...` (not a whole value, so `price` stays null). That page was fetched once more
  by hand to see why.
- **Fixtures:** `test/fixtures/guaira/list_page0.html` (4 real cards: one running since 12/11, one with `&quot;` in the
  title, one on the check day, the Cascavel card; next link to page 1), `list_page1.html` (2 cards, next link to page
  2), `list_page2.html` (the real last page: 2 cards, no next link), `event_muito_barulho.html` and
  `event_concerto_osp.html` (the body field only; the guest conductor line and the programme removed) and
  `robots.txt` (the real file). Image tags and all other page markup were removed.

<a id="inep-ideb"></a>

### `school_ideb`: INEP per-school IDEB files, downloaded on the user's computer (since 0.105.0)

- **Decision.** Enzo, 2026-12-09 (OpenBot card `curitibai-school-ideb-live-2026-12-09`, "Aprovar"): "precisamos que ele
  seja baixado ao vivo por quem usar o nosso CuritibaAI e que baixa em pasta temp para o usuario", because the file can
  change between editions. This replaced a bundled copy built by a dev script.
- **Files** (INEP's results page
  <https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/ideb/resultados>, "Escolas"):

  | URL | Size | Last-Modified | ETag |
  |---|---|---|---|
  | `https://download.inep.gov.br/ideb/resultados/divulgacao_anos_iniciais_escolas_2025.zip` | 112,185,922 | Wed, 05 Aug 2026 20:14:35 GMT | `"6afd242-658526b8980c0"` |
  | `https://download.inep.gov.br/ideb/resultados/divulgacao_anos_finais_escolas_2025.zip` | 80,112,586 | Wed, 05 Aug 2026 20:14:34 GMT | `"4c66bca-658526b7a3e80"` |

  HEAD on 2026-12-09, `Accept-Ranges: bytes`, `Content-Type: application/zip`. The 2023 files use the same pattern
  (`..._escolas_2023.zip`, 102,211,467 and 73,693,439 bytes), so the next edition is probed as
  `..._escolas_<edition+2>.zip`; the same names under `/ideb/` answer 404.
- **Content.** Each zip holds a folder `divulgacao_<stage>_escolas_2025/` with the same table as `.ods` and `.xlsx`, and
  an md5 file. Only the `.xlsx` is read (anos iniciais: 55,951,332 bytes; inside it `xl/worksheets/sheet1.xml`
  367,362,133 bytes and `xl/sharedStrings.xml` 3,448,922 bytes, 80,821 strings; anos finais: sheet 244,371,904 bytes).
  Row 10 holds INEP's column names (`SG_UF`, `CO_MUNICIPIO`, `NO_MUNICIPIO`, `ID_ESCOLA`, `NO_ESCOLA`, `REDE`, ...,
  `VL_OBSERVADO_2005` to `VL_OBSERVADO_2025`, `VL_PROJECAO_2007` to `VL_PROJECAO_2021`); the tool finds them by name.
  Kept: rows with `CO_MUNICIPIO` 4106902 and the columns `ID_ESCOLA`, `NO_ESCOLA`, `REDE`, `VL_OBSERVADO_*`,
  `VL_PROJECAO_*`. 2025 counts: anos iniciais 247 schools (185 Municipal, 62 Estadual), anos finais 164 (12 Municipal,
  151 Estadual, 1 Federal). In the `VL_OBSERVADO_*` and `VL_PROJECAO_*` cells of Curitiba's rows the only non-numeric
  value is `-` (724 cells in anos iniciais, 289 in anos finais); `ND` appears in other columns, and INEP's notes also
  list ND*, ND**, ND*** and (*). Every non-numeric value becomes null.
- **Certificate chain (TLS).** `download.inep.gov.br` sends only its leaf, `CN=*.inep.gov.br` (issuer
  `CN=RNP ICPEdu GR46 OV TLS CA 2025`, valid to 2027-04-08). Stock Node fails with `UNABLE_TO_VERIFY_LEAF_SIGNATURE`
  (checked 2026-12-09). The server bundles INEP's public intermediate in `src/sources/inepCa.ts` and adds it to the
  trust list of the INEP requests only, next to Node's default roots:

  | Field | Value |
  |---|---|
  | Subject | `C=BR, O=REDE NACIONAL DE ENSINO E PESQUISA - RNP, CN=RNP ICPEdu GR46 OV TLS CA 2025` |
  | Issuer | `C=BE, O=GlobalSign nv-sa, CN=GlobalSign Root R46` (in Node's bundled roots) |
  | Source (AIA "CA Issuers" of INEP's leaf) | `http://secure.globalsign.com/cacert/rnpicpedugr46ovtlsca2025.crt` (the same bytes over `https://`) |
  | SHA-256 | `E1:07:47:D4:DA:7B:AB:09:CB:A9:95:2F:01:9D:35:34:CB:9F:BA:07:0B:F1:3D:87:91:B1:69:9C:D2:FF:59:DD` |
  | Valid | 2025-11-19 to 2030-11-19 |

  Certificate checks are never turned off (`rejectUnauthorized` stays true; no `NODE_TLS_REJECT_UNAUTHORIZED`); the
  intermediate alone is not a trust anchor (a test shows the chain then fails). When INEP moves to another
  intermediate, or this one expires, the tool answers `source_unavailable` with a note; a release must bundle the new
  one.
- **Transport.** A separate path for these zip URLs only (`src/sources/ideb.ts`): `node:https`, the same User-Agent,
  no redirect followed, at most 128 MiB per zip, 10 minutes per download, streamed to disk. `fetchText` and its 8 MiB
  `MAX_RESPONSE_BYTES` are unchanged for every other request, INEP's host included.
- **Requests from this project while building 0.105.0** (2026-12-09, verification on): one plain-Node HEAD of each 2025
  zip (failed TLS, as expected), HEADs of the 2023 and 2025 names under `/ideb/` and `/ideb/resultados/` with the
  intermediate, two full downloads with curl for gate 0, one with the new path alone, and eleven of the anos iniciais
  zip through the built server for the end-to-end checks (three of them hit bugs fixed before the commits), each server
  run after a HEAD of the 2027 name (404); then four HEADs for the TLS checks of the PR.
- **Licence.** See [licences.md](licences.md): dataset CC BY (dados.gov.br), site footer CC BY-ND 3.0; built to fit
  either, no INEP row in the repository.

### `local_csv_summary`: a file the user downloaded

No network. The user downloads a file in a browser (for example the 156 CSV from the portal, about 137 MB) into the
folder named by `CURITIBAI_DATA_DIR`. The tool streams it and returns column names, row counts and grouped counts.
Data rows (after the first line) are never returned.
The values of the grouped column are returned; groups under 5 rows (3 before v0.13.2, owner decision 2026-11-21) are
counted only in `other_count` (`"<5"` when it is 1 to 4, since v0.21.3). Since v0.21.1 a filter that matches fewer
than 5 rows (0 included) returns `"<5"` as `matched_rows`. Since v0.21.3 a filter and `group_by` in one call are
refused (`filter_with_group_by_not_allowed`, owner decision 2026-11-23); what is still derivable is listed in
[ADR 0008](adr/0008-local-csv-summary-small-counts.md). Since v0.13.2 a grouped column is
refused (`column_not_allowed`) when any value that could be returned would be changed by the contact-data guard
(`guardedSummary`: CPF/CNPJ-, e-mail- or phone-shaped text, or year ranges that look like phone numbers such as
"2025 - 2026"). It does not detect names of people.

**Owner decision (2026-11-19), same rule as CNES (no person names):** `group_by` and `filter_column` are refused
(`column_not_allowed`) when the column name, accents and case ignored, matches nome, name, cpf, cnpj, rg, email/e-mail,
telefone/fone/celular, `tel`, matricula, endereco/logradouro/rua, cep, nascimento/`nasc`, servidor, beneficiario,
paciente, mae, pai, solicitante, requerente, cidadao, contribuinte, titular, responsavel, documento, identidade,
contato, whatsapp, usuario, morador, placa or inscricao (camelCase names are split into words first). The guard is
name-based and therefore not perfect, and it fails closed on look-alikes.

The first line is returned as column names. A first line that looks like data (digits, CPF/CNPJ, e-mail, phone, date,
CEP, long text) is refused with `no_header_detected`; a first line made only of text cannot be told apart from a
header and is returned as column names. This cannot be decided by a heuristic, so [docs/local-data.md](local-data.md#summarising-a-file-you-downloaded-for-example-the-156-file) tells users to use files
with a header row.

Its licence is the publisher's (portal data: CC BY 4.0 with the portal's citation rules). The automated tests use
synthetic files only. Checked on 2026-11-19 against the 2026-11-18 daily 156 file: header accepted, UTF-8, `;`
delimiter, 12 columns (the last is empty because the header ends with `;`), 0 malformed rows.

## Deferred

| Tool | Reason |
|---|---|
| `open_dataset_preview` | File hosts disallow automated access (robots.txt) and the 156 CSV is 137 MB; needs permission or an official API. The 20-row table embedded in portal detail pages also holds individual records (156 tickets with street names; the payroll dataset names people) |
| `city156_categories`, `city156_stats` | File hosts disallow automated access (robots.txt) and the 156 CSV is 137 MB. Measured: 136,902,324 bytes (2026-11-18 file), ~1 MB/s from the mirror (~140 s) and ~0.4 MB/s from `mid` (>300 s). The 156 API (`api-156.curitiba.pr.gov.br`) is not public. Owner decision (2026-11-19): no permission request will be sent; a person downloads the file and uses `local_csv_summary` |
| Bus lines, timetables, stops fetched by the server; real-time positions, fares | `www.urbs.curitiba.pr.gov.br` is out of scope (403 to non-browser clients). The URBS WebService redirects to a login page. The export mirror is treated as disallowed. Since v0.8 the bus tools read the exports from local files instead (above). Since v0.120.0 `city_service_guide` `itibus` gives the official ItiBus link for live positions; the server does not call it |
| `schools_search`, `markets_fairs_list` | Covered since v0.9 by `city_points_search` (URBS `pois` export: feiras, Câmbio Verde, CMEIs, municipal and state schools and more), with no days or hours for feiras. The other sources are stale (below). Health units moved to the CNES API in v0.2 |
| `culture_agenda` | Covered since v0.10 by `events_search` (Instituto Municipal de Turismo calendar, local file written by the separate collector), and since v0.17 by `guaira_events` for the Teatro Guaíra (live). The portal's "Eventos PMC" stops in 2022 and the mirror's AgendaPMC in 2024 (below) |
| Private and non-profit health units | CNES names of non-public units can be people's names (see above) |
| `garbage_collection_by_street` | No published dataset or API (portal searches for "lixo", "coleta", "residuos"). Only an undocumented form exists, `coletalixo.curitiba.pr.gov.br` (owner's finding, 2026-11-21); not used |
| Detran-PR fees by vehicle, debts, fines and IPVA by plate | Behind login and CAPTCHA on Detran-PR; per-owner data. Not accessed |
| Detran-PR statistics (Qlik panel) | Interactive dashboard, not a published dataset. Not accessed |
| PNCP suppliers, contracts, price-registration minutes (`/v1/contratos`, `/v1/atas`) | Suppliers can be natural persons (CPF); `procurement_search` stays on the procurement notice, which has no supplier field |

### Sources evaluated, not used (2026-11-21)

Recorded so they are not checked again. Rows marked "owner's finding" were evaluated by the owner on 2026-11-21 and
are recorded as reported, not re-checked here.

| Source | Finding | Decision |
|---|---|---|
| "Eventos PMC" (portal dataset `471e0496-6f97-4c20-a32f-76af61372584`, daily CSV on `mid-dadosabertos`) | Regenerated daily but frozen. On the 2026-11-20 file (Latin-1, `;`-separated): 1,595 events, starts from 2015 to 2022, newest `EVE_DATA_CADASTRO` 2022-04-18 | Not used: stale |
| UFPR mirror `/curitiba/AgendaPMC/` | Files stop at 2024-12-17 | Not used: stale |
| UFPR mirror `/curitiba/FeirasCuritiba/` | Newest file 2017-03-29 (`.xls`) | Not used: stale |
| Portal searches "Feiras" and "Escolas" | 0 datasets | Feiras, Câmbio Verde and schools come from the URBS `pois` export via `city_points_search` (no days or hours for feiras) |
| UFPR mirror `/curitiba/MobiliarioUrbano/` | Newest data 2014 (owner's finding) | Not used: stale |
| UFPR mirror `/curitiba/PesquisaLinhaTurismo/` | Newest data 2013/2014 (owner's finding) | Not used: stale |
| UFPR mirror `/curitiba/UnidadesAtendimentoCuritiba/` | Newest data 2022 (owner's finding) | Not used: stale |
| EstaR (parking) and air quality | No open source found (owner's finding) | Not used as data; EstaR has a hand-written `city_service_guide` since 0.38.0 |
| Garbage collection (`coletalixo.curitiba.pr.gov.br`) | Only an undocumented form, no dataset or API (owner's finding) | Not used |
| `Sigesguarda` (Guarda Municipal) and `PretendentesCohab` (housing applicants) datasets | Personal-data risk (owner's finding) | Avoided |
| URBS mirror `dadosabertos.c3sl.ufpr.br/curitibaurbs/` | Daily exports since 2017: `linhas`, `pois`, `pontosLinha`, `shapeLinha`, `tabelaLinha`, `tabelaVeiculo`, `trechosItinerarios`, `veiculos`. Root `/robots.txt` 404, none in `/curitibaurbs/`; `/curitiba/robots.txt` asks `Request-rate: 1/5` (and `Disallow: /`, table above) | Treated as disallowed; never fetched. `linhas`, `pontosLinha`, `tabelaLinha` and `pois` are read from local copies a person downloads; the other four are not used |

### Bus alternative checked, not adopted

- **urbs-gtfs** (`github.com/benaytms/urbs-gtfs`, pipeline code Apache-2.0): one release, tag `latest`, asset
  `gtfs_curitiba.zip` (11,568,234 bytes, sha256 `0af00b386fb42dce75b014afff8ae9caf31c45bcd0ce2af1c434bffbe11fdf42`,
  published 2026-10-27). Its README says the data is built from C3SL/UFPR open data "subject to their terms", which is
  the host disallowed above. `feed_info.txt` has `feed_end_date` 20261102, so the feed **expired on 2026-11-02**.
  No release since 2026-10-27, although the project describes itself as weekly.
- **gtfs-mcp** (`github.com/jdamcd/gtfs-mcp`, MIT): a generic GTFS MCP server. Not run here.
