import { afterEach, describe, expect, it, vi } from "vitest";
import { renderGuides, sha256 } from "../scripts/build-guides.mjs";
import { buildCatalog } from "../src/tools/cityServicesSearch.js";
import { allowedUrl, cartaGuideResult, cityServiceGuideOutput, GUIDE_IDS } from "../src/tools/cityServiceGuide.js";
import { FIRST_STEP, GUIDES, type GuideDef } from "../src/tools/guideData.js";
import { parseGuidesFile } from "../src/tools/remoteGuides.js";

// A guide that is only in guides/guides.json (docs/adr/0019): no stub, title and routing from the file, reached by
// carta_id. The loader is replaced (no network): it serves a synthetic file through the real checks.
const loader = vi.hoisted(() => ({ load: async (): Promise<Record<string, GuideDef> | null> => null }));
vi.mock("../src/tools/remoteGuides.js", async (orig) => ({
  ...(await orig<typeof import("../src/tools/remoteGuides.js")>()),
  loadRemoteGuides: () => loader.load(),
}));

const clone = (g: object): GuideDef => JSON.parse(JSON.stringify(g)) as GuideDef;
const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const fileOnly = { ...clone(GUIDES.cadunico), title: "Guia só no arquivo, sintético", carta: [["remoto", "sintetico"], ["iptu"]] };
const file = (extra: Record<string, GuideDef> = {}): Record<string, GuideDef> => {
  const routed = (g: GuideDef) => ({ ...clone(GUIDES.cadunico), title: g.title, carta: g.carta, notFor: g.notFor, needs: g.needs });
  const guides = { ...Object.fromEntries(stubs.map((id) => [id, routed(GUIDES[id])])), so_arquivo: fileOnly, ...extra };
  const text = renderGuides(JSON.parse(JSON.stringify(guides)) as Record<string, unknown>);
  return parseGuidesFile(text, stubs, GUIDE_IDS, FIRST_STEP, allowedUrl, sha256(text))!;
};
const item = (id: number, title: string) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null });
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-11-20",
  count: 2,
  items: [item(9401, "Serviço remoto sintético"), item(9402, "IPTU sintético")],
});

afterEach(() => void (loader.load = async () => null));

describe("city_service_guide carta_id and a file-only guide", () => {
  it("is returned for a title its file routing matches, with that service's Carta links", async () => {
    expect(file()).not.toBeNull();
    loader.load = async () => file();
    const r = await cartaGuideResult(9401, undefined, CATALOG, undefined);
    expect(r.ok && [r.payload.data.service, r.payload.data.title, r.payload.data.generated, r.payload.data.carta.matches[0]?.official_url])
      .toEqual(["so_arquivo", fileOnly.title, undefined, "https://servicos.curitiba.pr.gov.br/x/9401"]);
    expect(r.ok && r.payload.data.steps?.length).toBe(fileOnly.steps.length);
    expect(r.ok && cityServiceGuideOutput.safeParse(r.payload).success).toBe(true);
  });

  it("with open_step asks consent naming that guide and the step's host", async () => {
    loader.load = async () => file();
    const asked: string[] = [];
    const r = await cartaGuideResult(9401, 6, CATALOG, { elicitUrl: async (message) => (asked.push(message), "accept") });
    expect(r.ok && [r.payload.data.service, r.payload.data.open_step?.result, r.payload.data.open_step?.url_host]).toEqual(["so_arquivo", "accepted", "www.gov.br"]);
    expect(asked).toEqual([expect.stringContaining(`guia "${fileOnly.title}", passo 6: abrir www.gov.br`)]);
  });

  it("names the guide actually served when the file flips between two open_step calls", async () => {
    const asked: string[] = [];
    const ctx = { elicitUrl: async (message: string) => (asked.push(message), "accept" as const) };
    loader.load = async () => file();
    const first = await cartaGuideResult(9401, 6, CATALOG, ctx);
    loader.load = async () => null;
    const second = await cartaGuideResult(9401, 2, CATALOG, ctx);
    expect([first.ok && first.payload.data.service, second.ok && second.payload.data.service]).toEqual(["so_arquivo", "carta"]);
    expect(asked[0]).toContain(`guia "${fileOnly.title}"`);
    expect(asked[1]).toContain("(serviço 9401), passo 2");
    expect(asked[1]).not.toContain(fileOnly.title);
  });

  it("serves the first file-only guide by sorted id when two route the same title", async () => {
    loader.load = async () => file({ a_primeiro: { ...fileOnly, title: "Primeiro por id" }, z_ultimo: { ...fileOnly, title: "Último por id" } });
    const r = await cartaGuideResult(9401, undefined, CATALOG, undefined);
    expect(r.ok && [r.payload.data.service, r.payload.data.title]).toEqual(["a_primeiro", "Primeiro por id"]);
  });

  it("gives the generated guide, with no notice, when the file is unavailable", async () => {
    const r = await cartaGuideResult(9401, undefined, CATALOG, undefined);
    expect(r.ok && [r.payload.data.service, r.payload.data.generated?.carta_id, /unavailable/.test(r.payload.note)]).toEqual(["carta", 9401, false]);
  });

  it("never takes a title a package guide routes, and the package guide does not wait on the file", async () => {
    loader.load = () => new Promise(() => {});
    const r = await cartaGuideResult(9402, undefined, CATALOG, undefined);
    expect(r.ok && r.payload.data.service).toBe("iptu");
  });
});
