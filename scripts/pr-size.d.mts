// Types for scripts/pr-size.mjs, so the tests can import it (the script itself is plain JavaScript).

export interface NumstatRow {
  path: string;
  lines: number;
  /** Old path of a rename. */
  from?: string;
}
export const LIMIT: number;
export const EXPLANATION: string;
export function isExcluded(path: string): boolean;
export function parseNumstat(text: string): NumstatRow[];
export function explanationReason(body: string | undefined): string | null;
export function explanationKind(reason: string | null): { kind: "generated"; files: string[] } | { kind: "rename"; from: string; to: string } | null;
export function isRenameDiff(diff: string, from: string, to: string): boolean;
export function checkPrSize(
  rows: NumstatRow[],
  body: string | undefined,
  limit?: number,
  fullLines?: (path: string) => number,
  headOf?: (path: string) => string,
  swapped?: (path: string, from: string | undefined, oldName: string, newName: string) => boolean,
): { total: number; counted: NumstatRow[]; ok: boolean; explained: boolean; note?: string };
export const RELEASE_FILES: string[];
export function verifyRelease(input: {
  changed: { status: string; path: string }[];
  baseFragments: { name: string; text: string }[];
  headFragmentPaths: string[];
  base: { packageJson: string; packageLock: string; serverJson: string; changelog: string };
  head: Record<string, string | Uint8Array>;
}): { ok: true; version: string; fragments: number } | { ok: false; why: string };
