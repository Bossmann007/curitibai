import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GUIDES_PATH } from "../scripts/build-guides.mjs";
import { buildCatalog } from "../src/tools/cityServicesSearch.js";
import { allowedUrl, cartaGuideResult, FIRST_STEP, GUIDE_IDS, GUIDES, handWrittenFor, type GuideDef } from "../src/tools/cityServiceGuide.js";
import { parseGuidesFile } from "../src/tools/remoteGuides.js";

const loader = vi.hoisted(() => ({ load: async (): Promise<Record<string, GuideDef> | null> => null }));
vi.mock("../src/tools/remoteGuides.js", async (orig) => ({
  ...(await orig<typeof import("../src/tools/remoteGuides.js")>()),
  loadRemoteGuides: () => loader.load(),
}));

const LOCAIS = "https://locais.curitiba.pr.gov.br/";
const BANCO = "https://bancodealimentos.curitiba.pr.gov.br/";
const LINKS = {
  restaurante_popular: [`${LOCAIS}restaurante-popular-matriz/231`],
  armazem_familia: ["https://segurancaalimentar.curitiba.pr.gov.br/conteudo/tabela-armazem-da-familia/2744"],
  sacolao_familia: [`${LOCAIS}sacolao-da-familia-rui-barbosa/2594`],
  mesa_solidaria: [BANCO],
  banco_alimentos: [BANCO, `${BANCO}FAQ`],
  mercado_municipal: [`${LOCAIS}mercado-municipal-de-curitiba/766`, `${LOCAIS}mercado-regional-cajuru/1080`],
  fazenda_urbana: [`${LOCAIS}fazenda-urbana-cajuru/2770`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9201, "Restaurante Popular sintético", "restaurante_popular"],
  [9202, "Armazém da Família sintético", "armazem_familia"],
  [9203, "Consultar Tabela de Preços", "armazem_familia"],
  [9204, "Consultar Tabela de Preços sintética", undefined],
  [9205, "Tabela de Preços Públicos", undefined],
  [9206, "Sacolão da Família sintético", "sacolao_familia"],
  [9207, "Nossa Feira Sacolão Móvel sintética", undefined],
  [9208, "Mesa Solidária sintética", "mesa_solidaria"],
  [9209, "Mesa Redonda sintética", undefined],
  [9210, "Doação sintética ao Banco de Alimentos", "banco_alimentos"],
  [9211, "Mercado Municipal de Curitiba sintético", "mercado_municipal"],
  [9212, "Mercado Regional do Cajuru sintético", "mercado_municipal"],
  [9213, "Mercado Municipal Capão Raso sintético", undefined],
  [9214, "Fazenda Urbana sintética", "fazenda_urbana"],
  [9215, "Hortas Urbanas sintéticas", undefined],
  [9216, "Cursos de Gastronomia Social sintéticos", undefined],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-10",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null })),
});
const guides = () => committed()!;
const steps = (id: Id) => guides()[id]!.steps;
const links = (id: Id) => steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
const text = (id: Id) => [guides()[id]!.what, guides()[id]!.note ?? "", ...steps(id).map((s) => s.action)].join(" ");

afterEach(() => void (loader.load = async () => null));

describe("Alimentação guides that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks and the package holds nothing for these guides", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) {
      expect(Object.keys(guides()), id).toContain(id);
      expect(GUIDE_IDS as readonly string[], id).not.toContain(id);
    }
  });

  it("each guide is served for its Carta titles, by id, and a neighbouring title keeps the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("package routing does not claim these titles, so the file guide is the one tried", () => {
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("with the file unavailable the generated guide answers and says nothing about a missing guide", async () => {
    const r = await cartaGuideResult(9201, undefined, CATALOG, undefined);
    expect(r.ok && [r.payload.data.service, /unavailable/.test(r.payload.note)]).toEqual(["carta", false]);
  });

  it("each guide links exactly the official pages it was written from, written 2026-12-10, at most 10 steps", () => {
    for (const id of IDS) {
      expect(links(id), id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(guides()[id]!.fromDocument?.licenseNote, id).toMatch(/Carta page of each service \(servicos\.curitiba\.pr\.gov\.br\)/);
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      expect(links(id).filter((u) => /servicos|www\.curitiba|feiraslivres/.test(u)), id).toEqual([]);
    }
  });

  it("gives no price, income rule, document list or Mesa Solidária address that the pages read do not give", () => {
    for (const id of IDS) expect(text(id), id).not.toMatch(/R\$|salário|renda de|\d,\d\d/);
    expect(text("armazem_familia")).toMatch(/regras do cadastro \(renda, documentos\) não estão nas páginas lidas/);
    expect(text("armazem_familia")).not.toMatch(/lê na página da Carta/);
    expect(text("restaurante_popular")).toMatch(/O valor da refeição não está nas páginas lidas/);
    expect(text("sacolao_familia")).toMatch(/O preço do quilo não está nas páginas lidas/);
    const mesa = text("mesa_solidaria");
    expect(mesa).toMatch(/não trazem endereço nem horário/);
    expect(mesa).not.toMatch(/\b(?:Rua|R\.|Av\.|Pç\.)\s/);
    expect(text("banco_alimentos")).toMatch(/O CuritibAI não doa, não paga e não cadastra/);
    expect(text("fazenda_urbana")).not.toMatch(/SMSAN/);
  });

  it("Armazém: the Carta online link is opened and logged into by the citizen only", () => {
    const s = steps("armazem_familia");
    expect(s[0]!.action).toMatch(/Não peça nesta conversa CPF, senha/);
    const login = s.find((x) => /login/.test(x.action))!;
    expect(login.consent).toMatch(/O assistente não digita a senha/);
    expect(s.some((x) => x.link === "carta_online" && x.consent !== undefined)).toBe(true);
    expect(s.some((x) => /topic "armazem_da_familia"/.test(x.action))).toBe(true);
    for (const x of s) if (x.link !== undefined) expect(x.consent, x.action).toBeDefined();
  });
});
