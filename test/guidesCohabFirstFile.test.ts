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
const COHAB = "https://cohab.curitiba.pr.gov.br/conteudo/";
const FAQ = `${COHAB}duvidas-frequentes/1869`;
const LINKS = {
  cohab_alvara_simplificado: [`${COHAB}projetos-gratuitos-para-construcao-e-ampliacao/1860`],
  cohab_segunda_via_boleto: [FAQ, `${COHAB}enderecos-de-atendimento/1868`],
  cohab_transferir_financiamento: [`${COHAB}transferencia/1862`, FAQ],
  cohab_escritura: [FAQ, `${COHAB}quitacao/1861`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];
const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9250, "Emitir Alvará Simplificado Sintético Para Moradia Popular", "cohab_alvara_simplificado"],
  [9251, "Alvará Sintético de Moradia Popular", "cohab_alvara_simplificado"],
  [9252, "Alvará Sintético de Reforma Simplificada", undefined],
  [9253, "2ª Via sintética do boleto para pagamento da prestação", "cohab_segunda_via_boleto"],
  [9254, "Boletos Sintéticos e Contratos", undefined],
  [9255, "Transferir sintético imóveis com financiamento ativo", "cohab_transferir_financiamento"],
  [9256, "Transferência sintética de proprietário de Alvará de Obra", undefined],
  [9257, "Escritura sintética definitiva do imóvel", "cohab_escritura"],
  [9258, "Solicitar orientação sintética sobre escritura ou registro de imóvel popular", "cohab_escritura"],
  [9259, "Solicitar Contrato sintético da Casa Própria", undefined],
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

describe("Cohab guides (alvará simplificado, 2ª via do boleto, transferência, escritura) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the reforma, boletos, proprietário de alvará and contrato titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its Cohab pages over https, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b/);
    }
  });

  it("the guides say what the Cohab pages say, and not more: other documents case by case, no fee, no promise, no eligibility verdict", () => {
    for (const re of [/até cinco salários mínimos/, /70,00 m²/, /lista só esses dois/, /caso a caso/, /prazo médio de 45 dias \(média, não promessa\)/, /Quem confirma se o caso se enquadra é a Cohab/, /não envia nada/, /não traz horário/, /CVCO/])
      expect(text("cohab_alvara_simplificado"), String(re)).toMatch(re);
    for (const re of [/CNR/, /seis algarismos/, /não pede nem digita/, /Para os financiamentos da Cohab/, /as agências não atendem por telefone/, /os horários diferem/, /dois comprovantes/])
      expect(text("cohab_segunda_via_boleto"), String(re)).toMatch(re);
    for (const re of [/Agenda Online/, /lista inicial, não a final/, /não pode ter outro imóvel quitado ou financiado/, /contrato de gaveta não tem valor/, /não informam valor/])
      expect(text("cohab_transferir_financiamento"), String(re)).toMatch(re);
    for (const re of [/matrícula do imóvel não pode ter ônus/, /Carta de Encaminhamento da Escritura/, /só é entregue depois da quitação total/, /antes de 31 de dezembro de 1987/, /não diz se a carta é necessária em outros casos/, /não listam documentos, valor nem prazo/])
      expect(text("cohab_escritura"), String(re)).toMatch(re);
    for (const id of IDS) expect(text(id), id).not.toMatch(/gratuit(a|o)s? (para|do) (você|cidadão)|você (tem direito|se enquadra|pode se inscrever)|sem custo/i);
  });
});
