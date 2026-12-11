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
  iss_autonomos_volta_centro: [PROCEC + "7765"],
  capc_cpv: [PROCEC + "7534"],
  capc_potencial: [PROCEC + "7576"],
} as const;
type Id = keyof typeof LINKS;

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9040, "Atendimento sintético sobre Isenção de Autônomos - De Volta ao Centro", "iss_autonomos_volta_centro"],
  [9041, "Patrimônio Cultural CAPC sintético - Consulta Prévia para Uso Comercial CPV", "capc_cpv"],
  [9042, "Patrimônio Cultural CAPC sintético - Cálculo de Potencial Construtivo", "capc_potencial"],
  [9043, "Ligação sintética na Galeria de Águas Pluviais", undefined],
  [9044, "Dúvidas Frequentes sintéticas sobre Incentivos para Imóveis Protegidos", undefined],
  [9045, "Evento cultural sintético em área pública", undefined],
  [9046, "Remissão sintética de IPTU - De Volta ao Centro", "iptu"],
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

describe("Imóvel e Construção guides that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks and the package holds nothing for these guides", () => {
    expect(committed()).not.toBeNull();
    expect(Object.keys(guides()), "ligacao_pluvial: PR 170 skipped subject 7041, a one-sentence detail").not.toContain("ligacao_pluvial");
    for (const id of Object.keys(LINKS)) {
      expect(Object.keys(guides()), id).toContain(id);
      expect(GUIDE_IDS as readonly string[], id).not.toContain(id);
    }
  });

  it("each guide is served for its Carta titles, by id; neighbouring titles keep the guide they had", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && [r.payload.data.service, r.payload.data.generated === undefined], title).toEqual([guide ?? "carta", guide !== undefined]);
    }
  });

  it("package routing claims none of these titles, so PR 170's assertions stand", () => {
    for (const [, title, guide] of TITLES) expect(handWrittenFor(title), title).toBe(guide === "iptu" ? "iptu" : undefined);
    expect(handWrittenFor("CAPC sintético - Cálculo de Potencial Construtivo")).toBeUndefined();
  });

  it("links exactly the official pages each guide was written from, written 2026-12-10, at most 10 steps, no pay step, by-name only where said", () => {
    for (const id of Object.keys(LINKS) as Id[]) {
      expect(links(id), id).toEqual([...LINKS[id]]);
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-10");
      expect(guides()[id]!.note, id).toMatch(new RegExp(`Guide note \\(${id}\\).*read on 2026-12-10`));
    }
    const count = (re: RegExp) => (Object.keys(LINKS) as Id[]).map((id) => steps(id).filter((s) => re.test(s.action)).length);
    expect(count(/^Pagar/), "none of the three pages names a fee").toEqual([0, 0, 0]);
    expect(count(/achado pelo nome do serviço na Carta; confira/), "by name, said in the open step").toEqual([0, 0, 1]);
    expect(count(/A página do assunto não lista documentos/), "no documents listed only on 7765").toEqual([1, 0, 0]);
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

  it("states the exemption's limits as the page does and sends the CAPC questions to its e-mail", () => {
    const iss = steps("iss_autonomos_volta_centro").map((s) => s.action).join(" ") + guides().iss_autonomos_volta_centro!.what;
    expect(iss).toMatch(/alvará de funcionamento ativo e vigente.*art\. 4º da Lei Complementar 150\/2025, excluindo-se os domicílios tributários/);
    expect(steps("capc_cpv").at(-1)!.action).toContain("capc@curitiba.pr.gov.br");
    expect(steps("capc_potencial").map((s) => s.action).join(" ")).toMatch(/matrícula ou transcrição.*90 dias/);
  });
});
