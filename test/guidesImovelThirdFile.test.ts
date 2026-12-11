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

const SMU = "https://urbanismo.curitiba.pr.gov.br/Conteudo/manuais-e-modelos-uce/353";
const MID = "https://mid.curitiba.pr.gov.br/";
const PROCEC = "https://procec.curitiba.pr.gov.br/Home/Index/";
const LINKS = {
  cvco_demolicao: [SMU, `${MID}2021/00320285.pdf`],
  alvara_obra_projeto: [SMU, `${MID}2020/00304555.pdf`],
  evento_grande_porte: [`${PROCEC}7340`],
  evento_esportivo_area_publica: [`${PROCEC}7343`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9130, "Certificado sintético de Vistoria Conclusão Obras - CVCO", "cvco_demolicao"],
  [9131, "Certidão sintética de Demolição", "cvco_demolicao"],
  [9132, "Retificação sintética de Certidão de Demolição", undefined],
  [9133, "Alvará de Obra sintético - Emissão Eletrônica", "alvara_obra_projeto"],
  [9134, "Certidão de Aprovação de Projeto sintética - Emissão Eletrônica", "alvara_obra_projeto"],
  [9135, "Segunda via sintética de Alvará de Obra - Emissão Eletrônica", undefined],
  [9136, "Solicitar sintético alvará para evento de grande porte em área pública", "evento_grande_porte"],
  [9137, "Evento esportivo sintético em área pública", "evento_esportivo_area_publica"],
  [9138, "Evento sintético em área pública", undefined],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-11",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null })),
});
const guides = () => committed()!;
const steps = (id: Id) => guides()[id]!.steps;
const text = (id: Id) => [guides()[id]!.what, guides()[id]!.note ?? "", ...steps(id).flatMap((s) => [s.action, s.consent ?? ""])].join(" ");

afterEach(() => void (loader.load = async () => null));

describe("Imóvel e Construção guides (CVCO e demolição, alvará de obra, eventos em área pública) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the retificação, segunda via and plain event titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its pages over https, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|\bprazo de \d/);
    }
  });

  it("the guides say what their sources say, and that the Serviço Digital and the Carta text were not read", () => {
    for (const re of [/3ª edição, julho de 2021/, /ICP-Brasil/, /ISS da mão de obra/, /Sanepar/, /reforma simplificada/, /resíduos/, /taxa adicional/, /indeferimento/, /Disallow: \//]) expect(text("cvco_demolicao"), String(re)).toMatch(re);
    for (const re of [/setembro de 2020/, /CPF/, /90 dias/, /escritura pública/, /contrato particular/, /não permite começar a obra/, /Meu Painel/, /Disallow: \//]) expect(text("alvara_obra_projeto"), String(re)).toMatch(re);
    for (const re of [/45 dias/, /3\.999/, /DEMAFE/, /ICP-Brasil/, /eventosmu@curitiba\.pr\.gov\.br/, /não tem taxa de análise/]) expect(text("evento_grande_porte"), String(re)).toMatch(re);
    for (const re of [/30 a 60 dias/, /3\.999/, /DEMAFE/, /percurso de corrida/, /eventosmu@curitiba\.pr\.gov\.br/, /Não tem taxa de análise/]) expect(text("evento_esportivo_area_publica"), String(re)).toMatch(re);
  });
});
