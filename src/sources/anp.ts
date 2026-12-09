import { z } from "zod";
import { closeFile, openDataFile, readAllCapped } from "../localfs.js";
import { cleanField } from "../mask.js";
import { IsoDate, IsoDateTime } from "../tools/common.js";

/**
 * Written by scripts/fetch-fuel-prices.mjs (weekly, by .github/workflows/fuel-prices.yml, published on the `data`
 * branch; or by hand in CURITIBAI_DATA_DIR). The server never contacts www.gov.br: it reads only this file.
 */
export const FUEL_FILE = "fuel/curitiba.json";
/** Same value as OUTPUT_MAX_BYTES in the collector (test/fuelPrices.test.ts checks both). */
export const FUEL_MAX_BYTES = 512 * 1024;
/** The ANP page that links the three survey files. */
export const ANP_DATASET_URL =
  "https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis";
export const ANP_LICENSE =
  "Fonte: ANP, Levantamento de Preços de Combustíveis, CC BY (dados.gov.br), filtrado por CuritibAI";
const ANP_FILE_PREFIX = "https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/shpc/qus/";
const FIELD_MAX = 120;

/** Tool product -> ANP `Produto` value. */
export const PRODUCTS = {
  gasolina: "GASOLINA",
  gasolina_aditivada: "GASOLINA ADITIVADA",
  etanol: "ETANOL",
  diesel: "DIESEL",
  diesel_s10: "DIESEL S10",
  gnv: "GNV",
  glp: "GLP",
} as const;
export type Product = keyof typeof PRODUCTS;
export const PRODUCT_KEYS = Object.keys(PRODUCTS) as [Product, ...Product[]];
/** ANP's `Unidade de Medida` per product, as read 2026-12-09; used only when no row of the product is in the file. */
export const DEFAULT_UNITS: Record<Product, string> = {
  gasolina: "R$ / litro",
  gasolina_aditivada: "R$ / litro",
  etanol: "R$ / litro",
  diesel: "R$ / litro",
  diesel_s10: "R$ / litro",
  gnv: "R$ / m³",
  glp: "R$ / 13 kg",
};

const Text = z.string().max(FIELD_MAX);
/** Exactly the keys the collector writes: any other key (a CNPJ, a company name) makes the whole file invalid. */
const FuelRow = z
  .object({
    product: Text,
    unit: Text,
    brand: Text,
    street: Text,
    number: Text,
    complement: Text,
    bairro: Text,
    collected_on: IsoDate,
    price_brl: z.number().positive().max(10_000),
  })
  .strict();

// Unknown keys of a file entry or of the whole file are dropped (never returned or cached), so the collector can add
// one without breaking installed servers; the rows stay strict, so a row with any other key refuses the whole file.
const FuelFileEntry = z
  .object({
    url: z.string().startsWith(ANP_FILE_PREFIX),
    last_modified: IsoDateTime.nullable(),
    bytes: z.number().int().min(0),
    records: z.number().int().min(0),
    curitiba_rows: z.number().int().min(0),
    skipped: z.number().int().min(0),
  });

/** `format` 1: the shape written by scripts/fetch-fuel-prices.mjs since 0.106.0. The tool answers with its own licence
 * line and link, so the file's may be corrected later without breaking installed servers. */
export const FuelFile = z.object({
  format: z.literal(1),
  license_note: z.string().min(1).max(500),
  dataset_url: z.string().startsWith("https://www.gov.br/anp/").max(300),
  fetched_at: IsoDateTime,
  files: z.array(FuelFileEntry).min(1).max(3),
  rows: z.array(FuelRow).max(5000),
});

export interface FuelRowData {
  product: string;
  unit: string;
  brand: string;
  street: string;
  number: string;
  complement: string;
  bairro: string;
  collected_on: string;
  price_brl: number;
}
export interface FuelData {
  fetchedAt: string;
  rows: FuelRowData[];
}

/** The file does not have the collector's shape (a changed layout or a hand edit). */
export class FuelLayoutError extends Error {
  constructor() {
    super(`${FUEL_FILE} does not have the expected shape.`);
    this.name = "FuelLayoutError";
  }
}

/** Validates the parsed file and cleans the text fields again (the file may have been edited by hand). */
export function buildFuel(json: unknown): FuelData {
  const parsed = FuelFile.safeParse(json);
  if (!parsed.success) throw new FuelLayoutError();
  return {
    fetchedAt: parsed.data.fetched_at,
    rows: parsed.data.rows.map((r) => ({
      product: r.product,
      unit: cleanField(r.unit, FIELD_MAX),
      brand: cleanField(r.brand, FIELD_MAX),
      street: cleanField(r.street, FIELD_MAX),
      number: cleanField(r.number, FIELD_MAX),
      complement: cleanField(r.complement, FIELD_MAX),
      bairro: cleanField(r.bairro, FIELD_MAX),
      collected_on: r.collected_on,
      price_brl: r.price_brl,
    })),
  };
}

/** Reads and validates CURITIBAI_DATA_DIR/fuel/curitiba.json on every call. */
export async function loadLocalFuel(): Promise<FuelData> {
  const { fd } = openDataFile(FUEL_FILE, ".json");
  let bytes: Buffer;
  try {
    bytes = await readAllCapped(fd, FUEL_MAX_BYTES);
  } finally {
    closeFile(fd);
  }
  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new FuelLayoutError();
  }
  return buildFuel(json);
}
