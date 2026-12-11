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
  recolhimento_10_area_liquida: [`${PROCEC}7640`],
  termo_execucao_obra_viaria: [`${PROCEC}7779`],
  subvencao_economica_centro: [`${PROCEC}7776`, `${PROCEC}7775`],
  domingo_centro_patrocinio: [`${PROCEC}7677`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9160, "Recolhimento sintético de valores - 10% área líquida", "recolhimento_10_area_liquida"],
  [9161, "Compromisso sintético de execução de arruamento", "termo_execucao_obra_viaria"],
  [9162, "Cancelamento sintético de compromisso de execução de arruamento", undefined],
  [9163, "Subvenção Econômica sintética - Comércios Ativos", "subvencao_economica_centro"],
  [9164, "Subvenção Econômica sintética - Intervenções Globais", "subvencao_economica_centro"],
  [9165, "Subvenção Econômica sintética - Comércios Ativos - Prestação de Contas", undefined],
  [9166, "Solicitar análise sintética de Domingo no Centro - Edital de Chamamento Público", "domingo_centro_patrocinio"],
  [9167, "Domingo no Centro sintético - Programação", undefined],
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

describe("Imóvel e Construção guides (parcelamento do solo, subvenção do Centro, Domingo no Centro) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the cancelamento, prestação de contas and programação titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its PROCEC subjects over https, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis|\bprazo de \d/);
    }
  });

  it("the guides say what their PROCEC subjects say and nothing about fees, dates or whether an edital is open", () => {
    for (const re of [/Conselho Municipal do Urbanismo/, /10% da área líquida/, /Decreto\s+Municipal 255\/2026/, /guia de recolhimento/, /indeferido/, /não diz o valor, o prazo nem como pagar/]) expect(text("recolhimento_10_area_liquida"), String(re)).toMatch(re);
    for (const re of [/Termo de Compromisso de Execução de Obra Viária/, /imóveis remanescentes/, /valor orçado/, /complementações/, /pelo nome do serviço/]) expect(text("termo_execucao_obra_viaria"), String(re)).toMatch(re);
    for (const re of [/até 25%/, /até 50%/, /Anexo IV/, /Modelo 8/, /consórcio/, /não diz se há inscrições abertas nem datas/]) expect(text("subvencao_economica_centro"), String(re)).toMatch(re);
    for (const re of [/não envolve repasse financeiro/, /Comunicação Social/, /FGTS/, /Vigilância Sanitária/, /não diz prazos nem se o edital está aberto/]) expect(text("domingo_centro_patrocinio"), String(re)).toMatch(re);
  });
});
