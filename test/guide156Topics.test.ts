import { describe, expect, it } from "vitest";
import {
  allowedUrl,
  cityServiceGuideOutput,
  cityServiceGuideResult,
  topic156Result,
} from "../src/tools/cityServiceGuide.js";
import { GUIDES } from "../src/tools/guideData.js";
import { TOPIC_156_IDS, TOPICS_156, type Topic156Id } from "../src/tools/guide156Topics.js";
import { connectClient, errorOf } from "./helpers.js";

type Output = ReturnType<typeof cityServiceGuideOutput.parse>;

async function topicGuide(topic: Topic156Id, catalog: Parameters<typeof topic156Result>[2] = null): Promise<Output> {
  const res = await topic156Result(topic, undefined, catalog, undefined);
  if (!res.ok) throw new Error(res.message);
  return cityServiceGuideOutput.parse(res.payload);
}

const steps = (o: Output) => o.data.steps ?? [];
const fullText = (o: Output) =>
  [o.data.title, o.data.what, o.note, o.license_note, ...steps(o).map((s) => `${s.action} ${s.consent ?? ""}`)].join("\n");

/** Category id and request-type count of each page, read on 2026-12-09 (docs/sources.md). */
const PAGES = {
  abordagem_social: ["Abordagem-Social-Situacao-de-Rua", 440, 3],
  acessibilidade: ["Acessibilidade", 373, 6],
  alvara_comercial: ["Alvara-Comercial", 438, 5],
  animais: ["Animais", 6, 2],
  armazem_da_familia: ["Armazem-da-Familia", 241, 5],
  calcadas: ["Calcadas", 88, 3],
  coleta: ["Coleta", 27, 5],
  disque_solidariedade: ["Disque-Solidariedade", 33, 1],
  fiscalizacao_comercio: ["Fiscalizacao-do-comercio-estabelecido", 52, 5],
  iptu: ["IPTU", 63, 1],
  iluminacao_publica: ["Iluminacao-Publica", 58, 1],
  pavimentacao: ["Pavimentacao", 424, 3],
  transito: ["Transito", 121, 4],
  arvore: ["Arvore", 9, 7],
} as const satisfies Record<string, readonly [string, number, number]>;

const PAGE_TAIL = "Veja-todos-tipos-servicos-para-atender-cidadao-da-central-156-prefeitura-curitiba";

/** The ten categories of the index page's "Principais Serviços" tab (ids 52, 88, 63, 27, 58, 9, 33, 6, 121, 424). */
const PRINCIPAIS = [
  "fiscalizacao_comercio",
  "calcadas",
  "iptu",
  "coleta",
  "iluminacao_publica",
  "arvore",
  "disque_solidariedade",
  "animais",
  "transito",
  "pavimentacao",
];

describe("156 topics: the table", () => {
  it("has the 14 categories of the site's service list and their 51 request types, nothing else", () => {
    expect([...TOPIC_156_IDS].sort()).toEqual(Object.keys(PAGES).sort());
    expect(TOPIC_156_IDS).toHaveLength(14);
    expect(TOPIC_156_IDS.reduce((n, id) => n + TOPICS_156[id].types.length, 0)).toBe(51);
  });

  it("10 categories are the site's \"Principais Serviços\"; the other 4 come only from its full list", () => {
    expect(TOPIC_156_IDS.filter((id) => TOPICS_156[id].list === "principais").sort()).toEqual([...PRINCIPAIS].sort());
    expect(TOPIC_156_IDS.filter((id) => TOPICS_156[id].list === "todos").sort()).toEqual([
      "abordagem_social",
      "acessibilidade",
      "alvara_comercial",
      "armazem_da_familia",
    ]);
  });

  it.each(TOPIC_156_IDS)("%s: the category page link is the official one for its id and passes the allowlist", (id) => {
    const [name, categoryId, count] = PAGES[id];
    const url = TOPICS_156[id].url;
    expect(url).toBe(`https://156.curitiba.pr.gov.br/Servico/${name}/${categoryId}/${PAGE_TAIL}`);
    expect(allowedUrl(url)).toBe(url);
    expect(TOPICS_156[id].types).toHaveLength(count);
    for (const e of TOPICS_156[id].extra ?? []) expect(allowedUrl(e.url), e.url).toBe(e.url);
  });

  it.each(TOPIC_156_IDS)("%s: each type has the page's name and a short text of its own", (id) => {
    for (const type of TOPICS_156[id].types) {
      expect(type.name.length).toBeGreaterThan(2);
      expect(type.covers.length).toBeGreaterThan(10);
      expect(type.covers.length, type.name).toBeLessThanOrEqual(220);
    }
  });
});

