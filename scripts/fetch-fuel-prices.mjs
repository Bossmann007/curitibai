#!/usr/bin/env node
// Weekly collector for the fuel_prices tool, run by .github/workflows/fuel-prices.yml through
// scripts/publish-fuel-prices.sh (never by the MCP server, which never contacts www.gov.br). Reads the three CSV files of
// ANP's "Levantamento de Preços de Combustíveis" (last 4 weeks) with GET only (HEAD answers 403 on these URLs), keeps
// the Curitiba (PR) rows and, of each row, only the fields in KEPT: the station's company name (Revenda), its CNPJ,
// the CEP and the purchase price are never read into the output. Writes CURITIBAI_DATA_DIR/fuel/curitiba.json.
// Fails closed: robots.txt disallowing the path, any refusal (401, 403, 429: the run stops there, no further request),
// another status, a redirect, a changed header, a body over the cap, no Curitiba row, or an output over OUTPUT_MAX_BYTES
// writes nothing and exits 1, so the previous published copy stays. Prints fixed status lines and counts, never row
// text. Node built-ins plus the repository's src/mask.ts (erasable TypeScript, loaded by type stripping, as
// scripts/fetch-events.mjs does); no npm dependency. See docs/sources.md "fuel_prices".
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { cleanField } from "../src/mask.ts";
import { parseRobots, robotsAllows, robotsGroupFor } from "./fetch-events.mjs";

export const HOST = "www.gov.br";
export const ORIGIN = `https://${HOST}`;
export const PATH_PREFIX = "/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/shpc/qus/";
export const FILES = Object.freeze([
  "ultimas-4-semanas-gasolina-etanol.csv",
  "ultimas-4-semanas-diesel-gnv.csv",
  "ultimas-4-semanas-glp.csv",
]);
export const SOURCE_URLS = Object.freeze(FILES.map((f) => `${ORIGIN}${PATH_PREFIX}${f}`));
export const ROBOTS_URL = `${ORIGIN}/robots.txt`;
export const USER_AGENT = "curitibai-mcp/0.101 (+https://github.com/Bossmann007/curitibai)";
export const OUTPUT_FILE = "fuel/curitiba.json";
/** The server reads the published copy with this cap (src/sources/anp.ts imports it through its own constant; a test checks both). */
export const OUTPUT_MAX_BYTES = 512 * 1024;
/** The largest file was 7,966,000 bytes on 2026-12-08: four times that leaves room for busy weeks. */
export const FILE_MAX_BYTES = 32 * 1024 * 1024;
export const ROBOTS_MAX_BYTES = 256 * 1024;
export const TIMEOUT_MS = 120_000;
/** At least this long between the end of one request and the start of the next. */
export const GAP_MS = 5_000;
export const FIELD_MAX = 120;
export const LICENSE_NOTE =
  "Fonte: ANP, Levantamento de Preços de Combustíveis, CC BY (dados.gov.br), filtrado por CuritibAI";
/** The ANP page that links the three files (read 2026-12-09, "Atualizado em 04/12/2026 14h59"). */
export const DATASET_URL = "https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis";

/** CSV column -> output key. Only these columns are ever copied; every other column (Revenda, CNPJ da Revenda, Cep,
 * Valor de Compra, any new one) is never read into a row. */
export const KEPT = Object.freeze({
  Produto: "product",
  "Unidade de Medida": "unit",
  Bandeira: "brand",
  "Nome da Rua": "street",
  "Numero Rua": "number",
  Complemento: "complement",
  Bairro: "bairro",
  "Data da Coleta": "collected_on",
  "Valor de Venda": "price_brl",
});
/** Columns the header must name (the filters plus KEPT). */
export const REQUIRED = Object.freeze(["Estado - Sigla", "Municipio", ...Object.keys(KEPT)]);
const REFUSALS = new Set([401, 403, 429]);

class StopError extends Error {
  constructor(code, detail = "") {
    super(code);
    this.code = code;
    this.detail = detail;
  }
}

/**
 * The repository's cleanField (src/mask.ts, as scripts/fetch-events.mjs uses it): control and format characters
 * removed, whitespace collapsed, CPF/CNPJ-shaped numbers, phones and e-mails masked as "[masked]", cut at FIELD_MAX.
 * Applied before anything is written to the public `data` branch; the server applies it again on reading.
 */
function clean(value) {
  return cleanField(value, FIELD_MAX);
}

/** "6,49" -> 6.49; null for anything else. */
export function parsePrice(raw) {
  const m = /^(\d{1,4}),(\d{1,3})$/.exec(raw.trim());
  if (!m) return null;
  const n = Number(`${m[1]}.${m[2]}`);
  return n > 0 ? n : null;
}

