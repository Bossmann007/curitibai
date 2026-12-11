#!/usr/bin/env node
// city_service_guide must answer byte for byte the same on two built checkouts (docs/adr/0019) for every service id,
// Central 156 topic and carta_id of the Carta copy (none when the folder has no copy), without open_step and with
// open_step 0 to one past the guide's last step (at least 11) under each client reply (accept, decline, cancel, error, unsupported, no
// client), the consent prompt and link the client is asked to show included. Each checkout names the dist module that
// exports cityServiceGuide and GUIDE_IDS. No network: fetch is replaced and the guides URL gets each checkout's own
// guides/guides.json (404 when it has none); CURITIBAI_REMOTE_DATA is read as set. Exit 0 same, 1 differs, 2 usage.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const REPLIES = ["accept", "decline", "cancel", "error", "unsupported", null];

async function outputs(root, module, dataDir) {
  process.env.CURITIBAI_DATA_DIR = dataDir;
  const file = resolve(root, "guides/guides.json");
  globalThis.fetch = async (url) => {
    if (!String(url).endsWith("/guides/guides.json")) throw new Error(`guide-parity: unexpected request ${url}`);
    return existsSync(file) ? new Response(readFileSync(file)) : new Response("", { status: 404 });
  };
  const load = (p) => import(pathToFileURL(resolve(root, "dist", p)).href);
  const { cityServiceGuide, GUIDE_IDS } = await load(module);
  if (!cityServiceGuide || !GUIDE_IDS) throw new Error(`guide-parity: ${root}/dist/${module} exports no cityServiceGuide and GUIDE_IDS`);
  const { TOPIC_156_IDS } = await load("tools/guide156Topics.js");
  const { loadCatalog } = await load("tools/cityServicesSearch.js");
  const services = await loadCatalog().then((c) => c.services, () => []);
  const out = new Map();
  const call = async (args, reply) => {
    const asked = [];
    const ctx = reply === null ? undefined : { elicitUrl: async (message, url) => (asked.push([message, url]), reply) };
    const result = await cityServiceGuide.handler(args, ctx);
    out.set(JSON.stringify([args, reply]), JSON.stringify({ result, asked }));
    return result;
  };
  const bases = [
    ...GUIDE_IDS.map((service) => ({ service })),
    ...TOPIC_156_IDS.map((topic) => ({ service: "156", topic })),
    ...services.map((s) => ({ carta_id: s.id })),
  ];
  for (const args of bases) {
    const steps = (await call(args, "accept")).structuredContent?.data?.steps?.length ?? 0;
    for (let open_step = 0; open_step <= Math.max(steps + 1, 11); open_step++) {
      for (const reply of REPLIES) await call({ ...args, open_step }, reply);
    }
  }
  return { out, services: services.length };
}

const [base, baseModule, head, headModule, dataDir] = process.argv.slice(2);
if (!base || !baseModule || !head || !headModule || !dataDir) {
  console.error("usage: node scripts/guide-parity.mjs <base checkout> <base module> <head checkout> <head module> <data folder>");
  console.error("  module: the dist path that exports cityServiceGuide, e.g. tools/cityServiceGuide.js");
  process.exit(2);
}
const { out: a, services } = await outputs(resolve(base), baseModule, resolve(dataDir));
const { out: b } = await outputs(resolve(head), headModule, resolve(dataDir));
const keys = [...new Set([...a.keys(), ...b.keys()])];
const differ = keys.filter((k) => a.get(k) !== b.get(k));
const prompts = [...b.values()].filter((v) => !v.endsWith('"asked":[]}')).length;
for (const k of differ.slice(0, 10)) console.error(`guide-parity: differs: ${k}`);
console.log(`guide-parity: ${keys.length} calls (${services} Carta services, ${prompts} with a consent prompt), ${differ.length} differ`);
process.exit(differ.length === 0 ? 0 : 1);
