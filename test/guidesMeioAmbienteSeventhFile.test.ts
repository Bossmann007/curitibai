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
  lic_obras_servicos_publicos: [PAGE, `${MID}2026/00463705.pdf`],
  lic_empreendimento_bosque: [PAGE, `${MID}2026/00463682.pdf`, `${MID}2026/00463680.docx`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9180, "Licenciamento Ambiental sintético de Obras ou Serviços Públicos (LP,LI,LO,RLO)/Portal SIMA Online", "lic_obras_servicos_publicos"],
  [9181, "Autorização Ambiental Específica sintética – AAE / Canteiro de obras públicas e armazenamento temporário de resíduos", undefined],
  [9182, "Licenciamento Ambiental sintético de Empreendimentos Imobiliários com previsão de supressão de vegetação nativa / Bosque Nativo Relevante", "lic_empreendimento_bosque"],
  [9183, "Análise Preliminar de Ocupação sintética – APO / Supressão de Vegetação Nativa – Bosque Nativo Relevante", undefined],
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

describe("Meio Ambiente guides (seventh batch) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the AAE canteiro title and the APO title keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its pages over https, is checked 2026-12-11, has at most 10 steps and a consent on each sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|@curitiba|\bprazo de \d/);
      expect(text(id), id).toMatch(/robots\.txt disallows/);
      expect(guides()[id]!.what, id).toMatch(/não foram lidos/);
    }
  });

  it("the guides say what their documents say", () => {
    for (const re of [/90 \(noventa\)/, /600,0 m²/, /SANEPAR/, /rede de esgoto/, /sistema alternativo/, /RLO/, /estanqueidade/, /15 cm/, /1,30 m/, /17,5 x 9,0 cm/]) expect(text("lic_obras_servicos_publicos"), String(re)).toMatch(re);
    for (const re of [/Portaria nº 104\/2024/, /12\.651\/2012/, /8 cm/, /KMZ e SHP/, /área úmida/, /APO/, /15 cm/, /3 m/]) expect(text("lic_empreendimento_bosque"), String(re)).toMatch(re);
  });
});
