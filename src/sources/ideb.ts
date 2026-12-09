import { closeSync, constants, createReadStream, createWriteStream, fstatSync, futimesSync, linkSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, renameSync, unlinkSync, writeSync } from "node:fs";
import type { IncomingMessage } from "node:http";
import { request } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { z } from "zod";
import { USER_AGENT } from "../config.js";
import { isAllowedUrl, ResponseTooLargeError, SourceUnavailableError, UrlNotAllowedError } from "../http.js";
import {
  ArchiveError,
  curitibaRows,
  inflateEntry,
  LayoutError,
  MAX_NAME_CHARS,
  MAX_SCHOOLS,
  MAX_XLSX_BYTES,
  NETWORKS,
  STAGES,
  xlsxEntry,
  type ByteSource,
  type IdebTable,
  type Stage,
} from "./idebArchive.js";
import { INEP_TLS_NOTE, inepIntermediateExpired, inepTrustedCas } from "./inepCa.js";

/*
 * school_ideb's live source (SPEC.md): INEP's per-school IDEB zip, downloaded on the user's own machine into
 * os.tmpdir()/curitibai/ideb/, filtered to Curitiba into a small JSON cache, then the zip is deleted.
 *
 * This is the server's only big-file path and its only file writes. It is used only for the INEP zip URLs
 * (isInepZipUrl); every other source goes through src/http.ts fetchText and its 8 MiB MAX_RESPONSE_BYTES, unchanged.
 * Every path written is one of this module's names in that one folder (inDir); the folder must be a real directory of this user,
 * not writable by others. Files are created exclusive and no-follow, written as .part, then renamed.
 */

export const INEP_HOST = "download.inep.gov.br";
export const INEP_RESULTS_PAGE = "https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/ideb/resultados";
/** The newest edition this release knows; the next one (edition + 2) is probed by HEAD. */
export const LATEST_EDITION = 2025;

export function zipUrl(stage: Stage, edition: number): string {
  return `https://${INEP_HOST}/ideb/resultados/divulgacao_${stage}_escolas_${edition}.zip`;
}

/** Only these URLs may use the big-file path. */
export function isInepZipUrl(url: string): boolean {
  return isAllowedUrl(url) && /^https:\/\/download\.inep\.gov\.br\/ideb\/resultados\/divulgacao_anos_(iniciais|finais)_escolas_20\d{2}\.zip$/.test(url);
}

/** Per zip; the anos iniciais 2025 zip was 112,185,922 bytes on 2026-12-09 (gate 0). */
export const MAX_ZIP_BYTES = 128 * 1024 * 1024;
export const DOWNLOAD_TIMEOUT_MS = 10 * 60 * 1000;
export const HEAD_TIMEOUT_MS = 30_000;
/** Cache older than this is revalidated by HEAD (Last-Modified or ETag). */
export const REVALIDATE_MS = 30 * 24 * 60 * 60 * 1000;
/**
 * A lock not stamped for this long belongs to a dead process. The job stamps it when taken and before each download, so
 * a live job's stamp is at most one download (DOWNLOAD_TIMEOUT_MS, a total deadline) plus extraction old.
 */
export const LOCK_STALE_MS = STAGES.length * (DOWNLOAD_TIMEOUT_MS + 60_000);
/** After a failed download the next call answers the failure for this long, then tries again. */
export const FAILURE_BACKOFF_MS = 10 * 60 * 1000;
const MAX_CACHE_BYTES = 1024 * 1024;
/** Sizes measured on 2026-12-09, said in the "downloading" answer before INEP's own Content-Length is known. */
export const EXPECTED_BYTES: Record<Stage, number> = { anos_iniciais: 112_185_922, anos_finais: 80_112_586 };

// ---- transport -----------------------------------------------------------------------------------------------------

export interface InepResponse {
  status: number;
  headers: Record<string, string | undefined>;
  body: AsyncIterable<Buffer>;
  /** Releases the connection without reading the body. */
  discard(): void;
}
export type InepTransport = (url: string, method: "HEAD" | "GET", timeoutMs: number) => Promise<InepResponse>;

