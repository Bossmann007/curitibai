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

const SMS = "https://saude.curitiba.pr.gov.br/conteudo/";
const PROCEC = "https://procec.curitiba.pr.gov.br/";
const LINKS = {
  licenca_sanitaria: [`${SMS}licenca-sanitaria-digital/1496`, "https://mid.curitiba.pr.gov.br/2026/00463500.pdf"],
  taxas_visa: [`${PROCEC}Home/Index/7664`, `${PROCEC}Home/Index/7088`],
  rt_farmacia: [7617, 7618, 7629, 7630].map((c) => `${PROCEC}Home/Index/${c}`),
  receituarios: [`${SMS}orientacao-para-solicitacao-de-receituarios-e-portarias/2731`, `${SMS}modelos-de-notificacoes-de-receitas-e-termos-pertinentes/1511`, PROCEC],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9340, "Licenciamento Sanitário sintético", "licenca_sanitaria"],
  [9341, "Dispensa sintética de Licenciamento Sanitário - Isentos", undefined],
  [9342, "Dispensa sintética de Licenciamento Sanitário para Equipamento Público", undefined],
  [9343, "Licença Sanitária sintética para Food Truck", undefined],
  [9344, "Isenção sintética de Taxa de Vigilância Sanitária para Prestadores de Serviços ao SUS", "taxas_visa"],
  [9345, "Restituição sintética de Taxas Vigilância Sanitária", "taxas_visa"],
  [9346, "Ingresso e Baixa sintéticos de Responsável Técnico", "rt_farmacia"],
  [9347, "Baixa sintética de RT - Farmácia Hospitalar", "rt_farmacia"],
  [9348, "Protocolar Requerimento sintético de Notificação de Receita b2 - Pessoa Jurídica", "receituarios"],
  [9349, "Vigilância Sanitária sintética - Receituários Controlados", "receituarios"],
  [9350, "Balancetes sintéticos de Medicamentos Controlados", undefined],
  [9351, "Registro sintético de Livro de Medicamentos Controlados", undefined],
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

describe("Saúde guides, third batch (licença sanitária, taxa VISA, RT de farmácia, receituários) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the public-body and Isentos dispensations, food truck and controlled-medicine book titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its sources over https, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Preencher|Confirmar|Emitir|Escolher)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
    }
  });

  it("names no emergency channel, gives no fee amount, asks no patient data and promises no date", () => {
    for (const id of IDS) {
      expect(text(id), id).not.toMatch(/\b19[0-3]\b|SAMU|SIATE|\bUPA\b|Disque|emergência|urgência|R\$|\breais\b|paciente|gestante/i);
      expect(text(id), id).toMatch(/Não prometa|Não peça|não digita/);
    }
    expect(guides().licenca_sanitaria!.fromDocument?.licenseNote).toMatch(/not medical advice/);
    expect(guides().receituarios!.fromDocument?.licenseNote).toMatch(/not medical advice/);
  });

  it("the guides say what their sources say", () => {
    for (const re of [/30 dias antes/, /02\/2018/, /CGSIM nº 59\/2020/, /Empresa Fácil/, /2ª via/, /10 dias/, /Distrito Sanitário/, /Disallow/]) expect(text("licenca_sanitaria"), String(re)).toMatch(re);
    for (const re of [/CNES/, /40\/2001, art\. 90/, /NIT/, /extrato/]) expect(text("taxas_visa"), String(re)).toMatch(re);
    for (const re of [/Conselho Regional de Farmácia/, /344\/98/, /BMPO/, /590\/2014/]) expect(text("rt_farmacia"), String(re)).toMatch(re);
    for (const re of [/60 dias/, /06\/07\/2026/, /PDF, JPG ou PNG/, /um protocolo para cada tipo/, /3350-9423/, /Francisco Torres, nº 830/, /matched by name/]) expect(text("receituarios"), String(re)).toMatch(re);
  });
});
