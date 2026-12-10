import { z } from "zod";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { LocalFileError } from "../localfs.js";
import { dateInCuritiba } from "../sources/detran.js";
import {
  InvalidUrbsDataError,
  loadUrbs,
  URBS_LICENSE,
  URBS_MAX_AGE_DAYS,
  URBS_MIRROR_URL,
  URBS_SOURCE_URL,
  URBS_SUBDIR,
  UrbsFileMissingError,
  type DescriptiveField,
  type UrbsFile,
  type UrbsKind,
} from "../sources/urbs.js";
import { PORTAL_DISCLAIMER } from "../sources/portal.js";
import { fail, Int, IsoDate, officialFirst, type ErrorCode } from "./common.js";
import { CARTA_156_OFFICIAL } from "./cityServicesSearch.js";

/** Shared by the three bus tools and city_points_search: `{data, source_url, checked_at, license_note, note}`. */
export function busEnvelope<T extends z.ZodType>(data: T) {
  return z.object({
    data,
    source_url: z.string().url(),
    checked_at: IsoDate,
    license_note: z.string(),
    note: z.string(),
  });
}

export const pagingInput = {
  limit: z.number().int().min(1).max(50).default(20),
  offset: z.number().int().min(0).max(1_000_000).default(0).describe("Results to skip, for paging."),
};

export const lineCodeInput = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9]{1,10}$/, "letters and digits only")
  .describe('URBS line code as in bus_lines_search ("203", "X02"); case ignored.');

/** One page of `rows`, with `total`, `offset` and `next_offset` (null on the last page). */
export function page<T>(rows: readonly T[], offset: number, limit: number) {
  const items = rows.slice(offset, offset + limit);
  const end = offset + items.length;
  return { total: rows.length, offset, next_offset: end < rows.length ? end : null, items };
}

const andList = (items: readonly string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** Said by the two tools people use to catch a bus (bus_departures, next_buses_near). The server never opens the URL. */
export const BUS_CONFIRM_NOTE =
  "Confirm on the official channel before you go: https://www.urbs.curitiba.pr.gov.br/ (URBS) or the 156.";

/** Official place for bus questions when the URBS files are missing: the ItiBus guide (ADR 0015), the URBS site, the 156. */
export const BUS_OFFICIAL =
  'city_service_guide with service "itibus" (URBS ItiBus, where a bus is now), and https://www.urbs.curitiba.pr.gov.br/ ' +
  "(URBS) or the 156 for lines and timetables";

export function urbsLicenseNote(...files: string[]): string {
  return (
    "Source: URBS — Urbanização de Curitiba S.A., dataset \"Transporte Coletivo de Curitiba\" on the Portal de Dados " +
    `Abertos de Curitiba (${URBS_SOURCE_URL}), daily export${files.length > 1 ? "s" : ""} ${andList(files)}, ` +
    "downloaded by the user from the portal's mirror " +
    `(${URBS_MIRROR_URL}). ${URBS_LICENSE}. Values are ` +
    "returned as published, except that coordinates are converted to decimal numbers and e-mail-, phone- and " +
    `CPF/CNPJ-shaped text in a stop name would be replaced by [masked]. ${PORTAL_DISCLAIMER} Unofficial; not ` +
    "affiliated with URBS or the Prefeitura de Curitiba."
  );
}

/** Where a tool's rows came from: the file, its date, how many invalid rows were skipped, and which fields look absent. */
export type UrbsSource = Pick<UrbsFile<UrbsKind>, "file" | "date" | "skipped" | "emptyFields">;

/** `skipped_rows` in each bus tool's data: rows of the file left out because they did not match the expected shape. */
export const skippedRowsOutput = Int
  .min(0)
  .describe("Rows left out: not the expected shape (see `note`).");

export const ADAPT_MISSING_NOTE =
  "Every row of this file has an empty ADAPT (accessibility) field, which real URBS exports always fill: the field " +
  "looks missing or renamed in this file, so an empty `adapt` does not mean the bus has no accessibility equipment.";

/** The result field each descriptive URBS field is returned as. */
const OUTPUT_FIELD: Record<DescriptiveField, string> = {
  NOME_COR: "color",
  SOMENTE_CARTAO: "card_only",
  NOME: "name",
  TIPO: "type",
  GRUPO: "group",
  PONTO: "stop_name",
  TABELA: "table",
  ADAPT: "adapt",
};

/**
 * For descriptive fields (other than ADAPT, which has ADAPT_MISSING_NOTE) that are empty in every row of the file: the
 * field looks missing or renamed, so the values it feeds (empty, or null for `card_only`) may not come from URBS. "" when none.
 */
export function emptyFieldsNote(fields: readonly DescriptiveField[]): string {
  const others = fields.filter((f) => f !== "ADAPT");
  if (others.length === 0) return "";
  const one = others.length === 1;
  return (
    `Every valid row of this file has ${one ? "an empty" : "empty"} ` +
    `${andList(others.map((f) => `${f} (\`${OUTPUT_FIELD[f]}\`)`))} field${one ? "" : "s"}, which ` +
    `real URBS exports fill in at least some rows: ${one ? "the field looks" : "these fields look"} missing or renamed ` +
    `in this file, so ${one ? "its" : "their"} empty or null values in the results may not come from URBS.`
  );
}

/** " N rows of <what> did not match the expected shape and were left out." with a leading space, or "" for none. */
export function skippedNote(skipped: number, what: string): string {
  if (skipped === 0) return "";
  return ` ${skipped} row${skipped === 1 ? "" : "s"} of ${what} did not match the expected shape and ${skipped === 1 ? "was" : "were"} left out.`;
}

/**
 * Base note, plus the count of skipped rows when there are any, plus ADAPT_MISSING_NOTE and emptyFieldsNote when they
 * apply, plus an age warning once more than URBS_MAX_AGE_DAYS have passed since the file's date.
 */
export function urbsNote({ file, date, skipped, emptyFields }: UrbsSource, now: Date): string {
  const missing = emptyFieldsNote(emptyFields);
  const days = (Date.parse(`${dateInCuritiba(now)}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000;
  const stale =
    days > URBS_MAX_AGE_DAYS
      ? ` The file is dated ${date}, ${days} days ago (more than ${URBS_MAX_AGE_DAYS}); lines and timetables may have changed. Download a newer export.`
      : "";
  return (
    `Read from the local file ${URBS_SUBDIR}/${file} in CURITIBAI_DATA_DIR (the newest of its kind there); this tool ` +
    "makes no network call. Each bus tool reads the newest file of its own kind, so their dates can differ: compare " +
    "`checked_at`. Published timetables, not real-time positions. Confirm with URBS before relying on it." +
    skippedNote(skipped, "the file") +
    (emptyFields.includes("ADAPT") ? ` ${ADAPT_MISSING_NOTE}` : "") +
    (missing ? ` ${missing}` : "") +
    stale
  );
}

