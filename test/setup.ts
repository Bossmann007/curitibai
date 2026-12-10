import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeEach, vi } from "vitest";
import { sharedCache } from "../src/cache.js";
import { resetHostRefusals } from "../src/http.js";
import { clearAnaCache } from "../src/sources/ana.js";
import { CNES_GATE, resetCnesGate } from "../src/sources/cnes.js";
import { PNCP_GATE, resetPncpGate } from "../src/sources/pncp.js";
import { clearGeoCuritibaCache } from "../src/sources/geocuritiba.js";
import { clearGuairaState } from "../src/sources/guaira.js";
import { clearVaccinationCache } from "../src/sources/imunizaja.js";
import { clearPublishedState } from "../src/sources/publishedData.js";
import { resetOverpassCooldown } from "../src/sources/osm.js";
import { clearReceitaState, RECEITA_GATE } from "../src/sources/receita.js";
import { clearIbgeState, IBGE_GATE } from "../src/sources/ibge.js";
import { resetIdebState, setIdebTestHooks } from "../src/sources/ideb.js";
import { GUIDES_URL } from "../src/tools/remoteGuides.js";

// The guides file is served from the repository, never the network (docs/adr/0019).
const GUIDES_FILE = readFileSync(new URL("../guides/guides.json", import.meta.url), "utf8");

// school_ideb downloads over node:https (not fetch) into a temp folder: every test gets its own empty folder and a
// transport that fails, so no test reaches INEP or writes under the real os.tmpdir()/curitibai.
const IDEB_TEST_DIR = mkdtempSync(join(tmpdir(), "curitibai-test-ideb-"));
afterAll(() => rmSync(IDEB_TEST_DIR, { recursive: true, force: true }));
let idebTestCount = 0;

// No test may reach the network: any fetch that a test did not stub fails loudly.
// CNES and PNCP gates: no spacing by default (multi-page tests would wait in real time); the spacing tests set it.
beforeEach(() => {
  resetCnesGate();
  resetPncpGate();
  CNES_GATE.minIntervalMs = 0;
  PNCP_GATE.minIntervalMs = 0;
  clearReceitaState();
  RECEITA_GATE.minIntervalMs = 0;
  clearIbgeState();
  IBGE_GATE.minIntervalMs = 0;
  sharedCache.clear();
  resetOverpassCooldown();
  clearVaccinationCache();
  clearGeoCuritibaCache();
  clearAnaCache();
  clearGuairaState();
  clearPublishedState();
  resetHostRefusals();
  resetIdebState();
  setIdebTestHooks({
    dir: join(IDEB_TEST_DIR, `t${++idebTestCount}`, "ideb"),
    transport: async (url) => {
      throw new Error(`unexpected network call in test: ${url}`);
    },
  });
  vi.stubGlobal("fetch", vi.fn(async (input: unknown) => {
    if (String(input) === GUIDES_URL) return new Response(GUIDES_FILE);
    throw new Error(`unexpected network call in test: ${String(input)}`);
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

