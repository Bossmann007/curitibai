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

const SAUDE_JA = "https://saudeja.curitiba.pr.gov.br/";
const SMS = "https://saude.curitiba.pr.gov.br/conteudo/";
const LINKS = {
  especialidades: [`${SAUDE_JA}duvidas-frequentes`, SAUDE_JA],
  dengue: [`${SMS}dengue/1434`, "https://156.curitiba.pr.gov.br/"],
  medicamentos: [`${SMS}farmacia-curitibana/1051`, "https://mid.curitiba.pr.gov.br/2026/00464587.pdf"],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9301, "Exames e Consultas Especializadas sintéticos", "especialidades"],
  [9302, "Especialidades e Regulação sintéticas", "especialidades"],
  [9303, "Denunciar Foco de Dengue sintético", "dengue"],
  [9304, "Combate à Dengue sintético", "dengue"],
  [9305, "Fiscalização sintética de Dengue", undefined],
  [9306, "Medicamentos sintéticos", "medicamentos"],
  [9307, "Medicamentos controlados sintéticos", undefined],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-10",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null })),
});
const guides = () => committed()!;
const steps = (id: Id) => guides()[id]!.steps;
const links = (id: Id) => steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
const text = (id: Id) => [guides()[id]!.what, ...steps(id).map((s) => s.action)].join(" ");

afterEach(() => void (loader.load = async () => null));

describe("Saúde guides that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks and the package holds nothing for these guides", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) {
      expect(Object.keys(guides()), id).toContain(id);
      expect(GUIDE_IDS as readonly string[], id).not.toContain(id);
    }
  });

  it("each guide is served for its Carta titles, by id (the package routes none), and a neighbouring title keeps the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      expect(handWrittenFor(title), title).toBeUndefined();
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("each guide links exactly the official pages it was written from, written 2026-12-10, not medical advice, at most 10 steps", () => {
    for (const id of IDS) {
      expect(links(id), id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(guides()[id]!.fromDocument?.licenseNote, id).toMatch(/not medical advice\. The Carta page of each service \(servicos\.curitiba\.pr\.gov\.br\) was not read/);
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
    }
  });

  it("asks no medicine, exam, specialty or disease, promises no date, and the 156 text stays with the citizen", () => {
    expect(text("medicamentos")).toMatch(/Não pergunte nesta conversa qual é o remédio nem a doença/);
    expect(text("especialidades")).toMatch(/não pergunte nesta conversa qual é o exame, a especialidade nem a doença/);
    for (const id of IDS) expect(text(id), id).toMatch(/Não (?:há promessa de data|prometa)|não precisa ser impressa/);
    expect(steps("dengue").find((s) => s.types?.includes("descrição do pedido"))?.action).toMatch(/Não peça para ver nem revisar o texto/);
  });
});