/** TLS verification failed (incomplete or changed chain, expired, wrong host): never retried without checks. */
export class InepTlsError extends SourceUnavailableError {
  constructor() {
    super("tls");
    this.name = "InepTlsError";
  }
}

const TLS_CODES = new Set([
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "SELF_SIGNED_CERT_IN_CHAIN", "DEPTH_ZERO_SELF_SIGNED_CERT", "CERT_SIGNATURE_FAILURE", "CERT_UNTRUSTED",
  "CERT_HAS_EXPIRED", "CERT_NOT_YET_VALID", "CERT_REJECTED", "ERR_TLS_CERT_ALTNAME_INVALID", "INVALID_CA",
]);

function networkError(err: unknown): SourceUnavailableError {
  const code = (err as { code?: unknown }).code;
  if (typeof code === "string" && TLS_CODES.has(code)) return new InepTlsError();
  const name = err instanceof Error ? err.name : "";
  return new SourceUnavailableError(name === "TimeoutError" || name === "AbortError" ? "timeout" : "network error");
}

export interface InepRequestOptions {
  /** Defaults to inepTrustedCas(): Node's default roots plus the INEP intermediate. */
  ca?: string[];
  /** Tests only: connect here instead of the URL's host (TLS still checks the URL's host name). */
  connect?: { host: string; port: number };
}

/**
 * One request to an INEP zip URL over node:https (core fetch takes no per-request CA). Certificate checks stay on:
 * the chain must end at a trusted root and the name must match download.inep.gov.br. No redirect is followed.
 */
export function inepRequest(url: string, method: "HEAD" | "GET", timeoutMs: number, options: InepRequestOptions = {}): Promise<InepResponse> {
  if (!isInepZipUrl(url)) return Promise.reject(new UrlNotAllowedError());
  if (options.ca === undefined && inepIntermediateExpired()) return Promise.reject(new InepTlsError());
  const u = new URL(url);
  return new Promise((resolve, reject) => {
    const req = request({
      method,
      host: options.connect?.host ?? u.hostname,
      port: options.connect?.port ?? 443,
      path: u.pathname,
      servername: u.hostname,
      headers: { "user-agent": USER_AGENT, host: u.hostname },
      ca: options.ca ?? inepTrustedCas(),
      rejectUnauthorized: true,
      minVersion: "TLSv1.2",
      agent: false,
      signal: AbortSignal.timeout(timeoutMs),
    });
    req.on("error", (err) => reject(networkError(err)));
    req.on("response", (res: IncomingMessage) => {
      const headers: Record<string, string | undefined> = {};
      for (const [k, v] of Object.entries(res.headers)) headers[k] = Array.isArray(v) ? v.join(", ") : typeof v === "string" ? v : undefined;
      res.on("error", () => undefined);
      resolve({
        status: res.statusCode ?? 0,
        headers,
        body: res,
        discard: () => {
          res.destroy();
        },
      });
    });
    req.end();
  });
}

// ---- folder and files ----------------------------------------------------------------------------------------------

let hooks: { dir?: string; transport?: InepTransport; now?: () => number; pid?: number } = {};

/** Tests only: the folder, the transport, the clock and the pid this process writes in the lock. Installed fail-closed by test/setup.ts. */
export function setIdebTestHooks(h: { dir?: string; transport?: InepTransport; now?: () => number; pid?: number }): void {
  hooks = h;
}

const now = () => (hooks.now ?? Date.now)();
const myPid = () => hooks.pid ?? process.pid;
const transport: InepTransport = (url, method, timeoutMs) => (hooks.transport ?? inepRequest)(url, method, timeoutMs);

/** os.tmpdir()/curitibai/ideb (read each call: the OS may change TMPDIR). */
export function idebDir(): string {
  return hooks.dir ?? join(tmpdir(), "curitibai", "ideb");
}

/** The temp folder is missing a guarantee (a link, another owner, writable by others): nothing is written there. */
export class UnsafeDirError extends SourceUnavailableError {
  constructor() {
    super("temp folder not usable");
    this.name = "UnsafeDirError";
  }
}

