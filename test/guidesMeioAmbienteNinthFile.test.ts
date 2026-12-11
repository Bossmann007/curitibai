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

const APPEAL = "recurso_2a_instancia_ambiental";
const LAWS = "legislacao_ambiental_municipal";
const P = "https://procec.curitiba.pr.gov.br/Home/Index/";
const SMMA = "https://meioambiente.curitiba.pr.gov.br/conteudo/";

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string][] = [
  [9230, "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental", APPEAL],
  [9231, "Legislação Ambiental Municipal sintética", LAWS],
  [9232, "Solicitação sintética de Recurso Administrativo em 1ª Instancia de Auto de Infração Ambiental", "carta"],
  [9233, "Apresentar sintético recurso 2ª instância de auto de infração - MASE", "mase_recurso_2a"],
  [9234, "Legislação Municipal sintética de Curitiba", "carta"],
  [9235, "Apresentar Recurso 2ª Instância sintético - Auto de Infração Ambiental Hidrossanitário", "recurso_hidrossanitario"],
  [9236, "Fiscalização Ambiental sintética - Recursos Administrativos", "recurso_fiscalizacao_ambiental"],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-11",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null })),
});
const guide = (id: string) => committed()![id]!;
const text = (id: string) => [guide(id).what, guide(id).note ?? "", ...guide(id).steps.flatMap((s) => [s.action, s.consent ?? ""])].join(" ");
const links = (id: string) => guide(id).steps.flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
const SKIPPED = [674, 1086, 1269, 1270, 1276, 1277, 1329, 2001, 2109];

afterEach(() => void (loader.load = async () => null));

describe("Meio Ambiente guides (ninth batch) that live only in the file: 2ª instância appeals and municipal environmental law (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for the two guides and routes none of the titles", () => {
    expect(committed()).not.toBeNull();
    for (const id of [APPEAL, LAWS]) expect([Object.keys(committed()!).includes(id), GUIDE_IDS.includes(id as never)], id).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("only the two exact titles are served by the new guides: the 1ª instância and general-legislation titles keep the generated guide, the MASE title its Serviços Funerários guide, the neighbours their own guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, service] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(service);
    }
  });

  it("the appeal guide links the four PROCEC subjects in order, is checked 2026-12-11, says it is not tied by a code and has a consent on each typing or sending step", () => {
    expect(links(APPEAL)).toEqual([`${P}7087`, `${P}7210`, `${P}7471`, `${P}7546`]);
    expect(guide(APPEAL).fromDocument?.checkedAt).toBe("2026-12-11");
    expect(guide(APPEAL).steps.length).toBeLessThanOrEqual(10);
    expect(guide(APPEAL).note).toMatch(/no code ties the guide/);
    expect(guide(APPEAL).note).toMatch(/not confirmed/);
    for (const s of guide(APPEAL).steps.filter((x) => /^(Enviar|Entrar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, s.action).toBeTruthy();
    expect(text(APPEAL)).not.toMatch(/R\$|\breais\b|@curitiba/);
  });

  it("the appeal guide keeps each subject's deadline and document list apart", () => {
    for (const re of [
      /Lei Municipal 15\.852\/2021/,
      /intempestivo/,
      /indeferidos/,
      /até 20 dias úteis/,
      /Conselho Municipal de Proteção aos Animais/,
      /cada assunto tem a sua lista, não misture/,
      /limpeza pública \(MALP\), a mesma lista/,
      /cópia digitalizada do Auto de Infração Ambiental/,
      /RG, CPF, RNE, CNH ou Carteira de Trabalho/,
      /comprovante de endereço/,
      /aba "Anexe os Documentos"/,
      /Certificado de Regularidade das Instalações Hidrossanitárias/,
      /MASE \(Serviços Especiais\) têm assunto próprio/,
    ]) expect(text(APPEAL), String(re)).toMatch(re);
    expect(guide(APPEAL).what.match(/dias úteis/g)).toHaveLength(1);
  });

  it("the legislation guide opens only the Secretaria's page and its four lists, gives no content of any act and says the list is partial", () => {
    expect(links(LAWS)).toEqual(["legislacao-municipal-sobre-meio-ambiente/260", "leis/2624", "decretos/2625", "portarias/2626", "resolucao/2677"].map((x) => `${SMMA}${x}`));
    expect(guide(LAWS).fromDocument?.checkedAt).toBe("2026-12-11");
    expect(guide(LAWS).steps.length).toBeLessThanOrEqual(10);
    for (const re of [/alguns dos atos normativos/, /constante atualização/, /não abre nem resume nenhum ato/, /pode não ter o ato/]) expect(text(LAWS), String(re)).toMatch(re);
    expect(text(LAWS)).not.toMatch(/R\$|\breais\b|Lei (Municipal )?n?º? ?\d/);
    expect(guide(LAWS).note).toMatch(/legisladocexterno/);
    expect(links(LAWS).some((u) => u.includes("legisladocexterno"))).toBe(false);
  });

  it("the nine skip entries are no_primary_source and at most 300 characters", () => {
    const skips = (JSON.parse(readFileSync(new URL("../guides/skip-reasons.json", import.meta.url), "utf8")) as { skips: { id: number; reason: string; note: string }[] }).skips;
    for (const id of SKIPPED) {
      const e = skips.find((s) => s.id === id)!;
      expect(e.reason, String(id)).toBe("no_primary_source");
      expect(e.note.length, String(id)).toBeLessThanOrEqual(300);
    }
  });
});
