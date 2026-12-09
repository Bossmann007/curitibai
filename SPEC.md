# SPEC: v0.92.0 The 156 guide by category

Approved: task brief from Boss (Enzo's choice of item 1 on issue 128, 2026-12-08, and his poteto-mode go-ahead "seguimos com tudo"), not reviewed by Enzo
Scope widened by Boss on 2026-12-09 from the six categories first briefed (coleta, iluminação pública, árvore,
trânsito, abordagem social, pavimentação) to all 14 categories of the 156 site's service list (10 are its "Principais Serviços", 4 are only in its full list) and every type on their pages.
**This change publishes nothing**: no workflow run, no tag, no merge.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Issue 128, item 1 of the ranked backlog of map 123: "the 156's most common requests as guide options". Today
`city_service_guide` with `service` `156` gives one generic guide (open the site, log in, "Abrir Pedido", write, send).
A citizen asking about a fallen tree, a street light or a missed rubbish collection needs the right 156 category and
type, and what the official page says to inform and its limits. The guide gets an optional sub-option for that.

No source gives how often each request is made, so the guide never says "most common" or "most requested": it says
"Principais Serviços", the site's heading for 10 of the 14 categories, and labels the other 4 (Abordagem Social,
Acessibilidade, Alvará Comercial, Armazém da Família, found only in the full list, tab "Todos") as such.

## Source (read 2026-12-09 UTC)

`156.curitiba.pr.gov.br`: robots.txt is `User-agent: *` / `Disallow: /APP/` (read twice, unchanged); the services
index, its 14 category pages (51 request types) and the "Abrir Pedido" page were requested once each by hand, 2 s apart,
User-Agent `curitibai-research`, all 200. Nothing under `/APP/` was requested. Details, ids, counts and what each guide
takes from its page: [docs/sources.md](docs/sources.md#central-156-category-pages-since-0920). The server never fetches
these pages: the text is hand-written in this project's words (facts and links only, [ADR 0001](docs/adr/0001-facts-and-links-from-unlicensed-sources.md)).

## Changes

1. **`topic` input** on `city_service_guide` (`src/tools/cityServiceGuide.ts`): an optional enum of the 14 category
   slugs, only with `service` `156`. With any other `service`, or with `carta_id`, the answer is `invalid_argument`
   ("topic only works with service \"156\""). Without `topic` the 156 guide is byte-for-byte the one it was. The request
   types are in the answer, not more enum values, so `inputSchema` grows by 452 bytes only.
2. **Data table** `TOPICS_156` (`src/tools/guide156Topics.ts`): per category its page link, a description, its types
   (the page's own names, what each covers, what the page says to inform, limits), notices the page gives for the whole
   category (SAMU 192 for an unconscious or hurt person on Abordagem Social; PROCEC for IPTU revision, benefits and
   change of owner or address), and the official pages the category page itself names (alvará FAQ, PROCEC, Finanças,
   débitos), told as host and path text with no scheme (never a clickable link) and never a step, so no consent step depends on a page the project did not read. A test checks 14 categories, 51 types, the id and count of each page and that every link
   passes `allowedUrl`.
3. **The topic guide**: the 156 guide with `title`, `what`, `note` and the envelope (`checked_at` 2026-12-09, a licence
   note naming the category pages) for the category, and the middle steps replaced: an explanation step, the category
   page (step 3), the e-Cidadão login, the citizen choosing the type on the page, then the 156 guide's
   own write and send steps. Consent at every step stays as [ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md):
   no CPF, address or other personal data in the conversation; for Abordagem Social the step also says not to ask for the
   person's name, description or location in the conversation. No deadline is promised: the pages give none.
4. **No new guide id**: a new id would pull Carta titles away from the generated guides and change the routing of
   [ADR 0012](docs/adr/0012-generated-carta-guides.md); [ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)
   says to extend a tool before adding one.
5. **Contract and size**: `test/fixtures/tool-contracts.json` gains `topic`; `outputSchema` and the tool's description
   (398 of 400 characters; the description sum is 9,595 of 9,600) are unchanged. Smoke: name, description and
   inputSchema 35,776 to 36,228 of 50,000 bytes; whole list 137,666 to 138,118 of 160,000.
6. **Docs**: `docs/tools.md` (the tool's row, the fixed-link table, the 156 row of the comparison table),
   `docs/sources.md` (robots row, "Central 156 category pages"), README, CHANGELOG 0.92.0, version 0.92.0 in
   `package.json`, `package-lock.json` and `server.json`. ADR 0005: the `outputSchema` size is the measured 94,086 bytes,
   not "about 100 KB".

## Out of scope

- Fetching any 156 page at runtime, reading the forms behind the login or `/APP/`, or following a protocol.
- A frequency or ranking of requests; the site gives none.
- Opening or linking as a step the pages the category pages name (they are told as text, not read).
- Publishing: no npm, no MCP Registry, no tag, no merge, no `publish.yml` change; no change to `MAX_PACKED_BYTES` or the
  tool-list ceilings.

## Check

- `scripts/verify` exits 0 (typecheck, lint, tests, build, pack size, stdio smoke with the tool-list size line).
- `npx vitest run test/guide156Topics.test.ts`: every category path, the facts each page gives, the invalid
  combinations and the unchanged default.
- `grep -n '^Approved:' SPEC.md`.