/** Creates the folder (0700) and checks it and its parent: real directories, this user's, not writable by others. */
function ensureDir(): string {
  const dir = idebDir();
  try {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
  } catch {
    throw new UnsafeDirError();
  }
  const uid = typeof process.getuid === "function" ? process.getuid() : null;
  for (const d of [join(dir, ".."), dir]) {
    const st = lstatSync(d);
    if (!st.isDirectory() || st.isSymbolicLink()) throw new UnsafeDirError();
    if (uid !== null && (st.uid !== uid || (st.mode & 0o022) !== 0)) throw new UnsafeDirError();
  }
  return dir;
}

/** Names this module writes; anything else in the folder is never touched. */
const NAME = /^ideb-(anos_iniciais|anos_finais)-(20\d{2})\.(zip|xlsx|json)(\.part)?$|^download\.lock(\.\d+\.\d+)?$/;

/** The path of a fixed file name in the folder; refuses any other name (never a path taken from the archive). */
export function inDir(dir: string, name: string): string {
  if (!NAME.test(name)) throw new Error(`not an ideb file name: ${name}`);
  return join(dir, name);
}

const EXCLUSIVE = constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | (constants.O_NOFOLLOW ?? 0);
const READ = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0);
/** The lock only: read its pid and set its mtime; never creates or truncates. */
const LOCK_RW = constants.O_RDWR | (constants.O_NOFOLLOW ?? 0);

function removeQuietly(path: string): void {
  try {
    unlinkSync(path);
  } catch {
    // already gone
  }
}

/** A new file, created exclusively (an existing file or link of that name fails), mode 0600. */
function createExclusive(path: string): number {
  return openSync(path, EXCLUSIVE, 0o600);
}

/** Writes `text` to `<name>.part`, then renames it to `<name>`, both only while the lock holds `owner`. */
async function writeAtomic(dir: string, name: string, text: string, owner: number): Promise<void> {
  ownLockOrAbort(dir, owner);
  const part = inDir(dir, `${name}.part`);
  removeQuietly(part);
  const out = createWriteStream("", { fd: createExclusive(part) });
  try {
    await pipeline(Readable.from([Buffer.from(text, "utf8")]), out);
  } catch (err) {
    if (stampOwnLock(dir, owner)) removeQuietly(part);
    throw err;
  }
  ownLockOrAbort(dir, owner);
  renameSync(part, inDir(dir, name));
}

// ---- cache ---------------------------------------------------------------------------------------------------------

const Value = z.number().finite().nullable();
const CacheFile = z.object({
  v: z.literal(1),
  stage: z.enum(STAGES),
  edition: z.number().int().min(2005).max(2100),
  source_url: z.string(),
  last_modified: z.string().max(64).nullable(),
  etag: z.string().max(200).nullable(),
  size: z.number().int().nonnegative(),
  downloaded_at: z.iso.datetime(),
  checked_at: z.iso.datetime(),
  /** After a failed refresh: no new attempt before this time (kept in the file: the server restarts per session). */
  retry_at: z.iso.datetime().nullable().default(null),
  /** What the last refresh met: INEP unreachable, a changed certificate chain, or a newer file this version cannot read. */
  refresh_error: z.enum(["unreachable", "tls", "unreadable"]).nullable().default(null),
  /** A newer edition INEP published that this version could not read (a release is needed), or null. */
  newer_unreadable: z.number().int().min(2005).max(2100).nullable().default(null),
  years: z.array(z.number().int().min(2005).max(2100)).min(1).max(60),
  schools: z
    .array(
      z.object({
        inep_code: z.string().regex(/^\d{8}$/),
        name: z.string().min(1).max(MAX_NAME_CHARS),
        network: z.enum(NETWORKS),
        observed: z.array(Value),
        target: z.array(Value),
      }),
    )
    .max(MAX_SCHOOLS),
});
export type IdebCache = z.infer<typeof CacheFile>;
export type RefreshError = NonNullable<IdebCache["refresh_error"]>;

/** After a failed refresh the cache is used as it is and INEP is asked again only after this long. */
export const REFRESH_RETRY_MS = 24 * 60 * 60 * 1000;

