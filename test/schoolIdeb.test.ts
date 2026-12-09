import fs, { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { describe, expect, it, vi } from "vitest";
import { fetchText, ResponseTooLargeError, UrlNotAllowedError } from "../src/http.js";
import {
  idebDir,
  idebJobDone,
  inDir,
  inepRequest,
  InepTlsError,
  isInepZipUrl,
  LOCK_STALE_MS,
  REFRESH_RETRY_MS,
  resetIdebState,
  REVALIDATE_MS,
  setIdebTestHooks,
  zipUrl,
  type InepTransport,
} from "../src/sources/ideb.js";
import {
  ArchiveError,
  bufferSource,
  elements,
  cutName,
  extractCuritiba,
  MAX_NAME_CHARS,
  parseRow,
  findEntry,
  inflateEntry,
  listEntries,
  readEntry,
  sharedStrings,
  xmlText,
} from "../src/sources/idebArchive.js";
import { INEP_TLS_NOTE } from "../src/sources/inepCa.js";
import { schoolIdebOutput } from "../src/tools/schoolIdeb.js";
import { connectClient, errorOf, stubFetch } from "./helpers.js";
import { makeInepZip, makeSheet, makeXlsx, makeZip, SCHOOLS, YEARS } from "./idebZip.js";

const ZIP_2025 = makeInepZip("anos_iniciais", 2025, makeXlsx(SCHOOLS));
const LM = "Wed, 05 Aug 2026 20:14:35 GMT";
const OTHER_LIVE_PID = process.ppid;

interface Served {
  status?: number;
  body?: Buffer;
  etag?: string;
  lastModified?: string;
}

/** A fake INEP: url -> answer; every request is recorded. A missing URL answers 404. */
function fakeInep(routes: Record<string, Served | Error>, now?: () => number) {
  const calls: string[] = [];
  const transport: InepTransport = async (url, method) => {
    calls.push(`${method} ${url}`);
    const r = routes[url];
    if (r instanceof Error) throw r;
    const status = r?.status ?? (r ? 200 : 404);
    const body = r?.body ?? Buffer.alloc(0);
    return {
      status,
      headers: {
        "content-length": String(body.length),
        ...(r?.etag ? { etag: r.etag } : {}),
        ...(r && status === 200 ? { "last-modified": r.lastModified ?? LM } : {}),
      },
      body: Readable.from(method === "GET" && status === 200 ? [body] : []),
      discard: () => undefined,
    };
  };
  setIdebTestHooks({ dir: idebDir(), transport, ...(now ? { now } : {}) });
  return calls;
}

async function call(args: Record<string, unknown>) {
  const client = await connectClient();
  try {
    return await client.callTool({ name: "school_ideb", arguments: args });
  } finally {
    await client.close();
  }
}

async function ready(args: Record<string, unknown>) {
  const first = await call(args);
  expect(first.isError).toBeFalsy();
  expect(schoolIdebOutput.parse(first.structuredContent).data.status).toBe("downloading");
  await idebJobDone();
  const res = await call(args);
  expect(res.isError, JSON.stringify(res.content)).toBeFalsy();
  return schoolIdebOutput.parse(res.structuredContent);
}

describe("school_ideb archive reading (synthetic zip)", () => {
  it("keeps only Curitiba rows and INEP's values: Excel floats as published, comma decimal, markers null", async () => {
    const t = await extractCuritiba(bufferSource(ZIP_2025), "anos_iniciais", 2025);
    expect(t.years).toEqual(YEARS);
    expect(t.schools.map((s) => s.inep_code)).toEqual(["41000003", "41000001", "41000002"]);
    const byCode = new Map(t.schools.map((s) => [s.inep_code, s]));
    expect(byCode.get("41000003")!.observed.slice(-2)).toEqual([6.1, 7.5]);
    expect(byCode.get("41000003")!.target).toEqual([null, 4.5, 4.7, 5, 5.2, 5.5, 5.8, 6, 6.3, null, null]);
    expect(byCode.get("41000001")!.observed.slice(-2)).toEqual([null, 3.1]);
    expect(byCode.get("41000002")!.observed.slice(-2)).toEqual([5.4, 9.9]);
    expect(byCode.get("41000001")!.observed[0]).toBeNull();
  });

  it("refuses a zip whose xlsx entry has another name (entry names are never paths)", async () => {
    const zip = makeInepZip("anos_iniciais", 2025, makeXlsx(SCHOOLS), "../../evil.xlsx");
    await expect(extractCuritiba(bufferSource(zip), "anos_iniciais", 2025)).rejects.toThrow(/expected entry not found/);
  });

  it("refuses duplicate names, encrypted entries and a stored (uncompressed) xlsx", async () => {
    expect(() => listEntries(bufferSource(makeZip([{ name: "a", data: "1" }, { name: "a", data: "2" }])))).toThrow(/duplicate/);
    expect(() => listEntries(bufferSource(makeZip([{ name: "a", data: "1", flags: 1 }])))).toThrow(/encrypted/);
    const stored = makeZip([{ name: "a", data: "1", method: 0 }]);
    expect(() => findEntry(listEntries(bufferSource(stored)), "a")).toThrow(/compression method/);
  });

  it("enforces the uncompressed cap by counting inflated bytes", async () => {
    const zip = bufferSource(makeZip([{ name: "big", data: Buffer.alloc(200_000, 0x41) }]));
    const entry = findEntry(listEntries(zip), "big");
    await expect(readEntry(zip, entry, 100_000)).rejects.toThrow(/over the cap/);
    const chunks: number[] = [];
    await expect(
      (async () => {
        for await (const c of inflateEntry(zip, entry, 100_000)) chunks.push(c.length);
      })(),
    ).rejects.toBeInstanceOf(ArchiveError);
    expect(chunks.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(100_000);
  });

  it("refuses a sheet that declares a DTD or entity, and never expands an unknown entity", async () => {
    const evil = makeXlsx(SCHOOLS, YEARS, { prolog: '<!DOCTYPE w [<!ENTITY boom "BOOM">]>' });
    await expect(extractCuritiba(bufferSource(makeInepZip("anos_iniciais", 2025, evil)), "anos_iniciais", 2025)).rejects.toThrow(/DTD or entity/);
    expect(xmlText("A &amp; B &boom; &#65; &nbsp;")).toBe("A & B &boom; A &nbsp;");
    const strings = await sharedStrings(Readable.from([Buffer.from("<sst><si><t>x &boom; y</t></si></sst>")]), 10);
    expect(strings).toEqual(["x &boom; y"]);
  });

  it("reads hostile XML in linear time: a 1 MiB row of unclosed or tiny cells takes well under a second", async () => {
    const unclosed = "<row>" + "<c>".repeat(340_000) + "</row>"; // about 1 MiB, under MAX_ELEMENT_CHARS
    let t = performance.now();
    expect(() => parseRow(unclosed, [])).toThrow(ArchiveError);
    expect(performance.now() - t).toBeLessThan(1000);
    const openV = "<row>" + '<c r="A1"><v>'.repeat(80_000) + "</row>";
    t = performance.now();
    expect(() => parseRow(openV, [])).toThrow(ArchiveError);
    expect(performance.now() - t).toBeLessThan(1000);
    const openT = "<si>" + "<t>".repeat(340_000) + "</si>";
    t = performance.now();
    await expect(sharedStrings(Readable.from([Buffer.from(`<sst>${openT}</sst>`)]), 10)).rejects.toBeInstanceOf(ArchiveError);
    expect(performance.now() - t).toBeLessThan(1000);
    // Well-formed but large: 30 rows of about 1 MiB each, arriving in 16 KiB chunks, parse in linear time overall.
    const row = "<row>" + '<c r="A1" t="n"><v>1</v></c>'.repeat(37_000) + "</row>";
    const sheet = Buffer.from(`<sheetData>${row.repeat(30)}</sheetData>`);
    const chunks = Array.from({ length: Math.ceil(sheet.length / 16_384) }, (_, i) => sheet.subarray(i * 16_384, (i + 1) * 16_384));
    t = performance.now();
    let rows = 0;
    for await (const r of elements(Readable.from(chunks), "row")) {
      expect(parseRow(r, []).get("A")?.text).toBe("1");
      rows++;
    }
    expect(rows).toBe(30);
    expect(performance.now() - t).toBeLessThan(3000);
  });

  it("gives the same elements whatever the chunk size (elements split mid-tag, with self-closing children)", async () => {
    const xml = Buffer.from(
      '<sst><si><t xml:space="preserve">a &amp; b</t><rPh sb="0"><t>x</t></rPh></si><si><r><rPr><b/></rPr><t>c</t></r><r><t>d</t></r></si>' +
        "<si><t/></si><si><t>é ç ã</t></si></sst>",
    );
    const whole = await sharedStrings(Readable.from([xml]), 10);
    expect(whole).toEqual(["a & b", "cd", "", "é ç ã"]);
    for (const size of [1, 2, 3, 5, 7, 13]) {
      const parts = Array.from({ length: Math.ceil(xml.length / size) }, (_, i) => xml.subarray(i * size, (i + 1) * size));
      expect(await sharedStrings(Readable.from(parts), 10), `chunk ${size}`).toEqual(whole);
    }
    const sheet = Buffer.from(makeSheet(SCHOOLS).sheet);
    const all: string[] = [];
    for await (const r of elements(Readable.from([sheet]), "row")) all.push(r);
    for (const size of [1, 7, 64]) {
      const parts = Array.from({ length: Math.ceil(sheet.length / size) }, (_, i) => sheet.subarray(i * size, (i + 1) * size));
      const got: string[] = [];
      for await (const r of elements(Readable.from(parts), "row")) got.push(r);
      expect(got, `chunk ${size}`).toEqual(all);
    }
  });

  it("refuses a DTD marker split across three or more small chunks", async () => {
    const parts = ["<?xml?>", "<!D", "OC", "TY", "PE w>", "<row><c/></row>"].map((s) => Buffer.from(s));
    await expect(
      (async () => {
        for await (const _ of elements(Readable.from(parts), "row")) void _;
      })(),
    ).rejects.toThrow(/DTD or entity/);
  });

  it("finds columns by INEP's header names and fails layout_changed when one is missing", async () => {
    const { sheet, sst } = makeSheet(SCHOOLS);
    const broken = makeZip([
      { name: "xl/worksheets/sheet1.xml", data: sheet.replaceAll("ID_ESCOLA", "COD_ESCOLA") },
      { name: "xl/sharedStrings.xml", data: sst.replace("ID_ESCOLA", "COD_ESCOLA") },
    ]);
    await expect(extractCuritiba(bufferSource(makeInepZip("anos_iniciais", 2025, broken)), "anos_iniciais", 2025)).rejects.toThrow(/ID_ESCOLA missing/);
  });
});

describe("school_ideb tool", () => {
  it("answers downloading at once, then ready from the cache; the zip and xlsx are deleted, the cache is small", async () => {
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025, etag: '"a"' } });
    const out = await ready({ stage: "anos_iniciais", limit: 1 });
    expect(out.data.total).toBe(3);
    expect(out.data.schools).toHaveLength(1);
    expect(out.data.schools[0]!.stage).toBe("anos_iniciais");
    expect(out.data.edition).toBe(2025);
    expect(out.data.file_last_modified).toBe("2026-08-05T20:14:35.000Z");
    expect(out.license_note).toContain("filtered to Curitiba by CuritibAI");
    expect(calls).toEqual([`HEAD ${zipUrl("anos_iniciais", 2027)}`, `GET ${zipUrl("anos_iniciais", 2025)}`]);
    const files = readdirSync(idebDir());
    expect(files).toEqual(["ideb-anos_iniciais-2025.json"]);
    expect(statSync(join(idebDir(), files[0]!)).size).toBeLessThan(200_000);
    expect(statSync(idebDir()).mode & 0o777).toBe(0o700);
  });

  it("the first answer says downloading with the size and holds no rows", async () => {
    fakeInep({ [zipUrl("anos_finais", 2025)]: { body: makeInepZip("anos_finais", 2025, makeXlsx(SCHOOLS)) } });
    const res = await call({ stage: "anos_finais" });
    const out = schoolIdebOutput.parse(res.structuredContent);
    expect(out.data).toMatchObject({ status: "downloading", total: 0, schools: [], file_last_modified: null });
    expect(out.data.note).toMatch(/Baixando dados do INEP \(anos finais, cerca de 80 MB\)/);
    await idebJobDone();
  });

  it("filters by inep_code, by query (accents and case ignored) and sorts by folded name, never by score", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    const all = await ready({ stage: "anos_iniciais" });
    // BETA has the highest 2025 score (9.9), ÁGUA the lowest (3.1): name order wins.
    expect(all.data.schools.map((s) => s.name)).toEqual(["ÁGUA VERDE TESTE E M", "BETA TESTE E M", "ESCOLA ZETA TESTE"]);
    const byCode = schoolIdebOutput.parse((await call({ stage: "anos_iniciais", inep_code: "41000002" })).structuredContent);
    expect(byCode.data.schools.map((s) => s.inep_code)).toEqual(["41000002"]);
    const byName = schoolIdebOutput.parse((await call({ stage: "anos_iniciais", query: "agua verde" })).structuredContent);
    expect(byName.data.schools.map((s) => s.inep_code)).toEqual(["41000001"]);
    const both = schoolIdebOutput.parse((await call({ stage: "anos_iniciais", query: "teste", inep_code: "41000099" })).structuredContent);
    expect(both.data.total).toBe(0);
    const r = all.data.schools.find((s) => s.inep_code === "41000003")!.results;
    expect(r.find((x) => x.year === 2021)!.target).toBe(6.3);
    expect(r.find((x) => x.year === 2023)!.target).toBeNull();
    expect(r.find((x) => x.year === 2025)!.target).toBeNull();
    expect(all.data.note).toMatch(/never by score/);
  });

  it("revalidates a cache older than 30 days by HEAD: same ETag keeps it, a new ETag downloads again, a 5xx keeps it with a note", async () => {
    let clock = Date.parse("2026-12-09T00:00:00Z");
    const url = zipUrl("anos_iniciais", 2025);
    const routes: Record<string, Served | Error> = { [url]: { body: ZIP_2025, etag: '"a"' } };
    const calls = fakeInep(routes, () => clock);
    await ready({ stage: "anos_iniciais" });
    calls.length = 0;

    clock += REVALIDATE_MS + 1;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([`HEAD ${zipUrl("anos_iniciais", 2027)}`, `HEAD ${url}`]);
    calls.length = 0;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls, "checked_at was renewed").toEqual([]);

    clock += REVALIDATE_MS + 1;
    routes[url] = { body: ZIP_2025, etag: '"b"' };
    const during = schoolIdebOutput.parse((await call({ stage: "anos_iniciais" })).structuredContent);
    expect(during.data.status).toBe("ready");
    await idebJobDone();
    expect(calls).toEqual([`HEAD ${zipUrl("anos_iniciais", 2027)}`, `HEAD ${url}`, `GET ${url}`]);
    calls.length = 0;

    clock += REVALIDATE_MS + 1;
    routes[url] = { status: 503 };
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    const kept = schoolIdebOutput.parse((await call({ stage: "anos_iniciais" })).structuredContent);
    expect(kept.data.status).toBe("ready");
    expect(kept.data.total).toBe(3);
    expect(kept.data.note).toMatch(/could not be asked whether the anos iniciais file changed/);
    // The failure is kept in the cache file: no new request before REFRESH_RETRY_MS, even from a new server.
    calls.length = 0;
    clock += 60 * 60 * 1000;
    resetIdebState();
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([]);
    clock += REFRESH_RETRY_MS;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([`HEAD ${zipUrl("anos_iniciais", 2027)}`, `HEAD ${url}`]);
  });

  it("a newer edition this version cannot read is downloaded once, never on every call; the old copy stays", async () => {
    let clock = Date.parse("2026-12-09T00:00:00Z");
    const url = zipUrl("anos_iniciais", 2025);
    const routes: Record<string, Served | Error> = { [url]: { body: ZIP_2025, etag: '"a"' } };
    const calls = fakeInep(routes, () => clock);
    await ready({ stage: "anos_iniciais" });
    const { sheet, sst } = makeSheet(SCHOOLS, YEARS.map((y, i) => (i === YEARS.length - 1 ? 2027 : y)));
    const renamed = makeZip([
      { name: "xl/worksheets/sheet1.xml", data: sheet.replaceAll("NO_ESCOLA", "NOME_ESCOLA") },
      { name: "xl/sharedStrings.xml", data: sst.replace("NO_ESCOLA", "NOME_ESCOLA") },
    ]);
    routes[zipUrl("anos_iniciais", 2027)] = { body: makeInepZip("anos_iniciais", 2027, renamed) };
    calls.length = 0;
    clock += REVALIDATE_MS + 1;
    for (let i = 0; i < 3; i++) {
      await call({ stage: "anos_iniciais" });
      await idebJobDone();
    }
    expect(calls.filter((c) => c.startsWith("GET"))).toEqual([`GET ${zipUrl("anos_iniciais", 2027)}`]);
    const out = schoolIdebOutput.parse((await call({ stage: "anos_iniciais" })).structuredContent);
    expect(out.data).toMatchObject({ status: "ready", edition: 2025, total: 3 });
    expect(out.data.note).toMatch(/edition 2027, which this CuritibAI version cannot read/);
    // A day later: the 2025 file is checked again, the unreadable 2027 one is not downloaded again.
    calls.length = 0;
    clock += REFRESH_RETRY_MS + 1;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([`HEAD ${url}`]);
  });

  it("with no cache, an unreadable newer edition falls back to the known one, with a note", async () => {
    const { sheet, sst } = makeSheet(SCHOOLS, YEARS.map((y, i) => (i === YEARS.length - 1 ? 2027 : y)));
    const renamed = makeZip([
      { name: "xl/worksheets/sheet1.xml", data: sheet.replaceAll("REDE", "TP_REDE") },
      { name: "xl/sharedStrings.xml", data: sst.replace("REDE", "TP_REDE") },
    ]);
    fakeInep({ [zipUrl("anos_iniciais", 2027)]: { body: makeInepZip("anos_iniciais", 2027, renamed) }, [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    const out = await ready({ stage: "anos_iniciais" });
    expect(out.data).toMatchObject({ status: "ready", edition: 2025, total: 3 });
    expect(out.data.note).toMatch(/edition 2027, which this CuritibAI version cannot read/);
  });

  it("with stage omitted and no cache, downloads both stages one after the other, then answers both", async () => {
    const calls = fakeInep({
      [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 },
      [zipUrl("anos_finais", 2025)]: { body: makeInepZip("anos_finais", 2025, makeXlsx(SCHOOLS)) },
    });
    const first = schoolIdebOutput.parse((await call({})).structuredContent);
    expect(first.data.status).toBe("downloading");
    expect(first.data.note).toMatch(/anos iniciais, cerca de 112 MB; anos finais, cerca de 80 MB/);
    expect(first.source_url).toMatch(/^https:\/\/www\.gov\.br\/inep\//);
    await idebJobDone();
    expect(calls.filter((c) => c.startsWith("GET"))).toEqual([`GET ${zipUrl("anos_iniciais", 2025)}`, `GET ${zipUrl("anos_finais", 2025)}`]);
    const out = schoolIdebOutput.parse((await call({ limit: 50 })).structuredContent);
    expect(out.data.status).toBe("ready");
    expect(out.data.total).toBe(6);
    expect(out.data.schools.slice(0, 2).map((x) => [x.inep_code, x.stage])).toEqual([["41000001", "anos_iniciais"], ["41000001", "anos_finais"]]);
  });

  it("moves to the next edition when INEP publishes it under the same name pattern", async () => {
    const next = makeInepZip("anos_iniciais", 2027, makeXlsx(SCHOOLS, YEARS.map((y, i) => (i === YEARS.length - 1 ? 2027 : y))));
    fakeInep({ [zipUrl("anos_iniciais", 2027)]: { body: next } });
    const out = await ready({ stage: "anos_iniciais" });
    expect(out.data.edition).toBe(2027);
    expect(readdirSync(idebDir())).toEqual(["ideb-anos_iniciais-2027.json"]);
  });

  it("a TLS failure answers source_unavailable with the chain note, never downloading forever", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2027)]: new InepTlsError(), [zipUrl("anos_iniciais", 2025)]: new InepTlsError() });
    const first = await call({ stage: "anos_iniciais" });
    expect(first.isError).toBeFalsy();
    await idebJobDone();
    const second = await call({ stage: "anos_iniciais" });
    expect(errorOf(second)).toEqual({ error: "source_unavailable", message: INEP_TLS_NOTE });
    expect(readdirSync(idebDir())).toEqual([]);
  });

  it("with stage omitted, one stage's failure keeps the other stage's rows, with a note", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 }, [zipUrl("anos_finais", 2025)]: new InepTlsError() });
    await call({});
    await idebJobDone();
    const res = await call({});
    expect(res.isError, JSON.stringify(res.content)).toBeFalsy();
    const out = schoolIdebOutput.parse(res.structuredContent);
    expect(out.data).toMatchObject({ status: "ready", total: 3 });
    expect(out.data.schools.every((x) => x.stage === "anos_iniciais")).toBe(true);
    expect(out.data.note).toMatch(/The anos finais results are not available now: INEP's download server/);
  });

  it("an over-long ETag from INEP is not kept, so the cache still reads back (no endless re-download)", async () => {
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025, etag: `"${"x".repeat(300)}"` } });
    await ready({ stage: "anos_iniciais" });
    calls.length = 0;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([]);
  });

  it("a school name over 300 characters is cut, so the cache reads back and is not downloaded again", async () => {
    const long = [{ ...SCHOOLS[0]!, name: "ESCOLA " + "LONGA ".repeat(80) }];
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: makeInepZip("anos_iniciais", 2025, makeXlsx(long)) } });
    const out = await ready({ stage: "anos_iniciais" });
    expect(out.data.schools[0]!.name).toHaveLength(MAX_NAME_CHARS);
    expect(out.data.schools[0]!.name.endsWith("…")).toBe(true);
    // A cut never leaves half of a surrogate pair.
    const emoji = cutName("A".repeat(MAX_NAME_CHARS - 2) + "\u{1F600}" + "B".repeat(10));
    expect(emoji).toBe("A".repeat(MAX_NAME_CHARS - 2) + "…");
    expect(cutName("A".repeat(MAX_NAME_CHARS))).toHaveLength(MAX_NAME_CHARS);
    calls.length = 0;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([]);
  });

  it("more Curitiba rows than the cache holds is a layout change, not a file written and downloaded on every call", async () => {
    const many = Array.from({ length: 5001 }, (_, i) => ({ ...SCHOOLS[1]!, code: String(41100000 + i) }));
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: makeInepZip("anos_iniciais", 2025, makeXlsx(many)) } });
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    const res = await call({ stage: "anos_iniciais" });
    expect(errorOf(res), JSON.stringify(res.content)).toMatchObject({ error: "layout_changed" });
    expect(readdirSync(idebDir()).filter((f) => f.endsWith(".json"))).toEqual([]);
    calls.length = 0;
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(calls).toEqual([]);
  });

  it("a filtered table over the cache file's 1 MiB is refused before it is written, then not downloaded again at once", async () => {
    const big = Array.from({ length: 4000 }, (_, i) => ({ ...SCHOOLS[1]!, code: String(41100000 + i), name: "N".repeat(290) }));
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: makeInepZip("anos_iniciais", 2025, makeXlsx(big)) } });
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    const res = await call({ stage: "anos_iniciais" });
    expect(errorOf(res), JSON.stringify(res.content)).toMatchObject({ error: "layout_changed" });
    expect(readdirSync(idebDir())).toEqual([]);
    calls.length = 0;
    await call({ stage: "anos_iniciais" });
    expect(calls).toEqual([]);
  });

  it("an oversize zip is refused at 128 MiB and nothing is kept", async () => {
    const transport: InepTransport = async (_url, method) => ({
      status: method === "HEAD" ? 404 : 200,
      headers: { "content-length": String(129 * 1024 * 1024) },
      body: Readable.from([]),
      discard: () => undefined,
    });
    setIdebTestHooks({ dir: idebDir(), transport });
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    const res = await call({ stage: "anos_iniciais" });
    expect(errorOf(res)).toMatchObject({ error: "source_unavailable" });
    expect(readdirSync(idebDir())).toEqual([]);
  });

  it("does not start a second download while another live process holds the lock", async () => {
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    mkdirSync(idebDir(), { recursive: true, mode: 0o700 });
    writeFileSync(join(idebDir(), "download.lock"), String(OTHER_LIVE_PID));
    const res = schoolIdebOutput.parse((await call({ stage: "anos_iniciais" })).structuredContent);
    await idebJobDone();
    expect(res.data.status).toBe("downloading");
    expect(calls).toEqual([]);
    // A lock left by a process that is gone is taken over.
    writeFileSync(join(idebDir(), "download.lock"), "2147483646");
    await ready({ stage: "anos_iniciais" });
  });

  it("keeps the lock fresh through a job longer than LOCK_STALE_MS: a second process does not take it or delete the .part", async () => {
    let clock = Date.now();
    const zips: Record<string, Buffer> = {
      [zipUrl("anos_iniciais", 2025)]: ZIP_2025,
      [zipUrl("anos_finais", 2025)]: makeInepZip("anos_finais", 2025, makeXlsx(SCHOOLS)),
    };
    const calls: string[] = [];
    const seen = { partBefore: false, partAfter: false, callsByB: [] as string[] };
    let bRan = false;
    const transport: InepTransport = async (url, method) => {
      calls.push(`${method} ${url}`);
      const body = zips[url];
      if (method === "HEAD" || !body) {
        return { status: body ? 200 : 404, headers: {}, body: Readable.from([]), discard: () => undefined };
      }
      clock += LOCK_STALE_MS / 2 + 60_000;
      const finais = url === zipUrl("anos_finais", 2025);
      async function* chunks() {
        yield body!.subarray(0, 1024);
        if (finais && !bRan) {
          bRan = true;
          const part = join(idebDir(), "ideb-anos_finais-2025.zip.part");
          seen.partBefore = existsSync(part);
          const before = calls.length;
          setIdebTestHooks({ dir: idebDir(), transport, now: () => clock, pid: OTHER_LIVE_PID });
          resetIdebState();
          await call({ stage: "anos_finais" });
          await idebJobDone();
          setIdebTestHooks({ dir: idebDir(), transport, now: () => clock });
          seen.callsByB = calls.slice(before);
          seen.partAfter = existsSync(part);
        }
        yield body!.subarray(1024);
      }
      return { status: 200, headers: { "content-length": String(body.length), "last-modified": LM }, body: chunks(), discard: () => undefined };
    };
    setIdebTestHooks({ dir: idebDir(), transport, now: () => clock });
    await call({});
    await vi.waitFor(() => expect(existsSync(join(idebDir(), "ideb-anos_finais-2025.json"))).toBe(true), { timeout: 10_000 });
    expect(bRan).toBe(true);
    expect(seen.partBefore).toBe(true);
    expect(seen.partAfter).toBe(true);
    expect(seen.callsByB).toEqual([]);
    await vi.waitFor(() => expect(existsSync(join(idebDir(), "download.lock"))).toBe(false));
  });

  it("two takers of a dead lock: the one that judged it stale leaves the lock the other took meanwhile", async () => {
    const calls = fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    const lock = join(idebDir(), "download.lock");
    mkdirSync(idebDir(), { recursive: true, mode: 0o700 });
    writeFileSync(lock, "2147483646");
    const kill = vi.spyOn(process, "kill").mockImplementation((pid) => {
      if (pid !== 2147483646) return true;
      // Another process takes the dead lock between this one's check and its takeover.
      rmSync(lock);
      writeFileSync(lock, String(OTHER_LIVE_PID));
      throw Object.assign(new Error("ESRCH"), { code: "ESRCH" });
    });
    try {
      await call({ stage: "anos_iniciais" });
      await idebJobDone();
    } finally {
      kill.mockRestore();
    }
    expect(calls).toEqual([]);
    expect(readFileSync(lock, "utf8")).toBe(String(OTHER_LIVE_PID));
    expect(readdirSync(idebDir())).toEqual(["download.lock"]);
  });

  it("a job that lost its lock mid-download aborts: no rename, no removal, no failure recorded", async () => {
    const lock = join(idebDir(), "download.lock");
    const part = join(idebDir(), "ideb-anos_iniciais-2025.zip.part");
    const transport: InepTransport = async (url, method) => {
      if (method === "GET" && url === zipUrl("anos_iniciais", 2025)) {
        async function* chunks() {
          yield ZIP_2025.subarray(0, 1024);
          // After a suspend, another process judged the lock stale, took it, swept the .part and started its own.
          writeFileSync(lock, String(OTHER_LIVE_PID));
          rmSync(part);
          writeFileSync(part, "other");
          yield ZIP_2025.subarray(1024);
        }
        return { status: 200, headers: { "content-length": String(ZIP_2025.length), "last-modified": LM }, body: chunks(), discard: () => undefined };
      }
      return { status: 404, headers: {}, body: Readable.from([]), discard: () => undefined };
    };
    setIdebTestHooks({ dir: idebDir(), transport });
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(readdirSync(idebDir()).sort()).toEqual(["download.lock", "ideb-anos_iniciais-2025.zip.part"]);
    expect(readFileSync(part, "utf8")).toBe("other");
    expect(readFileSync(lock, "utf8")).toBe(String(OTHER_LIVE_PID));
    // Lost while waiting for the response: the other process's .part is not replaced.
    rmSync(lock);
    resetIdebState();
    setIdebTestHooks({
      dir: idebDir(),
      transport: async (url, method) => {
        if (method !== "GET") return transport(url, method, 0);
        writeFileSync(lock, String(OTHER_LIVE_PID));
        writeFileSync(part, "other");
        return { status: 200, headers: { "content-length": String(ZIP_2025.length) }, body: Readable.from([ZIP_2025]), discard: () => undefined };
      },
    });
    await call({ stage: "anos_iniciais" });
    await idebJobDone();
    expect(readdirSync(idebDir()).sort()).toEqual(["download.lock", "ideb-anos_iniciais-2025.zip.part"]);
    expect(readFileSync(part, "utf8")).toBe("other");
    expect(readFileSync(lock, "utf8")).toBe(String(OTHER_LIVE_PID));
    const again = schoolIdebOutput.parse((await call({ stage: "anos_iniciais" })).structuredContent);
    expect(again.data.status).toBe("downloading");
  });

  it("a lock whose stamp fails (futimes) is kept: the download runs and the lock is released at its end", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    // ideb.ts holds node:fs's named exports: patch the builtin and sync them (setup.ts loads ideb.ts before any vi.mock).
    const real = fs.futimesSync;
    fs.futimesSync = () => {
      throw Object.assign(new Error("EPERM: futimes"), { code: "EPERM" });
    };
    syncBuiltinESMExports();
    try {
      expect((await ready({ stage: "anos_iniciais" })).data.status).toBe("ready");
    } finally {
      fs.futimesSync = real;
      syncBuiltinESMExports();
    }
    expect(existsSync(join(idebDir(), "download.lock"))).toBe(false);
  });

  /** Runs `body` with node:fs's `name` replaced by `fake` (ideb.ts holds the named exports: patch and sync them). */
  async function withFs<K extends "openSync" | "renameSync">(name: K, fake: (real: (typeof fs)[K]) => (typeof fs)[K], body: () => Promise<void>) {
    const real = fs[name];
    fs[name] = fake(real);
    syncBuiltinESMExports();
    try {
      await body();
    } finally {
      fs[name] = real;
      syncBuiltinESMExports();
    }
  }

  /** After the first rename onto `target`, another process takes the lock and writes `others` (name -> text). */
  function lockTakenAfterRename(target: string, others: Record<string, string>) {
    let done = false;
    return (real: typeof fs.renameSync): typeof fs.renameSync =>
      (from, to) => {
        real(from, to);
        if (done || String(to) !== join(idebDir(), target)) return;
        done = true;
        writeFileSync(join(idebDir(), "download.lock"), String(OTHER_LIVE_PID));
        for (const [name, text] of Object.entries(others)) writeFileSync(join(idebDir(), name), text);
      };
  }

  it("releasing the lock leaves one another process took after the pid was read", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    const lock = join(idebDir(), "download.lock");
    let swapped = false;
    await withFs(
      "openSync",
      (real) =>
        ((path: fs.PathLike, flags: fs.OpenMode, mode?: fs.Mode) => {
          const fd = real(path, flags, mode);
          if (!swapped && String(path) === lock && flags === (fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0))) {
            swapped = true;
            rmSync(lock);
            writeFileSync(lock, String(OTHER_LIVE_PID));
          }
          return fd;
        }) as typeof fs.openSync,
      async () => {
        await ready({ stage: "anos_iniciais" });
      },
    );
    expect(swapped).toBe(true);
    expect(readFileSync(lock, "utf8")).toBe(String(OTHER_LIVE_PID));
  });

  it("a job that lost its lock right after extracting leaves the other process's zip", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    await withFs("renameSync", lockTakenAfterRename("ideb-anos_iniciais-2025.xlsx", { "ideb-anos_iniciais-2025.zip": "other" }), async () => {
      await call({ stage: "anos_iniciais" });
      await idebJobDone();
    });
    expect(readFileSync(join(idebDir(), "ideb-anos_iniciais-2025.zip"), "utf8")).toBe("other");
    expect(readFileSync(join(idebDir(), "download.lock"), "utf8")).toBe(String(OTHER_LIVE_PID));
  });

  it("a job that lost its lock right after writing the cache leaves older editions' files", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    await withFs("renameSync", lockTakenAfterRename("ideb-anos_iniciais-2025.json", { "ideb-anos_iniciais-2023.json": "other" }), async () => {
      await call({ stage: "anos_iniciais" });
      await idebJobDone();
    });
    expect(readFileSync(join(idebDir(), "ideb-anos_iniciais-2023.json"), "utf8")).toBe("other");
    expect(readFileSync(join(idebDir(), "download.lock"), "utf8")).toBe(String(OTHER_LIVE_PID));
  });

  it("a lock side file a crashed process with this pid left does not stop the take: the next name is used", async () => {
    fakeInep({ [zipUrl("anos_iniciais", 2025)]: { body: ZIP_2025 } });
    let planted = "";
    await withFs(
      "openSync",
      (real) =>
        ((path: fs.PathLike, flags: fs.OpenMode, mode?: fs.Mode) => {
          if (!planted && /download\.lock\.\d+\.\d+$/.test(String(path)) && typeof flags === "number" && flags & fs.constants.O_EXCL) {
            planted = String(path);
            writeFileSync(planted, "1");
          }
          return real(path, flags, mode);
        }) as typeof fs.openSync,
      async () => {
        expect((await ready({ stage: "anos_iniciais" })).data.status).toBe("ready");
      },
    );
    expect(planted).not.toBe("");
    expect(existsSync(planted)).toBe(true);
    expect(existsSync(join(idebDir(), "download.lock"))).toBe(false);
  });

  it("refuses a temp folder that others can write to, and writes nothing there", async () => {
    const root = mkdtempSync(join(tmpdir(), "curitibai-test-unsafe-"));
    const dir = join(root, "ideb");
    try {
      mkdirSync(dir, { mode: 0o700 });
      chmodSync(dir, 0o777);
      const calls: string[] = [];
      setIdebTestHooks({
        dir,
        transport: async () => {
          calls.push("net");
          throw new Error("no");
        },
      });
      const res = await call({ stage: "anos_iniciais" });
      expect(errorOf(res)).toMatchObject({ error: "source_unavailable" });
      expect(readdirSync(dir)).toEqual([]);
      expect(calls).toEqual([]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("writes only fixed names inside its folder", () => {
    expect(inDir("/x", "ideb-anos_finais-2025.json")).toBe("/x/ideb-anos_finais-2025.json");
    for (const bad of ["../x.json", "ideb-anos_finais-2025.json/../../a", "a.zip", "ideb-outra-2025.zip"]) expect(() => inDir("/x", bad)).toThrow();
  });
});

describe("big-file path is only for the INEP zip URLs", () => {
  it("inepRequest refuses every other URL, on INEP's host or not", async () => {
    expect(isInepZipUrl(zipUrl("anos_finais", 2025))).toBe(true);
    for (const u of [
      "https://download.inep.gov.br/ideb/resultados/other.zip",
      "https://download.inep.gov.br/ideb/divulgacao_anos_finais_escolas_2025.zip",
      "http://download.inep.gov.br/ideb/resultados/divulgacao_anos_finais_escolas_2025.zip",
      "https://dadosabertos.curitiba.pr.gov.br/ideb/resultados/divulgacao_anos_finais_escolas_2025.zip",
    ]) {
      expect(isInepZipUrl(u)).toBe(false);
      await expect(inepRequest(u, "GET", 1000)).rejects.toBeInstanceOf(UrlNotAllowedError);
    }
  });

  it("fetchText keeps the 8 MiB cap, for INEP's host too", async () => {
    const url = "https://download.inep.gov.br/robots.txt";
    stubFetch({ [`GET ${url}`]: { body: "x", headers: { "content-length": String(9 * 1024 * 1024) } } });
    await expect(fetchText(url)).rejects.toBeInstanceOf(ResponseTooLargeError);
  });
});
