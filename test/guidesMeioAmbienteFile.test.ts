import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GUIDES_PATH } from "../scripts/build-guides.mjs";
import { buildCatalog } from "../src/tools/cityServicesSearch.js";
import { allowedUrl, cartaGuideResult, GUIDE_IDS, handWrittenFor } from "../src/tools/cityServiceGuide.js";
import { FIRST_STEP, GUIDES, type GuideDef } from "../src/tools/guideData.js";
import { parseGuidesFile } from "../src/tools/remoteGuides.js";

const loader = vi.hoisted(() => ({ load: async (): Promise<Record<string, GuideDef> | null> => null }));
vi.mock("../src/tools/remoteGuides.js", async (orig) => ({
  ...(await orig<typeof import("../src/tools/remoteGuides.js")>()),
  loadRemoteGuides: () => loader.load(),
}));

const SMMA = "https://meioambiente.curitiba.pr.gov.br/conteudo/";
const COLETA = "https://coletalixo.curitiba.pr.gov.br/";
const LINKS = {
  descarte_lixo: [COLETA, `${COLETA}lixo-toxico`, `${COLETA}lixo-eletroeletronico`, `${SMMA}cambio-verde/277`, `${SMMA}sobre-a-limpeza-publica/276`],
  varricao_rocada: [`${SMMA}limpeza-publica-outros-servicos/280`, "https://156.curitiba.pr.gov.br/"],
  hortos_mudas: [`${SMMA}hortos-municipais-de-curitiba/1246`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9301, "Limpeza Pública", "descarte_lixo"],
  [9302, "Limpeza Pública sintética - Coleta", undefined],
  [9303, "Limpeza Pública - Varrição", "varricao_rocada"],
  [9304, "Limpeza Pública - Roçada", "varricao_rocada"],
  [9305, "Logradouros Público sintético - Manutenção", undefined],
  [9306, "Plantios Comunitários sintéticos de Árvores", "hortos_mudas"],
  [9307, "Meio Milhão de Árvores sintético", "hortos_mudas"],
  [9308, "Horto Municipal do Guabirotuba sintético - Educação Ambiental", "hortos_mudas"],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-10",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null })),
});
const guides = () => committed()!;
const steps = (id: Id) => guides()[id]!.steps;
const text = (id: Id) => [guides()[id]!.what, guides()[id]!.note ?? "", ...steps(id).flatMap((s) => [s.action, s.consent ?? ""])].join(" ");

afterEach(() => void (loader.load = async () => null));

describe("Meio Ambiente guides, second batch (waste, sweeping, seedlings), that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
    expect(handWrittenFor("Plantio sintético de Árvores em Vias Públicas")).toBe("arvore_rua");
  });

  it("each guide is served for its Carta titles, by id, and a neighbouring title keeps the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("each guide links exactly the pages it was written from, written 2026-12-10, at most 10 steps, consent on every typing step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|central156\.org\.br/);
    }
  });

  it("descarte_lixo: the address is typed on the official site only; no date, terminal or swap point; the stale 2020 table is named", () => {
    const t = text("descarte_lixo");
    expect(t).toMatch(/endereço no site oficial, não nesta conversa/);
    expect(t).not.toMatch(/\d{2}\/\d{2}\/20\d\d|Rua Tailândia|Rua Zonardy Ribas/);
    for (const re of [/Calendário 2020/, /óleos de origem animal e vegetal/, /4 litros de óleo usado valem 1 kg/, /do lado de fora do imóvel/]) expect(t).toMatch(re);
  });

  it("varricao_rocada never says whether a street is in the Plano; hortos_mudas gives the page's contacts and contacts no one", () => {
    expect(guides().varricao_rocada!.note).toMatch(/never say whether a street is in the Plano/);
    expect(text("varricao_rocada")).toMatch(/a página não lista as ruas do Plano/);
    expect(text("hortos_mudas")).toMatch(/\(41\) 3585-3171.*\(41\) 3221-2016.*não liga, não agenda e não manda mensagem/);
  });
});