/**
 * The cache in `json` if the reader accepts it, else null. Every write goes through the same check, so a file that
 * is written is a file that reads back (one that did not would be downloaded again on every call).
 */
function acceptedCache(json: string, stage: Stage, edition: number): IdebCache | null {
  if (Buffer.byteLength(json, "utf8") > MAX_CACHE_BYTES) return null;
  let parsed: IdebCache;
  try {
    parsed = CacheFile.parse(JSON.parse(json));
  } catch {
    return null;
  }
  if (parsed.stage !== stage || parsed.edition !== edition) return null;
  if (parsed.schools.some((s) => s.observed.length !== parsed.years.length || s.target.length !== parsed.years.length)) return null;
  if (parsed.source_url !== zipUrl(stage, parsed.edition)) return null;
  return parsed;
}

/** Writes the cache file, refusing (LayoutError) one the reader would not accept. */
async function writeCache(dir: string, cache: IdebCache, owner: number): Promise<void> {
  const json = JSON.stringify(cache);
  if (!acceptedCache(json, cache.stage, cache.edition)) throw new LayoutError("the filtered table does not fit the cache file");
  await writeAtomic(dir, `ideb-${cache.stage}-${cache.edition}.json`, json, owner);
}

/** The newest valid cache for the stage, or null. An unreadable or invalid file is removed and treated as missing. */
function readCache(dir: string, stage: Stage): IdebCache | null {
  const files = readdirSync(dir)
    .map((f) => /^ideb-(anos_iniciais|anos_finais)-(20\d{2})\.json$/.exec(f))
    .filter((m): m is RegExpExecArray => m !== null && m[1] === stage)
    .sort((a, b) => Number(b[2]) - Number(a[2]));
  for (const m of files) {
    const path = inDir(dir, m[0]);
    try {
      const fd = openSync(path, READ);
      try {
        const st = fstatSync(fd);
        if (!st.isFile() || st.size > MAX_CACHE_BYTES) throw new Error("bad cache");
        const buf = Buffer.alloc(st.size);
        readSync(fd, buf, 0, st.size, 0);
        const parsed = acceptedCache(buf.toString("utf8"), stage, Number(m[2]));
        if (!parsed) throw new Error("bad cache");
        return parsed;
      } finally {
        closeSync(fd);
      }
    } catch {
      removeQuietly(path);
    }
  }
  return null;
}

/** HTTP-date to ISO, or null. */
export function isoFromHttpDate(v: string | null): string | null {
  if (!v) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}

// ---- lock ----------------------------------------------------------------------------------------------------------

function pidIn(fd: number): number | null {
  const buf = Buffer.alloc(16);
  const n = readSync(fd, buf, 0, 16, 0);
  const pid = Number(buf.subarray(0, n).toString("ascii"));
  return Number.isSafeInteger(pid) && pid > 0 ? pid : null;
}

function stampLock(fd: number): void {
  const t = new Date(now());
  futimesSync(fd, t, t);
}

/** A failed stamp keeps the file's own mtime (its creation, or the last stamp): the lock is never dropped for it. */
function stampQuietly(fd: number): void {
  try {
    stampLock(fd);
  } catch {
    // mtime left as it is
  }
}

/** True while the lock holds `owner`, then stamped with now(); a lock gone, unreadable or another's is left as it is. */
function stampOwnLock(dir: string, owner: number): boolean {
  try {
    const fd = openSync(inDir(dir, "download.lock"), LOCK_RW);
    try {
      if (pidIn(fd) !== owner) return false;
      stampQuietly(fd);
      return true;
    } finally {
      closeSync(fd);
    }
  } catch {
    return false;
  }
}

/** Another process took the lock (judged stale, e.g. after a suspend): the job stops and touches no shared name. */
class LockLostError extends Error {
  constructor() {
    super("ideb download lock lost");
    this.name = "LockLostError";
  }
}

function ownLockOrAbort(dir: string, owner: number): void {
  if (!stampOwnLock(dir, owner)) throw new LockLostError();
}

