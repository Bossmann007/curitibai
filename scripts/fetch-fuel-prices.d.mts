// Types for scripts/fetch-fuel-prices.mjs, so the tests can import it (the script itself is plain JavaScript).

export interface FuelRowRecord {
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
export interface ParseStats {
  bytes: number;
  records: number;
  curitiba: number;
  skipped_price: number;
  skipped_date: number;
  replacement_chars: number;
}
export interface RunDeps {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  now: () => Date;
  env: Record<string, string | undefined>;
  log: (line: string) => void;
  sleep?: (ms: number) => Promise<void>;
}
export interface RunResult {
  code: string;
  exit: number;
}

export const HOST: string;
export const ORIGIN: string;
export const PATH_PREFIX: string;
export const FILES: readonly string[];
export const SOURCE_URLS: readonly string[];
export const ROBOTS_URL: string;
export const USER_AGENT: string;
export const OUTPUT_FILE: string;
export const OUTPUT_MAX_BYTES: number;
export const FILE_MAX_BYTES: number;
export const ROBOTS_MAX_BYTES: number;
export const TIMEOUT_MS: number;
export const GAP_MS: number;
export const FIELD_MAX: number;
export const LICENSE_NOTE: string;
export const DATASET_URL: string;
export const KEPT: Readonly<Record<string, keyof FuelRowRecord>>;
export const REQUIRED: readonly string[];
export function parsePrice(raw: string): number | null;
export function parseDate(raw: string): string | null;
export function createCsvReader(onRecord: (fields: string[]) => void): { push(text: string): void; end(): void };
export function parseAnpCsv(
  chunks: AsyncIterable<Uint8Array> | Iterable<Uint8Array>,
  maxBytes?: number,
): Promise<{ rows: FuelRowRecord[]; stats: ParseStats }>;
export function run(deps: RunDeps): Promise<RunResult>;
