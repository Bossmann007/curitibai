import { z } from "zod";
import { SourceUnavailableError, UrlNotAllowedError } from "../http.js";
import { FileTooLargeError, LocalFileError } from "../localfs.js";
import {
  ANP_DATASET_URL,
  ANP_LICENSE,
  buildFuel,
  DEFAULT_UNITS,
  FUEL_FILE,
  FUEL_MAX_BYTES,
  type FuelData,
  FuelLayoutError,
  loadLocalFuel,
  PRODUCT_KEYS,
  PRODUCTS,
  type Product,
} from "../sources/anp.js";
import {
  type DataOrigin,
  InvalidPublishedError,
  loadLocalOrPublished,
  NotPublishedError,
  publishedUrl,
  REMOTE_DATA_ENV,
} from "../sources/publishedData.js";
import { foldKey } from "../text.js";
import { envelope, fail, failFrom, Int, IsoDate, ok, type ToolDef } from "./common.js";

/** Newest collection date older than this many days: the note says the copy may be stale. */
export const FUEL_STALE_DAYS = 14;
/** Scheduled time (UTC) of the weekly collection in .github/workflows/fuel-prices.yml (test/workflows.test.ts checks it). */
export const FUEL_RUN_UTC = "Saturday 11:41";

export const fuelPricesInput = {
  product: z.enum(PRODUCT_KEYS).describe("Product."),
  bairro: z.string().trim().min(2).max(60).optional().describe("Bairro name, accents and case ignored. Omit for the whole city."),
  limit: z.number().int().min(1).max(100).default(30).describe("Maximum rows returned (default 30)."),
};

export const fuelPricesOutput = envelope(
  z.object({
    product: z.string(),
    unit: z.string(),
    collected_from: IsoDate.nullable(),
    collected_to: IsoDate.nullable(),
    total: Int,
    rows: z.array(
      z.object({ brand: z.string(), address: z.string(), bairro: z.string(), price_brl: z.number(), collected_on: IsoDate }),
    ),
    stale: z.boolean(),
    note: z.string(),
  }),
);

export const FUEL_LICENSE_NOTE =
  `${ANP_LICENSE}. ${ANP_DATASET_URL}. Only Curitiba rows and selected fields; values unchanged except the format: ` +
  '"6,49" as the number 6.49, dd/mm/yyyy as ISO dates, street, number and complement joined with ", ". ' +
  "Unofficial; not affiliated with ANP.";

const NOTE =
  "Prices per station as ANP's weekly survey published them; this tool computes no average, minimum or ranking. " +
  "Newest collection first; total counts every match before limit. Station company names and CNPJs are not kept.";

const READ_FROM: Record<DataOrigin, string> = {
  local: `Read from the local file ${FUEL_FILE} in CURITIBAI_DATA_DIR, written by scripts/fetch-fuel-prices.mjs. `,
  published:
    `Read from the copy of ${FUEL_FILE} that this project's weekly collection publishes (${publishedUrl(FUEL_FILE)}), ` +
    `cached 1 hour; set ${REMOTE_DATA_ENV}=0 to turn it off. `,
};

const NOT_AVAILABLE =
  `No fuel prices file. Run scripts/fetch-fuel-prices.mjs to write ${FUEL_FILE} in CURITIBAI_DATA_DIR, ` +
  `or leave ${REMOTE_DATA_ENV} unset to read the published copy (see docs/local-data.md).`;

const NOT_PUBLISHED =
  `No local ${FUEL_FILE} and no published copy yet: the weekly GitHub collection publishes it ` +
  `(scheduled ${FUEL_RUN_UTC} UTC; GitHub can delay it); try again after that.`;

const LAYOUT_CHANGED = `${FUEL_FILE} does not have the expected shape; the collector or ANP's layout may have changed.`;

const DAY_MS = 24 * 60 * 60 * 1000;

function address(r: { street: string; number: string; complement: string }): string {
  return [r.street, r.number, r.complement].filter((s) => s !== "").join(", ");
}

