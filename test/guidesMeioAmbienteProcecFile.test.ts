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
  bloqueio_hidrossanitario: [`${P}6998`, `${P}7027`, `${P}6999`],
  notificacao_hidrossanitaria: [`${P}7530`, `${P}7078`],
  recurso_hidrossanitario: [`${P}7080`, `${P}7546`],
  recurso_malp: [`${P}7209`, `${P}7210`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9401, "Alerta / Bloqueio Hidrossanitário sintético - Com Rede", "bloqueio_hidrossanitario"],
  [9402, "Alerta / Bloqueio Hidrossanitário sintético - Sem Gerador Esgoto", "bloqueio_hidrossanitario"],
  [9403, "Solicitar Cadastro sintético de Sistema Alternativo de Esgoto", "bloqueio_hidrossanitario"],
  [9404, "Atendimento sintético de Prazo de Notificação Hidrossanitária - MARHS", "notificacao_hidrossanitaria"],
  [9405, "Solicitar Prorrogação sintética de Prazo - Notificação Hidrossanitária", "notificacao_hidrossanitaria"],
  [9406, "Recurso 1ª Instância sintético - Auto de Infração Ambiental Hidrossanitário", "recurso_hidrossanitario"],
  [9407, "Apresentar Recurso 2ª Instância sintético - Auto de Infração Ambiental Hidrossanitário", "recurso_hidrossanitario"],
  [9408, "Apresentar Recurso 1ª Instância sintético - Auto de Infração Ambiental - MALP", "recurso_malp"],
  [9409, "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental", "recurso_2a_instancia_ambiental"],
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

describe("Meio Ambiente PROCEC guides (sewage block, notice, appeals, MALP) that live only in the file (written 2026-12-10)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
    expect(handWrittenFor("Prazo sintético de Notificação Hidrossanitária"), "the PROCEC batch of #171 keeps its assertion").toBeUndefined();
  });

  it("each guide is served for its Carta titles, by id, and the generic 2nd-instance title the guide of the ninth batch", async () => {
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
      expect(text(id), id).not.toMatch(/R\$|\breais\b|dias úteis/);
    }
  });

  it("only 7210 is said to be found by name; the appeal lists no document; the bloqueio guide gives the page's e-mail", () => {
    const byName = IDS.flatMap((id) => steps(id).filter((s) => /achado pelo nome/.test(s.action)).map((s) => (s.link as { fixed: string }).fixed));
    expect(byName).toEqual([`${P}7210`]);
    expect(steps("recurso_hidrossanitario")[at("recurso_hidrossanitario", /^Preencher o pedido/)]!.action).toMatch(/não lista documentos/);
    expect(text("bloqueio_hidrossanitario")).toMatch(/desbloqueio\.marhs@curitiba\.pr\.gov\.br/);
  });
});
