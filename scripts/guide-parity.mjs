#!/usr/bin/env node
// city_service_guide must answer byte for byte the same on two built checkouts (docs/adr/0019) for every service id,
// Central 156 topic, carta_id of the Carta copy and open_step 1..10 (approved). No network: fetch is replaced and the
// guides URL gets each checkout's own guides/guides.json (404 when it has none). Exit 0 same, 1 differs, 2 usage.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

async function outputs(root, dataDir) {
  process.env.CURITIBAI_DATA_DIR = dataDir;
  const file = resolve(root, "guides/guides.json");
  globalThis.fetch = async (url) => {
    if (!String(url).endsWith("/guides/guides.json")) throw new Error(`guide-parity: unexpected request ${url}`);
    return existsSync(file) ? new Response(readFileSync(file)) : new Response("", { status: 404 });
  };
  const load = (p) => import(pathToFileURL(resolve(root, "dist", p)).href);
  const { cityServiceGuide, GUIDE_IDS } = await load("tools/cityServiceGuide.js");
  const { TOPIC_156_IDS } = await load("tools/guide156Topics.js");
  const { loadCatalog } = await load("tools/cityServicesSearch.js");
  const calls = [
    ...GUIDE_IDS.flatMap((service) => [{ service }, ...Array.from({ length: 10 }, (_, i) => ({ service, open_step: i + 1 }))]),
    ...TOPIC_156_IDS.map((topic) => ({ service: "156", topic })),
    ...(await loadCatalog()).services.map((s) => ({ carta_id: s.id })),
  ];
  const out = new Map();
  for (const args of calls) out.set(JSON.stringify(args), JSON.stringify(await cityServiceGuide.handler(args, { elicitUrl: async () => "accept" })));
  return out;
}

const [base, head, dataDir] = process.argv.slice(2);
if (!base || !head || !dataDir) {
  console.error("usage: node scripts/guide-parity.mjs <base checkout> <head checkout> <folder with carta-servicos.json>");
  process.exit(2);
}
const a = await outputs(resolve(base), resolve(dataDir));
const b = await outputs(resolve(head), resolve(dataDir));
const keys = [...new Set([...a.keys(), ...b.keys()])];
const differ = keys.filter((k) => a.get(k) !== b.get(k));
for (const k of differ.slice(0, 10)) console.error(`guide-parity: differs: ${k}`);
console.log(`guide-parity: ${keys.length} calls, ${differ.length} differ`);
process.exit(differ.length === 0 ? 0 : 1);
