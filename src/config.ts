import { readFileSync } from "node:fs";

/** The one place the version is written: package.json (next to src/ and dist/). */
export const VERSION: string = (JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }).version;

export const USER_AGENT = "curitibai-mcp/0.7 (+https://github.com/Bossmann007/curitibai)";
export const FETCH_TIMEOUT_MS = 10_000;
export const CACHE_TTL_MS = 10 * 60 * 1000;
export const MAX_RESPONSE_BYTES = 8 * 1024 * 1024;
export const MAX_REDIRECTS = 3;
/**
 * The only hosts the server contacts (exact match, redirects included). The first five robots.txt return 404 (no
 * restriction); imunizaja.curitiba.pr.gov.br's robots.txt does not disallow /locaisvacinacao/; geocuritiba.ippuc.org.br's robots.txt
 * returns 404 (checked 2026-11-21); telemetriaws1.ana.gov.br's robots.txt returns 404 (checked 2026-11-22);
 * www.teatroguaira.pr.gov.br's robots.txt does not disallow /calendario-eventos or /Evento/ (checked 2026-11-22, and
 * re-read by the guaira_events source every 24 h); raw.githubusercontent.com's robots.txt returns 404 (checked 2026-11-22) and
 * is asked only for the fixed files of this repository's `data` branch (src/sources/publishedData.ts) and its pinned
 * guides/guides.json at a release tag (src/tools/remoteGuides.ts, docs/adr/0019);
 * piloto-cbs.tributos.gov.br's robots.txt returns 404 (checked 2026-11-23) and is asked only for fixed open-data routes
 * (src/sources/receita.ts) (docs/sources.md);
 * servicodados.ibge.gov.br's robots.txt returns 404 (checked 2026-12-09) and is asked only for the two per-indicator routes
 * of the indicators API (src/sources/ibge.ts); no other IBGE host is allowed;
 * download.inep.gov.br's robots.txt returns 404 (checked 2026-12-09) and is asked only for INEP's per-school IDEB zips,
 * through src/sources/ideb.ts's own big-file path, never fetchText (docs/sources.md).
 * The file hosts mid-dadosabertos.curitiba.pr.gov.br and dadosabertos.c3sl.ufpr.br are excluded on purpose:
 * their robots.txt says `Disallow: /`. www.urbs.curitiba.pr.gov.br is out of scope. overpass-api.de is excluded too:
 * its robots.txt disallows /api/.
 * The weather_forecast MCP Apps card (src/tools/weatherForecastCard.ts) is a third output channel with no network;
 * any future `_meta.ui.csp` domain must be an exact member of this list (no wildcard, no CDN), with an ADR.
 */
export const ALLOWED_HOSTS = [
  "dadosabertos.curitiba.pr.gov.br",
  "apidadosabertos.saude.gov.br",
  "pncp.gov.br",
  "apiprevmet3.inmet.gov.br",
  "ovp.dresel.systems",
  "imunizaja.curitiba.pr.gov.br",
  "geocuritiba.ippuc.org.br",
  "telemetriaws1.ana.gov.br",
  "www.teatroguaira.pr.gov.br",
  "raw.githubusercontent.com",
  "piloto-cbs.tributos.gov.br",
  "servicodados.ibge.gov.br",
  "download.inep.gov.br",
] as const;
