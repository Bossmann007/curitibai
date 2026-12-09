import { readFileSync } from "node:fs";
import { expect, vi } from "vitest";
import { placeAtPointOutput } from "../src/tools/placeAtPoint.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createServer } from "../src/server.js";
import { datasetUrl, filesListUrl, PORTAL_SEARCH_URL } from "../src/sources/portal.js";
import { CNES_TYPES_URL, establishmentsUrl } from "../src/sources/cnes.js";
import { publicationUrl, searchUrl } from "../src/sources/pncp.js";
import { ALERTS_URL, FORECAST_URL } from "../src/sources/inmet.js";
import { OVERPASS_URL, placesQuery } from "../src/sources/osm.js";
import { metadataUrl, resultsUrl, TOPIC_INDICATORS, type Topic } from "../src/sources/ibge.js";

export function fixture(name: string): string {
  return readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
}

export interface Route {
  status?: number;
  body?: string;
  contentType?: string;
  headers?: Record<string, string>;
  error?: boolean;
  /** POST only: routes keyed by the form field `data` (Overpass queries all go to one URL). */
  byData?: Record<string, Route>;
}

export interface FetchCall {
  url: string;
  method: string;
  /** The form field `data` of a POST, when present. */
  data?: string;
}

/** Replaces global fetch with a router keyed by "METHOD url". Unknown requests fail the test. */
export function stubFetch(routes: Record<string, Route>): FetchCall[] {
  const calls: FetchCall[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      const data = init?.body instanceof URLSearchParams ? (init.body.get("data") ?? undefined) : undefined;
      calls.push(data === undefined ? { url, method } : { url, method, data });
      const outer = routes[`${method} ${url}`];
      const route = outer?.byData ? (data === undefined ? undefined : outer.byData[data]) : outer;
      if (!route) throw new Error(`unexpected network call in test: ${method} ${url}`);
      if (route.error) throw new TypeError("fetch failed");
      const status = route.status ?? 200;
      // 204/304 responses must have a null body.
      return new Response(status === 204 || status === 304 ? null : (route.body ?? ""), {
        status,
        headers: { "content-type": route.contentType ?? "text/html; charset=utf-8", ...(route.headers ?? {}) },
      });
    }),
  );
  return calls;
}

export const ID_UNIDADES = "680ed5ed-c8b7-4e81-a2af-637d2757027a";
export const ID_TRANSPORTE = "ca40f13b-ef61-472b-810f-dd705f85fd2e";
export const EXT_CSV = "377f4e23-0e4f-4f11-954f-ae06ba689558";
export const FILES_UNIDADES = filesListUrl({ dataset: ID_UNIDADES, extension: EXT_CSV }, 1);

export function happyRoutes(): Record<string, Route> {
  return {
    [`POST ${PORTAL_SEARCH_URL}`]: { body: fixture("portal_busca_saude.html") },
    [`GET ${datasetUrl(ID_UNIDADES)}`]: { body: fixture("portal_detalhe_unidades.html") },
    [`GET ${FILES_UNIDADES}`]: { body: fixture("portal_arquivos_unidades.json"), contentType: "application/json; charset=utf-8" },
    [`GET ${datasetUrl(ID_TRANSPORTE)}`]: { body: fixture("portal_detalhe_transporte.html") },
    ...cnesRoutes(),
    ...pncpRoutes(),
    ...inmetRoutes(),
    ...osmRoutes(),
  };
}

/** Overpass routes (one URL, keyed by query) backed by the synthetic fixtures. */
export function osmRoutes(): Record<string, Route> {
  return {
    [`POST ${OVERPASS_URL}`]: {
      byData: {
        [placesQuery("library")]: { body: fixture("osm_edges_synthetic.json"), contentType: JSON_TYPE },
      },
    },
  };
}

const JSON_TYPE = "application/json";

/** CNES routes backed by the synthetic fixtures (invented values). One page of 7 records: the last page. */
export function cnesRoutes(): Record<string, Route> {
  return {
    [`GET ${CNES_TYPES_URL}`]: { body: fixture("cnes_tipounidades_synthetic.json"), contentType: JSON_TYPE },
    [`GET ${establishmentsUrl(1, null)}`]: { body: fixture("cnes_estabelecimentos_synthetic.json"), contentType: JSON_TYPE },
  };
}