/** The answer for already loaded rows. */
export function fuelPricesResult(
  data: FuelData,
  args: { product: Product; bairro?: string | undefined; limit: number },
  now: Date,
  origin: DataOrigin,
) {
  const produto = PRODUCTS[args.product];
  const bairro = args.bairro === undefined ? undefined : foldKey(args.bairro);
  const matches = data.rows.filter((r) => r.product === produto && (bairro === undefined || foldKey(r.bairro) === bairro));
  const all = matches.map((r) => ({
    brand: r.brand,
    address: address(r),
    bairro: r.bairro,
    price_brl: r.price_brl,
    collected_on: r.collected_on,
  }));
  all.sort(
    (a, b) =>
      b.collected_on.localeCompare(a.collected_on) ||
      a.bairro.localeCompare(b.bairro, "pt-BR") ||
      a.address.localeCompare(b.address, "pt-BR"),
  );
  const dates = all.map((r) => r.collected_on);
  const collectedTo = dates.length > 0 ? dates[0]! : null;
  // Staleness of the whole copy: its newest collection date of any product.
  const newest = data.rows.reduce<string | null>((m, r) => (m === null || r.collected_on > m ? r.collected_on : m), null);
  const stale = newest === null || now.getTime() - Date.parse(`${newest}T00:00:00Z`) > FUEL_STALE_DAYS * DAY_MS;
  const unit = data.rows.find((r) => r.product === produto)?.unit ?? DEFAULT_UNITS[args.product];
  const empty =
    all.length === 0
      ? args.bairro === undefined
        ? " No row for this product in the copy."
        : " No row for this product in that bairro (bairro names as ANP writes them); omit bairro for the whole city."
      : "";
  return {
    data: {
      product: produto,
      unit,
      collected_from: dates.length > 0 ? dates[dates.length - 1]! : null,
      collected_to: collectedTo,
      total: all.length,
      rows: all.slice(0, args.limit),
      stale,
      note:
        READ_FROM[origin] +
        NOTE +
        empty +
        (stale
          ? ` The newest collection in the copy is more than ${FUEL_STALE_DAYS} days old (stale: true): ANP may not have published a new week, or the weekly collection may have stopped.`
          : ""),
    },
    source_url: ANP_DATASET_URL,
    fetched_at: data.fetchedAt,
    license_note: FUEL_LICENSE_NOTE,
  };
}

export const fuelPrices: ToolDef<typeof fuelPricesInput, typeof fuelPricesOutput> = {
  name: "fuel_prices",
  title: "Curitiba fuel prices per station (ANP weekly survey)",
  description:
    "Fuel prices at Curitiba stations from ANP's weekly survey (not affiliated; last 4 weeks): brand, address, bairro, " +
    "sale price and collection date, newest first, as published. Gasolina, etanol, diesel, GNV or GLP (13 kg). " +
    "No averages or rankings; no station company names or CNPJs. Read-only.",
  inputSchema: fuelPricesInput,
  outputSchema: fuelPricesOutput,
  handler: async (args) => {
    let data: FuelData;
    let origin: DataOrigin;
    try {
      ({ data, origin } = await loadLocalOrPublished(loadLocalFuel, FUEL_FILE, FUEL_MAX_BYTES, buildFuel));
    } catch (err) {
      if (err instanceof LocalFileError) {
        return err.code === "file_not_allowed" ? fail("file_not_allowed") : fail("data_not_available", NOT_AVAILABLE);
      }
      if (err instanceof FileTooLargeError) return fail("invalid_data", `${FUEL_FILE} is larger than ${FUEL_MAX_BYTES / 1024} KB.`);
      if (err instanceof FuelLayoutError) return fail("layout_changed", LAYOUT_CHANGED);
      if (err instanceof NotPublishedError) return fail("data_not_available", NOT_PUBLISHED);
      if (err instanceof InvalidPublishedError) return fail("invalid_data", `The published ${FUEL_FILE} is not valid JSON.`);
      if (err instanceof SourceUnavailableError || err instanceof UrlNotAllowedError) return failFrom(err);
      return fail("invalid_data", `${FUEL_FILE} could not be read.`);
    }
    return ok(fuelPricesResult(data, args, new Date(), origin));
  },
};