/** Removes the lock only while it holds `owner`, by the same rename-aside and compare as the takeover in takeLock. */
function releaseOwnLock(dir: string, owner: number): void {
  const path = inDir(dir, "download.lock");
  try {
    const fd = openSync(path, READ);
    try {
      if (pidIn(fd) === owner) removeIfJudged(dir, path, fstatSync(fd));
    } finally {
      closeSync(fd);
    }
  } catch {
    // gone or unreadable: left as it is
  }
}

/** False only when no process has this pid (ESRCH); signal 0 sends nothing. */
function processAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return (err as { code?: unknown }).code !== "ESRCH";
  }
}

let lockSeq = 0;

/** A fresh side name next to the lock (`download.lock.<pid>.<n>`), for building or moving a lock aside. */
function lockSideName(dir: string): string {
  return inDir(dir, `download.lock.${myPid()}.${++lockSeq}`);
}

/** Creates a fresh side file; a name a crashed process with this pid left (EEXIST) is skipped for the next one. */
function createSideFile(dir: string): { path: string; fd: number } {
  for (let attempt = 0; ; attempt++) {
    const path = lockSideName(dir);
    try {
      return { path, fd: createExclusive(path) };
    } catch (err) {
      if ((err as { code?: unknown }).code !== "EEXIST" || attempt >= 63) throw err;
    }
  }
}

/**
 * Moves the lock aside and removes it when the file moved is `judged` (held open by the caller): "removed". Another's
 * lock moved by mistake is linked back: "other". Nothing to move: "gone".
 */
function removeIfJudged(dir: string, path: string, judged: { ino: number; dev: number }): "removed" | "other" | "gone" {
  const aside = lockSideName(dir);
  try {
    renameSync(path, aside);
  } catch {
    return "gone";
  }
  try {
    const moved = lstatSync(aside);
    if (moved.ino === judged.ino && moved.dev === judged.dev) return "removed";
    try {
      linkSync(aside, path);
    } catch {
      // a third process took it meanwhile; the one moved finds its lock lost (LockLostError)
    }
    return "other";
  } finally {
    removeQuietly(aside);
  }
}

/**
 * Takes the cross-process lock (a file holding this pid, stamped with now()) and returns the pid written, or null when
 * another live process holds it. The pid is written to a side file first and hard-linked as the lock, so the lock never
 * exists without its pid. A lock whose process is gone, or not stamped for LOCK_STALE_MS, is moved aside by rename and
 * taken over only when the file moved is the one judged stale; another's fresh lock moved by mistake is linked back.
 */
