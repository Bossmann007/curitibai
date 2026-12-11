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
const MID = "https://mid.curitiba.pr.gov.br/";
const LINKS = {
  aes_evento_sonoro: [`${SMMA}protocolo-de-licenciamento-ambiental/2043`, `${MID}2026/00464285.docx`],
  pesquisa_unidade_conservacao: [`${MID}2023/00376954.docx`, `${SMMA}contatos/380`],
  pgrcc_rgrcc: [`${SMMA}protocolo-de-licenciamento-ambiental/2043`, `${MID}2026/00463670.docx`, `${MID}2026/00463671.docx`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9110, "Licenciamento Ambiental sintético – Evento com uso de Equipamento Sonoro - AES", "aes_evento_sonoro"],
  [9111, "Autorização Ambiental sintética – Evento SEM uso de equipamento sonoro em imóvel particular", undefined],
  [9112, "PGRCC sintético - Plano de Gerenciamento de Resíduos da Construção Civil / obras de construção", "pgrcc_rgrcc"],
  [9113, "PGRCC sintético - Gerenciamento Resíduos Construção Civil", undefined],
  [9114, "RGRCC sintético - Relatório de Gerenciamento de Resíduos da Construção Civil / obras de demolição", "pgrcc_rgrcc"],
  [9115, "Solicitar sintético Autorização para Pesquisa em Unidade de Conservação", "pesquisa_unidade_conservacao"],
  [9116, "Declaração sintética de Nada Consta de Débitos", undefined],
  [9117, "Solicitação sintética de Declaração de Nada Consta", "licenciamento_administrativo"],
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

describe("Meio Ambiente guides (AES, PGRCC e RGRCC, pesquisa em unidade de conservação) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the SEM equipamento, generic PGRCC and Nada Consta de Débitos titles keep the generated guide, the real Nada Consta title its guide", async () => {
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
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|@curitiba|\bprazo de \d/);
    }
  });

  it("the guides say what their documents say, and that SIMA and the Carta text were not read", () => {
    for (const re of [/Memorial Descritivo/, /CPV/, /trio elétrico/, /Boca Maldita/, /CAGE/, /45 dias/, /robots\.txt disallows/]) expect(text("aes_evento_sonoro"), String(re)).toMatch(re);
    for (const re of [/906\/2022/, /280\/2020/, /SINIR/, /01\/01\/2021/, /CVCO|Certificado de Vistoria/, /ART/, /Execução de Demolição/, /Parcial de Obras/, /Certidão de Demolição/, /robots\.txt disallows/]) expect(text("pgrcc_rgrcc"), String(re)).toMatch(re);
    for (const re of [/26\/11\/2021/, /presencial/, /PDF\/A/, /IBAMA, ICMBio ou CNPq/, /13\.726\/2018/, /3350-8033/]) expect(text("pesquisa_unidade_conservacao"), String(re)).toMatch(re);
  });
});
