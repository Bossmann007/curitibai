import { Readable } from "node:stream";
import { StringDecoder } from "node:string_decoder";
import { crc32, createInflateRaw } from "node:zlib";
import { decodeEntities } from "../text.js";

/*
 * Untrusted-archive reading for school_ideb (SPEC.md): a ZIP read through its central directory, one entry at a time by
 * exact name, inflated with a cap counted here (never the declared sizes), and the sheet XML of the xlsx inside it read
 * as a stream. No file system access here: src/sources/ideb.ts hands in the bytes. Entry names are never used as paths.
 */

/** The archive is not what INEP publishes (bad ZIP structure, missing entry, cap hit, entity declaration, …). */
export class ArchiveError extends Error {
  constructor(readonly reason: string) {
    super(`invalid archive: ${reason}`);
    this.name = "ArchiveError";
  }
}

/** Random reads plus a ranged stream over the archive bytes (a file on disk, or a Buffer). */
export interface ByteSource {
  size: number;
  read(position: number, length: number): Buffer;
  /** Bytes [start, end) as a stream. */
  stream(start: number, end: number): Readable;
}

export function bufferSource(buf: Buffer): ByteSource {
  return {
    size: buf.length,
    read: (position, length) => buf.subarray(position, Math.min(buf.length, position + length)),
    stream: (start, end) => Readable.from([buf.subarray(start, end)], { objectMode: false }),
  };
}

export interface ZipEntry {
  name: string;
  method: number;
  flags: number;
  crc: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
}

const EOCD_SIG = 0x06054b50;
const CEN_SIG = 0x02014b50;
const LOC_SIG = 0x04034b50;
/** The EOCD record is 22 bytes plus a comment of at most 65,535. */
const EOCD_SEARCH = 22 + 0xffff;
/** More entries than any xlsx or INEP zip holds (16 and 4 when checked). */
const MAX_ENTRIES = 1000;

