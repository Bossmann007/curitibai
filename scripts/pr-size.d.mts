// Types for scripts/pr-size.mjs, so the tests can import it (the script itself is plain JavaScript).

export interface NumstatRow {
  path: string;
  lines: number;
  added?: number;
  deleted?: number;
  /** Old path of a rename. */
  from?: string;
}
export const LIMIT: number;
export const EXPLANATION: string;
export const RENAME_FILE_MAX: number;
export function isExcluded(path: string): boolean;
export function parseNumstat(text: string): NumstatRow[];
export function explanationReason(body: string | undefined): string | null;
export function explanationKind(reason: string | null): { kind: "generated"; files: string[] } | { kind: "rename" } | null;
export function checkPrSize(
  rows: NumstatRow[],
  body: string | undefined,
  limit?: number,
  fullLines?: (path: string) => number,
  headOf?: (path: string) => string,
): { total: number; counted: NumstatRow[]; ok: boolean; explained: boolean; note?: string };
