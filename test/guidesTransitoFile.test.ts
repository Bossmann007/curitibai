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

const D = "https://www.detran.pr.gov.br/";
const LINKS = {
  alerta_autuacao_pj: [`${D}servicos/Infracoes/Adesoes-e-convenios/Solicitar-Adesao-ao-Servico-Alerta-de-Autuacao-lqNJ9nox`],
  extrato_debitos_veiculo: [`${D}servico/extratodebito`],
  pontuacao_cnh: [`${D}servicos/consultar-a-pontuacao-da-cnh/`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9501, "Multa - Alerta de Autuação sintético para Pessoa Jurídica", "alerta_autuacao_pj"],
  [9502, "Extrato sintético de débitos de multa do veículo", "extrato_debitos_veiculo"],
  [9503, "Multa - Consulta Pontuação sintética na Carteira Nacional de Motorista", "pontuacao_cnh"],
  [9504, "Multa - Consulta sintética de Andamento de Processos", undefined],
  [9505, "Emissão sintética de Boletos de multa de trânsito", undefined],
  [9506, "Extrato sintético de pontuação da carteira", undefined],
  [9507, "Alerta sintético de Defesa Civil", undefined],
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
const at = (id: Id, re: RegExp) => steps(id).findIndex((s) => re.test(s.action));

afterEach(() => void (loader.load = async () => null));

describe("Trânsito guides (Alerta de Autuação, extrato de débitos, pontuação da CNH) that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each guide is served for its Carta title, by id; a sibling Carta title keeps the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("each guide links exactly its Detran-PR page over https, is checked 2026-12-10, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Clicar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|Tarumã|Capão da Imbuia/);
    }
  });

  it("the Alerta guide keeps what the page says: legal entity only, informative, 30 days, free, the central's phone; login before fill before send", () => {
    const t = text("alerta_autuacao_pj");
    for (const re of [/pessoa jurídica proprietária/, /não substitui as notificações/, /até 30 dias/, /gratuito/, /0800-6437373/, /Central de Segurança do Estado do Paraná/, /não\s+cita a Prefeitura de Curitiba/]) {
      expect(t, String(re)).toMatch(re);
    }
    expect(at("alerta_autuacao_pj", /^Clicar em/)).toBeLessThan(at("alerta_autuacao_pj", /^Preencher o requerimento/));
    expect(at("alerta_autuacao_pj", /^Preencher o requerimento/)).toBeLessThan(at("alerta_autuacao_pj", /^Enviar o pedido/));
    expect(steps("alerta_autuacao_pj")[at("alerta_autuacao_pj", /^Clicar em/)]!.consent).toMatch(/não digita a senha/);
    expect(steps("alerta_autuacao_pj")[at("alerta_autuacao_pj", /^Enviar o pedido/)]!.consent).toMatch(/Só se o cidadão confirmar/);
  });

  it("the extrato and pontuação guides state only what the opened page showed, and never ask for the Renavam, a code or a password in the chat", () => {
    expect(text("extrato_debitos_veiculo")).toMatch(/Renavam[\s\S]*imagem de controle/);
    expect(steps("extrato_debitos_veiculo")[at("extrato_debitos_veiculo", /^Digitar no site/)]!.consent).toMatch(/não digita nem recebe/);
    expect(text("extrato_debitos_veiculo")).toMatch(/não foi visto/);
    expect(text("pontuacao_cnh")).toMatch(/Não é o login e-Cidadão/);
    expect(steps("pontuacao_cnh")[at("pontuacao_cnh", /^Entrar na Central/)]!.consent).toMatch(/não digita a senha/);
    expect(text("pontuacao_cnh")).toMatch(/parou na tela de login/);
  });
});
