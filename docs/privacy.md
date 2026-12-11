# Privacy and safety

The privacy notice is in the [README](../README.md#privacy-notice). This page has the collection rules and the details
behind it.

## Collection rules

- Each host's robots.txt was checked before the host was added (recorded in [docs/sources.md](sources.md)); a
  host or path it disallows is never fetched. The events collector (the only collector) reads robots.txt on every run,
  stops if it changed, starts requests only inside the site's `Visit-time` and makes at most 1 request per 5 s
  (`Request-rate: 1/5`). The server makes one request per tool call and page, cached in memory (see [Details](#details) and the [privacy notice](../README.md#privacy-notice)).
  `guaira_events` reads the Teatro Guaíra robots.txt itself (cached 24 h), stops if the calendar becomes disallowed
  and reads no event page if `/Evento/` does; a cold call makes up to 5 requests, at least 5 s apart (no event page
  starts after about 20 s; the listing load is never cut).
- A 403, a CAPTCHA, a login or any other block is never bypassed. In code: `src/http.ts` treats HTTP 401, 403 and a
  429 whose HTML page is a CAPTCHA as a final refusal (`guaira_events` also treats a 200 page that does not parse and
  looks like a CAPTCHA or challenge that way) (`source_unavailable` with the message "the source refused
  this server; it is not asked again for 10 minutes (per host)"; no retry, no other headers, no browser
  fallback; the host is then not asked again for 10 minutes in that process, and a paged tool returns what it found
  with `next_page: null`). The block is per host, not per path: a 403 on one portal path pauses every tool that uses
  that host. The events collector stops the run on any non-200 answer, 403 included, and a refusal (401, 403, 429 or a
  changed robots.txt) ends the night (since 0.19.4): the later nightly schedule entries make no request; the next night tries again. Another 429 is
  returned as `rate_limited` with the source's wait. PNCP alone retries once: after a connection error, or after a
  429 whose `Retry-After` is 5 s or less; never after a 401, 403 or CAPTCHA.
- Requests identify the project and its contact: User-Agent `curitibai-mcp/<version> (+https://github.com/Bossmann007/curitibai)`.
- Removal requests: open an issue in this repository with the
  [removal request form](https://github.com/Bossmann007/curitibai/issues/new?template=removal-request.yml); the content
  is removed from the next release.

## Details

- No telemetry, no secrets, no `.env`. The server writes no files except `school_ideb`'s (since 0.105.0): INEP's IDEB
  zip, downloaded from INEP to `os.tmpdir()/curitibai/ideb/` on your computer, is filtered to Curitiba's schools into a
  small JSON file there and deleted; no query, name or position is written ([details](tools.md#school_ideb-download-and-temp-folder)).
  Otherwise only the separate events collector
  (`scripts/fetch-events.mjs`, run by you or by the nightly workflow on GitHub) writes, and only inside `CURITIBAI_DATA_DIR/events/` (`events.json`,
  `status.json`, its detail cache `details.json` and its lock `.lock`). The cache is in
  memory only (10 minutes; 6 hours for the vaccination page and the GeoCuritiba layers, 15 minutes per ANA station; 1 hour
  for the Teatro Guaíra calendar, 6 hours for its event pages and 24 hours for its robots.txt; parsed result only) and is keyed by the request sent to
  the source.
- **Services that need a login (`city_service_guide`, since 0.28.0; [ADR 0010](adr/0010-service-guides-consent-at-every-step.md)).**
  What CuritibAI never touches: it never logs in, submits, pays, schedules or opens a page; never asks for, receives,
  stores or logs a password, CPF, cartão SUS, card, address or any other personal data; and never fetches a page behind
  a login. Its one network call: the fixed, sha256-pinned `https://raw.githubusercontent.com/Bossmann007/curitibai/refs/tags/v<version>/guides/guides.json`, the same file for every request, at most hourly, off with `CURITIBAI_REMOTE_DATA=0` ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)). Its input is a guide id or a Carta id (since 0.37.0), a step number and, since 0.92.0, one category of the Central 156 (an enum) only. It returns steps and
  official links (https, allowlisted hosts only). Each step that leaves the conversation is marked `needs_consent`,
  and the assistant is told to ask the user first, one step at a time, and never to type passwords or payment data.
  With `open_step`, the server asks the user's client to show the link for approval (MCP URL-mode elicitation). The
  client opens the page in the user's browser, and what the user types there goes only to the official site, never
  through this server. The answer is only accept, decline or cancel. The Prefeitura's Autorização Digital (letting
  another person or company act for the citizen in e-Cidadão) is only mentioned; CuritibAI plays no part in it.
  The links are public: consent is enforced by the citizen's client and assistant, not by withholding the URL, and a
  call without `open_step` returns every step with its link.
  The server only links to the official hosts the guides name and never contacts them (no request, no `robots.txt`
  read, no check that a link still works). A step link may point to any subdomain of `curitiba.pr.gov.br` (except the
  obituary system) and to four exact federal and state hosts; the hand-written Saúde, Meio Ambiente and PROCEC guides
  link `procec.curitiba.pr.gov.br`, `coletalixo.curitiba.pr.gov.br`, `meioambiente.curitiba.pr.gov.br`,
  `saude.curitiba.pr.gov.br`, `saudeja.curitiba.pr.gov.br` and `156.curitiba.pr.gov.br`. Opening a link is the
  citizen's act in their own browser, never the server's.
- **User position (`place_at_point` since 0.22.0; its service areas since 0.23.0 and census since 0.27.0, separate tools
  until 0.31.0).** It is the only tool that sends a position to a source, and every part, including `risk` (since 0.90.0: two more layer queries at the same point, same host), follows the same rules. The point is rounded to 4 decimals (about 11 m) before anything else; only the rounded point is sent to
  `geocuritiba.ippuc.org.br` (in the query URL), kept as the in-memory cache key (6 hours, at most 500 points) and
  returned. The full-precision position is never sent, cached, logged or written anywhere (the only files the server
  writes are `school_ideb`'s INEP files, which hold no position or query, and it logs no request). A point outside the Curitiba box is refused before any request. Every other tool that
  takes a position (`city_facilities_search`, `bus_stops_near`, `next_buses_near`, `bus_route_between` (both points), `city_points_search`,
  `vaccination_sites_search`, `river_levels`) filters in the server and never sends it (`bus_stops_near` without the
  URBS export reads the whole GeoCuritiba stop layer with fixed queries, since 0.29.0; `CURITIBAI_REMOTE_DATA=0` keeps
  it local, since 0.30.0: it then answers `data_not_available` and makes no request).
- The server contacts exactly eleven hosts, `https://dadosabertos.curitiba.pr.gov.br`,
  `https://apidadosabertos.saude.gov.br`, `https://pncp.gov.br`, `https://apiprevmet3.inmet.gov.br`,
  `https://ovp.dresel.systems` and `https://imunizaja.curitiba.pr.gov.br` (one page, `/locaisvacinacao/`; redirects to
  any other host, or outside `/locaisvacinacao`, are refused) and `https://geocuritiba.ippuc.org.br` (fixed layer
  queries under `/server/rest/services`, and the point queries of `place_at_point` (since 0.24.0 its service areas also ask the cadastral bairro layer when no health area contains the point; since 0.27.0 its census also sends one neighbourhood name taken from the source's answer and checked against 75 bundled names, never the user's text); redirects to any other host or outside that path are refused) and
  `https://telemetriaws1.ana.gov.br` (`/ServiceANA.asmx/DadosHidrometeorologicos` for bundled station codes; ANA documents
  plain http, but https answered with a valid certificate on 2026-11-22, so https is used; redirects to any other host
  or outside `/ServiceANA.asmx` are refused) and `https://www.teatroguaira.pr.gov.br` (robots.txt, the calendar pages
  under `/calendario-eventos` and event pages under `/Evento`; redirects to any other host or outside those paths are
  refused) and `https://raw.githubusercontent.com` (only fixed files of this repository: on its `data` branch
  `/Bossmann007/curitibai/data/events/events.json`, `/Bossmann007/curitibai/data/phones/phones.json`,
  `/Bossmann007/curitibai/data/phones/status.json` and `/Bossmann007/curitibai/data/fuel/curitiba.json`, and for
  `city_service_guide` the sha256-pinned `/Bossmann007/curitibai/refs/tags/v<version>/guides/guides.json`, the same file
  for every request ([ADR 0019](adr/0019-hand-written-guides-read-at-run-time.md)); redirects to
  any other host or outside `/Bossmann007/curitibai/data` (or the tag's `guides/`) are refused; `CURITIBAI_REMOTE_DATA=0` turns it off) and
  `https://piloto-cbs.tributos.gov.br` (fixed `GET` routes under `/servico/calculadora-consumo/api/calculadora/dados-abertos`
  with only a validated date and the fixed Curitiba and Paraná codes; the user's search text is matched locally and never
  sent; redirects to any other host or outside that path are refused) and `https://servicodados.ibge.gov.br` (`city_statistics`: two fixed
  `GET` routes under `/api/v1/pesquisas/indicadores` with fixed indicator ids and Curitiba's code; no user text is sent;
  redirects to any other host or outside that path are refused), on the
  default port and without credentials. Every redirect hop is checked
  against them (the redirect body is discarded first), and inputs are search terms, codes and a dataset GUID, never a URL.
  No user text ever enters an Overpass query: the query is built from the category allowlist, and name filters are
  applied to the result.
- The events collector (`scripts/fetch-events.mjs`) is separate from the server and contacts only
  `https://turismo.curitiba.pr.gov.br`, from its own allowlist, and only paths of the list and event pages plus
  robots.txt.
- Requests use the User-Agent `curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)` (the repository as contact), a 10 s timeout per request (25 s for PNCP, which is slow;
  15 s for INMET, the vaccination page, GeoCuritiba and the Teatro Guaíra pages; 30 s for Overpass, whose queries carry a 25 s server timeout) and an 8 MB
  response cap (1 MB for the INMET forecast and the vaccination page, 6 MB for the INMET warnings list, 3 MB for Overpass, 2 MB for GeoCuritiba, 1 MB for the Teatro Guaíra pages and 512 KB for its robots.txt). A body over the cap is `source_unavailable`
  with a message naming the cap.
- `vaccination_sites_search` reads the page by its known element ids only (region headers, unit name, address,
  schedule spans, map link), never its whole text. Each text field has control and format characters (bidi, zero
  width) removed, is NFC-normalised, masked like the events fields and length-capped. Coordinates are read from the
  map link only when it is a `https://maps.google.com/?q=lat,lon` link inside Curitiba, and no link from the page is
  returned; `source_url` is the page itself. A unit that does not fit the known structure is skipped and counted; more
  than 5% skipped, or no unit at all, is `source_unavailable`. After a failure the page is not requested again for 60 s
  (after a 429, the `Retry-After` wait, at most 1 hour).
- `places_search` returns only the tags listed in the table; phone, e-mail, operator and other contact tags of
  places are never returned. Names, street, suburb and city pass through the same masking as PNCP objects as a guard (opening hours, house number and postcode are returned as
  tagged), and a name filter matches the masked text only. The category allowlist leaves
  out shops, offices, doctors, dentists and clinics, whose names can be people's names. Hospitals are left out too
  (`health_units_search` covers public health units). Police and fire stations are never queried live, because the
  Overpass operator asks that no emergency or safety application depend on the service, and the only other free
  instance that allowed it (`overpass.private.coffee`) was not reachable: they come from a list taken once from OSM and bundled, and every such result starts with "NOT FOR
  EMERGENCIES" and the numbers 190 and 193. The list is as tagged in OSM: `police` includes the Guarda Municipal,
  identification institutes and the odd mis-tagged office (one veterinary council seat when taken).
  OSM does not reliably say whether a school is public, so `school` can include private ones (their names are
  institutions', not people's). A `website` that the guard would mask, as written or percent-decoded (for example a `wa.me/55...` link), is dropped;
  this fails closed, so a link with a long digit run (some social-media ids) or over 300 characters is dropped too.
- `procurement_search` never returns the supplier: its output is built field by field, and the PNCP Consulta endpoint it uses
  has no supplier field. Since 0.19.1 a `query` is sent to PNCP's site search (`pncp.gov.br/api/search`), whose
  records do carry supplier, publishing-user and free-text fields; only the fields the Consulta path reads are copied
  from them, so none of those can reach the output, and a result is kept only when the returned object or body name
  contains the query. **The search word is sent to PNCP** (accent-stripped and lower-cased, in the URL, so it may be
  in PNCP's logs); without `query` no user text leaves the server. The object text can name people, and a name cannot be told apart from other text by a rule,
  so the gate is by modality: for **dispensa (8), inexigibilidade (9), credenciamento (12, since 0.13.2), inaplicabilidade (14)** and any unknown modality
  the object is withheld (`object: null`, `object_withheld: "may_name_a_person"`); body, modality, value, status, dates
  and the PNCP link are still returned. For the other (competitive) modalities the object is returned as published,
  with CPF/CNPJ-shaped numbers, e-mail addresses and phone numbers replaced by `[masked]` and a 300-character cap.
  Before masking, Unicode hyphens, dashes and minus signs (soft and fullwidth hyphens included) become "-", invisible
  characters are removed and underscores between digits count as a space; number groups may be split by one or two
  spaces or by a hyphen, slash or dot with spaces around it ("123 . 456 . 789 - 09"), a DDD (leading 0 allowed) may be
  followed by a separator and 8 or 9 glued digits ("41 999998888", "041 33334444"), and spaces around "@" are allowed. This covers common
  formats; it is not a guarantee. With spaces around "@" only the word next to it is masked
  ("Maria Silva @ x.com" keeps "Maria").
  **These objects may still, rarely, contain a person's name.** The masking fails closed, so it also hides some public
  numbers (amounts of 10+ digits, long process numbers, 2 digits or 0 plus 2 digits followed by 8 or 9 digits).
  Since 0.13.2 two year-like numbers joined by a space, hyphen or dot ("2025 - 2026", "2026-2027") are masked too,
  because an 8-digit phone can look like that; "2025/2026" is kept. `query` never matches a withheld object.
- `procurement_search` mode `plan` (since 0.89.0) calls PNCP's own read routes
  (`pncp.gov.br/api/pncp/v1/orgaos/{cnpj}/pca/{ano}/consolidado/unidades` and `.../valorescategoriaitem`) for one of the
  listed body CNPJs and a year; nothing the user typed is sent. It returns totals only (item counts and planned values
  per category and per requesting unit): no item text and no supplier. Unit and body names pass through the same mask
  as objects (CPF/CNPJ-shaped numbers, e-mails, phones) and the 300-character cap.
- `grocery_prices` (since 0.128.0) reads only the Clique Economia files in `CURITIBAI_DATA_DIR/clique_economia/` and
  takes no location; it returns supermarket chains, store addresses (businesses), products and prices. A row whose
  `id_produto` or `codigo_categoria` is not a short code (letters, digits, `.`, `_`, `-`, at most 40) is skipped; chain,
  address and description are cut at 120 characters and pass the contact-data mask; at most 20 offers, 20 products and 14
  file names (only `[0-9A-Za-z._-]` after the date) are returned. Nothing leaves the machine.
- `fuel_prices` (since 0.106.0) never returns, keeps or logs a station's company name (`Revenda`, the razão social,
  which for a sole trader can be a person's name) or its `CNPJ da Revenda`: the weekly collector
  (`scripts/fetch-fuel-prices.mjs`, run by GitHub Actions) builds each Curitiba row from a list of named columns
  (product, unit, brand, street, number, complement, bairro, collection date, sale price), so those columns, the CEP
  and the purchase price are dropped as each record is read and never reach the published file, the server's cache, a
  log line or a result. The collector passes each kept text field through the repository's `cleanField` before writing, so a CPF, CNPJ, phone or e-mail typed into free text (such as `Complemento`) is published as `[masked]`. The server refuses a published file whose rows carry any other key (`layout_changed`) and drops unknown keys elsewhere in the file, and passes the text
  fields through the same masking as PNCP objects. A test plants a CNPJ and a company name in the synthetic CSV and
  checks that neither reaches the collector output, the parsed value the server caches or the tool result. The user's
  query (product, bairro) is never sent anywhere: the server reads one whole published file and filters it.
- `city_services_search` never returns a link to the city's obituary system (`obituarios.curitiba.pr.gov.br`, lists
  of deceased people): such services keep their catalog entry and `official_url`, with `online_url: null`. Online
  links that are not http(s) or carry a username or password are dropped too. Summaries pass through the same
  masking as PNCP objects as a guard; on the earlier 2026-11-19/20 copy (deleted; measured before 0.13.2 widened the mask) it changes two summaries, both public text (an
  office's institutional e-mail, and a social-media handle that looks like an e-mail).
- The bus tools pass stop names through the same masking as a guard. It fails closed: on the 2026-11-20 files (measured before 0.13.2 widened the mask) it
  changes 29 of the 6,841 stop names in `pontosLinha`, all street-number ranges read as phone numbers
  ("R. Exemplo, 1469-1411" becomes "R. Exemplo, [masked]"), and none in `tabelaLinha`. Line names are not masked.
  `city_points_search` passes names and descriptions through the same masking; on the 2026-11-20 `pois` file (measured before 0.13.2) it
  changes none of the 1,219 allowlisted points. It drops every row outside its category allowlist before searching.
- Local files are read only from `CURITIBAI_DATA_DIR`, only through one module (`src/localfs.ts`: realpath, stat, a read-only
  open, fstat, positional reads, close, and listing the names in `urbs/`). CSV files are returned only as aggregates;
  `carta-servicos.json` and the URBS files are the files whose entries are returned (a public service catalog,
  public lines, stops and timetables, and points of interest open to the public, with no personal data).
- Text from the sources is returned as plain data fields with HTML removed, except INMET's text, which is passed on
  unchanged (it had no HTML when checked). It is never meant as instructions.
