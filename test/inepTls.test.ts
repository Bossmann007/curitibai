import { execFileSync } from "node:child_process";
import { X509Certificate } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, writeSync } from "node:fs";
import type { RequestListener } from "node:http";
import { createServer, type Server } from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { rootCertificates } from "node:tls";
import { inepRequest, InepTlsError, zipUrl } from "../src/sources/ideb.js";
import {
  INEP_INTERMEDIATE_EXPIRES,
  INEP_INTERMEDIATE_PEM,
  INEP_INTERMEDIATE_SHA256,
  INEP_INTERMEDIATE_SUBJECT,
  inepIntermediateExpired,
  inepTrustedCas,
} from "../src/sources/inepCa.js";

// The real chain, offline: the bundled intermediate is the one recorded and is signed by a root Node trusts. The INEP
// leaf link (leaf -> this intermediate) is checked live in gate 0 (PR evidence), not here: no INEP file in the repo.
describe("bundled INEP intermediate", () => {
  const inter = new X509Certificate(INEP_INTERMEDIATE_PEM);

  it("is the recorded certificate (subject, SHA-256, expiry)", () => {
    expect(inter.subject).toContain(INEP_INTERMEDIATE_SUBJECT.replace("CN=", "CN="));
    expect(inter.fingerprint256).toBe(INEP_INTERMEDIATE_SHA256);
    expect(new Date(inter.validTo).toISOString()).toBe(INEP_INTERMEDIATE_EXPIRES);
    expect(inter.ca).toBe(true);
  });

  it("chains to GlobalSign Root R46 in Node's bundled roots (the trust anchor is not ours)", () => {
    const roots = rootCertificates.map((p) => new X509Certificate(p));
    const issuer = roots.find((r) => inter.checkIssued(r) && inter.verify(r.publicKey));
    expect(issuer?.subject).toContain("CN=GlobalSign Root R46");
    expect(roots.some((r) => r.fingerprint256 === inter.fingerprint256)).toBe(false);
  });

  it("is added next to the default roots, not instead of them", () => {
    const cas = inepTrustedCas();
    expect(cas.at(-1)).toBe(INEP_INTERMEDIATE_PEM);
    expect(cas.length).toBeGreaterThan(100);
  });

  it("is treated as gone after its expiry", () => {
    expect(inepIntermediateExpired(Date.parse(INEP_INTERMEDIATE_EXPIRES) - 1)).toBe(false);
    expect(inepIntermediateExpired(Date.parse(INEP_INTERMEDIATE_EXPIRES))).toBe(true);
  });
});

const SANDBOX_BLOCKS_LOOPBACK = !process.env.CI && await new Promise<boolean>((resolve) => {
  const probe = createServer();
  probe.once("error", (e: NodeJS.ErrnoException) => resolve(e.code === "EPERM"));
  probe.listen(0, "127.0.0.1", () => probe.close(() => resolve(false)));
});
if (SANDBOX_BLOCKS_LOOPBACK) {
  writeSync(2, "SKIPPED: TLS tests with a loopback server; listen on 127.0.0.1 failed with EPERM (sandbox without local binding). CI=true never skips.\n");
}

