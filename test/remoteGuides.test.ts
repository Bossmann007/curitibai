import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildGuidesFile, GUIDES_PATH, renderGuides, sha256 } from "../scripts/build-guides.mjs";
import { ALLOWED_HOSTS } from "../src/config.js";
import { clearPublishedState, REMOTE_DATA_ENV } from "../src/sources/publishedData.js";
import { buildCatalog } from "../src/tools/cityServicesSearch.js";
import { allowedUrl, cartaGuideResult, cityServiceGuideResult, GUIDE_IDS } from "../src/tools/cityServiceGuide.js";
import { FIRST_STEP, GUIDES, type GuideDef } from "../src/tools/guideData.js";
import * as remote from "../src/tools/remoteGuides.js";
import { DATA_DIR_ENV } from "../src/localfs.js";
import { connectClient, errorOf, stubFetch } from "./helpers.js";

const clone = (g: object): GuideDef => JSON.parse(JSON.stringify(g)) as GuideDef;
const demo = (): GuideDef => ({ ...clone(GUIDES.cadunico), title: "Guia remoto sintético", carta: [["remoto", "sintetico"]] });
const parse = (guides: Record<string, unknown>, ids = Object.keys(guides), reserved: readonly string[] = []) => {
  const text = renderGuides(guides);
  return remote.parseGuidesFile(text, ids, reserved, FIRST_STEP, allowedUrl, sha256(text));
};
const isRisk = (g: GuideDef) => JSON.stringify(g.steps[0]) !== JSON.stringify(FIRST_STEP);
/** Emergency channels: a guide that names one stays in the package, offline (docs/adr/0019). */
const EMERGENCY = /\b(?:190|192|193|199|188|180|153|SAMU|CVV|CREAS|UPA|CAPS)\b|Disque 100|Conselho Tutelar/;
const committed = readFileSync(GUIDES_PATH, "utf8");

beforeEach(() => clearPublishedState());
afterEach(() => void (vi.unstubAllEnvs(), vi.unstubAllGlobals()));

describe("guides/guides.json as committed", () => {
  const ids = Object.keys(GUIDES).filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);

  it("is the generator's output, its sha256 is the pin, it passes the checks, and its URL is this version's release tag", async () => {
    expect(committed).toBe(await buildGuidesFile());
    expect(sha256(committed)).toBe(remote.GUIDES_SHA256);
    expect(committed.split("\n").slice(0, 10).join("\n")).toMatch(/DO NOT EDIT/);
    expect(remote.parseGuidesFile(committed, ids, [...GUIDE_IDS, "carta"], FIRST_STEP, allowedUrl)).not.toBeNull();
    const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string };
    expect(remote.GUIDES_URL).toBe(`https://raw.githubusercontent.com/Bossmann007/curitibai/refs/tags/v${version}/guides/guides.json`);
    expect(ALLOWED_HOSTS).toContain(new URL(remote.GUIDES_URL).hostname);
    // Margin before the whole-file cap refuses every guide (docs/adr/0019).
    expect(Buffer.byteLength(committed, "utf8")).toBeLessThanOrEqual(remote.GUIDES_MAX_BYTES * 0.9);
  });

  it("holds every stub id with the stub's title and routing, other ids file-only, none naming an emergency channel", () => {
    const guides = (JSON.parse(committed) as { guides: Record<string, GuideDef> }).guides;
    expect(Object.keys(guides)).toEqual(expect.arrayContaining(ids));
    for (const [id, g] of Object.entries(guides)) {
      const { title, carta, notFor, needs } = g;
      const stub = Object.hasOwn(GUIDES, id) ? (GUIDES as Record<string, GuideDef>)[id]! : undefined;
      expect(stub === undefined || stub.remote === true, id).toBe(true);
      if (stub) expect(clone({ title, carta, notFor, needs }), id).toEqual(clone({ ...stub, what: undefined, steps: undefined, remote: undefined }));
      // The whole guide, title and routing words included: a file-only guide has nothing in the package.
      expect(JSON.stringify(g), id).not.toMatch(EMERGENCY);
      const routing = [...g.carta, g.notFor ?? [], g.needs?.words ?? [], ...(g.needs?.bare ?? [])].map((q) => q.join(" ").toUpperCase());
      expect(routing.filter((q) => EMERGENCY.test(q) || /\bDISQUE\b|CONSELHO TUTELAR/.test(q)), id).toEqual([]);
      expect(JSON.stringify(g), id).not.toMatch(/"fixed":"https:\/\/servicos\.curitiba\.pr\.gov\.br/);
    }
  });
});