/** Every entry of the central directory. Refuses ZIP64, multi-disk, encrypted and duplicate-name archives. */
export function listEntries(src: ByteSource): ZipEntry[] {
  if (src.size < 22) throw new ArchiveError("too small");
  const tailStart = Math.max(0, src.size - EOCD_SEARCH);
  const tail = src.read(tailStart, src.size - tailStart);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) {
    if (tail.readUInt32LE(i) === EOCD_SIG) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new ArchiveError("no end of central directory");
  const disk = tail.readUInt16LE(eocd + 4);
  const cdDisk = tail.readUInt16LE(eocd + 6);
  const count = tail.readUInt16LE(eocd + 10);
  const cdSize = tail.readUInt32LE(eocd + 12);
  const cdOffset = tail.readUInt32LE(eocd + 16);
  if (disk !== 0 || cdDisk !== 0) throw new ArchiveError("multi-disk");
  if (count === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) throw new ArchiveError("zip64");
  if (count > MAX_ENTRIES) throw new ArchiveError("too many entries");
  if (cdOffset + cdSize > src.size) throw new ArchiveError("central directory out of range");
  const cd = src.read(cdOffset, cdSize);
  const entries: ZipEntry[] = [];
  const seen = new Set<string>();
  let at = 0;
  for (let i = 0; i < count; i++) {
    if (at + 46 > cd.length || cd.readUInt32LE(at) !== CEN_SIG) throw new ArchiveError("bad central directory");
    const flags = cd.readUInt16LE(at + 8);
    const nameLen = cd.readUInt16LE(at + 28);
    const extraLen = cd.readUInt16LE(at + 30);
    const commentLen = cd.readUInt16LE(at + 32);
    if (at + 46 + nameLen > cd.length) throw new ArchiveError("bad central directory");
    // Names are compared byte for byte with fixed ASCII names, so latin1 keeps every byte as one character.
    const name = cd.subarray(at + 46, at + 46 + nameLen).toString("latin1");
    if (flags & 0x1) throw new ArchiveError("encrypted entry");
    if (seen.has(name)) throw new ArchiveError("duplicate entry name");
    seen.add(name);
    entries.push({
      name,
      method: cd.readUInt16LE(at + 10),
      flags,
      crc: cd.readUInt32LE(at + 16),
      compressedSize: cd.readUInt32LE(at + 20),
      uncompressedSize: cd.readUInt32LE(at + 24),
      localHeaderOffset: cd.readUInt32LE(at + 42),
    });
    at += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

/** The entry with exactly this name, or an ArchiveError naming what was expected. */
export function findEntry(entries: ZipEntry[], name: string): ZipEntry {
  const e = entries.find((x) => x.name === name);
  if (!e) throw new ArchiveError(`expected entry not found (${name})`);
  if (e.method !== 8) throw new ArchiveError("unsupported compression method");
  return e;
}

/**
 * The inflated bytes of one entry, chunk by chunk. Throws ArchiveError once more than `maxBytes` came out (counted
 * here), or when the CRC-32 or the length differs from the central directory.
 */
export async function* inflateEntry(src: ByteSource, entry: ZipEntry, maxBytes: number): AsyncGenerator<Buffer> {
  const loc = src.read(entry.localHeaderOffset, 30);
  if (loc.length < 30 || loc.readUInt32LE(0) !== LOC_SIG) throw new ArchiveError("bad local header");
  const start = entry.localHeaderOffset + 30 + loc.readUInt16LE(26) + loc.readUInt16LE(28);
  const end = start + entry.compressedSize;
  if (end > src.size) throw new ArchiveError("entry out of range");
  const raw = src.stream(start, end);
  const inflate = createInflateRaw();
  raw.on("error", (err) => inflate.destroy(err));
  raw.pipe(inflate);
  let total = 0;
  let crc = 0;
  try {
    for await (const chunk of inflate as AsyncIterable<Buffer>) {
      total += chunk.length;
      if (total > maxBytes) throw new ArchiveError("uncompressed size over the cap");
      crc = crc32(chunk, crc);
      yield chunk;
    }
  } catch (err) {
    if (err instanceof ArchiveError) throw err;
    throw new ArchiveError("inflate failed");
  } finally {
    raw.unpipe(inflate);
    raw.destroy();
    inflate.destroy();
  }
  if (crc >>> 0 !== entry.crc >>> 0 || total !== entry.uncompressedSize) throw new ArchiveError("crc or size mismatch");
}

/** The whole entry in memory (for the inner xlsx and its small parts), capped at `maxBytes`. */
export async function readEntry(src: ByteSource, entry: ZipEntry, maxBytes: number): Promise<Buffer> {
  // One buffer of the declared size (checked against the cap first), so the bytes are not held twice; a stream that
  // yields more than declared is refused before it is copied.
  if (entry.uncompressedSize > maxBytes) throw new ArchiveError("uncompressed size over the cap");
  const out = Buffer.alloc(entry.uncompressedSize);
  let at = 0;
  for await (const chunk of inflateEntry(src, entry, maxBytes)) {
    if (at + chunk.length > out.length) throw new ArchiveError("crc or size mismatch");
    chunk.copy(out, at);
    at += chunk.length;
  }
  return out;
}

// ---- XML (SpreadsheetML) -------------------------------------------------------------------------------------------

/** Any DTD or entity declaration is refused: no entity is ever expanded beyond the five XML ones and numeric refs. */
const DECLARATION = /<!(DOCTYPE|ENTITY)/i;
/** One `<row>` or `<si>` larger than this is refused (the widest INEP row was about 9 KB). */
export const MAX_ELEMENT_CHARS = 1024 * 1024;

/** XML text to string: the five predefined entities and numeric references only; any other `&name;` is left as is. */
export function xmlText(s: string): string {
  return decodeEntities(s.replace(/&nbsp;/gi, "&amp;nbsp;"));
}

/**
 * Yields the full text of each `<tag …>…</tag>` (or self-closing `<tag …/>`) element, in order, from a UTF-8 byte
 * stream. Characters split across chunks are joined (StringDecoder). Refuses DOCTYPE/ENTITY and oversize elements.
 */
export async function* elements(bytes: AsyncIterable<Buffer>, tag: string): AsyncGenerator<string> {
  const decoder = new StringDecoder("utf8");
  const open = `<${tag}`;
  const close = `</${tag}>`;
  let buf = "";
  let carry = "";
  const scan = function* (final: boolean): Generator<string> {
    for (;;) {
      const s = findOpen(buf, open);
      if (s < 0) {
        // Keep a tail that may hold the start of an opening tag.
        buf = final ? "" : buf.slice(Math.max(0, buf.length - open.length));
        return;
      }
      const gt = buf.indexOf(">", s);
      if (gt < 0) break;
      if (buf[gt - 1] === "/") {
        yield buf.slice(s, gt + 1);
        buf = buf.slice(gt + 1);
        continue;
      }
      const e = buf.indexOf(close, gt);
      if (e < 0) break;
      yield buf.slice(s, e + close.length);
      buf = buf.slice(e + close.length);
    }
    const s = findOpen(buf, open);
    if (s > 0) buf = buf.slice(s);
    if (buf.length > MAX_ELEMENT_CHARS) throw new ArchiveError("element too large");
    if (final && buf.length > 0) throw new ArchiveError("truncated XML");
  };
  for await (const chunk of bytes) {
    const text = decoder.write(chunk);
    if (DECLARATION.test(carry + text)) throw new ArchiveError("XML declares a DTD or entity");
    carry = text.slice(-16);
    buf += text;
    yield* scan(false);
  }
  const rest = decoder.end();
  if (DECLARATION.test(carry + rest)) throw new ArchiveError("XML declares a DTD or entity");
  buf += rest;
  yield* scan(true);
}

/** Index of `<tag` followed by whitespace, `>` or `/` (so `<row` does not match `<rows`), or -1. */
function findOpen(buf: string, open: string): number {
  let from = 0;
  for (;;) {
    const i = buf.indexOf(open, from);
    if (i < 0) return -1;
    const next = buf[i + open.length];
    if (next === undefined) return i;
    if (next === ">" || next === "/" || next === " " || next === "\t" || next === "\r" || next === "\n") return i;
    from = i + 1;
  }
}

/** Shared strings (`xl/sharedStrings.xml`): the text of each `<si>`, runs joined, phonetic runs left out. */
export async function sharedStrings(bytes: AsyncIterable<Buffer>, maxCount: number): Promise<string[]> {
  const out: string[] = [];
  for await (const si of elements(bytes, "si")) {
    if (out.length >= maxCount) throw new ArchiveError("too many shared strings");
    const body = si.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "");
    let s = "";
    for (const m of body.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)) s += xmlText(m[1]!);
    out.push(s);
  }
  return out;
}

