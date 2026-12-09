import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DATA_DIR_ENV } from "../src/localfs.js";
import { connectClient, errorOf } from "./helpers.js";

// Invented chains, addresses and barcodes (test/fixtures/clique_economia), copied under the dated names the tool reads.
const FIXTURES = new URL("./fixtures/clique_economia/", import.meta.url);
const NAME = (date: string) => `${date}_Clique_Economia_-_Cotacoes_-_Base_de_Dados.csv`;
let root: string;

beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-grocery-")));
  const dir = join(root, "ok", "clique_economia");
  mkdirSync(dir, { recursive: true });
  copyFileSync(new URL("day_a_semicolon_utf8.csv", FIXTURES), join(dir, NAME("2026-12-08")));
  copyFileSync(new URL("day_b_comma_latin1.csv", FIXTURES), join(dir, NAME("2026-12-05")));
  copyFileSync(new URL("day_c_older.csv", FIXTURES), join(dir, NAME("2026-11-28")));
  writeFileSync(join(dir, "2026-12-09_Outro_arquivo.csv"), "x;y\n1;2\n");
  mkdirSync(join(root, "empty", "clique_economia"), { recursive: true });
  mkdirSync(join(root, "nofolder"));
  mkdirSync(join(root, "long", "clique_economia"), { recursive: true });
  const long = (n: number) => `2026-12-08;1;REDE ${"Z".repeat(5000)};RUA ${"Y".repeat(5000)};1;${n};ARROZ ${"X".repeat(5000)};${n}.00;0;0;0;0`;
  writeFileSync(
    join(root, "long", "clique_economia", NAME("2026-12-08")),
    ["data_pesquisa;id_empresa;rede;endereco_completo;codigo_categoria;id_produto;descricao;preco_regular;preco_atacado;preco_atacado_qtd;preco_promocao;preco_fidelidade", ...Array.from({ length: 30 }, (_, i) => long(i + 1))].join("\n"),
  );
  mkdirSync(join(root, "wrong", "clique_economia"), { recursive: true });
  writeFileSync(join(root, "wrong", "clique_economia", NAME("2026-12-08")), "PROTOCOLO;ASSUNTO;BAIRRO\n1;Iluminação;Centro\n");
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

beforeEach(() => {
  vi.stubEnv(DATA_DIR_ENV, join(root, "ok"));
});

async function call(args: Record<string, unknown>) {
  const client = await connectClient();
  return client.callTool({ name: "grocery_prices", arguments: args });
}

interface Out {
  data: {
    files: { file: string; date: string; rows: number; skipped: number }[];
    newest_date: string;
    total: number;
    products_matched: number;
    products: { product_id: string; offers: number; min_price: number }[];
    offers: { chain: string; address: string; survey_date: string; lowest: number; lowest_kind: string; wholesale_min_qty: number | null; regular: number | null }[];
  };
  checked_at: string;
  license_note: string;
  note: string;
}
const out = (res: unknown) => (res as { structuredContent: Out }).structuredContent;
const brief = (o: Out) => o.data.offers.map((x) => [x.chain, x.lowest, x.lowest_kind]);

describe("grocery_prices", () => {
  it("ranks one product's offers by the lowest published price, newest survey per store", async () => {
    const o = out(await call({ query: "arroz 5 kg" }));
    expect(brief(o)).toEqual([
      ["Rede Alfa", 22.9, "promotion"],
      ["Rede Beta", 23, "wholesale"],
      ["Rede Alfa", 24.5, "loyalty"],
    ]);
    expect(o.data.offers[0]).toMatchObject({ address: "Rua Inventada, 100 - Bairro Ficticio - Curitiba/PR", survey_date: "2026-12-08", regular: 25.9 });
    expect([o.data.products_matched, o.data.files.map((f) => [f.date, f.rows, f.skipped])]).toEqual([1, [["2026-12-08", 8, 4], ["2026-12-05", 2, 0]]]);
    expect([o.data.newest_date, o.checked_at]).toEqual(["2026-12-08", "2026-12-08"]);
    expect(o.license_note).toMatch(/SMSAN.*CC BY 4\.0/s);
    expect(o.note).toMatch(/survey_date/);
  });

  it("words matching several products list them and say their prices are not comparable", async () => {
    const o = out(await call({ query: "Arróz" }));
    expect(o.data.products_matched).toBe(2);
    expect(o.data.products.map((p) => [p.product_id, p.offers, p.min_price])).toEqual([["7890000000017", 3, 22.9], ["7890000000024", 1, 6.99]]);
    expect(o.note).toMatch(/not comparable/);
  });

  it("filters by product_id, chain and address words; days widens the window; limit and offset page the offers", async () => {
    expect(out(await call({ query: "arroz 5 kg", days: 14 })).data.offers[0]).toMatchObject({ chain: "Rede Delta", survey_date: "2026-11-28" });
    expect(brief(out(await call({ product_id: "7890000000017", address: "bairro modelo" })))).toEqual([["Rede Alfa", 24.5, "loyalty"]]);
    expect(brief(out(await call({ query: "arroz", chain: "beta" })))).toEqual([["Rede Beta", 6.99, "regular"], ["Rede Beta", 23, "wholesale"]]);
    const page = out(await call({ query: "arroz 5 kg", limit: 1, offset: 1 }));
    expect([page.data.total, brief(page)]).toEqual([3, [["Rede Beta", 23, "wholesale"]]]);
  });

  it("cuts long text, so 20 offers and 20 products stay under 40 KB", async () => {
    vi.stubEnv(DATA_DIR_ENV, join(root, "long"));
    const sc = out(await call({ query: "arroz", limit: 20 }));
    expect(sc.data.offers).toHaveLength(20);
    expect(Math.max(...sc.data.offers.flatMap((o) => [o.chain.length, o.address.length]))).toBeLessThanOrEqual(121);
    expect(JSON.stringify(sc).length).toBeLessThan(40_000);
  });

  it("notes a newest file more than 7 days old", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T12:00:00Z"));
    try {
      expect(out(await call({ query: "arroz" })).note).toMatch(/more than 7 days old/);
    } finally {
      vi.useRealTimers();
    }
  });

  it("errors: no query or product_id, no clique_economia folder, no dated file, wrong header, no data folder", async () => {
    expect(errorOf(await call({ chain: "alfa" }))).toMatchObject({ error: "invalid_argument" });
    for (const sub of ["nofolder", "empty"]) {
      vi.stubEnv(DATA_DIR_ENV, join(root, sub));
      const e = errorOf(await call({ query: "arroz" })) as { error: string; message: string };
      expect(e.error, sub).toBe("file_not_found");
      expect(e.message, sub).toMatch(/245ef1b9-f82a-42ed-a711-1dec4ccd4be1.*docs\/local-data\.md/);
    }
    vi.stubEnv(DATA_DIR_ENV, join(root, "wrong"));
    expect(errorOf(await call({ query: "arroz" }))).toMatchObject({ error: "invalid_data", message: expect.stringMatching(/preco_regular/) });
    vi.stubEnv(DATA_DIR_ENV, "");
    expect(errorOf(await call({ query: "arroz" }))).toMatchObject({ error: "data_dir_not_set" });
  });
});
