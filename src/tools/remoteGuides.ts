import { createHash } from "node:crypto";
import { z } from "zod";
import { InvalidPublishedError, loadFixed, PUBLISHED_ORIGIN, remoteDataEnabled } from "../sources/publishedData.js";
import { VERSION } from "../config.js";
import { queryWords } from "./cityServicesSearch.js";
import type { GuideDef } from "./cityServiceGuide.js";

/**
 * Hand-written guides read at run time (docs/adr/0019): all of guides/guides.json in one fetch from one fixed URL, the
 * release tag of this package's version (package.json), never a URL built from the query. Served equals reviewed: the
 * body's sha256 must be GUIDES_SHA256 (scripts/build-guides.mjs prints it; test/remoteGuides.test.ts fails on drift).
 */
export const GUIDES_SHA256 = "c60a3956d08d8f6bbba0b974c4b8540d6581150153fe8c02d52e40d389f67bfb";
export const GUIDES_MAX_BYTES = 1_000_000;
const PATH_PREFIX = `/Bossmann007/curitibai/refs/tags/v${VERSION}/guides`;
export const GUIDES_URL = `${PUBLISHED_ORIGIN}${PATH_PREFIX}/guides.json`;

const Text = z.string().min(1).max(5000).regex(/^[^\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Zl}\p{Zp}\u{E0100}-\u{E01EF}]*$/u);
const Words = z.array(Text).max(50);
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Link = z.union([z.strictObject({ fixed: z.string() }), z.enum(["carta_page", "carta_online"])]);
const Step = z.strictObject({ action: Text, consent: Text.optional(), types: Words.optional(), link: Link.optional() });
const Guide = z.strictObject({
  title: Text,
  what: Text,
  carta: z.array(Words),
  notFor: Words.optional(),
  needs: z.strictObject({ words: Words, bare: z.array(Words) }).optional(),
  steps: z.array(Step).min(2).max(10),
  note: Text.optional(),
  fromWebSearchAt: Day.optional(),
  fromDocument: z.strictObject({ checkedAt: Day, licenseNote: Text }).optional(),
});
export const GUIDE_ID = /^[a-z0-9][a-z0-9_]*$/;
const GuidesFile = z.strictObject({ "@generated": z.string(), format: z.literal(1), guides: z.record(z.string().regex(GUIDE_ID), Guide) });

type Allowed = (raw: string) => string | null;
const deepFreeze = <T>(o: T): T =>
  Object.freeze(Object.values(o as object).forEach((v) => typeof v === "object" && v !== null && deepFreeze(v)) ?? o);

/**
 * The guides, or null: the whole file is refused when its sha256 is not `sha`, it fails the schema, an id of `ids` (the
 * package's stubs) is missing, any other id is in `reserved` (names the package uses: a file guide never takes one), a first step is not `firstStep` (a risk guide starts with its emergency step, so it is never served
 * from here), a Carta query has no word once folded (it would route every title), a notFor or needs.words entry is not
 * one folded word (titleRoutesTo compares those as written, so "Saúde" would never match), a step with a link has no consent
 * text, or a fixed link is not `allowed(url) === url`. Ids not in `ids`
 * are file-only guides (title and routing from the file), reached only through carta_id.
 */
export function parseGuidesFile(
  body: string,
  ids: readonly string[],
  reserved: readonly string[],
  firstStep: unknown,
  allowed: Allowed,
  sha = GUIDES_SHA256,
): Record<string, GuideDef> | null {
  if (createHash("sha256").update(body, "utf8").digest("hex") !== sha) return null;
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return null;
  }
  // The keys as written: zod drops a "__proto__" key silently, and a dropped guide must refuse the file too.
  const parsed = GuidesFile.safeParse(json);
  if (!parsed.success) return null;
  const keys = Object.keys((json as { guides: object }).guides);
  if (keys.length !== Object.keys(parsed.data.guides).length || !ids.every((id) => keys.includes(id))) return null;
  if (keys.some((id) => !ids.includes(id) && reserved.includes(id))) return null;
  const valid = Object.values(parsed.data.guides).every(
    (g) =>
      JSON.stringify(g.steps[0]) === JSON.stringify(firstStep) &&
      g.carta.every((q) => queryWords(q.join(" ")).length > 0) &&
      [...(g.notFor ?? []), ...(g.needs?.words ?? [])].every((w) => JSON.stringify(queryWords(w)) === JSON.stringify([w])) &&
      g.steps.every((s) => s.link === undefined || (s.consent !== undefined && (typeof s.link === "string" || allowed(s.link.fixed) === s.link.fixed))),
  );
  return valid ? deepFreeze(parsed.data.guides) : null;
}

/**
 * The checked guides (frozen), or null when remote reading is off or the file is missing, unreadable or refused. An
 * optional file for the shared raw.githubusercontent.com gate: a failure here (3 s timeout) never pauses events or phones.
 */
export async function loadRemoteGuides(ids: readonly string[], reserved: readonly string[], firstStep: unknown, allowed: Allowed) {
  if (!remoteDataEnabled()) return null;
  try {
    return await loadFixed(GUIDES_URL, PATH_PREFIX, GUIDES_MAX_BYTES, (body) => {
      const guides = parseGuidesFile(body, ids, reserved, firstStep, allowed);
      if (guides === null) throw new InvalidPublishedError();
      return guides;
    }, true);
  } catch {
    return null;
  }
}