export const PNCP_FROM = "2026-11-01";
export const PNCP_TO = "2026-11-18";
/** The PNCP URL the tool requests for the sample dates (modality 6 unless given). */
export function pncpUrl(page = 1, modality = 6): string {
  return publicationUrl(PNCP_FROM.replaceAll("-", ""), PNCP_TO.replaceAll("-", ""), modality, page);
}

/** PNCP route backed by the synthetic fixture (invented values, planted personal data). One page: the last. */
export function pncpRoutes(): Record<string, Route> {
  return { [`GET ${pncpUrl()}`]: { body: fixture("pncp_contratacoes_synthetic.json"), contentType: JSON_TYPE } };
}

/**
 * A Consulta-shape record as PNCP's site search returns it. The original keys are kept too, so the planted supplier,
 * user and free-text values are in every search page the tests serve.
 */
export function toSearchRecord(r: Record<string, unknown>): Record<string, unknown> {
  const org = r.orgaoEntidade as Record<string, unknown>;
  const unit = r.unidadeOrgao as Record<string, unknown>;
  return {
    ...r,
    numero_controle_pncp: r.numeroControlePNCP,
    orgao_cnpj: org.cnpj,
    orgao_nome: org.razaoSocial,
    codigo_ibge: unit.codigoIbge,
    ano: String(r.anoCompra),
    numero_sequencial: String(r.sequencialCompra),
    modalidade_licitacao_id: String(r.modalidadeId),
    description: r.objetoCompra,
    valor_total_estimado: r.valorTotalEstimado,
    situacao_id: String(r.situacaoCompraId),
    situacao_nome: r.situacaoCompraNome,
    data_publicacao_pncp: r.dataPublicacaoPncp,
    data_atualizacao_pncp: r.dataAtualizacao ?? r.dataPublicacaoPncp,
    data_inicio_recebimento_propostas: r.dataAberturaProposta ?? "",
    data_fim_recebimento_propostas: r.dataEncerramentoProposta ?? "",
    fornecedor_nome: "FORNECEDOR PESSOA FICTICIA",
    fornecedor_ni: "12345678900",
    usuario_nome: "USUARIO FICTICIO",
    informacao_complementar: "Contato fulana.ficticia@example.invalid",
  };
}

/** A site search page body from Consulta-shape records. */
export function searchPage(records: Record<string, unknown>[], total = records.length): string {
  return JSON.stringify({ items: records.map(toSearchRecord), total });
}

/** Site search routes for `query` backed by the synthetic fixture (every modality's records on one page). */
export function pncpSearchRoutes(query: string, modality = 6): Record<string, Route> {
  const records = (JSON.parse(fixture("pncp_contratacoes_synthetic.json")) as { data: Record<string, unknown>[] }).data;
  return { [`GET ${searchUrl(query, modality, 1)}`]: { body: searchPage(records), contentType: JSON_TYPE } };
}

/** INMET routes backed by the synthetic fixtures (invented values, real shape). */
export function inmetRoutes(): Record<string, Route> {
  return {
    [`GET ${FORECAST_URL}`]: { body: fixture("inmet_previsao_synthetic.json"), contentType: JSON_TYPE },
    [`GET ${ALERTS_URL}`]: { body: fixture("inmet_avisos_synthetic.json"), contentType: JSON_TYPE },
  };
}

/** A synthetic PNCP page: `listed` records of the Município (pregão), then `others` of a non-listed body. */
export function syntheticPncpPage(start: number, listed: number, remaining: number, others = 50 - listed): string {
  const rec = (seq: number, cnpj: string) => ({
    numeroControlePNCP: `${cnpj}-1-${String(seq).padStart(6, "0")}/2026`,
    orgaoEntidade: { cnpj, razaoSocial: cnpj === "76417005000186" ? "MUNICIPIO DE CURITIBA" : "OUTRO ORGAO FICTICIO", esferaId: "M" },
    unidadeOrgao: { codigoIbge: "4106902", municipioNome: "Curitiba" },
    anoCompra: 2026,
    sequencialCompra: seq,
    objetoCompra: `Objeto ficticio ${seq}`,
    modalidadeId: 6,
    situacaoCompraId: 1,
    situacaoCompraNome: "Divulgada no PNCP",
    valorTotalEstimado: 10,
    dataPublicacaoPncp: "2026-11-03T08:00:00",
  });
  const data = [
    ...Array.from({ length: listed }, (_, i) => rec(start + i, "76417005000186")),
    ...Array.from({ length: others }, (_, i) => rec(start + 1000 + i, "11111111000191")),
  ];
  return JSON.stringify({ data, totalRegistros: 9999, totalPaginas: 99, numeroPagina: 1, paginasRestantes: remaining, empty: false });
}