function takeLock(dir: string): number | null {
  const path = inDir(dir, "download.lock");
  const me = myPid();
  let mine: string | null = null;
  try {
    const side = createSideFile(dir);
    mine = side.path;
    const fd = side.fd;
    try {
      writeSync(fd, String(me));
      stampQuietly(fd);
    } finally {
      closeSync(fd);
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        linkSync(mine, path);
        return me;
      } catch (err) {
        if ((err as { code?: unknown }).code !== "EEXIST") return null;
      }
      let fd: number;
      try {
        fd = openSync(path, READ);
      } catch {
        continue;
      }
      // Held open through the rename and the compare, so the judged inode cannot be freed and reused meanwhile.
      try {
        const judged = fstatSync(fd);
        const pid = pidIn(fd);
        const alive = pid !== null && pid !== me && processAlive(pid);
        if (alive && now() - judged.mtimeMs < LOCK_STALE_MS) return null;
        if (removeIfJudged(dir, path, judged) === "other") return null;
      } finally {
        closeSync(fd);
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    if (mine !== null) removeQuietly(mine);
  }
}

/** Removes downloads a dead process left behind (.part and .zip files of this module's names, and its lock side files). */
function removeLeftovers(dir: string): void {
  for (const f of readdirSync(dir)) {
    if (/^ideb-(anos_iniciais|anos_finais)-(20\d{2})\.(zip|xlsx|json\.part|zip\.part|xlsx\.part)$/.test(f)) removeQuietly(inDir(dir, f));
    const side = /^download\.lock\.(\d+)\.\d+$/.exec(f);
    if (side && !processAlive(Number(side[1]))) removeQuietly(inDir(dir, f));
  }
}

// ---- download ------------------------------------------------------------------------------------------------------

interface Fetched {
  lastModified: string | null;
  etag: string | null;
  size: number;
}

/** Streams the zip to `<name>.part` with the 128 MiB cap, then renames it. Any 3xx or non-200 fails. */
async function downloadZip(dir: string, url: string, name: string, owner: number): Promise<Fetched> {
  const res = await transport(url, "GET", DOWNLOAD_TIMEOUT_MS);
  if (res.status !== 200) {
    res.discard();
    throw new SourceUnavailableError(res.status >= 300 && res.status < 400 ? "redirect not followed" : `HTTP ${res.status}`);
  }
  const declared = Number(res.headers["content-length"] ?? "0");
  if (declared > MAX_ZIP_BYTES) {
    res.discard();
    throw new ResponseTooLargeError(MAX_ZIP_BYTES);
  }
  if (!stampOwnLock(dir, owner)) {
    res.discard();
    throw new LockLostError();
  }
  const part = inDir(dir, `${name}.part`);
  removeQuietly(part);
  const out = createWriteStream("", { fd: createExclusive(part) });
  let size = 0;
  const cap = new Transform({
    transform(chunk: Buffer, _enc, done) {
      size += chunk.length;
      if (size > MAX_ZIP_BYTES) done(new ResponseTooLargeError(MAX_ZIP_BYTES));
      else done(null, chunk);
    },
  });
  try {
    await pipeline(res.body, cap, out);
  } catch (err) {
    res.discard();
    if (stampOwnLock(dir, owner)) removeQuietly(part);
    if (err instanceof SourceUnavailableError) throw err;
    throw networkError(err);
  }
  ownLockOrAbort(dir, owner);
  renameSync(part, inDir(dir, name));
  // Kept only within the cache schema's limits, so a valid download always gives a cache that reads back.
  const lm = res.headers["last-modified"] ?? null;
  const etag = res.headers["etag"] ?? null;
  return { lastModified: lm !== null && lm.length <= 64 ? lm : null, etag: etag !== null && etag.length <= 200 ? etag : null, size };
}

/** A zip on disk as a ByteSource (read-only, no-follow). */
function fileSource(path: string): { src: ByteSource; close(): void } {
  const fd = openSync(path, READ);
  const size = fstatSync(fd).size;
  return {
    src: {
      size,
      read(position, length) {
        const n = Math.max(0, Math.min(length, size - position));
        const buf = Buffer.alloc(n);
        if (n > 0) readSync(fd, buf, 0, n, position);
        return buf;
      },
      // Each stream opens its own descriptor (a stream closes its fd when destroyed), read-only and no-follow.
      stream: (start, end) => createReadStream("", { fd: openSync(path, READ), start, end: end - 1 }),
    },
    close: () => closeSync(fd),
  };
}

/**
 * Inflates the zip's xlsx entry (exact name) to `<name>.part` with MAX_XLSX_BYTES counted, then renames it. On disk, not
 * in memory, so the peak RSS stays low (gate 0).
 */
async function extractXlsx(zipPath: string, stage: Stage, edition: number, name: string, dir: string, owner: number): Promise<void> {
  const z = fileSource(zipPath);
  const part = inDir(dir, `${name}.part`);
  removeQuietly(part);
  try {
    const out = createWriteStream("", { fd: createExclusive(part) });
    await pipeline(Readable.from(inflateEntry(z.src, xlsxEntry(z.src, stage, edition), MAX_XLSX_BYTES)), out);
  } catch (err) {
    if (stampOwnLock(dir, owner)) removeQuietly(part);
    throw err;
  } finally {
    z.close();
  }
  ownLockOrAbort(dir, owner);
  renameSync(part, inDir(dir, name));
}

/**
 * Download, filter, cache, delete the zip and the xlsx. Under the caller's lock (`owner`), checked and stamped before
 * each rename; a lost lock aborts (LockLostError) without touching the files, which may now be another process's.
 */
async function fetchEdition(dir: string, stage: Stage, edition: number, owner: number): Promise<IdebCache> {
  ownLockOrAbort(dir, owner);
  const zipName = `ideb-${stage}-${edition}.zip`;
  const xlsxName = `ideb-${stage}-${edition}.xlsx`;
  const zipPath = inDir(dir, zipName);
  const xlsxPath = inDir(dir, xlsxName);
  let table: IdebTable;
  let got: Fetched;
  try {
    got = await downloadZip(dir, zipUrl(stage, edition), zipName, owner);
    state.bytes.set(stage, got.size);
    await extractXlsx(zipPath, stage, edition, xlsxName, dir, owner);
    ownLockOrAbort(dir, owner);
    removeQuietly(zipPath);
    const x = fileSource(xlsxPath);
    try {
      table = await curitibaRows(x.src, edition);
    } finally {
      x.close();
    }
  } finally {
    if (stampOwnLock(dir, owner)) {
      removeQuietly(zipPath);
      removeQuietly(xlsxPath);
    }
  }
  const at = new Date(now()).toISOString();
  const cache: IdebCache = {
    v: 1,
    stage,
    edition,
    source_url: zipUrl(stage, edition),
    last_modified: got.lastModified,
    etag: got.etag,
    size: got.size,
    downloaded_at: at,
    checked_at: at,
    retry_at: null,
    refresh_error: null,
    newer_unreadable: null,
    years: table.years,
    schools: table.schools,
  };
  await writeCache(dir, cache, owner);
  // Older editions of this stage are replaced.
  ownLockOrAbort(dir, owner);
  for (const f of readdirSync(dir)) {
    const m = /^ideb-(anos_iniciais|anos_finais)-(20\d{2})\.json$/.exec(f);
    if (m && m[1] === stage && Number(m[2]) !== edition) removeQuietly(inDir(dir, f));
  }
  return cache;
}

/** HEAD status of a URL, or null on a network error; a TLS failure is thrown. */
async function headOf(url: string): Promise<{ status: number; lastModified: string | null; etag: string | null } | null> {
  try {
    const res = await transport(url, "HEAD", HEAD_TIMEOUT_MS);
    res.discard();
    return { status: res.status, lastModified: res.headers["last-modified"] ?? null, etag: res.headers["etag"] ?? null };
  } catch (err) {
    if (err instanceof InepTlsError) throw err;
    return null;
  }
}

function refreshCode(err: unknown): RefreshError {
  if (err instanceof InepTlsError) return "tls";
  if (err instanceof LayoutError || err instanceof ArchiveError) return "unreadable";
  return "unreachable";
}

/** Rewrites the stage's cache with these fields changed (checked_at, retry and error marks). */
async function updateCache(dir: string, cache: IdebCache, fields: Partial<IdebCache>, owner: number): Promise<void> {
  await writeCache(dir, { ...cache, ...fields }, owner);
}

/**
 * One stage. Probe the next edition (HEAD on `..._escolas_<edition+2>.zip`) and download it when it exists; else, with a
 * cache, compare ETag (or Last-Modified) and download again only on a change; with no cache, download the newest known
 * edition. With a cache, any failure keeps it, records what failed and when to try again (REFRESH_RETRY_MS), and never
 * throws. With no cache, a newer edition this version cannot read falls back to the known one, marked in the cache.
 */
async function refreshStage(dir: string, stage: Stage, cached: IdebCache | null, owner: number): Promise<void> {
  const base = cached?.edition ?? LATEST_EDITION;
  let tryingNext = false;
  try {
    // A newer edition already found unreadable is not downloaded again: it needs a new release.
    const next = cached?.newer_unreadable === base + 2 ? null : await headOf(zipUrl(stage, base + 2));
    if (next?.status === 200) {
      tryingNext = true;
      await fetchEdition(dir, stage, base + 2, owner);
      return;
    }
    if (!cached) {
      await fetchEdition(dir, stage, base, owner);
      return;
    }
    const head = await headOf(cached.source_url);
    if (head === null || head.status !== 200) throw new SourceUnavailableError("revalidation failed");
    const same =
      (head.etag !== null && head.etag === cached.etag) ||
      (head.etag === null && head.lastModified !== null && head.lastModified === cached.last_modified);
    if (same) {
      await updateCache(dir, cached, { checked_at: new Date(now()).toISOString(), retry_at: null, refresh_error: null }, owner);
      return;
    }
    await fetchEdition(dir, stage, cached.edition, owner);
  } catch (err) {
    if (err instanceof LockLostError) throw err;
    const code = refreshCode(err);
    if (!cached) {
      if (!(tryingNext && code === "unreadable")) throw err;
      const fallback = await fetchEdition(dir, stage, base, owner);
      await updateCache(dir, fallback, { refresh_error: "unreadable", newer_unreadable: base + 2, retry_at: new Date(now() + REFRESH_RETRY_MS).toISOString() }, owner);
      return;
    }
    await updateCache(dir, cached, {
      retry_at: new Date(now() + REFRESH_RETRY_MS).toISOString(),
      refresh_error: code,
      newer_unreadable: tryingNext && code === "unreadable" ? base + 2 : cached.newer_unreadable,
    }, owner);
  }
}

// ---- background job ------------------------------------------------------------------------------------------------

const state = {
  running: null as Promise<void> | null,
  queue: new Set<Stage>(),
  failure: new Map<Stage, { at: number; error: SourceUnavailableError | ArchiveError | LayoutError }>(),
  bytes: new Map<Stage, number>(),
};

/** Tests only: forget the job, failures and notes (does not touch files). */
export function resetIdebState(): void {
  state.running = null;
  state.queue.clear();
  state.failure.clear();
  state.bytes.clear();
}

/** Tests only: resolves when the background job (if any) has finished. */
export async function idebJobDone(): Promise<void> {
  while (state.running) await state.running;
}

function startJob(dir: string, stage: Stage): void {
  state.queue.add(stage);
  if (state.running) return;
  state.running = (async () => {
    const owner = takeLock(dir);
    if (owner === null) {
      state.queue.clear();
      return;
    }
    try {
      removeLeftovers(dir);
      while (state.queue.size > 0) {
        const s = state.queue.values().next().value as Stage;
        state.queue.delete(s);
        try {
          await refreshStage(dir, s, readCache(dir, s), owner);
          state.failure.delete(s);
        } catch (err) {
          if (err instanceof LockLostError) {
            state.queue.clear();
            break;
          }
          const e = err instanceof SourceUnavailableError || err instanceof ArchiveError || err instanceof LayoutError ? err : new SourceUnavailableError("download failed");
          state.failure.set(s, { at: now(), error: e });
        }
      }
    } finally {
      releaseOwnLock(dir, owner);
    }
  })()
    .catch(() => undefined)
    .finally(() => {
      state.running = null;
    });
}

// ---- what the tool asks --------------------------------------------------------------------------------------------

export type StageAnswer =
  | { status: "ready"; stage: Stage; cache: IdebCache; refreshing: boolean }
  | { status: "downloading"; stage: Stage; bytes: number };

/** A stage's recorded download failure, for the tool's error answer. */
export class IdebFailedError extends Error {
  constructor(readonly cause: SourceUnavailableError | ArchiveError | LayoutError) {
    super("ideb download failed");
    this.name = "IdebFailedError";
  }
}

/**
 * The stage's cached rows ("ready"), or "downloading" after starting (or joining) the background download. Never
 * waits for the download. A recent failure is thrown as IdebFailedError for FAILURE_BACKOFF_MS, then retried.
 */
export function idebStage(stage: Stage): StageAnswer {
  const dir = ensureDir();
  const cache = readCache(dir, stage);
  if (cache) {
    const due =
      now() - Date.parse(cache.checked_at) > REVALIDATE_MS && (cache.retry_at === null || now() >= Date.parse(cache.retry_at));
    if (due && !state.running) startJob(dir, stage);
    return { status: "ready", stage, cache, refreshing: state.running !== null && (state.queue.has(stage) || due) };
  }
  const failed = state.failure.get(stage);
  if (failed && now() - failed.at < FAILURE_BACKOFF_MS && !state.running) throw new IdebFailedError(failed.error);
  startJob(dir, stage);
  return { status: "downloading", stage, bytes: state.bytes.get(stage) ?? EXPECTED_BYTES[stage] };
}

export { INEP_TLS_NOTE };
