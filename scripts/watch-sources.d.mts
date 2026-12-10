// Types for scripts/watch-sources.mjs, so the tests can import it (the script itself is plain JavaScript).

export interface Check {
  tool: string;
  host: string;
  args: Record<string, unknown>;
  need?: string;
}
export interface Failure {
  tool: string;
  host: string;
  error: string;
}
export const ISSUE_TITLE: string;
export const MESSAGE_MAX: number;
export const CHECKS: readonly Check[];
export const SKIPPED: Readonly<Record<string, string>>;
export function clean(text: unknown): string;
export function failureOf(check: Check, outcome: { result?: unknown; thrown?: unknown }): Failure | null;
export function unwatched(names: string[]): Failure[];
export function report(failures: Failure[], now: Date): string;
