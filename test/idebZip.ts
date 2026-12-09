import { crc32, deflateRawSync } from "node:zlib";

/*
 * Synthetic INEP-shaped archives for the school_ideb tests. Every school, code and value here is invented (licence:
 * no INEP rows in the repository, SPEC.md). The layout copies the 2025 files: title rows, a header row of INEP column
 * names, Curitiba (4106902) and other cities, INEP's '-' and 'ND' markers, a footer.
 */

export interface ZipFile {
  name: string;
  data: Buffer | string;
  /** 8 (deflate, default) or 0 (stored). */
  method?: number;
  /** General-purpose flags written to the central directory (bit 0 = encrypted). */
  flags?: number;
}

/** A plain ZIP (no ZIP64), central directory and all. */
export function makeZip(files: ZipFile[]): Buffer {
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const f of files) {
    const raw = Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data, "utf8");
    const method = f.method ?? 8;
    const body = method === 8 ? deflateRawSync(raw) : raw;
    const name = Buffer.from(f.name, "utf8");
    const crc = crc32(raw) >>> 0;
    const loc = Buffer.alloc(30);
    loc.writeUInt32LE(0x04034b50, 0);
    loc.writeUInt16LE(20, 4);
    loc.writeUInt16LE(f.flags ?? 0, 6);
    loc.writeUInt16LE(method, 8);
    loc.writeUInt32LE(crc, 14);
    loc.writeUInt32LE(body.length, 18);
    loc.writeUInt32LE(raw.length, 22);
    loc.writeUInt16LE(name.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(f.flags ?? 0, 8);
    cen.writeUInt16LE(method, 10);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(body.length, 20);
    cen.writeUInt32LE(raw.length, 24);
    cen.writeUInt16LE(name.length, 28);
    cen.writeUInt32LE(offset, 42);
    locals.push(loc, name, body);
    central.push(cen, name);
    offset += loc.length + name.length + body.length;
  }
  const cd = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}

type Cell = string | number | null;
export interface SyntheticSchool {
  mun: string;
  code: string;
  name: string;
  rede: string;
  /** VL_OBSERVADO per year, in YEARS order. A string is written as a shared string ("-", "ND", "5,4"). */
  observed: Cell[];
  /** VL_PROJECAO per TARGET_YEARS. */
  target?: Cell[];
}

export const YEARS = [2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2021, 2023, 2025];
export const TARGET_YEARS = [2007, 2009, 2011, 2013, 2015, 2017, 2019, 2021];