describe("parseGuidesFile refuses the whole file", () => {
  it("keeps every bundled guide with the standard first step unchanged (the format PR 2 moves them into)", () => {
    const plain = Object.fromEntries(Object.entries(GUIDES as Record<string, GuideDef>).filter(([, g]) => !isRisk(g)).map(([id, g]) => [id, clone(g)]));
    const stubs = Object.values(GUIDES as Record<string, GuideDef>).filter((g) => g.remote).length;
    expect(Object.keys(plain).length + stubs).toBeGreaterThan(40);
    expect(parse(plain)).toEqual(plain);
  });

  it("on a link off the allowlist, a link not in normalized form, or a link step without consent", () => {
    const bad = (link: string) => ({ ...demo(), steps: [...demo().steps, { action: "Abrir.", consent: "Abrir.", link: { fixed: link } }] });
    expect(parse({ remote_demo: bad("https://www.gov.br/x") })).not.toBeNull();
    expect(parse({ remote_demo: bad("https://evil.example/x") })).toBeNull();
    expect(parse({ remote_demo: bad("https://WWW.gov.br/x") })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), steps: [...demo().steps, { action: "Abrir.", link: "carta_page" }] } })).toBeNull();
  });

  it("on a risk guide (emergency first step) or a guide whose first step is missing", () => {
    expect(isRisk(GUIDES.mulher_violencia)).toBe(true);
    expect(parse({ mulher_violencia: clone(GUIDES.mulher_violencia) })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), steps: demo().steps.slice(1) } })).toBeNull();
  });

  it("on a sha256 that is not the pin, a missing stub id, a file-only id that is a package id or \"carta\", an unknown key or a control character", () => {
    expect(remote.parseGuidesFile(renderGuides({ remote_demo: demo() }), ["remote_demo"], [], FIRST_STEP, allowedUrl)).toBeNull();
    expect(parse({ remote_demo: demo() }, ["remote_demo", "other"])).toBeNull();
    expect(Object.keys(parse({ remote_demo: demo(), other: demo() }, ["remote_demo"], ["remote_demo", "iptu"]) ?? {})).toEqual(["other", "remote_demo"]);
    expect(parse({ remote_demo: demo(), iptu: demo() }, ["remote_demo"], ["remote_demo", "iptu"])).toBeNull();
    expect(parse({ remote_demo: demo(), carta: demo() }, ["remote_demo"], ["remote_demo", "carta"])).toBeNull();
    expect(parse({ remote_demo: { ...demo(), extra: 1 } })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), carta: [["remoto"], []] } })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), carta: [["-"]] } })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), notFor: ["saude"], needs: { words: ["sms"], bare: [] } } })).not.toBeNull();
    expect(parse({ remote_demo: { ...demo(), notFor: ["Saúde"] } })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), notFor: ["multa transito"] } })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), needs: { words: ["Saúde"], bare: [] } } })).toBeNull();
    expect(parse({ remote_demo: { ...demo(), needs: { words: ["receber sms"], bare: [] } } })).toBeNull();
    expect(parse(JSON.parse(`{"__proto__": ${JSON.stringify(demo())}}`) as Record<string, unknown>, [])).toBeNull();
    expect(parse({ remote_demo: { ...demo(), what: "a\u202eb" } })).toBeNull();
  });
});

