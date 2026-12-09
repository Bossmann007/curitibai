import { CsvParser, detectDelimiter } from "../csv.js";
import { closeFile, FileTooLargeError, listDataSubdir, openDataFile, readAllCapped } from "../localfs.js";
import { fold } from "../text.js";
import { datasetUrl, PORTAL_LICENSE_NOTE } from "./portal.js";

/** SMSAN's Clique Economia daily price survey; its files are on a host robots.txt disallows, so the user saves them. */
export const CLIQUE_DATASET_URL = datasetUrl("245ef1b9-f82a-42ed-a711-1dec4ccd4be1");
export const CLIQUE_SUBDIR = "clique_economia";
export const CLIQUE_MAX_BYTES = 8 * 1024 * 1024;
export const CLIQUE_MAX_DAYS = 14;
export const CLIQUE_LICENSE_NOTE =
  "Fonte: Secretaria Municipal de Segurança Alimentar e Nutricional (SMSAN), Clique Economia, Portal de Dados Abertos " +
  `de Curitiba, ${CLIQUE_DATASET_URL}. ${PORTAL_LICENSE_NOTE}`;

const NAME_RE = /^(\d{4}-\d{2}-\d{2})_Clique_Economia_[0-9A-Za-z._-]*\.csv$/;
const CODE_RE = /^[0-9A-Za-z._-]{1,40}$/;
const MAX_TEXT_CHARS = 120;
const cut = (s: string) => (s.length > MAX_TEXT_CHARS ? `${s.slice(0, MAX_TEXT_CHARS)}…` : s);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const CLIQUE_COLUMNS = [
  "data_pesquisa", "id_empresa", "rede", "endereco_completo", "codigo_categoria", "id_produto", "descricao",
  "preco_regular", "preco_atacado", "preco_atacado_qtd", "preco_promocao", "preco_fidelidade",
] as const;
type Column = (typeof CLIQUE_COLUMNS)[number];

export type PriceKind = "regular" | "promotion" | "loyalty" | "wholesale";

export interface Offer {
  product_id: string;
  description: string;
  category_code: string;
  chain: string;
  address: string;
  survey_date: string;
  regular: number | null;
  promotion: number | null;
  loyalty: number | null;
  wholesale: number | null;
  wholesale_min_qty: number | null;
  lowest: number;
  lowest_kind: PriceKind;
}

export interface CliqueFile {
  file: string;
  date: string;
  rows: number;
  skipped: number;
}

export class CliqueDataError extends Error {}
export class CliqueMissingError extends Error {}

function isDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** The dated price files (not the daily data dictionary) of the `days` ending at the newest file's date, newest first. */
export function filesInWindow(names: readonly string[], days: number): { name: string; date: string }[] {
  const dated = names
    .flatMap((name) => {
      const m = NAME_RE.exec(name);
      return m && isDate(m[1]!) && !/dicionario/i.test(name) ? [{ name, date: m[1]! }] : [];
    })
    .sort((a, b) => (a.date === b.date ? (a.name < b.name ? -1 : 1) : a.date < b.date ? 1 : -1));
  if (dated.length === 0) return [];
  const first = new Date(Date.parse(`${dated[0]!.date}T00:00:00Z`) - (days - 1) * 86_400_000).toISOString().slice(0, 10);
  return dated.filter((f) => f.date >= first).slice(0, CLIQUE_MAX_DAYS);
}

/** A price cell in reais: "19.98", "19,98" or "1.234,56"; null when empty, zero (the file's "no such price") or not a price. */
export function parsePrice(cell: string): number | null {
  const t = cell.trim();
  if (!/^(?:\d+(?:\.\d+)?|\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+,\d+)$/.test(t)) return null;
  const cents = Math.round(Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t) * 100);
  return cents > 0 ? cents / 100 : null;
}

function lowestOf(o: Pick<Offer, "regular" | "promotion" | "loyalty" | "wholesale">): { lowest: number; kind: PriceKind } | null {
  let best: { lowest: number; kind: PriceKind } | null = null;
  for (const kind of ["regular", "promotion", "loyalty"] as const) {
    const v = o[kind];
    if (v !== null && (best === null || v < best.lowest)) best = { lowest: v, kind };
  }
  return best ?? (o.wholesale !== null ? { lowest: o.wholesale, kind: "wholesale" } : null);
}