/** "dd/mm/yyyy" -> "yyyy-mm-dd" for a real calendar date; null otherwise. */
export function parseDate(raw) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : null;
}

/**
 * Streaming `;` CSV parser (RFC 4180 quotes). push(text) as chunks arrive, end() at the end; onRecord(fields) per
 * record. A field over 64 KB or a record over 64 fields throws (a malformed file cannot grow memory).
 */
export function createCsvReader(onRecord) {
  let field = "";
  let record = [];
  let inQuotes = false;
  let quoteSeen = false;
  let pendingCr = false;
  let touched = false;
  const endField = () => {
    record.push(field);
    if (record.length > 64) throw new StopError("layout_changed", "too many columns");
    field = "";
  };
  const endRecord = () => {
    endField();
    if (touched) onRecord(record);
    record = [];
    touched = false;
  };
  return {
    push(text) {
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (pendingCr) {
          pendingCr = false;
          if (c === "\n") continue;
        }
        if (inQuotes) {
          if (quoteSeen) {
            quoteSeen = false;
            if (c === '"') {
              field += '"';
              continue;
            }
            inQuotes = false;
          } else if (c === '"') {
            quoteSeen = true;
            continue;
          } else {
            field += c;
            if (field.length > 65_536) throw new StopError("layout_changed", "field too long");
            continue;
          }
        }
        if (c === '"' && field === "") {
          inQuotes = true;
          touched = true;
        } else if (c === ";") {
          endField();
          touched = true;
        } else if (c === "\r") {
          pendingCr = true;
          endRecord();
        } else if (c === "\n") {
          endRecord();
        } else {
          field += c;
          if (field.length > 65_536) throw new StopError("layout_changed", "field too long");
          touched = true;
        }
      }
    },
    end() {
      if (touched || field !== "" || record.length > 0) endRecord();
    },
  };
}

/**
 * Consumes one CSV body (an async iterable of byte chunks), returns { rows, stats }. Only Curitiba (PR) rows, only the
 * KEPT columns; a row with an unparsable price or date is skipped and counted.
 */
export async function parseAnpCsv(chunks, maxBytes = FILE_MAX_BYTES) {
  const decoder = new TextDecoder("utf-8");
  const rows = [];
  const stats = { bytes: 0, records: 0, curitiba: 0, skipped_price: 0, skipped_date: 0, replacement_chars: 0 };
  let index = null;
  const reader = createCsvReader((fields) => {
    if (index === null) {
      const header = fields.map((h, i) => (i === 0 ? h.replace(/^﻿/, "") : h).trim());
      index = {};
      for (const name of REQUIRED) {
        const at = header.indexOf(name);
        if (at < 0) throw new StopError("layout_changed", `missing column ${JSON.stringify(name)}`);
        index[name] = at;
      }
      return;
    }
    stats.records++;
    const get = (name) => fields[index[name]] ?? "";
    if (get("Municipio").trim().toUpperCase() !== "CURITIBA" || get("Estado - Sigla").trim().toUpperCase() !== "PR") return;
    stats.curitiba++;
    const price = parsePrice(get("Valor de Venda"));
    if (price === null) return void stats.skipped_price++;
    const date = parseDate(get("Data da Coleta"));
    if (date === null) return void stats.skipped_date++;
    const row = {};
    for (const [column, key] of Object.entries(KEPT)) row[key] = clean(get(column));
    row.price_brl = price;
    row.collected_on = date;
    for (const v of Object.values(row)) if (typeof v === "string") stats.replacement_chars += (v.match(/�/g) ?? []).length;
    rows.push(row);
  });
  for await (const chunk of chunks) {
    stats.bytes += chunk.byteLength;
    if (stats.bytes > maxBytes) throw new StopError("too_large");
    reader.push(decoder.decode(chunk, { stream: true }));
  }
  reader.push(decoder.decode());
  reader.end();
  if (index === null) throw new StopError("layout_changed", "empty body");
  return { rows, stats };
}