describe("156 topics: one guide per category", () => {
  it.each(TOPIC_156_IDS)("%s: names the category, links its page, lists every type", async (id) => {
    const t = TOPICS_156[id];
    const o = await topicGuide(id);
    expect(o.data.service).toBe("156");
    expect(o.data.title).toContain(t.name);
    if (t.list === "principais") {
      expect(o.data.what).toContain("dos Principais Serviços da Central 156");
    } else {
      expect(o.data.what).toContain("lista completa de serviços da Central 156");
      expect(o.data.what).toMatch(/não está entre os Principais Serviços/);
      expect(o.data.what).not.toMatch(/dos Principais Serviços da Central/);
    }
    expect(o.note).toMatch(/lists 10 of the 14 categories/);
    const linked = steps(o).filter((s) => s.url !== null);
    expect(linked.map((s) => s.url)).toEqual([t.url]);
    expect(steps(o)[2]!.url).toBe(t.url);
    for (const s of linked) {
      expect(s.link_source).toBe("official_allowlist");
      expect(s.needs_consent).toBe(true);
    }
    const explain = steps(o)[1]!;
    expect(explain.needs_consent).toBe(false);
    for (const type of t.types) expect(explain.action, type.name).toContain(type.name);
  });

  it.each(TOPIC_156_IDS)("%s: dated on the day the pages were read, from the 156 pages, never from web search", async (id) => {
    const o = await topicGuide(id);
    expect(o.checked_at).toBe("2026-12-09");
    expect(o.license_note).toMatch(/Guide written by this project on 2026-12-09 from the Central 156 page/);
    expect(o.license_note).not.toMatch(/web search/);
    expect(o.license_note).toMatch(/Unofficial; not affiliated/);
    expect(o.note).toMatch(/does not fetch/i);
  });

  it.each(TOPIC_156_IDS)("%s: keeps the consent steps of the 156 guide (login, choose, write, send)", async (id) => {
    const o = await topicGuide(id);
    expect(steps(o)[0]!.action).toMatch(/Não peça nesta conversa CPF, senha/);
    const consent = steps(o).filter((s) => s.needs_consent);
    expect(consent.length).toBeGreaterThanOrEqual(5);
    expect(steps(o).some((s) => s.citizen_types_on_site.includes("senha do e-Cidadão"))).toBe(true);
    const last = steps(o).at(-1)!;
    expect(last.needs_consent).toBe(true);
    expect(last.action).toMatch(/Enviar o pedido/);
    expect(last.consent).toMatch(/Só se o cidadão confirmar/);
    expect(steps(o)).toHaveLength(7);
  });

  it.each(TOPIC_156_IDS)("%s: never says the category is the most requested one", async (id) => {
    expect(fullText(await topicGuide(id))).not.toMatch(/mais (pedid|comu|solicitad|procurad)|most (common|requested)|frequência|mais frequent/i);
  });

  it("works with and without a Carta copy: the 156 guide's own Carta words still decide the Carta status", async () => {
    const o = await topicGuide("coleta", null);
    expect(o.data.carta.status).toBe("not_available");
  });

  it("coleta: limits in carrinhos de mão, material outside the property, and what to inform for the truck", async () => {
    const t = fullText(await topicGuide("coleta"));
    expect(t).toMatch(/5 carrinhos de mão/);
    expect(t).toMatch(/10 carrinhos de mão/);
    expect(t).toMatch(/fora do imóvel/);
    expect(t).toMatch(/a rua por onde o caminhão passa e o horário da coleta/);
    for (const name of ["Caliças (Restos de construção)", "Entulhos diversos", "Vegetais", "Atendimento - domiciliar (Lixo comum)"]) {
      expect(t).toContain(name);
    }
  });

  it("iluminação pública: one type, and the page's examples", async () => {
    const t = fullText(await topicGuide("iluminacao_publica"));
    expect(t).toContain("Manutenção");
    expect(t).toMatch(/troca de lâmpadas/);
    expect(TOPICS_156.iluminacao_publica.types).toHaveLength(1);
  });

  it("árvore: the seven types, photos, the 60 cm and 50% limits, public road only, and the Coleta/Vegetais pointer", async () => {
    const t = fullText(await topicGuide("arvore"));
    expect(TOPICS_156.arvore.types).toHaveLength(7);
    expect(t).toMatch(/fotos/);
    expect(t).toMatch(/60 ?cm/);
    expect(t).toMatch(/50%/);
    expect(t).toMatch(/via pública/);
    expect(t).toMatch(/"Coleta"[^.]*"Vegetais"|Coleta[^.]*Vegetais/);
    expect(t).toMatch(/Corte irregular - Desmate/);
  });

  it("trânsito: protocol only at the time of the occurrence, because a SETRAN team goes there", async () => {
    const t = fullText(await topicGuide("transito"));
    expect(t).toMatch(/somente no momento da ocorrência/);
    expect(t).toMatch(/SETRAN/);
    expect(t).toContain("Veículo abandonado");
  });

  it("abordagem social: SAMU 192 first for an unconscious or hurt person; wait for the team; nothing about the person typed in chat", async () => {
    const o = await topicGuide("abordagem_social");
    expect(o.data.what).toMatch(/SAMU 192/);
    expect(o.data.what).toMatch(/inconsciente ou ferida/);
    const explain = steps(o)[1]!.action;
    expect(explain).toMatch(/SAMU 192/);
    expect(explain).toMatch(/aguardar a equipe/);
    expect(explain).toMatch(/Não peça nesta conversa nome, descrição nem localização da pessoa/);
    expect(explain.indexOf("SAMU 192")).toBeLessThan(explain.indexOf("Tipos:"));
  });

  it("pavimentação: implantação and revitalização depend on technical analysis and budget; no deadline is promised", async () => {
    const t = fullText(await topicGuide("pavimentacao"));
    expect(t).toMatch(/Implantação/);
    expect(t).toMatch(/orçament/);
    expect(t).toMatch(/buraco/i);
    expect(t).toMatch(/não prometa prazo/i);
  });

  it("acessibilidade: elevator, ramp, adapted bus and reserved parking types", async () => {
    const t = fullText(await topicGuide("acessibilidade"));
    for (const name of ["Implantação de elevador", "Manutenção de rampa", "Ônibus adaptado", "Vaga para PCD/Idoso"]) expect(t).toContain(name);
    expect(t).toMatch(/estações-tubo/);
  });

  it("alvará comercial: the five types, and the Prefeitura's FAQ the page points to, told as text and never a step", async () => {
    const o = await topicGuide("alvara_comercial");
    const t = fullText(o);
    for (const name of ["Autônomo (Pessoa física)", "Caráter Temporário (Eventos)", "Microempreendedor Individual", "Pessoa Jurídica", "Taxas"]) {
      expect(t).toContain(name);
    }
    const faq = "https://www.curitiba.pr.gov.br/servicos/alvara-comercial-perguntas-e-respostas-frequentes/695";
    expect(steps(o)[1]!.action).toContain("www.curitiba.pr.gov.br/servicos/alvara-comercial-perguntas-e-respostas-frequentes/695");
    expect(o.data.what).toMatch(/pode ser consultada/);
    expect(fullText(o)).not.toMatch(/manda ver antes/);
    expect(steps(o)[1]!.action).toMatch(/o CuritibAI não abriu essas páginas/);
    expect(steps(o).some((s) => s.url === faq)).toBe(false);
  });

  it("animais: dangerous dogs on the street and mistreatment of domestic animals", async () => {
    const t = fullText(await topicGuide("animais"));
    expect(t).toMatch(/cães bravos/i);
    expect(t).toMatch(/maus-tratos/i);
  });

  it("armazém da família: complaint or praise, registration, upkeep, prices and security", async () => {
    const t = fullText(await topicGuide("armazem_da_familia"));
    for (const name of ["Atendimento ao Público", "Cadastro", "Conservação e Manutenção", "Preços", "Segurança"]) expect(t).toContain(name);
  });

  it("calçadas: the Decreto 1066/2006 notice to owners and the blocked passage", async () => {
    const t = fullText(await topicGuide("calcadas"));
    expect(t).toMatch(/Decreto 1066\/2006/);
    expect(t).toContain("Obstrução da passagem");
  });

  it("disque solidariedade: donating, and a CRAS for someone who wants to receive", async () => {
    const t = fullText(await topicGuide("disque_solidariedade"));
    expect(t).toMatch(/CRAS/);
    expect(t).toMatch(/entrevista social/);
  });

  it("fiscalização do comércio: day and night accessibility, alvará and temples", async () => {
    const t = fullText(await topicGuide("fiscalizacao_comercio"));
    for (const name of ["Acessibilidade em comércio diurno", "Acessibilidade em comércio noturno", "Alvará - Templos religiosos"]) {
      expect(t).toContain(name);
    }
  });

  it("iptu: revision, tax benefits and change of owner or address go only through PROCEC, named as text", async () => {
    const o = await topicGuide("iptu");
    const t = fullText(o);
    expect(t).toMatch(/revisão, benefícios fiscais e mudança de titular ou de endereço são protocolados só no PROCEC/);
    for (const host of ["procec.curitiba.pr.gov.br", "financas.curitiba.pr.gov.br", "isscuritiba.curitiba.pr.gov.br/GtmConsultaDebito/"]) {
      expect(steps(o)[1]!.action).toContain(host);
    }
    expect(steps(o).filter((s) => s.url !== null).map((s) => s.url_host)).toEqual(["156.curitiba.pr.gov.br"]);
  });

  it("a category's named pages are never a consent gate: the guide runs to its last step without opening them", async () => {
    for (const id of TOPIC_156_IDS) {
      const o = await topicGuide(id);
      for (const e of TOPICS_156[id].extra ?? []) {
        expect(steps(o).some((s) => s.url === e.url || (s.consent ?? "").includes(new URL(e.url).hostname)), e.url).toBe(false);
      }
    }
  });

  it("pages this project never opened are text with no scheme: nothing in a step is a clickable URL", async () => {
    for (const id of TOPIC_156_IDS) {
      const o = await topicGuide(id);
      for (const s of steps(o)) {
        if (s.url === null) expect(`${s.action} ${s.consent ?? ""}`, `${id} #${s.step}`).not.toMatch(/https?:\/\//i);
      }
    }
  });

  it("mudas keeps the page's análise de viabilidade", async () => {
    expect(fullText(await topicGuide("arvore"))).toMatch(/análise de viabilidade/i);
  });

  it("says the login order was not verified", async () => {
    expect((await topicGuide("coleta")).note).toMatch(/login before or after the type was not verified/);
  });

  it("open_step on the category link goes through the client's consent prompt", async () => {
    const asked: string[] = [];
    const res = await topic156Result("coleta", 3, null, {
      elicitUrl: async (_message: string, url: string) => {
        asked.push(url);
        return "accept";
      },
    });
    if (!res.ok) throw new Error(res.message);
    expect(asked).toEqual([TOPICS_156.coleta.url]);
    expect(cityServiceGuideOutput.parse(res.payload).data.open_step).toMatchObject({ step: 3, result: "accepted", url: TOPICS_156.coleta.url });
  });
});

describe("156 topics: the tool", () => {
  it("service 156 with a topic returns that category's guide", async () => {
    const client = await connectClient();
    const res = await client.callTool({ name: "city_service_guide", arguments: { service: "156", topic: "arvore" } });
    const o = cityServiceGuideOutput.parse(res.structuredContent);
    expect(o.data.service).toBe("156");
    expect(o.data.title).toContain("Árvore");
    expect(steps(o).filter((s) => s.url !== null).map((s) => s.url)).toEqual([TOPICS_156.arvore.url]);
  });

  it("without a topic the 156 guide is the one it was: same steps, same date, same title", async () => {
    const client = await connectClient();
    const res = await client.callTool({ name: "city_service_guide", arguments: { service: "156" } });
    const o = cityServiceGuideOutput.parse(res.structuredContent);
    const plain = await cityServiceGuideResult("156", undefined, null, undefined);
    if (!plain.ok) throw new Error(plain.message);
    expect(o.data.title).toBe(GUIDES["156"].title);
    expect(o.checked_at).toBe("2026-11-24");
    expect(steps(o).map((s) => s.action)).toEqual(GUIDES["156"].steps.map((s) => s.action));
    expect(steps(o)).toHaveLength(6);
    expect(steps(o)[3]!.url).toBe(
      "https://156.curitiba.pr.gov.br/Solicitacao/Abra-sua-solicitacao-servico-informacao-na-prefeitura-de-curitiba",
    );
    expect(JSON.stringify(o)).not.toContain("Principais Serviços");
  });

  it.each(["iptu", "saude_ja", "ouvidoria"] as const)("topic with service %s is a clear invalid_argument", async (service) => {
    const client = await connectClient();
    const res = await client.callTool({ name: "city_service_guide", arguments: { service, topic: "coleta" } });
    const err = errorOf(res);
    expect(err).toMatchObject({ error: "invalid_argument" });
    expect((err as { message: string }).message).toMatch(/topic only works with service "156"/);
  });

  it("topic with carta_id is a clear invalid_argument", async () => {
    const client = await connectClient();
    const res = await client.callTool({ name: "city_service_guide", arguments: { carta_id: 9101, topic: "coleta" } });
    expect(errorOf(res)).toMatchObject({ error: "invalid_argument" });
  });

  it("an unknown topic is refused by the schema", async () => {
    const client = await connectClient();
    const res = await client.callTool({ name: "city_service_guide", arguments: { service: "156", topic: "horario_de_onibus" } });
    expect(res.isError).toBe(true);
  });

  it("the topic input is an enum: no free text reaches the server", async () => {
    const client = await connectClient();
    const tool = (await client.listTools()).tools.find((t) => t.name === "city_service_guide")!;
    const props = tool.inputSchema.properties as Record<string, { type?: string; enum?: string[]; description?: string }>;
    expect(props.topic!.enum).toEqual([...TOPIC_156_IDS]);
    expect(props.topic!.description).toMatch(/service 156/);
    expect(props.topic!.description).toMatch(/Principais Serviços/);
    expect(props.topic!.description).toMatch(/full list/);
    expect(props.topic!.description!.length).toBeLessThanOrEqual(260);
  });
});