/** Parses one daily file; header matched by name (accents and case folded). Throws CliqueDataError on a missing column. */
export function parseClique(text: string, file: string): { offers: Offer[]; rows: number; skipped: number } {
  const offers: Offer[] = [];
  let col: Record<Column, number> | null = null;
  let width = 0;
  let rows = 0;
  let skipped = 0;
  const nl = text.search(/[\r\n]/);
  const parser = new CsvParser(detectDelimiter(nl < 0 ? text : text.slice(0, nl)), (rec) => {
    if (col === null) {
      const header = rec.map((h, i) => fold((i === 0 ? h.replace(/^﻿/, "") : h).trim()));
      const missing = CLIQUE_COLUMNS.filter((c) => !header.includes(c));
      if (missing.length > 0) throw new CliqueDataError(`${file} has no column ${missing.join(", ")}: not a Clique Economia file.`);
      col = Object.fromEntries(CLIQUE_COLUMNS.map((c) => [c, header.indexOf(c)])) as Record<Column, number>;
      width = rec.length;
      return;
    }
    rows++;
    const c = col;
    const get = (k: Column) => rec[c[k]]!.trim();
    const date = rec.length === width ? get("data_pesquisa") : "";
    if (!isDate(date) || !CODE_RE.test(get("id_produto")) || !CODE_RE.test(get("codigo_categoria"))) {
      skipped++;
      return;
    }
    const qty = Number(get("preco_atacado_qtd").replace(",", "."));
    const prices = {
      regular: parsePrice(get("preco_regular")),
      promotion: parsePrice(get("preco_promocao")),
      loyalty: parsePrice(get("preco_fidelidade")),
      wholesale: parsePrice(get("preco_atacado")),
    };
    const low = lowestOf(prices);
    if (low === null) {
      skipped++;
      return;
    }
    offers.push({
      product_id: get("id_produto"),
      description: cut(get("descricao")),
      category_code: get("codigo_categoria"),
      chain: cut(get("rede")),
      address: cut(get("endereco_completo")),
      survey_date: date,
      ...prices,
      wholesale_min_qty: prices.wholesale !== null && Number.isFinite(qty) && qty > 0 ? qty : null,
      lowest: low.lowest,
      lowest_kind: low.kind,
    });
  });
  parser.push(text);
  parser.end();
  if (col === null) throw new CliqueDataError(`${file} is empty.`);
  return { offers, rows, skipped };
}

function decode(bytes: Buffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("latin1").decode(bytes);
  }
}

/**
 * Reads the files of the `days` window in $CURITIBAI_DATA_DIR/clique_economia/ on every call and keeps, per chain,
 * address and product, the offer with the newest survey date (files are read newest first, so a tie keeps the newer file).
 */
export async function loadClique(days: number): Promise<{ files: CliqueFile[]; offers: Offer[] }> {
  const window = filesInWindow(listDataSubdir(CLIQUE_SUBDIR), days);
  if (window.length === 0) throw new CliqueMissingError();
  const files: CliqueFile[] = [];
  const merged = new Map<string, Offer>();
  for (const { name, date } of window) {
    const { fd } = openDataFile(`${CLIQUE_SUBDIR}/${name}`);
    let bytes: Buffer;
    try {
      bytes = await readAllCapped(fd, CLIQUE_MAX_BYTES);
    } catch (err) {
      if (err instanceof FileTooLargeError) throw new CliqueDataError(`${name} is larger than ${CLIQUE_MAX_BYTES / (1024 * 1024)} MB.`);
      throw err;
    } finally {
      closeFile(fd);
    }
    const parsed = parseClique(decode(bytes), name);
    files.push({ file: name, date, rows: parsed.rows, skipped: parsed.skipped });
    for (const o of parsed.offers) {
      const key = JSON.stringify([o.chain, o.address, o.product_id]);
      const had = merged.get(key);
      if (had === undefined || o.survey_date > had.survey_date) merged.set(key, o);
    }
  }
  return { files, offers: [...merged.values()] };
}
