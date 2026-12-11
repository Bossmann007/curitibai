import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GUIDES_PATH } from "../scripts/build-guides.mjs";
import { buildCatalog } from "../src/tools/cityServicesSearch.js";
import { allowedUrl, cartaGuideResult, FIRST_STEP, GUIDE_IDS, GUIDES, handWrittenFor, type GuideDef } from "../src/tools/guideTool.js";
import { parseGuidesFile } from "../src/tools/remoteGuides.js";

const loader = vi.hoisted(() => ({ load: async (): Promise<Record<string, GuideDef> | null> => null }));
vi.mock("../src/tools/remoteGuides.js", async (orig) => ({
  ...(await orig<typeof import("../src/tools/remoteGuides.js")>()),
  loadRemoteGuides: () => loader.load(),
}));

const SMMA = "https://meioambiente.curitiba.pr.gov.br/conteudo/";
const procec = (...codes: number[]) => codes.map((c) => `https://procec.curitiba.pr.gov.br/Home/Index/${c}`);
const LINKS = {
  consulta_corte_arvore: [
    `${SMMA}resultado-das-solicitacoes-de-cortes-de-arvores/271`,
    "https://sima.curitiba.pr.gov.br/CorteArvore/Pesquisar",
    `${SMMA}veracidade-de-documentos-emitidos/272`,
  ],
  licenciamento_administrativo: procec(7091, 7090, 7118),
  recurso_infracao_ambiental: procec(7087),
  mhnci_colecoes: procec(7417, 7415, 7416),
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9100, "Árvore sintética - Consulta a Poda e Corte Autorizados", "consulta_corte_arvore"],
  [9101, "Solicitação sintética de Segunda Via de Parecer Técnico ou de Licença Ambiental", "licenciamento_administrativo"],
  [9102, "Solicitação sintética de Declaração de Nada Consta", "licenciamento_administrativo"],
  [9103, "Solicitação sintética de Ressarcimento de Taxa Ambiental", "licenciamento_administrativo"],
  [9104, "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental", "recurso_infracao_ambiental"],
  [9105, "Solicitar sintético Consulta ao Material Zoológico - MHNCI", "mhnci_colecoes"],
  [9106, "Solicitar Carta de Aceite sintética para Depósito de Material Biológico - MHNCI", "mhnci_colecoes"],
  [9107, "Solicitar Depósito sintético de Material Científico - MHNCI", "mhnci_colecoes"],
  [9108, "Solicitação sintética de Recurso Administrativo em 1ª Instancia de Auto de Infração Ambiental", undefined],
  [9109, "Fiscalização Ambiental sintética - Recursos Administrativos", undefined],
  [9110, "Apresentar sintético recurso administrativo 2ª instância - equipamentos comerciais", undefined],
  [9111, "Solicitação sintética de Levantamento de Embargo Ambiental", "notificacao_ambiental"],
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

describe("Meio Ambiente guides (corte de árvores, serviços administrativos, recurso de 2ª instância, MHNCI) that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title, guide] of TITLES.filter((t) => !IDS.includes(t[2] as Id))) expect(handWrittenFor(title) !== undefined, title).toBe(guide !== undefined);
    for (const [, title, guide] of TITLES.filter((t) => IDS.includes(t[2] as Id))) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the 1ª instância, Fiscalização and equipamentos titles keep the generated guide, the embargo title its package guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its pages over https, is checked 2026-12-10, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|@curitiba|\bprazo de \d/);
    }
  });

  it("the consulta guide says what the SMMA page says and that the Carta link and the SIMA were not read", () => {
    const t = text("consulta_corte_arvore");
    for (const re of [/15\.376\/2019/, /ano e mês/, /indeferidos/, /QR Code/, /answered 403/, /robots\.txt disallows/, /não faz a pesquisa/]) expect(t, String(re)).toMatch(re);
  });

  it("the PROCEC guides keep the documents their subjects list; the 2ª instância and MHNCI guides state their conditions", () => {
    expect(text("licenciamento_administrativo")).toMatch(/matrícula do imóvel[\s\S]*comprovante do recolhimento correto[\s\S]*a ser ressarcido/);
    expect(text("licenciamento_administrativo")).toMatch(/Matched by name/);
    expect(text("recurso_infracao_ambiental")).toMatch(/protocolo do recurso em 1ª instância[\s\S]*Auto de Infração Ambiental/);
    expect(text("recurso_infracao_ambiental")).toMatch(/Lei Municipal\s+15\.852\/2021/);
    expect(text("mhnci_colecoes")).toMatch(/validade de dois anos[\s\S]*presencial|presencial[\s\S]*validade de dois anos/);
    expect(text("mhnci_colecoes")).not.toMatch(/Matched by name/);
  });
});
