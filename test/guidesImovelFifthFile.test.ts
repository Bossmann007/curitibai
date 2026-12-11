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
const SMU = "https://urbanismo.curitiba.pr.gov.br/Conteudo/";
const LOTE_RESOLVIDO = `${SMU}regulamentacao-da-documentacao-lote-resolvido/350`;
const LINKS = {
  lote_cadastramento_regularizacao: [LOTE_RESOLVIDO, `${SMU}orientacoes-para-prova-de-dominio-do-imovel/351`, `${SMU}manuais-e-modelos-uct/349`],
  prancha_autenticada_lote: [LOTE_RESOLVIDO],
  consulta_informativa_lote: [LOTE_RESOLVIDO, `${SMU}alvaras-de-construcao-cadastrados-no-lote/452`],
} as const;
type Id = keyof typeof LINKS;
const IDS = Object.keys(LINKS) as Id[];
const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string | undefined][] = [
  [9210, "Consulta Informativa sintética de Lote - CIL", "consulta_informativa_lote"],
  [9211, "Alertas sintéticos na Consulta Informativa de Lote - CIL", undefined],
  [9212, "Prancha Autenticada sintética - Loteamento/projeto/croqui", "prancha_autenticada_lote"],
  [9213, "Pranchas Autenticadas sintéticas de Projeto Aprovado", undefined],
  [9214, "Lote sintético - Cadastramento", "lote_cadastramento_regularizacao"],
  [9215, "Lote sintético - Regularização", "lote_cadastramento_regularizacao"],
  [9216, "Lote sintético - Cadastramento - Cancelamento", undefined],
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

describe("Imóvel e Construção guides (lote, prancha autenticada, CIL) that live only in the file (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for these guides and routes none of their titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of IDS) expect([Object.keys(guides()).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("each Carta title is served by its guide; the CIL alerts, project prancha and cancelamento titles keep the generated guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, guide] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(guide ?? "carta");
    }
  });

  it("each guide links exactly its SMU pages over https, is checked 2026-12-11, has at most 10 steps and a consent on each typing or sending step", () => {
    for (const id of IDS) {
      const links = steps(id).flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
      expect(links, id).toEqual(LINKS[id]);
      expect(guides()[id]!.fromDocument?.checkedAt, id).toBe("2026-12-11");
      expect(steps(id).length, id).toBeLessThanOrEqual(10);
      for (const s of steps(id).filter((x) => /^(Enviar|Entrar|Digitar|Preencher|Protocolar|Concluir|Pagar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, `${id} ${s.action}`).toBeTruthy();
      expect(text(id), id).not.toMatch(/R\$|\breais\b|\bprazo de \d/);
    }
  });

  it("the guides say what the SMU pages and manuals say, and not more: cases that vary are left to the form, no fee, no deadline for the analysis", () => {
    for (const re of [/retificação administrativa/, /responsável técnico/, /90 dias retroativos/, /3 dias úteis/, /Agenda Online/, /os outros casos dependem do imóvel/, /variam conforme as respostas/, /o valor não consta no manual/])
      expect(text("lote_cadastramento_regularizacao"), String(re)).toMatch(re);
    for (const re of [/sem protocolo nem processo/, /Download do doc original/, /does not\s+say whether it is the authenticated one/, /projetoderua@curitiba\.pr\.gov\.br/, /croqui foreiro/])
      expect(text("prancha_autenticada_lote"), String(re)).toMatch(re);
    for (const re of [/antiga guia amarela/, /alvarás? de construção/, /robots\.txt answered 403/, /indicação fiscal/, /substituído/])
      expect(text("consulta_informativa_lote"), String(re)).toMatch(re);
    for (const id of IDS) expect(text(id), id).not.toMatch(/gratuit|sem custo|dias úteis para (a )?análise/i);
  });
});