/** A full upstream page (20 records) of synthetic public units named `${prefix} <n>`. */
export function syntheticPage(prefix: string, start: number, count = 20, typeCode = 2): string {
  const template = (JSON.parse(fixture("cnes_estabelecimentos_synthetic.json")) as { estabelecimentos: Record<string, unknown>[] })
    .estabelecimentos[0]!;
  const list = Array.from({ length: count }, (_, i) => ({
    ...template,
    codigo_cnes: 9800000 + start + i,
    nome_fantasia: `${prefix} ${start + i}`,
    codigo_tipo_unidade: typeCode,
  }));
  return JSON.stringify({ estabelecimentos: list });
}

export const SAMPLE_CALLS: { name: string; arguments: Record<string, unknown> }[] = [
  { name: "open_datasets_search", arguments: { query: "saude", limit: 5 } },
  { name: "dataset_files", arguments: { dataset_id: ID_UNIDADES } },
  { name: "health_units_search", arguments: {} },
  { name: "procurement_search", arguments: { from: PNCP_FROM, to: PNCP_TO } },
  { name: "weather_forecast", arguments: {} },
  { name: "weather_alerts", arguments: {} },
  { name: "places_search", arguments: { category: "library" } },
];

/** Error results carry their JSON in the text content only. */
export function errorOf(res: object): unknown {
  const r = res as { isError?: unknown; content?: { type: string; text: string }[]; structuredContent?: unknown };
  if (r.isError !== true || r.structuredContent !== undefined) return undefined;
  const first = r.content?.[0];
  return first?.type === "text" ? JSON.parse(first.text) : undefined;
}

export async function connectClient(): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverTransport);
  const client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(clientTransport);
  await client.listTools(); // as real clients do; enables client-side outputSchema validation
  return client;
}

/**
 * One part of a place_at_point answer (v0.32.0), shaped as the tool that answered it alone before: the rounded point in
 * `data`, the part's own credit, and the answer's notes joined into `note`.
 */
export function pointPart<K extends "place" | "service_areas" | "census">(structured: unknown, part: K) {
  const out = placeAtPointOutput.parse(structured);
  const p = out.data[part] as NonNullable<(typeof out.data)[K]>;
  expect(p, `${part} answered`).not.toBeNull();
  const { source, source_url, checked_at, ...data } = p;
  return { data: { ...out.data.point, ...data }, source, source_url, checked_at, note: out.notes.join(" "), partial: out.data.partial };
}

/** IBGE results in the shape the API serves (locality as six digits), invented figures: value 1000 + id for 2024, "-" for 2025. Ids in `skip` have no row. */
export function ibgeSynthResults(ids: readonly number[], skip: readonly number[] = []): unknown[] {
  return ids
    .filter((id) => !skip.includes(id))
    .map((id) => ({ id, res: [{ localidade: "410690", res: { "2024": String(1000 + id), "2025": "-" }, notas: { "2024": null, "2025": null } }] }));
}

/** IBGE indicator metadata, invented labels ("Indicador sintético <id>") and the unit "unidades". */
export function ibgeSynthMetadata(ids: readonly number[], raw: Record<number, string> = {}, dated: Record<number, string> = {}): unknown[] {
  return ids.map((id) => ({
    id,
    pesquisa_id: 1,
    posicao: "1",
    indicador: raw[id] ?? `Indicador sintético ${id}`,
    classe: "I",
    unidade: { id: "unidades", classe: "N", multiplicador: 1 },
    children: [],
    nota: dated[id] === undefined ? [] : [{ periodo: "2010", notas: [dated[id]] }],
  }));
}

/** The two routes city_statistics reads for a topic, backed by the invented figures above. */
export function ibgeRoutes(topic: Topic, skip: readonly number[] = [], raw: Record<number, string> = {}, dated: Record<number, string> = {}): Record<string, Route> {
  const ids = TOPIC_INDICATORS[topic];
  return {
    [`GET ${resultsUrl(ids)}`]: { body: JSON.stringify(ibgeSynthResults(ids, skip)), contentType: JSON_TYPE + "; charset=utf-8" },
    [`GET ${metadataUrl(ids)}`]: { body: JSON.stringify(ibgeSynthMetadata(ids, raw, dated)), contentType: JSON_TYPE + "; charset=utf-8" },
  };
}