describe("loadRemoteGuides (the network is a stub serving the committed file)", () => {
  const ids = Object.keys(GUIDES).filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
  const load = () => remote.loadRemoteGuides(ids, [...GUIDE_IDS, "carta"], FIRST_STEP, allowedUrl);

  it("reads the committed file from the one fixed URL", async () => {
    const calls = stubFetch({ [`GET ${remote.GUIDES_URL}`]: { body: committed } });
    const fileIds = Object.keys((JSON.parse(committed) as { guides: object }).guides);
    expect(Object.keys((await load()) ?? {}).sort()).toEqual(fileIds);
    expect(fileIds).toEqual(expect.arrayContaining(ids));
    expect(calls.map((c) => c.url)).toEqual([remote.GUIDES_URL]);
  });

  it.each([
    ["a hash mismatch", { body: `${committed} ` }],
    ["an oversized body", { body: "x".repeat(remote.GUIDES_MAX_BYTES + 1) }],
    ["a network error", { error: true }],
    ["a 404 (no such tag yet)", { status: 404 }],
  ])("gives null on %s", async (_what, route) => {
    stubFetch({ [`GET ${remote.GUIDES_URL}`]: route });
    expect(await load()).toBeNull();
  });

  it(`gives null with ${REMOTE_DATA_ENV} off and makes no request`, async () => {
    vi.stubEnv(REMOTE_DATA_ENV, "0");
    const calls = stubFetch({});
    expect(await load()).toBeNull();
    expect(calls).toEqual([]);
  });
});

describe(`city_service_guide with ${REMOTE_DATA_ENV} off`, () => {
  const item = { cat: "Teste", title: "Agendamento sintético", what: "Texto.", url: "https://servicos.curitiba.pr.gov.br/x/9301", online: null };
  const CATALOG = buildCatalog({ source: "synthetic test data", captured: "2026-11-20", count: 1, items: [item] });
  beforeEach(() => vi.stubEnv(REMOTE_DATA_ENV, "0"));
  const note = /^Hand-written guide "agenda_online" unavailable/;

  it("a moved guide gives the generated guide of its one Carta service, by service or carta_id, with the notice", async () => {
    for (const r of [await cityServiceGuideResult("agenda_online", undefined, CATALOG, undefined), await cartaGuideResult(9301, undefined, CATALOG, undefined)]) {
      expect(r.ok && [r.payload.data.service, r.payload.data.generated?.carta_id, note.test(r.payload.note)]).toEqual(["carta", 9301, true]);
    }
  });

  it("with no Carta copy or with open_step a moved guide is an error; a risk guide stays whole, offline", async () => {
    for (const r of [await cityServiceGuideResult("agenda_online", undefined, null, undefined), await cityServiceGuideResult("agenda_online", 2, CATALOG, undefined)]) {
      expect(r.ok ? "" : r.message).toMatch(note);
      expect(r.ok ? "" : r.error).toBe("source_unavailable");
    }
    const step = await cityServiceGuideResult("agenda_online", 2, CATALOG, undefined);
    const urls = step.ok ? [] : (step.message.match(/https:\/\/[^\s;]+?(?=\.?(?:\s|$)|;)/g) ?? []);
    expect(urls).toContain(item.url);
    for (const u of urls) expect(allowedUrl(u)).toBe(u);
    const risk = await cityServiceGuideResult("mulher_violencia", undefined, null, undefined);
    expect(risk.ok && risk.payload.data.steps?.length).toBe(GUIDES.mulher_violencia.steps.length);
  });
});

describe(`city_service_guide tool with ${REMOTE_DATA_ENV} off and no data folder`, () => {
  beforeEach(() => void (vi.stubEnv(REMOTE_DATA_ENV, "0"), vi.stubEnv(DATA_DIR_ENV, undefined)));
  const call = async (args: Record<string, unknown>) =>
    errorOf(await (await connectClient()).callTool({ name: "city_service_guide", arguments: args })) as { error: string; message: string };

  it("a guide only in the file gives source_unavailable with the 156 phone and official links, never a dead end", async () => {
    for (const args of [{ service: "agenda_online" }, { service: "agenda_online", open_step: 2 }]) {
      const err = await call(args);
      expect(err.error).toBe("source_unavailable");
      expect(err.message).toMatch(/phone 156 \(24 hours/);
      expect(err.message).not.toMatch(/city_services_search/);
      const urls = err.message.match(/https:\/\/\S+?(?=[\s,;)]|\.?$|\. )/g) ?? [];
      expect(urls.length).toBeGreaterThan(0);
      for (const u of urls) expect(allowedUrl(u)).toBe(u);
    }
  });
});
