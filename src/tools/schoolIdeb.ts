import { z } from "zod";
import { SourceUnavailableError } from "../http.js";
import {
  EXPECTED_BYTES,
  IdebFailedError,
  idebStage,
  INEP_RESULTS_PAGE,
  INEP_TLS_NOTE,
  InepTlsError,
  isoFromHttpDate,
  LATEST_EDITION,
  UnsafeDirError,
  zipUrl,
  type StageAnswer,
} from "../sources/ideb.js";
import { ArchiveError, LayoutError, NETWORKS, STAGES, type Stage } from "../sources/idebArchive.js";
import { fold } from "../text.js";
import { envelope, fail, failFrom, Int, IsoDateTime, ok, type ToolDef } from "./common.js";

export const schoolIdebInput = {
  query: z.string().trim().min(2).max(80).optional().describe("School name or part of it, accents and case ignored."),
  inep_code: z.string().regex(/^\d{8}$/).optional().describe("8-digit INEP school code."),
  stage: z.enum(STAGES).optional().describe("Stage. Omit for both."),
  limit: z.number().int().min(1).max(50).default(10).describe("Maximum schools returned (default 10)."),
};

export const schoolIdebOutput = envelope(
  z.object({
    status: z.enum(["ready", "downloading"]),
    edition: Int,
    file_last_modified: IsoDateTime.nullable(),
    total: Int,
    schools: z.array(
      z.object({
        inep_code: z.string(),
        name: z.string(),
        network: z.enum(NETWORKS),
        stage: z.enum(STAGES),
        results: z.array(z.object({ year: Int, ideb: z.number().nullable(), target: z.number().nullable() })),
      }),
    ),
    note: z.string(),
  }),
);

const STAGE_PT: Record<Stage, string> = { anos_iniciais: "anos iniciais", anos_finais: "anos finais" };

/** INEP's legend for the markers read as null, from the 2025 files' notes. */
export const IDEB_NOTE =
  "Sorted by school name, then stage; never by score: an IDEB score is not a ranking. ideb is INEP's observed IDEB " +
  "(VL_OBSERVADO) as published; null means INEP published no number: '-' (no result) or ND (too few SAEB " +
  "participants; ND*, ND**, ND***: not published at the school's or Secretaria's request, or after lost test " +
  "material, per INEP's notes). target is INEP's first-cycle goal (VL_PROJECAO), published for 2007 to 2021; null " +
  "after 2021. The file is kept, filtered to Curitiba, in the user's temp folder (curitibai/ideb); the OS may clear " +
  "it, which makes the next call download it again.";

function mb(bytes: number): number {
  return Math.round(bytes / 1_000_000);
}

export function idebLicenseNote(url: string, lastModified: string | null): string {
  return (
    `Source: INEP, Ideb resultados por escola (${url}${lastModified ? `, file of ${lastModified}` : ""}); filtered to ` +
    "Curitiba by CuritibAI. Licence: Creative Commons Attribution (dados.gov.br dataset 'Índice de Desenvolvimento da " +
    "Educação Básica (Ideb)'); Decreto 8.777/2016 asks for credit only. Values are unchanged and only selected " +
    "columns are returned; no score is computed. Format conversions: a comma decimal is read as a number and INEP's " +
    "non-numeric markers as null; a school name over 300 characters is cut, ending in '…'. Downloaded from INEP by this computer, not by CuritibAI. Unofficial; not " +
    "affiliated with INEP."
  );
}

function failIdeb(err: unknown) {
  const cause = err instanceof IdebFailedError ? err.cause : err;
  if (cause instanceof InepTlsError) return fail("source_unavailable", INEP_TLS_NOTE);
  if (cause instanceof UnsafeDirError) {
    return fail("source_unavailable", "The temp folder curitibai/ideb is not a private folder of this user; nothing was written.");
  }
  if (cause instanceof LayoutError) return fail("layout_changed", "INEP's IDEB file no longer has the expected columns; a new release is needed.");
  if (cause instanceof ArchiveError) return fail("invalid_data", "INEP's IDEB file could not be read safely; nothing was kept.");
  const again = err instanceof IdebFailedError ? " The download is tried again after 10 minutes." : "";
  if (cause instanceof SourceUnavailableError) return failFrom(cause, `INEP's IDEB download failed.${again}`);
  return failFrom(cause);
}