/** GET only, project User-Agent, no redirect followed, a timeout; checks the host and path before sending. */
async function get(fetch, url) {
  const u = new URL(url);
  const pathOk = u.pathname === "/robots.txt" || (u.pathname.startsWith(PATH_PREFIX) && FILES.includes(u.pathname.slice(PATH_PREFIX.length)));
  if (u.protocol !== "https:" || u.host !== HOST || !pathOk || u.search !== "") throw new StopError("url_not_allowed");
  const res = await fetch(url, {
    method: "GET",
    headers: { "user-agent": USER_AGENT, accept: "text/csv, text/plain;q=0.9, */*;q=0.1" },
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (REFUSALS.has(res.status)) throw new StopError("refused", `HTTP ${res.status}`);
  if (res.status !== 200) throw new StopError("unavailable", `HTTP ${res.status}`);
  return res;
}

async function readText(res, cap) {
  let size = 0;
  const parts = [];
  if (res.body) {
    for await (const chunk of res.body) {
      size += chunk.byteLength;
      if (size > cap) throw new StopError("too_large");
      parts.push(chunk);
    }
  }
  return Buffer.concat(parts).toString("utf8");
}

/** True when the previous copy at `path` holds exactly these rows (ANP has not published a new week yet). */
function sameRows(path, rows) {
  try {
    return JSON.stringify(JSON.parse(readFileSync(path, "utf8")).rows) === JSON.stringify(rows);
  } catch {
    return false;
  }
}

function writeAtomic(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, path);
}

/** One run. Returns { code, exit }; never throws. deps: { fetch, now, env, log, sleep }. */
export async function run({ fetch, now, env, log, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const finish = (code, exit, detail = "") => {
    log(`fetch-fuel-prices: code=${code}${detail ? ` detail=${detail}` : ""} exit=${exit}`);
    return { code, exit };
  };
  const dataDir = env.CURITIBAI_DATA_DIR;
  if (!dataDir) return finish("missing_env", 1);
  const started = now();
  let last = null;
  const polite = async () => {
    if (last !== null) await sleep(GAP_MS);
  };
  try {
    const robots = await get(fetch, ROBOTS_URL);
    const group = robotsGroupFor(parseRobots(await readText(robots, ROBOTS_MAX_BYTES)));
    last = now();
    if (group !== null && !SOURCE_URLS.every((u) => robotsAllows(group, new URL(u).pathname))) {
      return finish("robots_disallowed", 1);
    }
    const files = [];
    const rows = [];
    for (const url of SOURCE_URLS) {
      await polite();
      const t0 = now();
      const res = await get(fetch, url);
      const { rows: kept, stats } = await parseAnpCsv(res.body ?? [], FILE_MAX_BYTES);
      last = now();
      if (stats.curitiba === 0 || kept.length === 0) throw new StopError("no_curitiba_rows", url.slice(url.lastIndexOf("/") + 1));
      const lastModified = res.headers.get("last-modified");
      files.push({
        url,
        last_modified: lastModified && !Number.isNaN(Date.parse(lastModified)) ? new Date(lastModified).toISOString() : null,
        bytes: stats.bytes,
        records: stats.records,
        curitiba_rows: kept.length,
        skipped: stats.skipped_price + stats.skipped_date,
      });
      log(
        `fetch-fuel-prices: file=${url.slice(url.lastIndexOf("/") + 1)} bytes=${stats.bytes} records=${stats.records} ` +
          `curitiba=${stats.curitiba} kept=${kept.length} skipped_price=${stats.skipped_price} skipped_date=${stats.skipped_date} ` +
          `replacement_chars=${stats.replacement_chars} ms=${last.getTime() - t0.getTime()}`,
      );
      rows.push(...kept);
    }
    // Newest first, then a fixed order, so an unchanged survey gives the same file (no commit).
    const cmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
    rows.sort(
      (a, b) =>
        cmp(b.collected_on, a.collected_on) ||
        cmp(a.product, b.product) ||
        cmp(a.bairro, b.bairro) ||
        cmp(a.street, b.street) ||
        cmp(a.number, b.number) ||
        cmp(a.price_brl, b.price_brl),
    );
    const output = {
      format: 1,
      license_note: LICENSE_NOTE,
      dataset_url: DATASET_URL,
      fetched_at: now().toISOString(),
      files,
      rows,
    };
    const path = join(dataDir, OUTPUT_FILE);
    if (sameRows(path, rows)) {
      log(`fetch-fuel-prices: rows=${rows.length} unchanged since the previous copy; nothing written`);
      return finish("unchanged", 0);
    }
    const text = `${JSON.stringify(output)}\n`;
    const size = Buffer.byteLength(text);
    if (size > OUTPUT_MAX_BYTES) return finish("output_too_large", 1, `${size}`);
    writeAtomic(path, text);
    log(`fetch-fuel-prices: rows=${rows.length} output_bytes=${size} ms=${now().getTime() - started.getTime()}`);
    return finish("ok", 0);
  } catch (e) {
    if (e instanceof StopError) return finish(e.code, 1, e.detail);
    return finish("unavailable", 1, e?.name === "TimeoutError" ? "timeout" : "network");
  }
}

if (import.meta.main) {
  const result = await run({
    fetch: globalThis.fetch,
    now: () => new Date(),
    env: process.env,
    log: (line) => process.stdout.write(`${line}\n`),
  });
  process.exitCode = result.exit;
}
