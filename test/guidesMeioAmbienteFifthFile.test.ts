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

const PAGE = "https://meioambiente.curitiba.pr.gov.br/conteudo/protocolo-de-licenciamento-ambiental/2043";
const MID = "https://mid.curitiba.pr.gov.br/";
const LINKS = {
  ara_estudos_ambientais: [PAGE, `${MID}2020/00302953.pdf`, `${MID}2021/00329710.pdf`, `${MID}2026/00465136.docx`],
  aat_movimentacao_solo: [PAGE, `${MID}2026/00463677.docx`],
  cvc_restricoes_ambientais: [PAGE, `${MID}2026/00463678.docx`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9120, "Análise sintética de Relatório/Estudo/Plano Ambiental – ARA/Investigação e Diagnóstico ambiental de área contaminada", "ara_estudos_ambientais"],
  [9121, "Relatório/Estudo/Plano Ambiental sintético – ARA / Investigação Detalhada de Passivo Ambiental e Plano de Remediação", "ara_estudos_ambientais"],
  [9122, "Relatório/Estudo/Plano Ambiental – ARA / Estudo Hidrogeológico-Laudo Geológico de Curitiba", "ara_estudos_ambientais"],
  [9123, "Análise de Relatório/Estudo/Plano Ambiental – ARA - Estudo Hidrogeológico-Laudo Geológico de Curitiba", undefined],
  [9124, "Relatório/Estudo/Plano Ambiental sintético – ARA/Relatório semestral de monitoramento de Área Contaminada", undefined],
  [9125, "Autorização Ambiental sintética para movimentação de solo - aterro, escavação, terraplenagem (AAT)", "aat_movimentacao_solo"],
  [9126, "Certificado de Conclusão de Obra sintético – CVC integrado com a emissão do CVC do Urbanismo", "cvc_restricoes_ambientais"],
  [9127, "Certificado de Conclusão de Obra sintético – CVC no Portal SIMA Online", undefined],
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

describe("Meio Ambiente guides (ARA, AAT, CVC) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the ARA hydrogeological title the page does not list, the semestral report and the SIMA CVC keep the generated guide", async () => {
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
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Baixar a declaração)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|@curitiba|\bprazo de \d/);
    }
  });

  it("the guides say what their documents say, and that SIMA and the Carta text were not read", () => {
    for (const re of [/302953|termo de referência/, /CONAMA 273\/2000/, /ISO\/IEC 17025/, /não é aceito/, /Anexo VII/, /10 dias corridos/, /90 dias corridos/, /não são descritos/, /500 m/, /26\/11\/2021/, /certificado digital/, /robots\.txt disallows/]) expect(text("ara_estudos_ambientais"), String(re)).toMatch(re);
    for (const re of [/CONAMA 307\/2002/, /bota-fora/, /áreas licenciadas/, /não diz|does not say/, /robots\.txt disallows/]) expect(text("aat_movimentacao_solo"), String(re)).toMatch(re);
    for (const re of [/Alvará de Construção/, /AEO ou da LI/, /atendimento das condicionantes da AEO\/LI/, /9806\/2000/, /sub-bosque/, /Serviços Digitais/, /robots\.txt disallows/]) expect(text("cvc_restricoes_ambientais"), String(re)).toMatch(re);
  });
});
