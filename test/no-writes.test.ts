import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { DATA_DIR_ENV } from "../src/localfs.js";
import { OVERPASS_URL } from "../src/sources/osm.js";
import { PORTAL_SEARCH_URL } from "../src/sources/portal.js";
import { connectClient, happyRoutes, SAMPLE_CALLS, stubFetch } from "./helpers.js";

const SRC = new URL("../src/", import.meta.url).pathname;
const ROOT = new URL("../", import.meta.url).pathname;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? sourceFiles(p) : p.endsWith(".ts") ? [p] : [];
  });
}

function snapshot(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => !f.startsWith("node_modules") && !f.startsWith(".git") && !f.startsWith("dist"))
    .sort();
}

describe("no tool writes", () => {
  it("source code has no file-write, process-spawn or raw-socket API", () => {
    const forbidden = [
      /\bwriteFile(Sync)?\b/, /\bappendFile(Sync)?\b/, /\bcreateWriteStream\b/, /\bmkdir(Sync)?\b/, /\brm(Sync)?\(/,
      /\bunlink(Sync)?\b/, /\brename(Sync)?\b/, /\bcopyFile(Sync)?\b/, /\bopen(Sync)?\(/, /\btruncate(Sync)?\b/,
      /\bwriteSync\b/, /\bwritev(Sync)?\b/, /\bfsync(Sync)?\b/, /\brmdir(Sync)?\b/, /\bsymlink(Sync)?\b/, /\blink(Sync)?\(/,
      /\bchmod(Sync)?\b/, /\bchown(Sync)?\b/, /\butimes(Sync)?\b/, /\bcp(Sync)?\(/, /\bmkdtemp(Sync)?\b/,
      /\brequire\(/, /\bimport\(/,
      /["']node:fs\/promises["']/, /["'](node:)?child_process["']/, /["'](node:)?(net|dgram|http|https|http2)["']/,
      /\blocalStorage\b/, /\bconsole\.log\b/,
    ];
    // localfs.ts may open files, but only read-only (no write or create flag), in exactly this form.
    const READ_ONLY_OPEN = "openSync(real, OPEN_FLAGS)";
    // ...and the flags are pinned exactly: read-only, no-follow, non-blocking, nothing else.
    const OPEN_FLAGS_DEF =
      "const OPEN_FLAGS = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0);";
    expect(readFileSync(join(SRC, "localfs.ts"), "utf8").split("const OPEN_FLAGS")).toHaveLength(2);
    expect(readFileSync(join(SRC, "localfs.ts"), "utf8")).toContain(OPEN_FLAGS_DEF);
    // school_ideb's source (SPEC.md) is the one module that writes, only inside os.tmpdir()/curitibai/ideb/, and the one
    // that uses node:https (INEP's extra CA). It may use exactly these write APIs and these two imports; every other
    // forbidden pattern still applies to it.
    const IDEB = "/src/sources/ideb.ts";
    const IDEB_WRITES = [
      /\bcreateWriteStream\b/, /\bmkdir(Sync)?\b/, /\bunlink(Sync)?\b/, /\brename(Sync)?\b/, /\bopen(Sync)?\(/, /\bwriteSync\b/, /\blink(Sync)?\(/,
      /["'](node:)?(net|dgram|http|https|http2)["']/,
    ].map(String);
    const IDEB_NET_IMPORTS = ['import type { IncomingMessage } from "node:http";', 'import { request } from "node:https";'];
    const files = sourceFiles(SRC);
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) {
      let text = readFileSync(f, "utf8");
      // No source ever turns certificate checks off.
      expect({ file: f, hit: /rejectUnauthorized\s*:\s*false|NODE_TLS_REJECT_UNAUTHORIZED|checkServerIdentity/.test(text) }).toMatchObject({ hit: false });
      if (f.endsWith(IDEB)) {
        for (const imp of IDEB_NET_IMPORTS) expect(text.split(imp)).toHaveLength(2);
        const nets = text.match(/["'](node:)?(net|dgram|http|https|http2)["']/g) ?? [];
        expect(nets).toEqual(['"node:http"', '"node:https"']);
        for (const re of forbidden) {
          if (IDEB_WRITES.includes(String(re))) continue;
          expect({ file: f, re: String(re), hit: re.test(text) }).toMatchObject({ hit: false });
        }
        continue;
      }
      if (f.endsWith("/src/localfs.ts")) {
        expect(text.split(READ_ONLY_OPEN)).toHaveLength(2);
        text = text.replace(READ_ONLY_OPEN, "");
      }
      for (const re of forbidden) expect({ file: f, re: String(re), hit: re.test(text) }).toMatchObject({ hit: false });
    }
  });

  it("imports node:fs only in the allowed modules, and only read APIs there", () => {
    // Every mention of the fs module (any spelling) must be one of these named imports.
    const allowed: Record<string, string[]> = {
      "localfs.ts": ["closeSync", "constants", "fstatSync", "openSync", "read", "readdirSync", "realpathSync", "statSync"],
      "server.ts": ["realpathSync"],
      "version.ts": ["readFileSync"], // package.json, for the version
      // school_ideb: the temp folder, the lock (hard-linked from a side file), the zip/xlsx .part files and the JSON cache (SPEC.md).
      "sources/ideb.ts": [
        "closeSync", "constants", "createReadStream", "createWriteStream", "fstatSync", "futimesSync", "linkSync", "lstatSync", "mkdirSync", "openSync",
        "readdirSync", "readSync", "renameSync", "unlinkSync", "writeSync",
      ],
    };
    const anyFs = /["'](node:)?fs(\/[\w]+)?["']/g;
    const namedImport = /^import\s*\{([^}]*)\}\s*from\s*"node:fs";$/gm;
    for (const f of sourceFiles(SRC)) {
      const rel = f.slice(SRC.length);
      const text = readFileSync(f, "utf8");
      const mentions = text.match(anyFs) ?? [];
      const imports = [...text.matchAll(namedImport)];
      const names = imports.flatMap((m) => m[1]!.split(",").map((n) => n.trim()).filter(Boolean));
      if (!(rel in allowed)) {
        expect({ file: rel, fs: mentions }).toEqual({ file: rel, fs: [] });
        continue;
      }
      expect({ file: rel, mentions: mentions.length }).toEqual({ file: rel, mentions: imports.length });
      expect(imports.length).toBe(1);
      for (const n of names) expect({ file: rel, name: n, ok: allowed[rel]!.includes(n) }).toMatchObject({ ok: true });
    }
  });

  it("calling every tool sends only GET requests (plus the portal search form and Overpass query POSTs) and creates no files", async () => {
    const before = snapshot(ROOT);
    const calls = stubFetch(happyRoutes());
    const client = await connectClient();
    for (const call of SAMPLE_CALLS) {
      const res = await client.callTool(call);
      expect(res.isError).toBeFalsy();
    }
    vi.stubEnv(DATA_DIR_ENV, new URL("./fixtures/csv/", import.meta.url).pathname);
    const local = await client.callTool({ name: "local_csv_summary", arguments: { file: "synthetic_sample.csv", group_by: "ASSUNTO" } });
    expect(local.isError).toBeFalsy();
    for (const c of calls) {
      const readPost = c.method === "POST" && (c.url === PORTAL_SEARCH_URL || (c.url === OVERPASS_URL && /;out [a-z ]+;$/.test(c.data ?? "")));
      expect(c.method === "GET" || readPost).toBe(true);
    }
    expect(snapshot(ROOT)).toEqual(before);
  });
});
