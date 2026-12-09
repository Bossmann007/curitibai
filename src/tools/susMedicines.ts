import { z } from "zod";
import {
  CHECKED_AT,
  LIST_DATE,
  LIST_VERSION,
  PICKUP,
  SOURCE_URL,
  SUS_MEDICINES,
  type SusMedicine,
} from "../sources/farmaciaCuritibana.js";
import { dateInCuritiba } from "../sources/detran.js";
import { fold } from "../text.js";
import { Int, IsoDate, ok, type ToolDef } from "./common.js";

export const susMedicinesInput = {
  query: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .optional()
    .describe("Medicine name or part of it, accents and case ignored (e.g. 'amoxicilina'). Omit to list all items."),
  limit: z.number().int().min(1).max(150).default(30).describe("Maximum items returned (default 30)."),
};

export const susMedicinesOutput = z.object({
  data: z.object({
    list_version: z.string(),
    list_date: IsoDate,
    total: Int,
    items: z.array(
      z.object({
        name: z.string(),
        strength: z.string().nullable(),
        form: z.string().nullable(),
        condition: z.string().nullable(),
      }),
    ),
    pickup: z.string(),
  }),
  source_url: z.string().url(),
  checked_at: IsoDate,
  note: z.string(),
});

/** The list is dated by the SMS; past this many days since LIST_DATE the note warns that it may be outdated. */
export const LIST_MAX_AGE_DAYS = 365;

const BASE_NOTE =
  "Unofficial; not affiliated with the Secretaria Municipal da Saúde (SMS) of Curitiba. Facts only (names, strengths, " +
  "forms, conditions) transcribed by hand from Anexo 3 of the SMS's 2026 document, which reproduces its Farmácia " +
  "Curitibana list. This tool makes no network call. Stock is not known: confirm at the pharmacy of the unidade de " +
  "saúde. No dosage or medical advice; ask the prescriber or the pharmacist. `condition` is the text printed next to " +
  "the item, null when none is printed; it is not a promise that the item is in stock.";

/**
 * Staleness: the list may be outdated once more than LIST_MAX_AGE_DAYS have passed since `listDate`. `today` is a
 * Curitiba date (YYYY-MM-DD). The SMS may also publish a newer version at any time; that is said in the note either way.
 */
export function listStaleNote(today: string, listDate: string = LIST_DATE): string {
  const days = (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${listDate}T00:00:00Z`)) / 86_400_000;
  return days > LIST_MAX_AGE_DAYS
    ? ` The list is dated ${listDate}, ${days} days ago (more than ${LIST_MAX_AGE_DAYS}); it may be outdated, and the SMS may have published a newer version.`
    : " The SMS may publish a newer version of the list at any time.";
}

function matches(item: SusMedicine, folded: string): boolean {
  return fold(item.name).includes(folded) || (item.strength !== null && fold(item.strength).includes(folded));
}

export function susMedicinesResult(
  { query, limit }: { query?: string | undefined; limit: number },
  now: Date,
  list: readonly SusMedicine[] = SUS_MEDICINES,
) {
  const folded = query === undefined ? "" : fold(query);
  const found = folded === "" ? list : list.filter((m) => matches(m, folded));
  const items = found.slice(0, limit).map(({ name, strength, form, condition }) => ({ name, strength, form, condition }));
  const none =
    found.length === 0
      ? " No item matches: that does not mean the medicine is unavailable. The list names the active ingredient, so try that, or ask the Central 156 or the unidade de saúde."
      : "";
  return {
    data: { list_version: LIST_VERSION, list_date: LIST_DATE, total: found.length, items, pickup: PICKUP },
    source_url: SOURCE_URL,
    checked_at: CHECKED_AT,
    note: `${BASE_NOTE}${none}${listStaleNote(dateInCuritiba(now))}`,
  };
}

export const susMedicines: ToolDef<typeof susMedicinesInput, typeof susMedicinesOutput> = {
  name: "sus_medicines",
  title: "Medicines on Curitiba's Farmácia Curitibana list (SUS, bundled)",
  description:
    "Medicines on the standard list (Farmácia Curitibana) of Curitiba's Secretaria Municipal da Saúde: name, strength, form and the condition to get it free at a unidade de saúde with a SUS prescription. Bundled, dated list with its version; no network call. No stock, prices or medical advice. Read-only.",
  inputSchema: susMedicinesInput,
  outputSchema: susMedicinesOutput,
  annotations: { openWorldHint: false },
  handler: async (args) => ok(susMedicinesResult(args, new Date())),
};
