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

const PROCEC = "https://procec.curitiba.pr.gov.br/Home/Index/";
const LINKS = {
  mase_inteiro_teor: [`${PROCEC}7558`],
  mase_restituicao: [`${PROCEC}7507`],
  mase_sugestao: [`${PROCEC}7373`],
  mase_recurso_2a: [`${PROCEC}7560`],
  mase_alteracao_contrato: [`${PROCEC}7315`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9260, "Solicitar Certidão sintética de Inteiro Teor - cópia de documento - MASE", "mase_inteiro_teor"],
  [9261, "Certidão sintética de inteiro teor - Serviço funerário", undefined],
  [9262, "Solicitar restituição sintética de valores - mase", "mase_restituicao"],
  [9263, "Restituição sintética de Valores", undefined],
  [9264, "Sugestão sintética de usuários", "mase_sugestao"],
  [9265, "Sugestões sintéticas relacionadas ao Serviço Funerário", undefined],
  [9266, "Apresentar recurso sintético 2ª instância de auto de infração - MASE", "mase_recurso_2a"],
  [9267, "Solicitação sintética de Recurso Administrativo em 1ª Instancia de Auto de Infração Ambiental", undefined],
  [9268, "Solicitar alteração sintética do contrato social de concessionária", "mase_alteracao_contrato"],
  [9269, "Multa sintética - Restituição de Valores", undefined],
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

describe("Serviços Funerários guides (MASE, in the PROCEC) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each MASE title is served by its guide; the generic funeral, restituição and recurso titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its PROCEC subject, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|\bCPF\b.*nesta conversa|\bNIS\b|\d{4}-\d{4}|[\w.]+@[\w.]+|obituarios|www\.curitiba|servicos\.curitiba/);
    }
  });

  it("the guides state no fee and no deadline beyond the one the recurso page gives, dated and with its condition", () => {
    for (const id of IDS.filter((x) => x !== "mase_recurso_2a")) expect(text(id), id).not.toMatch(/dias úteis|\bprazo de \d|não possui custo|sem custo|gratuit/);
    const recurso = text("mase_recurso_2a");
    for (const re of [/5 \(cinco\) dias úteis/, /"atualmente"/, /2026-12-11/, /notificação do indeferimento da impugnação de primeira instância/, /Lei 10595\/2002/, /O custo não é dado aqui/]) expect(recurso, String(re)).toMatch(re);
    expect(recurso).not.toMatch(/não possui custo|sem custo|gratuit/);
  });

  it("the guides keep the conditions their PROCEC subjects state", () => {
    for (const re of [/Leis nacionais 12\.527\/2011 e 13\.709\/2018/, /Decretos Municipais 1135\/2012 e 1111\/2004/, /Lei 10741\/2003/, /pode incidir taxa/, /o valor não foi lido aqui/, /ou do contrato social/, /procurador/]) expect(text("mase_inteiro_teor"), String(re)).toMatch(re);
    for (const re of [/em duplicidade/, /guia de recolhimento \(se for o caso\)/, /Se for pessoa física: identificação/, /não corresponde ao serviço solicitado/, /mesma titularidade/, /conta de terceiros só é aceita com procuração específica/, /empenho sai no nome indicado nela/, /só a parte que mostra banco, agência e conta corrente/, /outro título da Carta linka o mesmo assunto, mas fala de multas de trânsito/]) expect(text("mase_restituicao"), String(re)).toMatch(re);
    for (const re of [/elogio, sugestão, reclamação e denúncia/, /seguro de vida e plano funerário/, /a denúncia pode ser anônima/, /não explica como isso funciona dentro do PROCEC/, /serviço que não foi prestado/]) expect(text("mase_sugestao"), String(re)).toMatch(re);
    for (const re of [/não precisa ser assinado por advogado/, /multa pecuniária, o comprovante de recolhimento/, /art\. 15 da Lei Municipal 10595\/2002/, /\(obrigatório\)/, /Decreto Municipal 699\/2009/]) expect(text("mase_recurso_2a"), String(re)).toMatch(re);
    for (const re of [/anuência prévia/, /cassação do instrumento de outorga/, /minuta do novo contrato social/, /quadro societário/, /outra empresa funerária/, /concorrência pública 018\/2008/, /não lidos aqui/]) expect(text("mase_alteracao_contrato"), String(re)).toMatch(re);
  });
});
