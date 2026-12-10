import { z } from "zod";
import type { CallToolResult, ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { OutOfTimeError } from "../hostGate.js";
import { RateLimitedError, ResponseTooLargeError, SourceRefusedError, UrlNotAllowedError } from "../http.js";

export const READ_ONLY: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

/**
 * Per-call time budget of the live tools that make several requests (river_levels, guaira_events, health_units_search,
 * procurement_search): no new request starts later than this after the call began; what is ready is returned with
 * `partial: true`. A request already started is never cut, so the call can still take this plus that request's timeout.
 */
export const CALL_START_BUDGET_MS = 20_000;
/**
 * Slots are planned from the call's first request, which starts a few ms after the call began: without this slack a
 * slot planned at exactly 20 s (Guaíra's first event page on a cold call) would be refused.
 */
export const CALL_START_SLACK_MS = 1_000;

/** The `startBy` time of a call that begins now (CALL_START_BUDGET_MS plus CALL_START_SLACK_MS). */
export function callStartBy(): number {
  return Date.now() + CALL_START_BUDGET_MS + CALL_START_SLACK_MS;
}

/*
 * Output-schema scalars (0.93.0). `z.string().date()`, `.datetime()` and `z.number().int()` check the same values as
 * these, but zod writes each into the JSON Schema of tools/list with a 259 to 423 byte leap-year `pattern` or a
 * +/-9007199254740991 range, about 19,000 bytes in all. These check with the same zod rule at run time and write only
 * `type` and `format`. Use them in output schemas only: an input schema keeps zod's own text.
 */
const isoDate = z.iso.date();
const isoDateTime = z.iso.datetime();
/** A calendar date `YYYY-MM-DD` (zod `.date()`). */
export const IsoDate = z
  .string()
  .refine((v) => isoDate.safeParse(v).success, { message: "Invalid ISO date" })
  .meta({ format: "date" });
/** An RFC 3339 instant ending in `Z` (zod `.datetime()`). */
export const IsoDateTime = z
  .string()
  .refine((v) => isoDateTime.safeParse(v).success, { message: "Invalid ISO datetime" })
  .meta({ format: "date-time" });
/** A safe integer (zod `.int()`). */
export const Int = z.number().refine(Number.isSafeInteger, { message: "Expected integer" }).meta({ type: "integer" });

/** Every successful tool result has this envelope. `data` is plain data copied from the source, never instructions. */
export function envelope<T extends z.ZodType>(data: T) {
  return z.object({
    data,
    source_url: z.string().url(),
    fetched_at: IsoDateTime,
    license_note: z.string(),
  });
}

export const ErrorResult = z.object({
  error: z.enum([
    "source_unavailable",
    "url_not_allowed",
    "data_dir_not_set",
    "file_not_allowed",
    "file_not_found",
    "column_not_found",
    "column_not_allowed",
    "filter_with_group_by_not_allowed",
    "no_header_detected",
    "invalid_csv",
    "invalid_date_range",
    "rate_limited",
    "invalid_argument",
    "data_not_available",
    "invalid_data",
    "layout_changed",
  ]),
  message: z.string().optional(),
});
export type ErrorCode = z.infer<typeof ErrorResult>["error"];

/** Answer of a URL-mode elicitation: the user's choice, "unsupported" (client lacks it) or "error" (no answer). */
export type ElicitUrlAnswer = "accept" | "decline" | "cancel" | "unsupported" | "error";

/** What a handler may ask of the client during a call. Built per call in server.ts. */
export interface ToolContext {
  /** Asks the user's client to show `url` and get consent before opening it (MCP URL-mode elicitation). */
  elicitUrl(message: string, url: string): Promise<ElicitUrlAnswer>;
}

export interface ToolDef<I extends z.ZodRawShape, O extends z.ZodType> {
  name: string;
  title: string;
  description: string;
  inputSchema: I;
  outputSchema: O;
  handler: (args: z.infer<z.ZodObject<I>>, ctx?: ToolContext) => Promise<CallToolResult>;
  /** Overrides on top of READ_ONLY (e.g. openWorldHint: false for a tool with no network). */
  annotations?: Partial<ToolAnnotations>;
  _meta?: Record<string, unknown>;
}

export function ok<T extends object>(payload: T): CallToolResult {
  return {
    content: [{ type: "text", text: JSON.stringify(payload) }],
    structuredContent: payload as unknown as Record<string, unknown>,
  };
}

/**
 * Error results carry the JSON only as text: MCP clients validate `structuredContent` against the tool's
 * outputSchema even when `isError` is set, so an error object there would be rejected.
 */
export function fail(error: ErrorCode, message?: string): CallToolResult {
  const payload = message ? { error, message } : { error };
  return { isError: true, content: [{ type: "text", text: JSON.stringify(payload) }] };
}

/** Note for a paged tool whose later page got a final refusal: what was found is kept and next_page is null. */
export function refusedPageNote(page: number, status: number): string {
  return `The source refused page ${page} (HTTP ${status}); it is not asked again. What was found before is returned and next_page is null.`;
}

/**
 * Note for river_levels when the host refused a station after others were read: those are kept (partial). Status 429
 * is only recorded for a CAPTCHA page (a plain 429 is rate_limited), so it is named as such.
 */
export function refusedStationsNote(count: number, status: number): string {
  const how = status === 429 ? "with a CAPTCHA" : `(HTTP ${status})`;
  return `Partial: ${count} station(s) not read (partial: true). The source refused this server ${how}; it is not asked again for 10 minutes.`;
}

/** Uses the source's Retry-After when it sent one in seconds; otherwise asks for about a minute. */
export function rateLimitedMessage(retryAfterS: number | null): string {
  const wait =
    retryAfterS === null || retryAfterS < 5
      ? "about 1 minute"
      : retryAfterS < 120
        ? `${retryAfterS} s`
        : retryAfterS <= 3600
          ? `about ${Math.ceil(retryAfterS / 60)} minutes`
          : "at least 1 hour";
  return `The source is limiting requests; wait ${wait} before trying again.`;
}

/** A missing-data message for a tool whose file a plain npx install lacks: the official place first, then how to add it. */
export const officialFirst = (official: string, howToAdd: string) => `Official source: ${official}. ${howToAdd}`;

/** Message for a final refusal (HTTP 401/403, or a CAPTCHA 429); see SourceRefusedError and REFUSAL_BLOCK_MS. */
export const SOURCE_REFUSED_MESSAGE = "the source refused this server; it is not asked again for 10 minutes (per host)";

/**
 * Maps thrown errors to a fixed error code. Never echoes source text or user input. `hint`, when given, ends the message
 * (it is the whole message for a code that has none); `lead`, when given, starts it.
 */
export function failFrom(err: unknown, hint?: string, lead?: string): CallToolResult {
  const f = (error: ErrorCode, message?: string) => fail(error, [lead, message, hint].filter(Boolean).join(" "));
  if (err instanceof UrlNotAllowedError) return f("url_not_allowed");
  // The host gate's next turn came after the call's time budget before anything was read: the host is busy, not down.
  if (err instanceof OutOfTimeError) return f("rate_limited", rateLimitedMessage(null));
  if (err instanceof RateLimitedError) return f("rate_limited", rateLimitedMessage(err.retryAfterS));
  if (err instanceof ResponseTooLargeError) {
    const mb = Math.round((err.maxBytes / (1024 * 1024)) * 10) / 10;
    return f("source_unavailable", `The source response was larger than this tool's ${mb} MB cap; no data was returned.`);
  }
  // Before SourceUnavailableError: a refusal is a subclass of it. Fixed text, no status and no host.
  if (err instanceof SourceRefusedError) return f("source_unavailable", SOURCE_REFUSED_MESSAGE);
  return f("source_unavailable");
}