/** One cell: its column letters and value, as text (a shared string resolved), or null when empty. */
export type Row = Map<string, { text: string; isString: boolean }>;

/** The cells of one `<row>` element, shared strings resolved. */
export function parseRow(row: string, strings: string[]): Row {
  const cells: Row = new Map();
  for (const m of row.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const attrs = m[1]!;
    const ref = /\br="([A-Z]{1,3})\d+"/.exec(attrs)?.[1];
    if (!ref) continue;
    const type = /\bt="([a-zA-Z]+)"/.exec(attrs)?.[1] ?? "n";
    const inner = m[2] ?? "";
    if (type === "inlineStr") {
      let s = "";
      for (const t of inner.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)) s += xmlText(t[1]!);
      cells.set(ref, { text: s, isString: true });
      continue;
    }
    const v = /<v>([\s\S]*?)<\/v>/.exec(inner)?.[1];
    if (v === undefined) continue;
    if (type === "s") {
      const idx = Number(v);
      const s = Number.isInteger(idx) ? strings[idx] : undefined;
      if (s === undefined) throw new ArchiveError("shared string index out of range");
      cells.set(ref, { text: s, isString: true });
    } else {
      cells.set(ref, { text: xmlText(v), isString: type === "str" });
    }
  }
  return cells;
}

// ---- INEP's per-school IDEB workbook --------------------------------------------------------------------------------

export const STAGES = ["anos_iniciais", "anos_finais"] as const;
export type Stage = (typeof STAGES)[number];
export const NETWORKS = ["Municipal", "Estadual", "Federal"] as const;
export type Network = (typeof NETWORKS)[number];
/** Curitiba's 7-digit IBGE code (INEP's CO_MUNICIPIO). */
export const CURITIBA_IBGE = "4106902";

/** The xlsx inside the zip (the zip also holds the same table as .ods, and an md5 file). */
export function xlsxEntryName(stage: Stage, edition: number): string {
  const dir = `divulgacao_${stage}_escolas_${edition}`;
  return `${dir}/${dir}.xlsx`;
}
export const SHEET_ENTRY = "xl/worksheets/sheet1.xml";
export const STRINGS_ENTRY = "xl/sharedStrings.xml";

/**
 * Caps on inflated bytes, from gate 0 (2026-12-09, 2025 files): the anos iniciais xlsx is 55,951,332 bytes, its
 * sheet1.xml 367,362,133 and sharedStrings.xml 3,448,922 (80,821 strings). The sheet cap is the SPEC's 600 MB stop line.
 */
export const MAX_XLSX_BYTES = 128 * 1024 * 1024;
export const MAX_SHEET_BYTES = 600_000_000;
export const MAX_STRINGS_BYTES = 32 * 1024 * 1024;
export const MAX_STRINGS = 500_000;

export interface IdebSchool {
  inep_code: string;
  name: string;
  network: Network;
  /** One per `years` entry: VL_OBSERVADO_<year> as published, or null for INEP's non-numeric markers. */
  observed: (number | null)[];
  /** One per `years` entry: VL_PROJECAO_<year>, or null (INEP's targets end in 2021). */
  target: (number | null)[];
}

export interface IdebTable {
  years: number[];
  schools: IdebSchool[];
}