export const schoolIdeb: ToolDef<typeof schoolIdebInput, typeof schoolIdebOutput> = {
  name: "school_ideb",
  title: "IDEB results of Curitiba public schools (INEP)",
  description:
    "IDEB results of Curitiba's public schools from INEP, per school: code, name, network, stage, observed IDEB per " +
    "edition and INEP target (to 2021). Downloads INEP's file (80-112 MB) to the user's temp folder on first use. " +
    "Sorted by name, never by score. Read-only.",
  inputSchema: schoolIdebInput,
  outputSchema: schoolIdebOutput,
  handler: async ({ query, inep_code, stage, limit }) => {
    const stages: Stage[] = stage ? [stage] : [...STAGES];
    // Each stage on its own: one stage's failure does not hide the other's rows; the call fails only when all failed.
    const answers: StageAnswer[] = [];
    const failed: { stage: Stage; err: unknown }[] = [];
    for (const s of stages) {
      try {
        answers.push(idebStage(s));
      } catch (err) {
        failed.push({ stage: s, err });
      }
    }
    if (answers.length === 0) return failIdeb(failed[0]!.err);
    const notes: string[] = [];
    for (const f of failed) {
      const text = (failIdeb(f.err).content[0] as { text: string }).text;
      const message = (JSON.parse(text) as { message?: string }).message ?? "";
      notes.push(`The ${STAGE_PT[f.stage]} results are not available now: ${message}`.trim());
    }
    const downloading = answers.filter((a) => a.status === "downloading");
    if (downloading.length > 0) {
      const what = downloading.map((a) => `${STAGE_PT[a.stage]}, cerca de ${mb(a.status === "downloading" ? a.bytes : EXPECTED_BYTES[a.stage])} MB`).join("; ");
      notes.push(`Baixando dados do INEP (${what}) para a pasta temporária do usuário; pergunte de novo em 2-5 min.`);
    }
    const q = query ? fold(query) : null;
    const rows: z.infer<typeof schoolIdebOutput>["data"]["schools"] = [];
    let edition = 0;
    let lastModified: string | null = null;
    let fetchedAt: string | null = null;
    for (const a of answers) {
      if (a.status !== "ready") continue;
      const c = a.cache;
      edition = Math.max(edition, c.edition);
      const lm = isoFromHttpDate(c.last_modified);
      if (lm && (!lastModified || lm > lastModified)) lastModified = lm;
      if (!fetchedAt || c.checked_at > fetchedAt) fetchedAt = c.checked_at;
      const copy = `the copy of ${c.downloaded_at.slice(0, 10)} (edition ${c.edition}) is used`;
      if (c.newer_unreadable !== null) {
        notes.push(`INEP published the ${STAGE_PT[a.stage]} file of edition ${c.newer_unreadable}, which this CuritibAI version cannot read; ${copy}. A new release is needed.`);
      } else if (c.refresh_error === "tls") {
        notes.push(`INEP's certificate chain changed, so whether the ${STAGE_PT[a.stage]} file changed could not be checked; ${copy}. A new release is needed.`);
      } else if (c.refresh_error === "unreadable") {
        notes.push(`INEP's new ${STAGE_PT[a.stage]} file could not be read by this version; ${copy}. A new release is needed.`);
      } else if (c.refresh_error === "unreachable") {
        notes.push(`INEP could not be asked whether the ${STAGE_PT[a.stage]} file changed; ${copy}.`);
      }
      if (a.refreshing) notes.push(`A newer INEP file for ${STAGE_PT[a.stage]} is being checked; this answer uses the copy of ${c.downloaded_at.slice(0, 10)}.`);
      if (new Date().getUTCFullYear() - c.edition >= 2) {
        notes.push(`Edition ${c.edition} is the newest INEP file found; INEP publishes every two years and no newer file was found.`);
      }
      for (const s of c.schools) {
        if (inep_code && s.inep_code !== inep_code) continue;
        if (q && !fold(s.name).includes(q)) continue;
        rows.push({
          inep_code: s.inep_code,
          name: s.name,
          network: s.network,
          stage: a.stage,
          results: c.years.map((year, i) => ({ year, ideb: s.observed[i] ?? null, target: s.target[i] ?? null })),
        });
      }
    }
    rows.sort((x, y) => {
      const a = fold(x.name);
      const b = fold(y.name);
      return a < b ? -1 : a > b ? 1 : STAGES.indexOf(x.stage) - STAGES.indexOf(y.stage);
    });
    notes.push(IDEB_NOTE);
    const url = stage ? zipUrl(stage, edition || LATEST_EDITION) : INEP_RESULTS_PAGE;
    return ok({
      data: {
        status: downloading.length > 0 ? ("downloading" as const) : ("ready" as const),
        edition: edition || LATEST_EDITION,
        file_last_modified: lastModified,
        total: rows.length,
        schools: rows.slice(0, limit),
        note: notes.join(" "),
      },
      source_url: url,
      fetched_at: fetchedAt ?? new Date().toISOString(),
      license_note: idebLicenseNote(url, lastModified),
    });
  },
  annotations: { openWorldHint: true },
};
