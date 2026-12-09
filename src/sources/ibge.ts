import { TtlCache, type Cached } from "../cache.js";
import { createHostGate, type HostGateOptions } from "../hostGate.js";
import { fetchText, SourceUnavailableError } from "../http.js";
import { isObject } from "../text.js";
import { CURITIBA_IBGE } from "./receita.js";

/**
 * IBGE's indicators API (servicodados.ibge.gov.br, `/api/v1/pesquisas/indicadores`), read for Curitiba only. robots.txt
 * of the host: 404, so no restriction (checked 2026-12-09, again when this source was built). No published rate limit
 * and no API-specific terms of use were found; IBGE is cited as the source (docs/licences.md). The list endpoint
 * `/pesquisas/indicadores` answered 500 on 2026-12-09 and is never used: only the two per-id routes below.
 */
export const IBGE_HOST = "servicodados.ibge.gov.br";
const PATH = "/api/v1/pesquisas/indicadores";
export const IBGE_BASE = `https://${IBGE_HOST}${PATH}`;

export const TOPICS = ["population", "work_income", "economy", "education", "health", "territory"] as const;
export type Topic = (typeof TOPICS)[number];

/**
 * Topic to IBGE indicator ids, in the order the answer lists them (IBGE's own order is not used). Every id was read live
 * for Curitiba on 2026-12-09 (results and metadata) except two that IBGE has no Curitiba figure for (30255, 30277: kept
 * so that a figure appears if IBGE adds one, and so that the answer says where the figure is). The mayor (29170) is not
 * here: a named person, and no tool of this project returns the name of a natural person (CONTRIBUTING.md, docs/privacy.md).
 */
export const TOPIC_INDICATORS: Record<Topic, readonly number[]> = {
  population: [29171, 25207, 29168, 30255], // população estimada; população residente (Censo); densidade demográfica; IDH (no Curitiba row)
  work_income: [29763, 29765, 60037], // pessoal ocupado; salário médio mensal (em salários mínimos); rendimento de até 1/2 salário mínimo (%)
  economy: [28141, 47001], // receitas orçamentárias brutas realizadas (R$); PIB per capita
  // matrículas no ensino fundamental e no médio; escolarização de 6 a 14 anos; IDEB (the root has no Curitiba row) and its
  // eight leaves with one, in IBGE's tree order: anos iniciais, anos finais, ensino médio, each pública, municipal, estadual
  education: [5908, 5913, 60045, 30277, 78187, 78188, 78189, 78192, 78193, 78194, 78197, 78199],
  health: [30279], // taxa de mortalidade infantil
  territory: [29167, 95335, 77861, 29169], // área da unidade territorial; área urbanizada; bioma; código do município
};

/**
 * Labels this project wrote where IBGE's own is only a fragment (a leaf of its indicator tree). Each is made of IBGE's
 * words, with these glosses of this project's own: the parenthesised "% do total ..." of 60037 and 60045 (the note's
 * formula as a sentence) and the acronym "(IDEB)" (IBGE's name for the indicator, not in the tree labels read): the parent labels of the indicator tree (`/pesquisas/{pesquisa}/indicadores/{position}`, read 2026-12-09:
 * pesquisa 38 position 2, "PIB per capita" over "Série revisada"; pesquisa 40 position 1, the IDEB tree) or the formula
 * in the indicator's dated note (60037, 60045). The answer keeps IBGE's raw label as `ibge_label` and, for these ids,
 * IBGE's dated notes.
 */
export const OWN_LABELS: Readonly<Record<number, string>> = {
  47001: "PIB per capita (série revisada)",
  60037: "População residente em domicílios particulares permanentes com rendimento mensal de até 1/2 salário mínimo (% do total de residentes em domicílios particulares permanentes)",
  60045: "População residente no município de 6 a 14 anos de idade matriculada no ensino regular (% do total de residentes de 6 a 14 anos de idade)",
  78187: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos iniciais, pública",
  78188: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos iniciais, pública, municipal",
  78189: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos iniciais, pública, estadual",
  78192: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos finais, pública",
  78193: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos finais, pública, municipal",
  78194: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino fundamental, anos finais, pública, estadual",
  78197: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino médio, pública",
  78199: "Índice de Desenvolvimento da Educação Básica (IDEB), ensino médio, pública, estadual",
};

