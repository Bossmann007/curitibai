// Types for scripts/coverage-report.mjs, so the tests can import it (the script itself is plain JavaScript).

export type AppStatus = "data" | "guide" | "partial" | "none" | "extra" | "out_of_scope";
export type Coverage = "data" | "guide" | "none";
export interface CategoryCount {
  category: string;
  total: number;
  data: number;
  guide: number;
  guide_generated: number;
  none: number;
  reachable_pct: number;
}
export interface AppReport {
  rows: number;
  gated: number;
  data: number;
  guide: number;
  partial: number;
  none: number;
  extra: number;
  out_of_scope: string[];
  covered: number;
  covered_pct: number;
  covered_pct_all_rows: number;
  not_covered: string[];
}
export interface SkipEntry {
  id: number;
  reason: string;
  note: string;
}
export interface GeneratedOnly {
  id: number | null;
  category: string;
  title: string;
  usefulness: 1 | 2 | 3;
}
export interface CartaReport {
  total: number;
  data: number;
  guide: number;
  guide_generated: number;
  none: number;
  data_pct: number;
  guide_pct: number;
  guide_generated_pct: number;
  none_pct: number;
  reachable_pct: number;
  reachable_without_generated_pct: number;
  generated_only_skipped: number;
  generated_only_unreviewed: number;
  skip_stale: number;
  uncovered_by_usefulness: { everyday: number; other: number; business_or_internal: number };
  categories: CategoryCount[];
  uncovered: { category: string; title: string; usefulness: 1 | 2 | 3 }[];
  generated_only: GeneratedOnly[];
  unreviewed: GeneratedOnly[];
  stale: { id: number; title: string | null; why: string }[];
}
export const TOP_UNCOVERED: number;
export const GUIDE_TERMS: Record<string, string[][]>;
export const GUIDE_NOT_FOR: Record<string, string[]>;
export const BARE_FILLER: string[];
export const GUIDE_NEEDS: Record<string, { words: string[]; bare: string[][] }>;
export interface GuideRouting {
  carta: string[][];
  notFor?: string[];
  needs?: { words: string[]; bare: string[][] };
}
export function fileOnlyGuides(json: { guides: Record<string, GuideRouting> }, packageIds: string[]): Record<string, GuideRouting>;
export const FILE_ONLY_GUIDES: Record<string, GuideRouting>;
export const GENERIC_GUIDE_URL: RegExp;
export const GENERATED_VIA: string;
export const DATA_RULES: { tool: string; terms: string[][] }[];
export const ACTION_WORDS: Set<string>;
export const EVERYDAY_WORDS: Set<string>;
export const BUSINESS_WORDS: Set<string>;
export function usefulness(item: { cat: string; title: string }): 1 | 2 | 3;
export class InputError extends Error {}
export const SKIP_REASONS: string[];
export const SKIPS_PATH: string;
export function cartaId(url: unknown): number | null;
export function parseSkips(json: unknown): SkipEntry[];
export function titleWords(text: string): string[];
export function classifyService(title: string, url?: string): { coverage: Coverage; via: string | null };
export function parseAppTable(markdown: string): { feature: string; status: AppStatus }[];
export function appReport(rows: { feature: string; status: AppStatus }[]): AppReport;
export function cartaItems(json: unknown): { cat: string; title: string; url?: string }[];
export function cartaReport(items: { cat: string; title: string; url?: string }[], skips?: SkipEntry[]): CartaReport;
export function summary(app: AppReport, carta: CartaReport | null): { app: AppReport; carta: Omit<CartaReport, "uncovered" | "generated_only" | "unreviewed" | "stale"> | null };
export function main(
  argv: string[],
  env?: Record<string, string | undefined>,
  out?: (line: string) => void,
  err?: (line: string) => void,
): number;
