<!-- ENZO-PORTFOLIO-BRAND -->
<p align="center">
  <img src="https://raw.githubusercontent.com/Bossmann007/curitibai/main/docs/assets/banner.svg" alt="CuritibAI: dados públicos de Curitiba para assistentes de IA. Araucárias contra um céu frio." width="100%" />
</p>

<p align="center"><strong>TypeScript · MCP · Dados abertos de Curitiba</strong></p>

<div align="center">

[![License](https://img.shields.io/badge/License-Apache--2.0%20%2B%20ODbL%20%28OSM%20extract%29-blue?style=for-the-badge)](docs/licences.md)
[![Node](https://img.shields.io/badge/Node-%3E%3D22.18.0-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](.nvmrc)
[![MCP](https://img.shields.io/badge/MCP-stdio-7751FF?style=for-the-badge&logo=modelcontextprotocol&logoColor=white)](https://modelcontextprotocol.io)
[![verify](https://img.shields.io/github/actions/workflow/status/Bossmann007/curitibai/verify.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=verify)](https://github.com/Bossmann007/curitibai/actions/workflows/verify.yml)
[![Não oficial](https://img.shields.io/badge/N%C3%A3o%20oficial-no%20link%20with%20the%20Prefeitura-lightgrey?style=for-the-badge)](#curitibai)

</div>

---

# CuritibAI

## Em português

CuritibAI é um servidor [MCP](https://modelcontextprotocol.io) **somente leitura** que dá a assistentes de IA (Claude Desktop, Claude Code e outros clientes MCP) 32 ferramentas sobre dados públicos de Curitiba. É para quem usa um assistente de IA e quer respostas sobre a cidade com fonte, e para quem desenvolve com dados abertos de Curitiba. Funcionam direto com `npx`: previsão do tempo, eventos do Teatro Guaíra, unidades de saúde, locais de vacinação, preços de combustíveis, feriados municipais, nível dos rios e mais; 30 das 32 ferramentas devolvem o endereço da fonte (`source_url`). Precisam de arquivos que você baixa para a pasta `CURITIBAI_DATA_DIR` ([arquivos locais](docs/local-data.md)): `local_csv_summary`, `grocery_prices`, `city_points_search`, as seis ferramentas de ônibus (`bus_lines_search`, `bus_line_stops`, `bus_departures`, `bus_stops_near`, `next_buses_near`, `bus_route_between`; sem os arquivos, `bus_stops_near` lista só as paradas) e a busca na Carta de Serviços (`city_services_search`). Usam a pasta quando ela existe: `events_search`, `useful_phones` e `fuel_prices` (sem ela, leem a cópia que o projeto publica) e `city_service_guide` (sem a cópia da Carta, os guias saem sem os links da Carta e `carta_id` não gera guia).

**Como testar:** instale o [Node.js](https://nodejs.org) 22.18.0 ou mais novo e adicione o servidor ao seu cliente MCP com `npx -y curitibai-mcp` ([passo a passo](#quick-start)). Sem conta, sem chave de API; o servidor não guarda nem registra as consultas. Veja uma [chamada real](#exemplo-real) logo abaixo.

**Projeto independente, não oficial:** sem vínculo com a Prefeitura Municipal de Curitiba, a URBS ou qualquer órgão citado. Os dados podem estar incompletos ou desatualizados: confirme nos canais oficiais. **Não serve para emergências: ligue 190, 192, 193 ou 199.**

<a id="exemplo-real"></a>

## Exemplo real

Pergunta: **"O que tem no Teatro Guaíra neste fim de semana?"** A ferramenta que cobre essa pergunta é `guaira_events`. Abaixo, a chamada feita direto (`tools/call` via stdio) no build local da versão 0.135.0, em **2026-12-11** (a resposta do assistente não aparece: não foi gerada aqui).

```text
tools/call  name: guaira_events
            arguments: {"from": "2026-12-11", "to": "2026-12-13"}
```

Resposta real, cortada: 2 dos 4 itens (os dois com `details: "read"`) e sem os campos `offset`, `next_offset`, `other_city_rows`, `truncated`, `partial`, `license_note` e `note`; o resto está como a ferramenta devolveu.

```text
{
  "data": {
    "from": "2026-12-11",
    "to": "2026-12-13",
    "city": "Curitiba",
    "total": 4,
    "details_pending": 2,
    "items": [
      {
        "title": "Marcas do Tempo, Memórias do Natal",
        "start": "2026-12-09T18:30",
        "end": "2026-12-13T20:30",
        "city": "Curitiba",
        "state": "PR",
        "link": "https://www.teatroguaira.pr.gov.br/Evento/Marcas-do-Tempo-Memorias-do-Natal",
        "venue": "Teatro José Maria Santos",
        "age_rating": "Livre",
        "price": null,
        "details": "read"
      },
      {
        "title": "Mostra Garalhufa 7 anos",
        "start": "2026-12-10T20:00",
        "end": "2026-12-20T19:00",
        "city": "Curitiba",
        "state": "PR",
        "link": "https://www.teatroguaira.pr.gov.br/Evento/Mostra-Garalhufa-7-anos",
        "venue": "Auditório Glauco Flores de Sá Brito (Miniauditório)",
        "age_rating": "14 anos",
        "price": null,
        "details": "read"
      }
    ]
  },
  "source": "Centro Cultural Teatro Guaíra / Governo do Paraná",
  "source_url": "https://www.teatroguaira.pr.gov.br/calendario-eventos",
  "checked_at": "2026-12-11T19:44:26.985Z"
}
```

Os outros 2 eventos vieram sem `venue`, `age_rating` e `price` (`details_pending: 2`): a ferramenta lê no máximo 2 páginas de evento novas por chamada e orienta chamar de novo para completar local e preço. Fonte: [calendário público do Teatro Guaíra](https://www.teatroguaira.pr.gov.br/calendario-eventos) (Governo do Paraná; sem vínculo com o projeto). Confirme data, horário e preço no link do evento antes de ir.

## In English

CuritibAI is a read-only [MCP](https://modelcontextprotocol.io) server. It gives AI assistants 32 tools over public
data about Curitiba (Brazil): buses, fuel prices per station, grocery prices (from files you download), public health units, vaccination sites, city services, city facilities, voting places, police and fire areas, census figures, city statistics, places, events, weather, river levels and rain, Teatro Guaíra events,
municipal holidays, municipal procurement, IDEB results of public schools, Detran-PR, the city's open-data portal, and step-by-step guides with official links to city services that need a login (the citizen acts, with consent at every step). The server writes no files (except `school_ideb`, which keeps INEP's file filtered to Curitiba in your temp folder), needs no account and does not store or log queries.

**Independent, unofficial project. It has no link with the Prefeitura Municipal de Curitiba and is not affiliated
with, endorsed by or connected to it, URBS, the Ministério da Saúde, PNCP / the Ministério da Gestão e Inovação em
Serviços Públicos, Detran-PR / the Governo do Paraná, INMET (Instituto Nacional de Meteorologia), the Instituto
Municipal de Turismo de Curitiba, IPPUC (Instituto de Pesquisa e Planejamento Urbano de Curitiba), ANA (Agência Nacional de Águas e Saneamento Básico), IAT-PR (Instituto Água e Terra), IBGE (Instituto Brasileiro de Geografia e Estatística), ANP (Agência Nacional do Petróleo, Gás Natural e Biocombustíveis), the Centro Cultural Teatro Guaíra, INEP (Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira), or OpenStreetMap / the OSM Foundation.** Names cited here (for example "Curitiba
App") belong to their owners and appear only to identify them. Data is provided as is, with no warranty: it may be
incomplete or outdated, so confirm anything important on the official channels before you go or act:
[URBS](https://www.urbs.curitiba.pr.gov.br/) (buses), [Imuniza Já](https://imunizaja.curitiba.pr.gov.br/locaisvacinacao/)
(vaccination), [INMET](https://portal.inmet.gov.br/) (weather), [Detran-PR](https://www.detran.pr.gov.br/) (vehicles)
or the 156 (Prefeitura). **Not for emergencies: call 190 (Polícia Militar), 192 (SAMU), 193 (Corpo de Bombeiros) or
199 (Defesa Civil).**

## Contents

- [Em português](#em-português)
- [Exemplo real](#exemplo-real)
- [Quick start](#quick-start)
- [Tools at a glance](#tools-at-a-glance)
- [How data stays updated](#how-data-stays-updated)
- [Privacy notice](#privacy-notice)
- [Not done yet](#not-done-yet)
- [Documentation](#documentation)
- [Contributing, security and removal requests](#contributing-security-and-removal-requests)
- [Licences](#licences)

<a id="run-it"></a>

## Quick start

Requires Node.js 22.18.0 or newer (`engines` in `package.json` is `>=22.18.0`; check with `node -v`). CI runs `scripts/verify` on 22.18.0, 24 and the version in `.nvmrc` (26.13.1).

<a id="install-from-npm-after-the-first-release"></a>

### Option 1: npx (no clone, no build)

`npx` downloads the [`curitibai-mcp`](https://www.npmjs.com/package/curitibai-mcp) package from npm and runs it:

```sh
npx -y curitibai-mcp   # speaks MCP over stdio; it prints nothing else
```

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "curitibai": {
      "command": "npx",
      "args": ["-y", "curitibai-mcp"]
    }
  }
}
```

Claude Code: `claude mcp add curitibai -- npx -y curitibai-mcp`

Other MCP clients: configure a stdio server with the command `npx` and the arguments `-y`, `curitibai-mcp`. Check your
client's documentation for where that setting goes.

The server will also be listed in the [MCP Registry](https://registry.modelcontextprotocol.io/) as
`io.github.Bossmann007/curitibai` (`server.json`).

### Option 2: clone and build

```sh
git clone https://github.com/Bossmann007/curitibai.git
cd curitibai
npm ci
npm run build
node dist/server.js   # speaks MCP over stdio; it prints nothing else
```

Then add the server to your MCP client. Every client starts the same command, `node` with the absolute path to
`dist/server.js`, and talks to it over stdio.

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "curitibai": {
      "command": "node",
      "args": ["/absolute/path/to/curitibai/dist/server.js"]
    }
  }
}
```

Claude Code: `claude mcp add curitibai -- node /absolute/path/to/curitibai/dist/server.js`

Other MCP clients: configure a stdio server with the command `node` and the single argument
`/absolute/path/to/curitibai/dist/server.js`.

### Optional settings

To use `local_csv_summary`, `grocery_prices`, `city_services_search`, `city_points_search`, `events_search`, `useful_phones` or the bus tools, add `"env": {"CURITIBAI_DATA_DIR": "/absolute/path/to/a/folder"}` next to `args`
(Claude Code: `claude mcp add curitibai -e CURITIBAI_DATA_DIR=/absolute/path/to/a/folder -- npx -y curitibai-mcp`). Without it,
`local_csv_summary` and `grocery_prices` return `{"error":"data_dir_not_set"}`, `city_services_search` returns
`{"error":"data_not_available"}` (the bus tools and `city_points_search` too, except `bus_stops_near`, which then
lists the nearby stops without their lines from IPPUC's GeoCuritiba layer), and the other tools work as usual. The
message of those errors starts with the official place to get the answer; `city_service_guide` then leaves out the Carta links and generates no `carta_id` guide.
`events_search` and `useful_phones` work without it: they then read the copy the nightly collection publishes
([Events and useful phones](#events-and-useful-phones)); `fuel_prices` likewise reads the weekly copy ([Fuel prices](#fuel-prices)). [Local data files](docs/local-data.md) says what to put in that folder.

**Turn remote reading off** with `CURITIBAI_REMOTE_DATA=0` (or `off`, `false`, `no`; `1`, `on`, `true`, `yes` or unset
leave it on; any other value stops the server at start with a configuration error) in the server's environment: `events_search` and
`useful_phones` then read only the local file, as before 0.18.0, and `bus_stops_near` only the URBS export, as before
0.29.0 (`data_not_available` without it); these three then make no network call. `city_service_guide` then keeps its bundled guides, risk guides included; the guides it reads from this repository ([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)) answer with the generated guide. The live tools still ask their sources.
An empty `CURITIBAI_REMOTE_DATA` (some MCP clients pass empty variables by default) also stops the server, with the configuration error on stderr: unset it, or set it to `0` or `1`.

<a id="tools"></a>

## Tools at a glance

All 32 tools are read-only. "Live" tools ask the source on each call (cached in memory for 10 minutes; 6 hours for
the vaccination page and the GeoCuritiba layers; 15 minutes per ANA station; 1 hour for the Teatro Guaíra calendar; 24 hours for the Receita tax-reform data; 24 hours for the IBGE indicators, 7 days for their labels). "Local" tools read a file you keep in `CURITIBAI_DATA_DIR` and "Bundled" tools read data bundled in the code; both
make no network call. "Nightly" tools read your local file when there is one, else the copy this project's
nightly GitHub workflow publishes (cached 1 hour; `CURITIBAI_REMOTE_DATA=0` turns it off); "Weekly" is the same with a weekly workflow. [Tool reference](docs/tools.md) has every input, output and error.

| Area | Tool | What it answers | Data |
|---|---|---|---|
| Transport | `bus_lines_search` | Find URBS bus lines by name, code or category | Local (URBS file) |
| Transport | `bus_line_stops` | The stops of one line, per direction, in itinerary order | Local (URBS file) |
| Transport | `bus_departures` | Published departure times for a line, a stop or both | Local (URBS file) |
| Transport | `bus_stops_near` | Stops near a point and the lines that serve each one | Local (URBS files); without them, stops only from GeoCuritiba (live) |
| Transport | `next_buses_near` | The next published departures at the stops near a point | Local (URBS files) |
| Transport | `bus_route_between` | Bus lines from stops near one point to stops near another: direct, or with `max_transfers` 1 two buses with one change (no times) | Local (URBS files) |
| Health | `health_units_search` | Public-administration health units in Curitiba (CNES); no hours (municipal UBS, UPA and public hospital hours: `city_facilities_search`) | Live (Ministry of Health) |
| Health | `sus_medicines` | Medicines on the Farmácia Curitibana standard list and the condition to get them free (list v.4 of 2024-02-28, as reproduced in a 2026 SMS document) | Bundled (snapshot) |
| Health | `vaccination_sites_search` | Public vaccination sites with hours and vaccines, by distance | Live (Imuniza Já page) |
| City | `city_services_search` | Prefeitura services from the Carta de Serviços | Local (your copy) |
| City | `city_service_guide` | Steps and official links to use 156 (optionally one of 14 categories of its service list, 10 of them its "Principais Serviços", with the request types the official page lists), Saúde Já, IPTU, the service provider's ISS payment slip (DAM) and its payment, Cartão Transporte, Agenda Online, creche, Detran-PR, Curitiba Lê Digital, EstaR parking, Defesa Civil alerts on the phone, the Vale-Creche law, the Ouvidoria's channels (no phone is published), the official ItiBus link for live bus positions (CuritibAI never calls it), where to find a municipal law (LEGISLADOC) or Paraná statistics for Curitiba (Ipardes), Emprega Curitiba (the Prefeitura's job and course portal) or how to check a student's school attendance (no official page was found; the citizen uses their own login), 12 licence services of Alvarás e Licenças (business alvará, sidewalk, tables and chairs, street vendor and others) through their PROCEC subject, 14 property and construction services of Imóvel e Construção (lot record correction, fiscal indication, CMU appeal on the Consulta Amarela, drainage, electric fence, heritage buildings and others) through their PROCEC subject, or a guide generated from your Carta copy for any other Carta service; the citizen acts, with consent at every step | Bundled, plus links and text from your Carta copy |
| City | `city_facilities_search` | Feiras, Ruas da Cidadania, ecopontos, libraries, cultural centres, cinemas, memorials, outdoor gyms and sport centres, public toilets, parks and conservation units, bike lanes, bus terminals (with their integrated lines), municipal health units (since v0.44), UPAs and public hospitals (since v0.45), CAPS and specialty centres (since v0.46), Vigilância Sanitária offices, the zoonoses centre and the Hospital Veterinário Municipal (since v0.47), Guarda Municipal modules and regional núcleos (since v0.48), Polícia Civil delegacias and the Polícia Federal, Polícia Rodoviária Federal and Polícia Científica offices (since v0.49), Instituto de Identificação posts for the RG, with the appointment line as published (since v0.50), cartórios de registro civil, Juntas Militares, Defensoria Pública posts and fóruns (since v0.51), CREAS, Centros POP, the Central de Encaminhamento Social, centres for older people, women's and Afro reference centres (since v0.52; no shelters), municipal schools, CMEIs, CMAEEs and contracted CEIs (since v0.53), the Rodoferroviária (bus and rail terminals) and the Administrações Regionais (since v0.58), COHAB agencies (since v0.59), Mesas Solidárias, community gardens, Fazendas Urbanas and the food-security núcleos (since v0.60), SINE units, the Agência do Trabalhador, Liceus de Ofícios and INSS agencies (since v0.64), Casas da Leitura, auditoriums, circus spaces and the chess club (since v0.67), the Prefeitura's head office, secretariats, autarquias, municipal companies, Procuradoria-Geral, Arquivo Público and Conselho Municipal de Educação (since v0.95), the regional núcleos of the Urbanismo, FAS, culture, education and environment and the Distritos Sanitários (since v0.100), the head offices of the FAS and the Fundação Cultural, the Unidade de Atendimento Social, the Centro-Dia and the specialised and themed libraries (since v0.103), voting places (TRE-PR list) and more, with days and hours as published; tourist attractions (the Linha Turismo's stops) | Live (IPPUC GeoCuritiba); attractions bundled |
| City | `place_at_point` | One answer for a point (`include` picks the parts): neighbourhood, regional, zoning, nearest street and IPTU Planta Genérica de Valores micro-region; health unit and CRAS areas, or (`areas: safety`) Polícia Militar company, Polícia Civil district and fire platoon areas, or (`areas: registry`) circunscrição imobiliária and registro civil serviço, or (`areas: civic`) TRE-PR electoral zone; IBGE 2022 census figures of its sector (withheld under 20 households) and neighbourhood; when asked, flood and landslide susceptibility (SGB maps) | Live (IPPUC GeoCuritiba) |
| City | `city_calendar` | The Prefeitura's 2026 holidays, optional days and closures (Decreto 2.385/2025), the 2026 calendars of the municipal escolas, CMEIs and CMAEEs (is there class on a date), and the IPTU 2026 general rule (secondary source) | Bundled (dated 2026) |
| City | `city_points_search` | Points open to the public: feiras, schools, libraries, health units and more | Local (URBS file) |
| City | `places_search` | Parks, libraries, schools and other public places mapped in OpenStreetMap | Live (Overpass); police and fire stations Bundled |
| City | `events_search` | Events from the Instituto Municipal de Turismo calendar | Nightly (GitHub `data` branch), or your local file |
| City | `guaira_events` | What is on at the Teatro Guaíra (dates, city, venue, age rating, price, event page) | Live (Teatro Guaíra calendar) |
| City | `useful_phones` | Useful public phone numbers (emergencies, city services, transport, radio taxis) | Nightly (GitHub `data` branch), or your local file |
| Weather | `weather_forecast` | INMET's forecast for Curitiba, up to 5 days | Live (INMET) |
| Weather | `weather_alerts` | INMET's active warnings that cover Curitiba | Live (INMET) |
| Weather | `river_levels` | Latest river level, flow and rain (last reading, 1 h, 24 h) at ANA telemetry stations around Curitiba, with a `quality` flag for suspect readings (see [Data quality](docs/tools.md#river_levels-data-quality)); not for emergencies (Defesa Civil 199) | Live (ANA telemetry) |
| Education | `school_ideb` | IDEB per public school (observed and INEP target), sorted by name, never by score | Live (INEP; downloads 80-112 MB to the temp folder on first use, keeps only Curitiba's rows) |
| Procurement | `procurement_search` | Procurement published by Curitiba municipal bodies in PNCP, and (`mode: "plan"`) a body's annual procurement plan as totals per category and unit; never the supplier | Live (PNCP) |
| Taxes | `tax_reform_curitiba` | Tax reform (CBS/IBS) reference rates in Curitiba on a date (from 2027 flagged as Receita-simulated), NBS/NCM/cClassTrib codes, and a note on NFS-e in Curitiba; not tax advice | Live (Receita Federal pilot API); NFS-e note Bundled |
| Prices | `fuel_prices` | Fuel prices per Curitiba station from ANP's weekly survey (last 4 weeks): brand, address, bairro, sale price and collection date, as published; gasolina, etanol, diesel, GNV, GLP 13 kg; no averages or rankings, no station company name or CNPJ | Weekly (ANP survey, collected to the `data` branch) |
| Prices | `grocery_prices` | Supermarket offers of a product from SMSAN's Clique Economia survey, lowest published price first, with chain, store address and survey date; filters by chain and address words, no distance | Local (daily CSVs you save in `clique_economia/`) |
| Statistics | `city_statistics` | Curitiba city-level IBGE indicators by year, by topic (population and IDHM, work and income, economy, education, health, territory and vehicle fleet): label (IBGE's own kept as `ibge_label`), unit and values as IBGE publishes them; city totals only, not a point's census sector (`place_at_point`) | Live (IBGE indicators API; cached 24 h) |
| Detran | `detran_pr_info` | Detran-PR's 2026 licensing calendar and its units in and around Curitiba | Bundled (snapshot) |
| Open data | `open_datasets_search` | Search the Portal de Dados Abertos de Curitiba catalogue | Live (portal) |
| Open data | `dataset_files` | List one dataset's files as links (never downloads them) | Live (portal) |
| Open data | `local_csv_summary` | Column names and grouped counts of a CSV you downloaded | Local (your file) |

## How data stays updated

- **Live tools** ask the source on each call and keep the answer in memory only (10 minutes; 6 hours for the
  vaccination page and the GeoCuritiba layers; 15 minutes per ANA station; 1 hour for the Teatro Guaíra calendar; 24 hours for the Receita tax-reform data; 24 hours for the IBGE indicators, 7 days for their labels). When
  a source fails, times out or changes format, the tool returns `{"error":"source_unavailable"}` and no data; some tools return what they
  already read with `partial: true`, or `rate_limited` ([Tool reference](docs/tools.md#tool-reference)).
- **Nightly tools** (`events_search`, `useful_phones`) read a copy that a GitHub Actions workflow collects every night
  and publishes on this repository's `data` branch (details below).
- **Weekly tool** (`fuel_prices`) reads a copy that a GitHub Actions workflow collects every Saturday from ANP and
  publishes on the same `data` branch ([Fuel prices](#fuel-prices)).
- **Local tools** read files you download yourself into `CURITIBAI_DATA_DIR`: the URBS daily exports (bus tools and
  `city_points_search`), a copy of the Carta de Serviços (`city_services_search`), the Clique Economia CSVs (`grocery_prices`) and any CSV (`local_csv_summary`).
  The server never downloads these files. [Local data files](docs/local-data.md) has the steps.
- **Bundled tools** (`detran_pr_info`, `city_calendar`, `sus_medicines`, and the police and fire stations of `places_search`) use data taken once by
  hand and shipped in the code; a code update refreshes it.

### Events and useful phones

**How updating works (since 0.18.0): nobody has to run anything.** A GitHub Actions workflow,
[`.github/workflows/collect.yml`](.github/workflows/collect.yml), runs the collector `scripts/fetch-events.mjs` every
night at 02:37 UTC (23:37 in Curitiba), retried at four later times inside the site's window until one run succeeds. `events_search` and `useful_phones` read the local file in
`CURITIBAI_DATA_DIR` when it exists, otherwise the published copy (cached 1 hour). Both tools return the file's
`checked_at`; after 3 days they say `stale: true`, with a note that the nightly collection may have stopped. The
schedule, the published files, how to turn it back on and how to run the collector yourself are in
[Local data files](docs/local-data.md#events-and-useful-phones).

### Fuel prices

**Since 0.106.0.** [`.github/workflows/fuel-prices.yml`](.github/workflows/fuel-prices.yml) runs
`scripts/fetch-fuel-prices.mjs` every Saturday at 11:41 UTC (retried Monday at the same time). It downloads ANP's three
"last 4 weeks" survey files from `www.gov.br` (GET only), keeps the Curitiba rows and, of each, only the product, unit,
brand, street, number, complement, bairro, collection date and sale price, and publishes `fuel/curitiba.json` (about
150 KB) on the `data` branch; the station's company name, CNPJ, CEP and purchase price are dropped as each row is read.
The MCP server never contacts `www.gov.br`: `fuel_prices` reads the local `fuel/curitiba.json` in `CURITIBAI_DATA_DIR`
when there is one, otherwise the published copy (cached 1 hour). It says `stale: true` when the newest collection in
the copy is more than 14 days old. Source: ANP, Levantamento de Preços de Combustíveis, CC BY (dados.gov.br), filtered
by CuritibAI ([docs/licences.md](docs/licences.md)).

## Privacy notice

- No user accounts; the server does not store or log queries. Search terms go only to the source they query, and
  the only copy is an in-memory cache entry (10 minutes; 6 hours for the vaccination page, the GeoCuritiba layers and the rounded points of `place_at_point`; 15 minutes per ANA station;
  1 hour for the Teatro Guaíra calendar, 6 hours for its event pages; 1 hour for the published events and phones copy).
  `events_search` and `useful_phones` never send search terms: they read a whole published file and filter it in the
  server.
  `guaira_events` sends no search term at all: it reads the whole calendar and filters it in the server.
  `city_facilities_search` never sends the user's position or neighbourhood: it reads a whole layer and filters it in
  the server. `place_at_point` sends IPPUC only the point rounded to 4 decimals (about 11 m); that rounded point is the
  only one cached and returned, and it is never logged or written. `river_levels` never sends the user's text or position: only bundled station codes and dates reach ANA. `city_statistics` sends IBGE only fixed indicator ids and Curitiba's code; no user text reaches it. `fuel_prices` sends nothing about the query: it reads one whole published file and filters it in the server.
- Names of natural persons are dropped or withheld where the source's structure allows (suppliers, direct-award
  objects, private health units) and contact-shaped text is masked; a name can still, rarely, pass through ([details](docs/privacy.md#details)).
- Contact and removal requests: [GitHub issues of this repository](https://github.com/Bossmann007/curitibai/issues);
  for removal, use the [removal request form](https://github.com/Bossmann007/curitibai/issues/new?template=removal-request.yml).

<!-- Sections that moved to docs/ keep their old ids here, so saved links land on this list. -->
<a id="tool-reference"></a><a id="compared-with-the-curitiba-app"></a><a id="deferred"></a><a id="limits"></a>
<a id="local-data-files"></a><a id="privacy-and-safety"></a><a id="collection-rules"></a><a id="development"></a>

## Not done yet

CuritibAI is not at 1.0 ([Roadmap to 1.0](docs/roadmap-1.0.md#not-done-yet)). Open as of 2026-12-11:

- **Guides gap: 489 Carta de Serviços services have no hand-reviewed guide.** On the owner's Carta copy of 2026-12-09
  (769 services), `node scripts/coverage-report.mjs --carta <copy>` counts 44 answered by a data tool, 236 by a
  hand-written guide and 489 only by the guide `city_service_guide` generates from the copy (`reviewed_by_hand: false`);
  80 of those 489 carry a written reason in `guides/skip-reasons.json`, so 409 are still unreviewed.
- **3 of 17 gated Curitiba App rows are `partial`**: Consultas (`city_services_search` needs the Carta copy),
  Transport information (the bus tools need the URBS export) and Education information (state schools come only from
  `city_points_search`, which needs the URBS export). A plain `npx` install covers 14 of 17.
- **`SPEC.md` has no `Approved:` line**: the release copies one only when a change fragment carries it
  ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)).

## Documentation

- [docs/tools.md](docs/tools.md): every tool's inputs, outputs and errors, the
  [`river_levels` data quality](docs/tools.md#river_levels-data-quality) checks, the comparison with the Curitiba App,
  deferred tools and the limits of each source.
- [docs/local-data.md](docs/local-data.md): the files to put in `CURITIBAI_DATA_DIR` (CSV summaries, Carta de
  Serviços, URBS exports) and the nightly events and phones collection.
- [docs/privacy.md](docs/privacy.md): collection rules, the hosts the server contacts and how each tool handles
  personal data.
- [docs/sources.md](docs/sources.md): each source's format, terms and robots.txt.
- [docs/development.md](docs/development.md): `scripts/verify`, CI and the test fixtures.
- [docs/licences.md](docs/licences.md): licences of the code, the data and the test fixtures.
- [docs/roadmap-1.0.md](docs/roadmap-1.0.md): the 1.0 gate (every Curitiba App row, except the AI assistant row marked out of scope, and every Carta service covered) and
  the coverage scoreboard; a data tool counts only when it works on a plain `npx` install with no extra data file.
- [CHANGELOG.md](CHANGELOG.md): what changed in each version.

## Contributing, security and removal requests

- [CONTRIBUTING.md](CONTRIBUTING.md): how to run `scripts/verify`, the collection rules a change must keep, and the
  pull request flow.
- [docs/adr/](docs/adr/README.md): architecture decision records (why the project works the way it does).
- [SECURITY.md](SECURITY.md): report a vulnerability privately through
  [GitHub security advisories](https://github.com/Bossmann007/curitibai/security/advisories/new), never in a public
  issue.
- Issue forms: [something does not work](https://github.com/Bossmann007/curitibai/issues/new?template=bug.yml),
  [suggest a data source](https://github.com/Bossmann007/curitibai/issues/new?template=data-source.yml) and
  [ask for content removal](https://github.com/Bossmann007/curitibai/issues/new?template=removal-request.yml).

<a id="licences-code-and-data"></a>

## Licences

The code is under [Apache-2.0](LICENSE); it covers the code only. The bundled OpenStreetMap extract
(`src/sources/osmBundled.ts`) is under the ODbL 1.0, and the data belongs to its publishers under their own terms.
[docs/licences.md](docs/licences.md) has the details for each source and test fixture.