export const NOT_AVAILABLE = (kind: UrbsKind) =>
  `URBS data is not shipped with this server. Download the daily file YYYY_MM_DD_${kind}.json.xz from ` +
  `${URBS_MIRROR_URL}, decompress it with \`xz -d\`, and put it in the folder "${URBS_SUBDIR}" inside ` +
  "CURITIBAI_DATA_DIR (see docs/local-data.md).";

/** True when loadUrbs failed because there is no file of the kind (or no CURITIBAI_DATA_DIR), not a bad one. */
export function isMissingUrbsFile(err: unknown): boolean {
  return err instanceof UrbsFileMissingError || (err instanceof LocalFileError && err.code !== "file_not_allowed");
}

/** The error result for a loadUrbs failure of `kind` (v0.6 codes); `hint`, when given, ends every message. */
export function urbsFailure(kind: UrbsKind, err: unknown, hint?: string): CallToolResult {
  const f = (code: ErrorCode, message?: string) => fail(code, [message, hint].filter(Boolean).join(" "));
  if (err instanceof LocalFileError && err.code === "file_not_allowed") return f("file_not_allowed");
  if (isMissingUrbsFile(err)) {
    return f("data_not_available", officialFirst(kind === "pois" ? CARTA_156_OFFICIAL : BUS_OFFICIAL, NOT_AVAILABLE(kind)));
  }
  if (err instanceof InvalidUrbsDataError) return f("invalid_data", err.message);
  return f(
    "invalid_data",
    `The newest ${kind} file could not be read. To use an older file instead, delete it or change its name (for ` +
      `example add .bad) in the ${URBS_SUBDIR} folder.`,
  );
}

/** Loads the newest file of `kind`, or the error result to return (v0.6 codes). */
export async function loadUrbsOrFail<K extends UrbsKind>(kind: K, hint?: string): Promise<UrbsFile<K> | CallToolResult> {
  try {
    return await loadUrbs(kind);
  } catch (err) {
    return urbsFailure(kind, err, hint);
  }
}

export function isFailure(x: object): x is CallToolResult {
  return "isError" in x;
}
