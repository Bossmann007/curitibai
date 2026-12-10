import { z } from "zod";
import { CsvLimitError } from "../csv.js";
import { LocalFileError } from "../localfs.js";
import { CLIQUE_DATASET_URL, CLIQUE_LICENSE_NOTE, CLIQUE_MAX_DAYS, CLIQUE_SUBDIR } from "../sources/cliqueEconomia.js";
import { CliqueDataError, CliqueMissingError, loadClique, type Offer } from "../sources/cliqueEconomia.js";
import { fold } from "../text.js";
import { guardedSummary } from "./cityServicesSearch.js";
import { fail, Int, IsoDate, officialFirst, ok, type ToolDef } from "./common.js";

const MAX_PRODUCTS = 20;
const STALE_DAYS = 7;

export const groceryPricesInput = {
  query: z.string().min(2).max(100).optional().describe("Words that must all be in the product description (accents and case ignored)."),
  product_id: z.string().min(1).max(20).optional().describe("Exact id_produto. Give query, product_id or both."),
  chain: z.string().min(2).max(60).optional().describe("Words that must all be in the chain name (rede)."),
  address: z.string().min(2).max(100).optional().describe("Words that must all be in the store address, e.g. a street or bairro."),
  days: z.number().int().min(1).max(CLIQUE_MAX_DAYS).default(7).describe("Survey days to read, ending at the newest file's date."),
  limit: z.number().int().min(1).max(20).default(10),
  offset: z.number().int().min(0).default(0),
};

const Price = z.number().nullable();

export const groceryPricesOutput = z.object({
  data: z.object({
    files: z.array(z.object({ file: z.string(), date: IsoDate, rows: Int, skipped: Int, problem: z.string().nullable() })),
    newest_date: IsoDate,
    total: Int,
    products_matched: Int,
    products: z.array(z.object({ product_id: z.string(), description: z.string(), offers: Int, min_price: z.number() })),
    offers: z.array(
      z.object({
        product_id: z.string(), description: z.string(), category_code: z.string(), chain: z.string(), address: z.string(),
        survey_date: IsoDate, regular: Price, promotion: Price, loyalty: Price, wholesale: Price,
        wholesale_min_qty: z.number().nullable(), lowest: z.number(), lowest_kind: z.enum(["regular", "promotion", "loyalty", "wholesale"]),
      }),
    ),
  }),
  source: z.literal("local_file"),
  source_url: z.string().url(),
  checked_at: IsoDate,
  license_note: z.string(),
  note: z.string(),
});

const words = (s: string | undefined) => (s === undefined ? [] : fold(s).split(/[^a-z0-9]+/).filter(Boolean));
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const hasAll = (text: string, ws: string[]) => ws.every((w) => fold(text).includes(w));

const NOTE =
  "Prices as SMSAN's Clique Economia survey published them, each with its survey_date; the shelf price may differ or " +
  "have changed; not a guarantee or an offer. lowest is the lowest of the regular, promotion and loyalty prices " +
  "(wholesale only when it is the only one; it needs wholesale_min_qty units); 0 or empty means not offered. " +
  "A store missing here may not have been surveyed in the files read. Different brands and sizes are different " +
  "products: compare the same product_id. Unofficial; not affiliated with the Prefeitura.";

export const groceryPrices: ToolDef<typeof groceryPricesInput, typeof groceryPricesOutput> = {
  name: "grocery_prices",
  title: "Grocery prices (Clique Economia files you download)",
  description:
    "Supermarket offers of a product, cheapest first, from Clique Economia CSVs the user saved in CURITIBAI_DATA_DIR. No network.",
  inputSchema: groceryPricesInput,
  outputSchema: groceryPricesOutput,
  annotations: { openWorldHint: false },
  handler: async ({ query, product_id, chain, address, days, limit, offset }) => {
    if (query === undefined && product_id === undefined) return fail("invalid_argument", "give query or product_id");
    const [q, ch, ad] = [words(query), words(chain), words(address)];
    if ((query !== undefined && q.length === 0) || (chain !== undefined && ch.length === 0) || (address !== undefined && ad.length === 0)) {
      return fail("invalid_argument", "query, chain and address need at least one letter or digit");
    }
    let loaded: Awaited<ReturnType<typeof loadClique>>;
    try {
      loaded = await loadClique(days);
    } catch (err) {
      if (err instanceof CliqueMissingError || (err instanceof LocalFileError && err.code !== "file_not_allowed")) {
        return fail(
          err instanceof LocalFileError ? err.code : "file_not_found",
          officialFirst(
            `the Prefeitura's Clique Economia prices (SMSAN), ${CLIQUE_DATASET_URL}`,
            `No YYYY-MM-DD_Clique_Economia_*.csv in CURITIBAI_DATA_DIR/${CLIQUE_SUBDIR}/. Download the daily file ` +
              "there with its name unchanged; see docs/local-data.md.",
          ),
        );
      }
      if (err instanceof LocalFileError) return fail(err.code);
      if (err instanceof CliqueDataError) return fail("invalid_data", err.message);
      if (err instanceof CsvLimitError) return fail("invalid_data", "a field or line is too long for a Clique Economia file");
      throw err;
    }
    const id = product_id?.trim();
    const hits = loaded.offers
      .filter((o) => (id === undefined || o.product_id === id) && hasAll(o.description, q) && hasAll(o.chain, ch) && hasAll(o.address, ad))
      .sort((a, b) => a.lowest - b.lowest || cmp(a.chain, b.chain) || cmp(a.address, b.address));
    const products = new Map<string, { product_id: string; description: string; offers: number; min_price: number }>();
    for (const o of hits) {
      const p = products.get(o.product_id);
      if (p) p.offers++;
      else products.set(o.product_id, { product_id: o.product_id, description: guardedSummary(o.description), offers: 1, min_price: o.lowest });
    }
    const newest = loaded.files[0]!.date;
    const notes = [NOTE, `Newest file read: ${newest}; data is only as fresh as the last download (${CLIQUE_DATASET_URL}).`];
    if (Date.now() - Date.parse(`${newest}T00:00:00Z`) > STALE_DAYS * 86_400_000) {
      notes.push(`The newest file is more than ${STALE_DAYS} days old: download a newer one.`);
    }
    if (products.size > 1) notes.push("Several products matched: their prices are not comparable; ask which product_id is meant.");
    const show = (o: Offer) => ({ ...o, description: guardedSummary(o.description), chain: guardedSummary(o.chain), address: guardedSummary(o.address) });
    return ok({
      data: {
        files: loaded.files,
        newest_date: newest,
        total: hits.length,
        products_matched: products.size,
        products: [...products.values()]
          .sort((a, b) => b.offers - a.offers || a.min_price - b.min_price || (a.product_id < b.product_id ? -1 : 1))
          .slice(0, MAX_PRODUCTS),
        offers: hits.slice(offset, offset + limit).map(show),
      },
      source: "local_file" as const,
      source_url: CLIQUE_DATASET_URL,
      checked_at: newest,
      license_note: CLIQUE_LICENSE_NOTE,
      note: notes.join(" "),
    });
  },
};
