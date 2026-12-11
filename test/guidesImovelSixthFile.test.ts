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

const LINKS = {
  cancelamento_parcelamento_solo: ["https://procec.curitiba.pr.gov.br/Home/Index/6993"],
  pavimentacao_projetos_vistorias: ["https://obras.curitiba.pr.gov.br/conteudo/pavimentacao-projetos-e-vistoria/196", "https://mid.curitiba.pr.gov.br/2019/00274129.pdf"],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9240, "Cancelamento sintético de Projeto Aprovado", "cancelamento_parcelamento_solo"],
  [9241, "Cancelamento sintético de Projeto Aprovado de Alvará de Obra", undefined],
  [9242, "Pranchas sintéticas de Projeto Aprovado - Retificação", undefined],
  [9243, "Cancelamento sintético de alvará de obra ou demolição", undefined],
  [9244, "Pavimentação sintética - Projetos e Vistorias", "pavimentacao_projetos_vistorias"],
  [9245, "Pavimentação sintética - Buraco na rua", undefined],
  [9246, "Vistoria sintética de pavimentação", undefined],
  [9247, "Alvará sintético de Projeto Aprovado por Certidão", undefined],
  [9248, "Cancelamento sintético de Projeto Aprovado de Demolição", undefined],
  [9249, "Cancelamento sintético de Pranchas de Projeto Aprovado", undefined],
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
const PHONE = /(?:\(\d{2}\) )?\d{4}-\d{4}/g;
afterEach(() => void (loader.load = async () => null));

describe("Imóvel e Construção guides (cancelamento de projeto de parcelamento, pavimentação) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; alvará, prancha, buraco and vistoria titles keep the generated guide", async () => {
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
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/gratuit|sem custo/i);
    }
  });

  it("the cancelamento guide keeps every condition the PROCEC subject states and no fee, deadline or document it does not", () => {
    for (const re of [
      /unificação e\/ou subdivisão/, /ainda não foi levado ao Registro de Imóveis/, /proprietário registrado na matrícula ou o procurador/,
      /novas indicações fiscais/, /suplementação de IPTU/, /quitação total dos débitos municipais do imóvel relativos ao ano vigente/,
      /mais de um proprietário/, /não lista outros documentos/, /pede depois do login não foi visto aqui/, /30 dias depois da publicação do parecer/, /só se admite uma complementação/,
      /novo recolhimento de taxa/, /não diz o valor da taxa/, /item 10 of the subject/,
    ]) expect(text("cancelamento_parcelamento_solo"), String(re)).toMatch(re);
    expect(text("cancelamento_parcelamento_solo")).not.toMatch(/R\$|\breais\b|dias úteis/);
    expect(text("cancelamento_parcelamento_solo").match(PHONE)).toBeNull();
    expect(text("cancelamento_parcelamento_solo").match(/[\w.]+@[\w.]+/g)).toBeNull();
  });

  it("the pavimentação guide gives the page's protocol data and the 2019 procedure's rules, dated, with the guarantee figures as no fee", () => {
    const t = text("pavimentacao_projetos_vistorias");
    for (const re of [
      /Rua Emílio de Menezes, 450/, /das 9h às 12h e das 14h às 17h/, /R\$ 8,5 milhões por km/, /R\$ 14,5 milhões por km/, /não diz a quem nem em que casos isso se aplica/,
      /junho de 2019/, /anterior ao Decreto 255\/2026/, /até 30 dias/, /pelo menos 15 dias/, /SEPLAD/, /90 dias depois/, /Termo de Responsabilidade/,
      /só a doação da área da rua/, /sem essa ressalva/, /consultar a SMOP por escrito/, /não diz se há protocolo online nem taxa de análise/,
    ]) expect(t, String(re)).toMatch(re);
    expect(t.match(PHONE)).toEqual(["(41) 3350-9666", "(41) 3350-9667"]);
    expect(t).not.toContain("3350-9704");
    expect(t.match(/[\w.]+@[\w.]+/g)).toBeNull();
  });
});