// A local HTTPS server that, like INEP, sends only its leaf. Synthetic root -> intermediate -> leaf made with openssl
// in a temp folder for this run (no key is committed).
describe.skipIf(SANDBOX_BLOCKS_LOOPBACK)("TLS with a server that sends only its leaf (synthetic chain)", () => {
  let dir = "";
  const pem = (n: string) => readFileSync(join(dir, n), "utf8");
  const servers: Server[] = [];

  function openssl(...args: string[]) {
    execFileSync("openssl", args, { cwd: dir, stdio: "ignore" });
  }
  // Every certificate is signed from a CSR with its extensions from a file: re-signing a self-signed CA would keep its
  // own authority key id on OpenSSL 3 and break the chain (it passed only on OpenSSL 4).
  function sign(name: string, signer: string, ext: string, serial: number) {
    writeFileSync(join(dir, `${name}.ext`), ext);
    openssl("x509", "-req", "-in", `${name}.csr`, "-CA", `${signer}.pem`, "-CAkey", `${signer}.key`, "-out", `${name}.pem`, "-days", "2",
      "-extfile", `${name}.ext`, "-set_serial", String(serial));
  }
  function csr(name: string, cn: string) {
    openssl("req", "-new", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", `${name}.key`, "-out", `${name}.csr`, "-subj", `/CN=${cn}`);
  }
  const CA_EXT = "basicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign,cRLSign\nsubjectKeyIdentifier=hash\nauthorityKeyIdentifier=keyid\n";
  let serial = Date.now();
  function ca(name: string, signer?: string) {
    if (!signer) {
      openssl("req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:P-256", "-nodes", "-keyout", `${name}.key`, "-out", `${name}.self.pem`, "-subj", `/CN=Test ${name}`, "-days", "2",
        "-addext", "basicConstraints=critical,CA:TRUE", "-addext", "keyUsage=critical,keyCertSign,cRLSign");
      return;
    }
    csr(name, `Test ${name}`);
    sign(name, signer, CA_EXT, ++serial);
  }
  function leaf(name: string, host: string, signer: string) {
    csr(name, host);
    sign(name, signer, `subjectAltName=DNS:${host}\nextendedKeyUsage=serverAuth\nauthorityKeyIdentifier=keyid\n`, ++serial);
  }
  async function serve(leafName: string, handler: RequestListener = (_req, res) => {
    res.writeHead(200, { "content-length": "2" });
    res.end("ok");
  }): Promise<number> {
    const server = createServer({ key: pem(`${leafName}.key`), cert: pem(`${leafName}.pem`) }, handler);
    servers.push(server);
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    return (server.address() as { port: number }).port;
  }
  const URL_ = zipUrl("anos_finais", 2025);

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "curitibai-tls-"));
    ca("root");
    execFileSync("cp", ["root.self.pem", "root.pem"], { cwd: dir });
    ca("inter", "root");
    ca("other", "root");
    leaf("leaf", "download.inep.gov.br", "inter");
    leaf("elsewhere", "example.org", "inter");
  });
  afterAll(() => {
    for (const s of servers) s.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it("ends a download whose body stalls at the timeout: a total deadline, not an idle one (the ideb lock relies on it)", async () => {
    const port = await serve("leaf", (_req, res) => {
      res.writeHead(200, { "content-length": "1000" });
      res.write("x".repeat(10));
    });
    const res = await inepRequest(URL_, "GET", 300, { ca: [pem("root.pem"), pem("inter.pem")], connect: { host: "127.0.0.1", port } });
    const started = Date.now();
    await expect((async () => {
      for await (const _chunk of res.body) void _chunk;
    })()).rejects.toThrow();
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it("verifies with the extra intermediate added to the roots", async () => {
    const port = await serve("leaf");
    const res = await inepRequest(URL_, "HEAD", 5000, { ca: [pem("root.pem"), pem("inter.pem")], connect: { host: "127.0.0.1", port } });
    res.discard();
    expect(res.status).toBe(200);
  });

  it("fails without the intermediate (as stock Node does with INEP)", async () => {
    const port = await serve("leaf");
    await expect(inepRequest(URL_, "HEAD", 5000, { ca: [pem("root.pem")], connect: { host: "127.0.0.1", port } })).rejects.toBeInstanceOf(InepTlsError);
  });

  it("fails with a wrong intermediate (INEP moved to another one)", async () => {
    const port = await serve("leaf");
    await expect(inepRequest(URL_, "HEAD", 5000, { ca: [pem("root.pem"), pem("other.pem")], connect: { host: "127.0.0.1", port } })).rejects.toBeInstanceOf(InepTlsError);
  });

  it("fails with the intermediate alone (it completes the chain; it is not a trust anchor)", async () => {
    const port = await serve("leaf");
    await expect(inepRequest(URL_, "HEAD", 5000, { ca: [pem("inter.pem")], connect: { host: "127.0.0.1", port } })).rejects.toBeInstanceOf(InepTlsError);
  });

  it("fails for a certificate of another host, even one the same intermediate signed", async () => {
    const port = await serve("elsewhere");
    await expect(inepRequest(URL_, "HEAD", 5000, { ca: [pem("root.pem"), pem("inter.pem")], connect: { host: "127.0.0.1", port } })).rejects.toBeInstanceOf(InepTlsError);
  });
});