/**
 * What the answer says when IBGE has no Curitiba row for an indicator (checked 2026-12-09: the results route answered
 * `[]` for the seven-digit and the six-digit locality code, and the indicator's pesquisa has no other indicator). Never
 * a figure, and no host other than IBGE's.
 */
export const NO_FIGURE_NOTES: Readonly<Record<number, string>> = {
  30255:
    "IDH (indicator 30255): IBGE's indicators API has no figure for Curitiba (checked 2026-12-09, with both forms of the " +
    "locality code). The municipal HDI (IDHM) is published by the Atlas do Desenvolvimento Humano no Brasil (PNUD Brasil, Ipea " +
    "and Fundação João Pinheiro); this tool does not read it.",
  30277:
    "IDEB as a whole (indicator 30277) has no figure for Curitiba in IBGE's API (checked 2026-12-09); the IDEB rows above are " +
    "IBGE's own breakdown by stage and school network.",
};

/**
 * `localidade` of a result row. IBGE serves Curitiba's municipality code as six digits ("410690", checked 2026-12-09,
 * every id read); the seven-digit code (CURITIBA_IBGE) is accepted too. Any other value is another place.
 */
const LOCALITIES: ReadonlySet<string> = new Set([CURITIBA_IBGE, CURITIBA_IBGE.slice(0, 6)]);

/**
 * The ids are joined with "|", the separator of this API, written %7C: a raw "|" is not a valid URI character, so a
 * source_url with it fails the URI check of tools/list clients. The host answers %7C with the same data (checked
 * 2026-12-09).
 */
const joined = (ids: readonly number[]) => ids.join("%7C");
export const resultsUrl = (ids: readonly number[]): string => `${IBGE_BASE}/${joined(ids)}/resultados/${CURITIBA_IBGE}`;
export const metadataUrl = (ids: readonly number[]): string => `${IBGE_BASE}/${joined(ids)}`;

/** An answer of one or a few indicators is a few KB (3.5 KB for six ids). */
const MAX_BYTES = 512 * 1024;
export const IBGE_RESULTS_TTL_MS = 24 * 60 * 60 * 1000;
export const IBGE_METADATA_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * 5 s between request starts; 30 s queue limit, so a cold call (results at 0 s, metadata at 5 s) fits even behind
 * another call's two slots.
 */
export const IBGE_GATE: HostGateOptions = { minIntervalMs: 5_000, maxQueueWaitMs: 30_000 };
const gate = createHostGate(IBGE_GATE);
/** One entry per topic at most (6 topics). */
const resultsCache = new TtlCache(IBGE_RESULTS_TTL_MS, () => Date.now(), 6);
const metadataCache = new TtlCache(IBGE_METADATA_TTL_MS, () => Date.now(), 6);

/** Tests only. */
export function clearIbgeState(): void {
  gate.reset();
  resultsCache.clear();
  metadataCache.clear();
}

export interface IbgeValue {
  year: string;
  value: string | null;
}
export interface IbgeResult {
  id: number;
  values: IbgeValue[];
  notes: string[];
}
export interface IbgeMeta {
  id: number;
  label: string;
  unit: string | null;
  /** IBGE's general notes of the indicator (`nota` entries with `periodo` "-"), in order, text as published. */
  notes: string[];
  /** IBGE's dated notes (`nota` entries with another `periodo`), as "period: text", text as published. */
  datedNotes: string[];
}

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() !== "" ? v : null);

/**
 * `[{ id, res: [{ localidade, res: { year: value }, notas: { year: text | null } }] }]`. A row counts only when its id was
 * asked for and its `localidade` is Curitiba; the first such row of an id is kept. Values stay text as IBGE writes them
 * ("-" and "..." included; a number is written out, null stays null); years sort ascending; notes are the non-empty
 * `notas` of the results, as "year: text". Anything but an array is a format change.
 */