function colName(i: number): string {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

/** sharedStrings.xml and sheet1.xml for these schools (header names as INEP's). `prolog` goes before `<worksheet>`. */
export function makeSheet(schools: SyntheticSchool[], years = YEARS, opts: { prolog?: string; extraCellXml?: string } = {}) {
  const strings: string[] = [];
  const sIndex = (s: string) => {
    let i = strings.indexOf(s);
    if (i < 0) i = strings.push(s) - 1;
    return i;
  };
  const header = [
    "SG_UF", "CO_MUNICIPIO", "NO_MUNICIPIO", "ID_ESCOLA", "NO_ESCOLA", "REDE",
    ...years.map((y) => `VL_OBSERVADO_${y}`),
    ...TARGET_YEARS.map((y) => `VL_PROJECAO_${y}`),
  ];
  const cell = (r: number, c: number, v: Cell) => {
    const ref = `${colName(c)}${r}`;
    if (v === null) return `<c r="${ref}" s="9"/>`;
    if (typeof v === "number") return `<c r="${ref}" s="9"><v>${v}</v></c>`;
    return `<c r="${ref}" s="9" t="s"><v>${sIndex(v)}</v></c>`;
  };
  const rows: string[] = [];
  rows.push(`<row r="1"><c r="C1" t="s"><v>${sIndex("Ministério da Educação")}</v></c></row>`);
  rows.push(`<row r="2" spans="1:3"/>`);
  rows.push(`<row r="3">${header.map((h, i) => cell(3, i, h)).join("")}</row>`);
  schools.forEach((s, k) => {
    const r = 4 + k;
    const vals: Cell[] = ["PR", Number(s.mun), s.mun === "4106902" ? "Curitiba" : "Outra", Number(s.code), s.name, s.rede, ...s.observed, ...(s.target ?? TARGET_YEARS.map(() => "-"))];
    rows.push(`<row r="${r}">${vals.map((v, i) => cell(r, i, v)).join("")}${opts.extraCellXml ?? ""}</row>`);
  });
  const footer = 4 + schools.length + 1;
  rows.push(`<row r="${footer}"><c r="A${footer}" t="s"><v>${sIndex("Notas: ND - Número de participantes no SAEB insuficiente")}</v></c></row>`);
  const sheet =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${opts.prolog ?? ""}` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rows.join("")}</sheetData></worksheet>`;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const sst =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${strings.length}" uniqueCount="${strings.length}">` +
    strings.map((s) => `<si><t>${esc(s)}</t></si>`).join("") +
    "</sst>";
  return { sheet, sst };
}

export function makeXlsx(schools: SyntheticSchool[], years = YEARS, opts: { prolog?: string; extraCellXml?: string } = {}): Buffer {
  const { sheet, sst } = makeSheet(schools, years, opts);
  return makeZip([
    { name: "[Content_Types].xml", data: "<Types/>" },
    { name: "xl/workbook.xml", data: "<workbook/>" },
    { name: "xl/worksheets/sheet1.xml", data: sheet },
    { name: "xl/sharedStrings.xml", data: sst },
  ]);
}

/** An INEP per-school zip: the xlsx under its exact name, plus the .ods and md5 entries INEP also ships. */
export function makeInepZip(stage: string, edition: number, xlsx: Buffer, xlsxName?: string): Buffer {
  const dir = `divulgacao_${stage}_escolas_${edition}`;
  return makeZip([
    { name: `${dir}/`, data: "", method: 0 },
    { name: `${dir}/${dir}.ods`, data: "not read" },
    { name: xlsxName ?? `${dir}/${dir}.xlsx`, data: xlsx },
    { name: `${dir}/md5_${dir}.txt`, data: "0" },
  ]);
}

const dash = (n: number) => Array.from({ length: n }, () => "-" as Cell);

/** Invented schools: three in Curitiba (one 'ND', one comma decimal, one Excel float), one elsewhere. */
export const SCHOOLS: SyntheticSchool[] = [
  { mun: "4106902", code: "41000003", name: "ESCOLA ZETA TESTE", rede: "Estadual", observed: [...dash(9), 6.0999999999999996, 7.5], target: [4.5, 4.7, 5, 5.2, 5.5, 5.8, 6, 6.3] },
  { mun: "4106902", code: "41000001", name: "ÁGUA VERDE TESTE E M", rede: "Municipal", observed: [...dash(9), "ND", 3.1] },
  { mun: "4106902", code: "41000002", name: "BETA TESTE E M", rede: "Municipal", observed: [...dash(9), "5,4", 9.9] },
  { mun: "1100015", code: "11000001", name: "OUTRA CIDADE TESTE", rede: "Municipal", observed: [...dash(10), 8.8] },
];

/** The JSON cache school_ideb writes after filtering, for these invented schools (Curitiba rows only), dated `at`. */
export function syntheticCache(stage: "anos_iniciais" | "anos_finais", at: string) {
  const num = (v: Cell) => (typeof v === "number" ? v : typeof v === "string" && /^\d+,\d+$/.test(v) ? Number(v.replace(",", ".")) : null);
  return {
    v: 1,
    stage,
    edition: 2025,
    source_url: `https://download.inep.gov.br/ideb/resultados/divulgacao_${stage}_escolas_2025.zip`,
    last_modified: "Wed, 05 Aug 2026 20:14:35 GMT",
    etag: '"synthetic"',
    size: 1000,
    downloaded_at: at,
    checked_at: at,
    years: YEARS,
    schools: SCHOOLS.filter((s) => s.mun === "4106902").map((s) => ({
      inep_code: s.code,
      name: s.name,
      network: s.rede,
      observed: s.observed.map(num),
      target: YEARS.map((y) => {
        const i = TARGET_YEARS.indexOf(y);
        return i < 0 || !s.target ? null : num(s.target[i]!);
      }),
    })),
  };
}
