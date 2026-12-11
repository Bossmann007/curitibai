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

const ID = "recurso_fiscalizacao_ambiental";
const P = "https://procec.curitiba.pr.gov.br/Home/Index/";

const stubs = GUIDE_IDS.filter((id) => (GUIDES as Record<string, GuideDef>)[id]!.remote);
const committed = () => parseGuidesFile(readFileSync(GUIDES_PATH, "utf8"), stubs, GUIDE_IDS, FIRST_STEP, allowedUrl);
const TITLES: [number, string, string][] = [
  [9200, "Fiscalização Ambiental sintética - Recursos Administrativos", ID],
  [9201, "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental", "recurso_2a_instancia_ambiental"],
  [9202, "Fiscalização Ambiental sintética - Recursos Administrativos de Auto de Infração Hidrossanitário", "recurso_hidrossanitario"],
  [9203, "Fiscalização Ambiental sintética - Recursos Administrativos - MALP", "recurso_malp"],
  [9204, "Fiscalização Ambiental sintética", "carta"],
];
const CATALOG = buildCatalog({
  source: "synthetic test data",
  captured: "2026-12-11",
  count: TITLES.length,
  items: TITLES.map(([id, title]) => ({ cat: "Teste", title, what: "Texto.", url: `https://servicos.curitiba.pr.gov.br/x/${id}`, online: null })),
});
const guide = () => committed()![ID]!;
const text = () => [guide().what, guide().note ?? "", ...guide().steps.flatMap((s) => [s.action, s.consent ?? ""])].join(" ");

afterEach(() => void (loader.load = async () => null));

describe("Meio Ambiente guide (eighth batch) that lives only in the file: Fiscalização Ambiental appeals (written 2026-12-11)", () => {
  it("the committed file passes the loader checks; the package holds nothing for the guide and routes none of the titles", () => {
    expect(committed()).not.toBeNull();
    expect([Object.keys(committed()!).includes(ID), GUIDE_IDS.includes(ID as never)]).toEqual([true, false]);
    for (const [, title] of TITLES) expect(handWrittenFor(title), title).toBeUndefined();
  });

  it("only the exact title is served by the guide: the generic 2nd-instance title is served by the guide of the ninth batch and a bare title keeps the generated guide, a MALP or hidrossanitário title its own guide", async () => {
    loader.load = async () => committed();
    for (const [id, title, service] of TITLES) {
      const r = await cartaGuideResult(id, undefined, CATALOG, undefined);
      expect(r.ok && r.payload.data.service, title).toEqual(service);
    }
  });

  it("the guide links exactly the two PROCEC subjects, is checked 2026-12-11, says it was matched by name and has a consent on each sending step", () => {
    const links = guide().steps.flatMap((s) => (s.link && typeof s.link === "object" ? [s.link.fixed] : []));
    expect(links).toEqual([`${P}7086`, `${P}7087`]);
    expect(guide().fromDocument?.checkedAt).toBe("2026-12-11");
    expect(guide().steps.length).toBeLessThanOrEqual(10);
    expect(guide().steps.filter((s) => /achado pelo nome/.test(s.action))).toHaveLength(2);
    expect(guide().note).toMatch(/Matched by name/);
    expect(guide().note).toMatch(/not confirmed/);
    for (const s of guide().steps.filter((x) => /^(Enviar|Entrar)/.test(x.action) || (x.types ?? []).length > 0)) expect(s.consent, s.action).toBeTruthy();
    expect(text()).not.toMatch(/R\$|\breais\b|dias úteis|@curitiba|\b\d+ dias\b/);
  });

  it("the guide says what the two subjects say: the deadline is in the auto and the law, every document item, the other kinds of auto", () => {
    for (const re of [
      /prazo indicado no próprio auto/,
      /Lei Municipal 15\.852\/2021/,
      /intempestivo/,
      /indeferidos/,
      /cópia digitalizada do Auto de Infração Ambiental/,
      /RG, CPF, RNE, CNH ou Carteira de Trabalho/,
      /inscrição CNPJ, contrato social atualizado/,
      /procuração e documento do procurador/,
      /número do protocolo do recurso em 1ª instância/,
      /notificacao_ambiental/,
      /hidrossanitário, de limpeza pública \(MALP\) e de fauna \(MAPCF\)/,
    ]) expect(text(), String(re)).toMatch(re);
  });
});
