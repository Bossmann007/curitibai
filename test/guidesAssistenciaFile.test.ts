import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GUIDES_PATH } from "../scripts/build-guides.mjs";
import { buildCatalog } from "../src/tools/cityServicesSearch.js";
import { allowedUrl, cartaGuideResult, FIRST_STEP, GUIDE_IDS, GUIDES, handWrittenFor, type GuideDef } from "../src/tools/cityServiceGuide.js";
import { parseGuidesFile } from "../src/tools/remoteGuides.js";

// Three Assistência Social guides that live only in guides/guides.json (docs/adr/0019, "File-only guides"): the real
// committed file goes through the real loader checks; only the network read is replaced.
const loader = vi.hoisted(() => ({ load: async (): Promise<Record<string, GuideDef> | null> => null }));
vi.mock("../src/tools/remoteGuides.js", async (orig) => ({
  ...(await orig<typeof import("../src/tools/remoteGuides.js")>()),
  loadRemoteGuides: () => loader.load(),
}));

const IDS = ["gas_do_povo", "tarifa_social", "doacao_fundos"] as const;
const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const item = (id: number, title: string) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null });
const TITLES: [number, string, string | undefined][] = [
  [9501, "Gás sintético do Povo", "gas_do_povo"],
  [9502, "Tarifa Social sintética de Energia Elétrica", "tarifa_social"],
  [9503, "Doação sintética IR Devido - Crianças e Adolescentes", "doacao_fundos"],
  [9504, "Doação sintética IR Devido - Pessoas Idosas", "doacao_fundos"],
  [9505, "Tarifa sintética Zero a Caminho do Emprego", undefined],
  [9506, "Doação sintética ao Banco de Alimentos", undefined],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-10",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => item(id, title)),
});
const links = (g: GuideDef) => g.steps.flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));

afterEach(() => void (loader.load = async () => null));

describe("Assistência Social guides that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks and the package holds nothing for these guides", () => {
    const guides = committed();
    expect(guides).not.toBeNull();
    for (const id of IDS) {
      expect(Object.keys(guides ?? {}), id).toContain(id);
      expect(GUIDE_IDS as readonly string[], id).not.toContain(id);
    }
  });

  it("each guide is served for its Carta titles, by id, and a neighbouring title keeps the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("package routing does not claim these titles, so the file guide is the one tried", () => {
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("with the file unavailable the generated guide answers and says nothing about a missing guide", async () => {
    const r = await cartaGuideResult(9501, undefined, CATALOG, undefined);
    expect(r.ok && [r.payload.data.service, /unavailable/.test(r.payload.note)]).toEqual(["carta", false]);
  });

  it("links exactly the official page each guide was written from, written 2026-12-10, at most 10 steps", () => {
    const guides = committed()!;
    expect(links(guides.gas_do_povo!)).toEqual(["https://www.gov.br/mds/pt-br/acoes-e-programas/gas-do-povo/gas-do-povo"]);
    expect(links(guides.tarifa_social!)).toEqual(["https://www.gov.br/aneel/pt-br/assuntos/tarifas/tarifa-social"]);
    expect(links(guides.doacao_fundos!)).toEqual(["https://desenvolvimentohumano.curitiba.pr.gov.br/conteudo/doacoes-aos-fundos-municipais/1679"]);
    for (const id of IDS) {
      expect(guides[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(guides[id]!.steps.length, id).toBeLessThanOrEqual(10);
      expect(links(guides[id]!).filter((u) => /servicos(-fas)?\.curitiba\.pr\.gov\.br|gasdopovo/.test(u)), id).toEqual([]);
    }
  });

  it("promises no benefit, gives no kWh figure, names no staff and sends a family without the Cadastro Único to its guide", () => {
    const guides = committed()!;
    const text = (id: (typeof IDS)[number]) => [guides[id]!.what, ...guides[id]!.steps.map((s) => s.action)].join(" ");
    for (const id of ["gas_do_povo", "tarifa_social"] as const) {
      expect(guides[id]!.what, id).toMatch(/não diz se a família tem direito/);
      expect(text(id), id).toMatch(/service "cadunico"/);
    }
    expect(text("tarifa_social")).not.toMatch(/kWh/);
    expect(text("doacao_fundos")).not.toMatch(/Leodil|João/);
  });
});