/** The workbook does not have the columns or values this tool reads: a new release is needed. */
export class LayoutError extends Error {
  constructor(readonly reason: string) {
    super(`layout changed: ${reason}`);
    this.name = "LayoutError";
  }
}

/**
 * A numeric cell as published (Excel writes 4.6 as "4.5999999999999996", which reads back as 4.6); a text cell with a
 * comma decimal ("5,4") read as that number (a declared format conversion); anything else ("-", "ND", "ND*", …) null.
 */
export function idebValue(cell: { text: string; isString: boolean } | undefined): number | null {
  if (!cell) return null;
  const t = cell.text.trim();
  if (!cell.isString && /^-?\d+(\.\d+)?([eE]-?\d+)?$/.test(t)) return Number(t);
  if (/^\d{1,2}[.,]\d{1,2}$/.test(t)) return Number(t.replace(",", "."));
  return null;
}

/**
 * Curitiba's rows of the xlsx inside an INEP per-school zip: the entry is read by exact name into memory (capped), then
 * its shared strings and its single sheet are streamed. Columns are found by INEP's header names, not by position.
 */
export async function extractCuritiba(outer: ByteSource, stage: Stage, edition: number): Promise<IdebTable> {
  const xlsx = await readEntry(outer, xlsxEntry(outer, stage, edition), MAX_XLSX_BYTES);
  return curitibaRows(bufferSource(xlsx), edition);
}

/** The xlsx entry of an INEP per-school zip, by exact name. */
export function xlsxEntry(outer: ByteSource, stage: Stage, edition: number): ZipEntry {
  return findEntry(listEntries(outer), xlsxEntryName(stage, edition));
}

/** Curitiba's rows of an INEP per-school xlsx (itself a ZIP). */
export async function curitibaRows(inner: ByteSource, edition: number): Promise<IdebTable> {
  const entries = listEntries(inner);
  const strings = await sharedStrings(inflateEntry(inner, findEntry(entries, STRINGS_ENTRY), MAX_STRINGS_BYTES), MAX_STRINGS);
  let header: Map<string, string> | null = null;
  let cols: { mun: string; id: string; name: string; net: string; obs: [number, string][]; proj: Map<number, string> } | null = null;
  const schools: IdebSchool[] = [];
  for await (const rowXml of elements(inflateEntry(inner, findEntry(entries, SHEET_ENTRY), MAX_SHEET_BYTES), "row")) {
    const row = parseRow(rowXml, strings);
    if (!cols) {
      if (![...row.values()].some((c) => c.text === "CO_MUNICIPIO")) continue;
      header = new Map([...row].map(([col, c]) => [c.text, col]));
      const need = (n: string) => {
        const c = header!.get(n);
        if (!c) throw new LayoutError(`column ${n} missing`);
        return c;
      };
      const obs: [number, string][] = [];
      const proj = new Map<number, string>();
      for (const [n, c] of header) {
        const o = /^VL_OBSERVADO_(\d{4})$/.exec(n);
        if (o) obs.push([Number(o[1]), c]);
        const p = /^VL_PROJECAO_(\d{4})$/.exec(n);
        if (p) proj.set(Number(p[1]), c);
      }
      obs.sort((a, b) => a[0] - b[0]);
      if (obs.length === 0 || obs[obs.length - 1]![0] !== edition) throw new LayoutError(`no VL_OBSERVADO_${edition}`);
      cols = { mun: need("CO_MUNICIPIO"), id: need("ID_ESCOLA"), name: need("NO_ESCOLA"), net: need("REDE"), obs, proj };
      continue;
    }
    if (row.get(cols.mun)?.text.trim() !== CURITIBA_IBGE) continue;
    const code = row.get(cols.id)?.text.trim() ?? "";
    const name = row.get(cols.name)?.text ?? "";
    const network = row.get(cols.net)?.text.trim() ?? "";
    if (!/^\d{8}$/.test(code)) throw new LayoutError("ID_ESCOLA is not 8 digits");
    if (name.trim() === "") throw new LayoutError("NO_ESCOLA empty");
    if (!(NETWORKS as readonly string[]).includes(network)) throw new LayoutError("unknown REDE");
    schools.push({
      inep_code: code,
      name,
      network: network as Network,
      observed: cols.obs.map(([, c]) => idebValue(row.get(c))),
      target: cols.obs.map(([y]) => {
        const c = cols!.proj.get(y);
        return c === undefined ? null : idebValue(row.get(c));
      }),
    });
  }
  if (!cols) throw new LayoutError("no header row with CO_MUNICIPIO");
  if (schools.length === 0) throw new LayoutError("no Curitiba row");
  return { years: cols.obs.map(([y]) => y), schools };
}
