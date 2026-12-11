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

const P = "https://procec.curitiba.pr.gov.br/Home/Index/";
const LINKS = {
  alerta_guia_amarela: [`${P}7599`],
  via_local_projeto: [`${P}7579`],
  arruamento_projeto: [`${P}7583`],
  termo_referencia_pgt: [`${P}7644`],
  sinalizacao_projeto_geometria: [`${P}7777`, `${P}7778`],
  sinalizacao_guia_rebaixada: [`${P}7412`],
  sinalizacao_vaga_condominio: [`${P}7413`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9701, "Alertas e Bloqueios sintéticos - Consulta Informativa do Lote", "alerta_guia_amarela"],
  [9702, "Aprovação sintética - Projeto de Via Local", "via_local_projeto"],
  [9703, "Protocolar projeto sintético de via local (geométrico e calçamento)", "via_local_projeto"],
  [9704, "Protocolar projeto sintético de arruamento (geométrico e calçamento)", "arruamento_projeto"],
  [9705, "Termo de referencia sintético para elaboração de estudo de tráfego para PGT", "termo_referencia_pgt"],
  [9706, "Solicitar análise sintética de projeto sinalização - com alteração da geometria", "sinalizacao_projeto_geometria"],
  [9707, "Solicitar análise sintética de projeto sinalização - sem alteração da geometria", "sinalizacao_projeto_geometria"],
  [9708, "Solicitar análise sintética de projeto de sinalização - adequação em guia rebaixada", "sinalizacao_guia_rebaixada"],
  [9709, "Protocolar análise sintética projeto de sinalização - retirada parcial de estacionamento em frente a condomínio", "sinalizacao_vaga_condominio"],
  [9710, "Aprovação sintética - Projeto Viário", undefined],
  [9711, "Diretriz de Arruamento sintética - Informações", undefined],
  [9712, "Cancelamento sintético ou alteração de diretriz de arruamento", undefined],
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

describe("Trânsito PROCEC guides (guia amarela, via local, arruamento, PGT, sinalização) that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each guide is served for its Carta titles, by id; Projeto Viário, Diretriz de Arruamento and the diretriz change keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("each guide links exactly its PROCEC subjects, written 2026-12-10, at most 10 steps, login before fill before send, consent on each", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      expect(at(id, /^Entrar no/), id).toBeLessThan(at(id, /^Preencher o pedido/));
      expect(at(id, /^Preencher o pedido/), id).toBeLessThan(at(id, /^Enviar o pedido/));
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(steps(id)[at(id, /^Entrar no/)]!.consent, id).toMatch(/não digita a senha/);
      expect(steps(id)[at(id, /^Enviar o pedido/)]!.consent, id).toMatch(/Só se o cidadão confirmar/);
    }
  });

  it("no guide gives a fee, a deadline, a phone or an e-mail: the subjects state none", () => {
    for (const id of IDS) {
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|\bprazo de \d|@|\(\d{2}\)|\b\d{4}[-\s]\d{4}\b|0800/);
      expect(steps(id).some((s) => /^Dúvidas|^Pagar|guia de pagamento/.test(s.action)), id).toBe(false);
    }
  });

  it("keeps the facts of each subject: laws and organs as written, the IPPUC document only on the geometry change, the procuração without a condition", () => {
    for (const id of ["via_local_projeto", "arruamento_projeto"] as const) {
      expect(text(id), id).toMatch(/Decreto Municipal 477\/2024/);
      expect(text(id), id).toMatch(/Secretaria Municipal do Meio Ambiente/);
      expect(steps(id)[at(id, /^Preencher o pedido/)]!.action, id).toMatch(/não lista documentos/);
    }
    expect(text("via_local_projeto")).toMatch(/Lei Municipal 15\.511\/2019/);
    const sinal = steps("sinalizacao_projeto_geometria")[at("sinalizacao_projeto_geometria", /^Preencher o pedido/)]!.action;
    expect(sinal).toMatch(/com alteração da geometria, os mesmos três e também o projeto geométrico\/calçamento e acessibilidade aprovados pelo IPPUC/);
    expect(sinal.match(/IPPUC/g)).toHaveLength(1);
    expect(steps("alerta_guia_amarela")[at("alerta_guia_amarela", /^Preencher o pedido/)]!.action).toMatch(/a procuração do proprietário autorizando a busca de informações\./);
    expect(steps("sinalizacao_vaga_condominio")[at("sinalizacao_vaga_condominio", /^Preencher o pedido/)]!.action).toMatch(/ata do condomínio/);
    expect(steps("sinalizacao_guia_rebaixada")[at("sinalizacao_guia_rebaixada", /^Preencher o pedido/)]!.action).toMatch(/solicitação da SMU/);
    expect(steps("termo_referencia_pgt")[at("termo_referencia_pgt", /^Preencher o pedido/)]!.action).toMatch(/RAP ou EIV/);
  });
});
