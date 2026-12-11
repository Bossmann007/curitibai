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
  distrito_midia: [PROCEC + "7646", PROCEC + "7645"],
  alvara_publicidade: ["https://cpp.curitiba.pr.gov.br/"],
  laudos_alvara: [PROCEC + "7059"],
  quadro_socios: [PROCEC + "6888"],
  recuo_frontal: [PROCEC + "6668"],
  protetor_passeio: [PROCEC + "6666"],
} as const;
type Id = keyof typeof LINKS;

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9101, "Alvará sintético para instalação de anúncio - Distrito de Mídia", "distrito_midia"],
  [9102, "Alvará sintético para instalação de letreiro - Distrito de Mídia", "distrito_midia"],
  [9103, "Alvará de Publicidade sintético - Distrito de Mídia", "distrito_midia"],
  [9104, "Alvará de Publicidade sintético", "alvara_publicidade"],
  [9105, "Apresentar laudos sintéticos para regularização de alvarás", "laudos_alvara"],
  [9106, "Solicitar alteração sintética de quadro de sócios/diretoria", "quadro_socios"],
  [9107, "Licença sintética para Uso Temporário do Recuo Frontal", "recuo_frontal"],
  [9108, "Licença sintética para Protetores de Passeio", "protetor_passeio"],
  [9109, "Fiscalização sintética - Publicidade", undefined],
  [9110, "Publicidade e Fachadas sintéticas", undefined],
  [9111, "Alvará Comercial sintético - Temporário (Eventos)", undefined],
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
const at = (id: Id, re: RegExp) => steps(id).findIndex((s) => re.test(s.action));

afterEach(() => void (loader.load = async () => null));

describe("Alvarás e Licenças guides that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks and the package holds nothing for these guides", () => {
    expect(committed()).not.toBeNull();
    expect(Object.keys(guides()), "eventos: its Carta mapping was not verified").not.toContain("eventos");
    for (const id of Object.keys(LINKS)) {
      expect(Object.keys(guides()), id).toContain(id);
      expect(GUIDE_IDS as readonly string[], id).not.toContain(id);
    }
  });

  it("each guide is served for its Carta titles, by id; neighbouring titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("package routing claims none of these titles, and the CAPC publicity guide keeps its own", () => {
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
    expect(handWrittenFor("CAPC sintético - CIL Publicidade em Imóvel do Patrimônio Cultural")).toBe("capc_publicidade");
  });

  it("links exactly the official pages each guide was written from, written 2026-12-10, at most 10 steps, pay and by-name steps", () => {
    for (const id of Object.keys(LINKS) as Id[]) {
      expect(links(id), id).toEqual([...LINKS[id]]);
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(guides()[id]!.note, id).toMatch(new RegExp(`Guide note \\(${id}\\).*read on 2026-12-10`));
    }
    const count = (re: RegExp) => (Object.keys(LINKS) as Id[]).map((id) => steps(id).filter((s) => re.test(s.action)).length);
    expect(count(/^Pagar/), "a pay step only where the page names a fee").toEqual([1, 0, 0, 0, 1, 0]);
    expect(count(/achado pelo nome do serviço na Carta; confira/), "by name, said in the open step").toEqual([0, 0, 0, 0, 1, 1]);
  });

  it("login comes before fill, fill before send, send only on confirmation, and no step gives an amount", () => {
    for (const id of Object.keys(LINKS) as Id[]) {
      const login = at(id, /^Entrar no/);
      const send = at(id, /^Enviar o pedido/);
      expect(login, id).toBeGreaterThan(-1);
      expect(login, id).toBeLessThan(at(id, /^Preencher o pedido/));
      expect(at(id, /^Preencher o pedido/), id).toBeLessThan(send);
      expect(steps(id)[login]!.consent, id).toMatch(/não digita a senha/);
      expect(steps(id)[send]!.consent, id).toMatch(/Só se o cidadão confirmar/);
      expect([guides()[id]!.what, ...steps(id).map((s) => s.action)].join(" "), id).not.toMatch(/R\$|\breais\b/);
    }
  });

  it("tells the letreiro exemption with its exceptions", () => {
    const text = steps("alvara_publicidade").map((s) => s.action).join(" ");
    expect(text).toMatch(/Portaria 01\/2026.*Alvará de Funcionamento vigente.*art\. 15.*CMU/);
  });
});
