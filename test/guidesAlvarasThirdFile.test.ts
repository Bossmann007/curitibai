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
  certidao_iat: [`${P}6663`],
  ambulante_ponto: [6751, 6752, 6748, 6750].map((c) => `${P}${c}`),
  ambulante_pessoas: [6747, 7468, 6749].map((c) => `${P}${c}`),
  valet_tapume: [`${P}6667`, `${P}6665`],
  smsan_equipamentos: [`${P}7545`, `${P}7808`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9601, "Certidão Direcionada sintética ao IAT", "certidao_iat"],
  [9602, "Desistência sintética de ponto de comércio ambulante", "ambulante_ponto"],
  [9603, "Solicitar afastamento sintético do ponto vendedor ambulante", "ambulante_ponto"],
  [9604, "Transferência sintética de Local Ambulante", "ambulante_ponto"],
  [9605, "Troca sintética de Ponto Vendedor Ambulante", "ambulante_ponto"],
  [9606, "Solicitar inclusao sintética/troca de preposto", "ambulante_pessoas"],
  [9607, "Solicitar inclusão sintética / troca de autorizado provisório (ambulante)", "ambulante_pessoas"],
  [9608, "Transferência sintética de Autorização Vendedor Ambulante", "ambulante_pessoas"],
  [9609, "Licença sintética para Serviço de Valet", "valet_tapume"],
  [9610, "Licença sintética para Tapume, Instalações de Apoio à Obra e Estande de Vendas", "valet_tapume"],
  [9611, "Permissão de uso sintética - mercado/sacolão/feiras livres", "smsan_equipamentos"],
  [9612, "Solicitar uso sintético do espaço público", "smsan_equipamentos"],
  [9613, "Solicitar uso sintético do espaço público para evento", undefined],
  [9614, "Eventos e Uso sintético do Espaço Público", undefined],
  [9615, "Comércio Ambulante sintético", undefined],
  [9616, "Fiscalização sintética - Comércio Ambulante", undefined],
  [9617, "Apresentar defesa prévia sintética - equipamentos comerciais", undefined],
  [9618, "Apresentar recurso administrativo sintético 2ª instância - equipamentos comerciais", undefined],
  [9619, "Solicitar revogação sintética de permissão de uso - equipamentos comerciais", undefined],
  [9620, "Licença sintética - Arte Urbana", undefined],
  [9621, "Licença sintética para Food truck", undefined],
  [9622, "Consulta Prévia de Viabilidade sintética – CPV", undefined],
  [9623, "Débitos sintéticos de Profissionais Autônomos - Consulta", undefined],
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
const at = (id: Id, re: RegExp) => steps(id).findIndex((s) => re.test(s.action));
const fill = (id: Id) => steps(id)[at(id, /^Preencher o pedido/)]!.action;

afterEach(() => void (loader.load = async () => null));

describe("Alvarás e Licenças guides, third batch (certidão IAT, ambulante, valet e tapume, SMSAN) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each title is served by its guide, by id; the umbrella, Fiscalização, event, defence, appeal, revocation, arte urbana, food truck, CPV and debit titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("each guide links exactly its PROCEC subjects, written 2026-12-11, at most 10 steps, login before fill before send, consent on each", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      expect(at(id, /^Entrar no/), id).toBeLessThan(at(id, /^Preencher o pedido/));
      expect(at(id, /^Preencher o pedido/), id).toBeLessThan(at(id, /^Enviar o pedido/));
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(steps(id)[at(id, /^Entrar no/)]!.consent, id).toMatch(/não digita a senha/);
      expect(steps(id)[at(id, /^Enviar o pedido/)]!.consent, id).toMatch(/Só se o cidadão confirmar/);
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|\bprazo de \d/);
    }
  });

  it("names a fee only where the source does, and never an amount: the IAT certificate and valet cite their decrees, the others have no payment step", () => {
    for (const id of IDS) expect(steps(id).some((s) => /^Pagar/.test(s.action)), id).toBe(id === "certidao_iat" || id === "valet_tapume");
    expect(steps("certidao_iat")[at("certidao_iat", /^Pagar/)]!.action).toMatch(/Tabela X do Decreto 1725\/2020/);
    expect(steps("valet_tapume")[at("valet_tapume", /^Pagar/)]!.action).toMatch(/Decreto 2116\/2021/);
    expect(text("valet_tapume")).toMatch(/não cita taxa/);
  });

  it("matches the IAT and valet-tapume titles by name and the ambulante and SMSAN ones by their Carta codes", () => {
    for (const id of ["certidao_iat", "valet_tapume"] as const) expect(guides()[id]!.note, id).toMatch(/Matched by name/);
    for (const id of ["ambulante_ponto", "ambulante_pessoas", "smsan_equipamentos"] as const) expect(guides()[id]!.note, id).not.toMatch(/Matched by name/);
    expect(guides().smsan_equipamentos!.notFor).toEqual(["evento", "eventos"]);
  });

  it("keeps the facts of each subject: the IAT contact, the ambulante limits and the SMSAN pointers, the valet and tapume documents", () => {
    for (const re of [/IAT, antigo IAP/, /alvará de funcionamento/, /indicação fiscal/]) expect(text("certidao_iat"), String(re)).toMatch(re);
    expect(steps("certidao_iat").at(-1)!.action).toMatch(/protocolouus@curitiba\.pr\.gov\.br/);
    for (const re of [/CPCA/, /atestado médico, viagem, férias/, /ciência por escrito e assinada/, /comercioambulante@curitiba\.pr\.gov\.br/]) expect(text("ambulante_ponto"), String(re)).toMatch(re);
    for (const re of [/60 anos ou mais, com 12 meses/, /6407\/1983/, /certidão de óbito/, /Manipulação de Alimentos/, /3250-7741/, /3350-3800/, /bebidas alcoólicas/]) expect(text("ambulante_pessoas"), String(re)).toMatch(re);
    for (const re of [/30 dias de antecedência/, /uma para cada endereço/, /1279\/2015/, /firma reconhecida/, /Portaria nº 11\/2020/, /calcadas@curitiba\.pr\.gov\.br/, /Agenda Online/]) expect(text("valet_tapume"), String(re)).toMatch(re);
    expect(fill("smsan_equipamentos")).toMatch(/não lista documentos/);
    for (const re of [/729\/2024/, /preço público/, /Defesa prévia, recurso e revogação/]) expect(text("smsan_equipamentos"), String(re)).toMatch(re);
  });
});
