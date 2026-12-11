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
  cmas_inscricao: [`${PROCEC}7766`],
  comtiba_oficio: [`${PROCEC}6529`],
  ilpi_cmdpi: [`${PROCEC}7719`, `${PROCEC}7720`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9220, "Inscrição sintética nos Conselhos Municipais", "cmas_inscricao"],
  [9221, "Conselhos Municipais sintéticos de Curitiba", undefined],
  [9222, "Conselhos Municipais sintéticos de Direitos", undefined],
  [9223, "Protocolar Ofício Eletrônico sintético ao COMTIBA", "comtiba_oficio"],
  [9224, "Solicitar Inscrição sintética ILPI no CMDPI", "ilpi_cmdpi"],
  [9225, "Solicitar Renovação sintética ILPI no CMDPI", "ilpi_cmdpi"],
  [9226, "Serviço sintético de Proteção Social Especial Pessoas com Deficiência, Idosas e suas Famílias", undefined],
  [9227, "Eleição sintética Sociedade Civil", undefined],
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

describe("Assistência Social guides (CMAS, COMTIBA, ILPI in the CMDPI) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the other conselhos titles, the eleição and the PSE title keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its PROCEC subjects, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|\bprazo de \d|\bCPF\b.*nesta conversa|\bNIS\b/);
    }
  });

  it("phones and e-mails are exactly the ones the PROCEC subjects give", () => {
    expect(text("cmas_inscricao").match(PHONE)).toEqual(["3250-7943", "3250-7411", "3250-7661", "3250-7992"]);
    expect(text("cmas_inscricao")).toContain("cmascuritiba@curitiba.pr.gov.br ou pelos telefones 3250-7943 / 3250-7411 / 3250-7661 / 3250-7992 (WhatsApp)");
    expect(text("ilpi_cmdpi").match(PHONE)).toEqual(["(41) 3350-3576"]);
    expect(text("ilpi_cmdpi")).toContain("(41) 3350-3576, no horário das 9H às 16H, para dúvidas sobre como anexar");
    expect(text("comtiba_oficio").match(PHONE)).toBeNull();
    for (const id of IDS) expect(text(id).match(/[\w.]+@[\w.]+/g) ?? [], id).toEqual(id === "cmas_inscricao" ? ["cmascuritiba@curitiba.pr.gov.br"] : []);
  });

  it("the guides say what their PROCEC subjects say and what was not read", () => {
    for (const re of [/só do CMAS/, /Resolução CMAS nº 370\/2021/, /não foram lidos aqui/, /relatório de atividades/, /Ministério Público do Estado do Paraná/, /não lista outros documentos/]) expect(text("cmas_inscricao"), String(re)).toMatch(re);
    for (const re of [/validação de cursos de aprendizagem/, /outros ofícios/, /Declaração CNAP/, /Catálogo CONAP/, /Portaria nº 3\.872\/2023/]) expect(text("comtiba_oficio"), String(re)).toMatch(re);
    for (const re of [/com fins lucrativos/, /RDC 502\/2021/, /plano de trabalho/, /não lista documentos/, /Portal dos Conselhos/, /Primeira inscrição/, /Renovação/]) expect(text("ilpi_cmdpi"), String(re)).toMatch(re);
  });
});