export function parseResults(json: unknown, wanted: readonly number[]): IbgeResult[] {
  if (!Array.isArray(json)) throw new SourceUnavailableError("unexpected results");
  const out = new Map<number, IbgeResult>();
  for (const item of json) {
    if (!isObject(item) || typeof item.id !== "number" || !wanted.includes(item.id) || out.has(item.id) || !Array.isArray(item.res)) continue;
    const row = item.res.find((r) => isObject(r) && typeof r.localidade !== "object" && LOCALITIES.has(String(r.localidade))) as
      | Record<string, unknown>
      | undefined;
    if (row === undefined || !isObject(row.res)) continue;
    const values: IbgeValue[] = Object.entries(row.res)
      .filter(([year]) => year !== "")
      .map(([year, v]) => ({ year, value: typeof v === "string" ? v : typeof v === "number" && Number.isFinite(v) ? String(v) : null }))
      .sort((a, b) => a.year.localeCompare(b.year));
    const notas = isObject(row.notas) ? row.notas : {};
    const notes = [
      ...new Set(
        Object.entries(notas)
          .sort(([a], [b]) => a.localeCompare(b))
          .flatMap(([year, t]) => (str(t) === null ? [] : [`${year}: ${(t as string).trim()}`])),
      ),
    ];
    out.set(item.id, { id: item.id, values, notes });
  }
  return [...out.values()];
}

/**
 * `[{ id, indicador, unidade?: { id }, nota: [{ periodo, notas }] }]`: the label, the unit, the general notes
 * (`periodo` "-": they hold for every year) and the dated notes; `fonte` is not read. An id with no label is skipped
 * (never given one); no `unidade` is a null unit. Anything but an array is a format change.
 */
export function parseMetadata(json: unknown, wanted: readonly number[]): IbgeMeta[] {
  if (!Array.isArray(json)) throw new SourceUnavailableError("unexpected metadata");
  const out = new Map<number, IbgeMeta>();
  for (const item of json) {
    if (!isObject(item) || typeof item.id !== "number" || !wanted.includes(item.id) || out.has(item.id)) continue;
    const label = str(item.indicador);
    if (label === null) continue;
    const notes = (Array.isArray(item.nota) ? item.nota : []).flatMap((n: unknown) =>
      isObject(n) && n.periodo === "-" && Array.isArray(n.notas) ? n.notas.flatMap((t: unknown) => (str(t) === null ? [] : [(t as string).trim()])) : [],
    );
    const dated = (Array.isArray(item.nota) ? item.nota : []).flatMap((n: unknown) =>
      isObject(n) && typeof n.periodo === "string" && n.periodo !== "-" && Array.isArray(n.notas)
        ? n.notas.flatMap((t: unknown) => (str(t) === null ? [] : [`${n.periodo as string}: ${(t as string).trim()}`]))
        : [],
    );
    out.set(item.id, {
      id: item.id,
      label,
      unit: isObject(item.unidade) ? str(item.unidade.id) : null,
      notes: [...new Set(notes)],
      datedNotes: [...new Set(dated)],
    });
  }
  return [...out.values()];
}

/**
 * One GET through the gate: the same host and the indicators path on redirects, JSON only. Any failure, a body that is
 * not JSON (an HTML maintenance page) included, is remembered for the host for 60 s, as in the other live sources.
 */
async function getJson(url: string): Promise<unknown> {
  return gate.run(async () => {
    const res = await fetchText(url, { maxBytes: MAX_BYTES, sameHostOnly: true, redirectPathPrefix: PATH });
    if (!/json/i.test(res.contentType)) throw new SourceUnavailableError("not JSON");
    try {
      return JSON.parse(res.body) as unknown;
    } catch {
      throw new SourceUnavailableError("not JSON");
    }
  });
}

/** Results for `ids` (one request, cached 24 h). */
export function getResults(ids: readonly number[]): Promise<Cached<IbgeResult[]>> {
  const url = resultsUrl(ids);
  return resultsCache.getOrLoad(`GET ${url}`, async () => parseResults(await getJson(url), ids));
}

/** Labels and units for `ids` (one request, cached 7 days). */
export function getMetadata(ids: readonly number[]): Promise<Cached<IbgeMeta[]>> {
  const url = metadataUrl(ids);
  return metadataCache.getOrLoad(`GET ${url}`, async () => parseMetadata(await getJson(url), ids));
}
