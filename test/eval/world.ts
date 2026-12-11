// The offline "world" of the contract evaluation (test/eval/citizen-questions.json): one fixed clock, one temporary data
// folder and, per tool, the stubbed routes its arguments reach. Synthetic fixtures only; nothing here reaches the
// network (test/setup.ts fails any request a route does not cover).
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parsePhonesPage } from "../../scripts/fetch-events.mjs";
import { STATIONS, stationDataUrl } from "../../src/sources/ana.js";
import { ANP_DATASET_URL, ANP_LICENSE, FUEL_FILE } from "../../src/sources/anp.js";
import { censusBairroUrl, layerQueryUrl, pointQueryUrl, resolveType, roundPoint, type PointLayer } from "../../src/sources/geocuritiba.js";
import { listingPageUrl, ROBOTS_URL } from "../../src/sources/guaira.js";
import { VACCINATION_URL } from "../../src/sources/imunizaja.js";
import type { Topic } from "../../src/sources/ibge.js";
import { pcaCategoriesUrl, pcaUnitsUrl } from "../../src/sources/pncp.js";
import { ALIQUOTA_MUNICIPIO_URL, ALIQUOTA_UF_URL, ALIQUOTA_UNIAO_URL, CLASS_TRIB_URL, NBS_URL, NCM_URL, VERSAO_URL } from "../../src/sources/receita.js";
import { PHONES_SOURCE_URL } from "../../src/tools/usefulPhones.js";
import { fixture, happyRoutes, ibgeRoutes, pncpSearchRoutes, type Route } from "../helpers.js";

/** The eval's one clock: 02:50 on 2026-11-22 in Curitiba, 50 minutes after the ANA fixtures' latest reading. */
export const NOW = Date.parse("2026-11-22T05:50:00Z");
/** The date in Curitiba at NOW (UTC-3, no daylight saving). */
export const TODAY = "2026-11-22";

const JSON_TYPE = "application/json";
const GEO_JSON = "application/json; charset=UTF-8";
const HTML = "text/html; charset=UTF-8";
const FIXTURES = fileURLToPath(new URL("../fixtures/", import.meta.url));

type Args = Record<string, unknown>;

/** City facility types the fixtures cover (the name the tool resolves → fixture file). */
const FACILITY_FIXTURES: Record<string, string> = {
  feira: "feira.json",
  parque: "parques.json",
  "rua da cidadania": "rua_da_cidadania.json",
  ciclovia: "ciclovia.json",
  "centro cultural": "centro_cultural_synthetic.json",
  "estacao ecologica": "estacao_ecologica_synthetic.json",
  "local de votacao": "local_de_votacao_synthetic.json",
  velodromo: "velodromo_synthetic.json",
  teatro: "teatro.json",
  "unidade de saude": "unidade_de_saude_synthetic.json",
  upa: "upa_synthetic.json",
  caps: "caps_synthetic.json",
  "hospital veterinario": "hospital_veterinario_synthetic.json",
  "modulo da guarda": "modulo_da_guarda_synthetic.json",
  delegacia: "delegacia_synthetic.json",
  "instituto de identificacao": "instituto_de_identificacao_synthetic.json",
  "cartorio de registro civil": "cartorio_de_registro_civil_synthetic.json",
  "junta militar": "junta_militar_synthetic.json",
  "defensoria publica": "defensoria_publica_synthetic.json",
  forum: "forum_synthetic.json",
  cmei: "cmei_synthetic.json",
  creas: "creas_synthetic.json",
  rodoviaria: "rodoviaria_synthetic.json",
  cohab: "cohab_synthetic.json",
  "procuradoria geral do municipio": "procuradoria_synthetic.json",
  "nucleo regional do urbanismo": "nucleo_urbanismo_synthetic.json",
  fas: "fas_synthetic.json",
  "mesa solidaria": "mesa_solidaria_synthetic.json",
  sine: "sine_synthetic.json",
  "liceu de oficios": "liceu_de_oficios_synthetic.json",
  "casa da leitura": "casa_da_leitura_synthetic.json",
};

/** Invented events (titles, places and addresses made up), dated around NOW. */
const EVENTS = [
  { id: 1, title: "Feira de Natal Sintética", start_date: "2026-11-20", end_date: "2026-12-23", place: "Praça Imaginária", category: "Natal" },
  { id: 2, title: "Concerto Fictício de Primavera", start_date: "2026-11-27", end_date: "2026-11-27", place: "Teatro Inventado", category: "Música" },
  { id: 3, title: "Oficina Inventada de Leitura", start_date: "2026-11-24", end_date: "2026-11-24", place: "Biblioteca Exemplo", category: "Literatura" },
  { id: 4, title: "Corrida Sintética do Parque", start_date: "2026-11-29", end_date: "2026-11-29", place: "Parque Exemplo", category: "Esporte" },
].map((e) => ({
  ...e,
  time: "19h.",
  address: "Rua Inventada, 1, Centro",
  link: `https://turismo.curitiba.pr.gov.br/evento/evento-sintetico-${e.id}/${e.id}`,
}));

function withFileGuideServices(fixtureText: string): unknown {
  const copy = JSON.parse(fixtureText) as { count: number; items: Record<string, unknown>[] };
  const titles = [
    "Gás sintético do Povo",
    "Tarifa Social sintética de Energia Elétrica",
    "Doação sintética IR Devido - Crianças e Adolescentes",
    "Doação sintética IR Devido - Pessoas Idosas",
  ];
  titles.forEach((title, i) =>
    copy.items.push({
      cat: "Assistência Social",
      title,
      what: "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.",
      url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9010 + i}`,
      online: null,
    }),
  );
  copy.count = copy.items.length;
  return copy;
}

const ALVARAS_TITLES = [
  "Alvará sintético para instalação de letreiro - Distrito de Mídia",
  "Alvará de Publicidade sintético",
  "Apresentar laudos sintéticos para regularização de alvarás",
  "Solicitar alteração sintética de quadro de sócios/diretoria",
  "Licença sintética para Uso Temporário do Recuo Frontal",
  "Licença sintética para Protetores de Passeio",
];
const withAlvarasFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  ALVARAS_TITLES.forEach((title, i) => copy.items.push({ cat: "Alvarás e Licenças", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9020 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const ALIMENTACAO_TITLES = [
  "Restaurante Popular sintético",
  "Armazém da Família sintético",
  "Consultar Tabela de Preços",
  "Sacolão da Família sintético",
  "Mesa Solidária sintética",
  "Doação sintética ao Banco de Alimentos",
  "Mercado Municipal de Curitiba sintético",
  "Fazenda Urbana sintética",
];
const withAlimentacaoFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  ALIMENTACAO_TITLES.forEach((title, i) => copy.items.push({ cat: "Alimentação", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9030 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const SAUDE_TITLES = ["Medicamentos sintéticos", "Combate à Dengue sintético"];
const withSaudeFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  SAUDE_TITLES.forEach((title, i) => copy.items.push({ cat: "Saúde", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9040 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const IMOVEL_TITLES = [
  "Atendimento sintético sobre Isenção de Autônomos - De Volta ao Centro",
  "Patrimônio Cultural CAPC sintético - Consulta Prévia para Uso Comercial CPV",
  "Patrimônio Cultural CAPC sintético - Cálculo de Potencial Construtivo",
];
const withImovelFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  IMOVEL_TITLES.forEach((title, i) => copy.items.push({ cat: "Imóvel e Construção", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9060 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_TITLES = [
  "Limpeza Pública", "Limpeza Pública sintética - Varrição", "Meio Milhão sintético de Árvores/ Entrega de mudas de árvores",
  "Horto Municipal do Guabirotuba sintético - Educação Ambiental",
];
const withMeioAmbienteFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9070 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const PROCEC_MEIO_AMBIENTE_TITLES = [
  "Alerta / Bloqueio Hidrossanitário sintético - Com Rede", "Atendimento sintético de Prazo de Notificação Hidrossanitária - MARHS",
  "Recurso 1ª Instância sintético - Auto de Infração Ambiental Hidrossanitário",
  "Apresentar Recurso 1ª Instância sintético - Auto de Infração Ambiental - MALP",
];
const withProcecMeioAmbienteFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  PROCEC_MEIO_AMBIENTE_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9050 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const TRANSITO_TITLES = [
  "Multa - Alerta de Autuação sintético para Pessoa Jurídica", "Extrato sintético de débitos de multa do veículo",
  "Multa - Consulta Pontuação sintética na Carteira Nacional de Motorista",
];
const withTransitoFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  TRANSITO_TITLES.forEach((title, i) => copy.items.push({ cat: "Trânsito", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9080 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_3_TITLES = [
  "Árvore sintética - Consulta a Poda e Corte Autorizados", "Solicitação sintética de Segunda Via de Parecer Técnico ou de Licença Ambiental",
  "Solicitação sintética de Declaração de Nada Consta", "Solicitação sintética de Ressarcimento de Taxa Ambiental",
  "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental",
  "Solicitar sintético Consulta ao Material Zoológico - MHNCI", "Solicitar Carta de Aceite sintética para Depósito de Material Biológico - MHNCI",
  "Solicitar Depósito sintético de Material Científico - MHNCI",
];
const withMeioAmbiente3FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_3_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9100 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_4_TITLES = [
  "Licenciamento Ambiental sintético – Evento com uso de Equipamento Sonoro - AES", "Autorização Ambiental sintética – Evento SEM uso de equipamento sonoro em imóvel particular",
  "PGRCC sintético - Plano de Gerenciamento de Resíduos da Construção Civil / obras de construção", "PGRCC sintético - Gerenciamento Resíduos Construção Civil",
  "RGRCC sintético - Relatório de Gerenciamento de Resíduos da Construção Civil / obras de demolição", "Solicitar sintético Autorização para Pesquisa em Unidade de Conservação",
  "Declaração sintética de Nada Consta de Débitos",
];
const withMeioAmbiente4FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_4_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9110 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_5_TITLES = [
  "Análise sintética de Relatório/Estudo/Plano Ambiental – ARA/Investigação e Diagnóstico ambiental de área contaminada",
  "Relatório/Estudo/Plano Ambiental sintético – ARA / Investigação Detalhada de Passivo Ambiental e Plano de Remediação",
  "Relatório/Estudo/Plano Ambiental – ARA / Estudo Hidrogeológico-Laudo Geológico de Curitiba",
  "Análise de Relatório/Estudo/Plano Ambiental – ARA - Estudo Hidrogeológico-Laudo Geológico de Curitiba",
  "Relatório/Estudo/Plano Ambiental sintético – ARA/Relatório semestral de monitoramento de Área Contaminada",
  "Autorização Ambiental sintética para movimentação de solo - aterro, escavação, terraplenagem (AAT)",
  "Certificado de Conclusão de Obra sintético – CVC integrado com a emissão do CVC do Urbanismo",
  "Certificado de Conclusão de Obra sintético – CVC no Portal SIMA Online",
];
const withMeioAmbiente5FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_5_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9120 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_6_TITLES = [
  "Autorização Ambiental sintética para Execução de Plano de Recuperação Ambiental – PRA / Áreas Degradadas e Enriquecimento Florestal",
  "Relatório/Estudo/Plano Ambiental sintético – ARA/Plano de Recuperação de Área Contaminada",
];
const withMeioAmbiente6FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_6_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9150 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const IMOVEL_3_TITLES = [
  "Certificado sintético de Vistoria Conclusão Obras - CVCO", "Certidão sintética de Demolição", "Retificação sintética de Certidão de Demolição",
  "Alvará de Obra sintético - Emissão Eletrônica", "Certidão de Aprovação de Projeto sintética - Emissão Eletrônica",
  "Segunda via sintética de Alvará de Obra - Emissão Eletrônica", "Solicitar sintético alvará para evento de grande porte em área pública",
  "Evento esportivo sintético em área pública", "Evento sintético em área pública",
];
const withImovel3FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  IMOVEL_3_TITLES.forEach((title, i) => copy.items.push({ cat: "Imóvel e Construção", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9130 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const TRANSITO_PROCEC_TITLES = [
  "Alertas e Bloqueios sintéticos - Consulta Informativa do Lote", "Aprovação sintética - Projeto de Via Local",
  "Protocolar projeto sintético de arruamento (geométrico e calçamento)",
  "Termo de referencia sintético para elaboração de estudo de tráfego para PGT",
  "Solicitar análise sintética de projeto sinalização - com alteração da geometria",
  "Solicitar análise sintética de projeto de sinalização - adequação em guia rebaixada",
  "Protocolar análise sintética projeto de sinalização - retirada parcial de estacionamento em frente a condomínio",
];
const withTransitoProcecFileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  TRANSITO_PROCEC_TITLES.forEach((title, i) => copy.items.push({ cat: "Trânsito", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9090 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

/**
 * A temporary CURITIBAI_DATA_DIR with every local file the tools read: the synthetic Carta copy, the URBS exports
 * under the dated names the tools look for, the phones and events files the collector would write (built here: those
 * folders are never tracked) and the synthetic CSV.
 */
const SAUDE_3_TITLES = [
  "Licenciamento Sanitário sintético", "Dispensa sintética de Licenciamento Sanitário para Equipamento Público",
  "Isenção sintética de Taxa de Vigilância Sanitária para Prestadores do SUS", "Restituição sintética de Taxas Vigilância Sanitária",
  "Ingresso sintético de RT - Farmácia Hospitalar", "Baixa sintética de RT - Farmácia Hospitalar",
  "Protocolar Requerimento sintético de Notificação de Receita B - Pessoa Física", "Vigilância Sanitária sintética - Receituários Controlados",
  "Balancetes sintéticos de Medicamentos Controlados", "Licença Sanitária sintética para Food Truck",
];
const withSaude3FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  SAUDE_3_TITLES.forEach((title, i) => copy.items.push({ cat: "Saúde", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9140 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};
const IMOVEL_4_TITLES = [
  "Recolhimento sintético de valores - 10% área líquida", "Compromisso sintético de execução de arruamento",
  "Cancelamento sintético de compromisso de execução de arruamento", "Subvenção Econômica sintética - Comércios Ativos",
  "Subvenção Econômica sintética - Intervenções Globais", "Subvenção Econômica sintética - Comércios Ativos - Prestação de Contas",
  "Solicitar análise sintética de Domingo no Centro - Edital de Chamamento Público", "Domingo no Centro sintético - Programação",
];
const withImovel4FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  IMOVEL_4_TITLES.forEach((title, i) => copy.items.push({ cat: "Imóvel e Construção", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9160 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const ALVARAS_3_TITLES = [
  "Certidão Direcionada sintética ao IAT", "Desistência sintética de ponto de comércio ambulante", "Transferência sintética de Local Ambulante",
  "Solicitar inclusão sintética / troca de preposto", "Transferência sintética de Autorização Vendedor Ambulante", "Licença sintética para Serviço de Valet",
  "Permissão de uso sintética - mercado/sacolão/feiras livres", "Comércio Ambulante sintético", "Fiscalização sintética - Comércio Ambulante",
  "Eventos e Uso sintético do Espaço Público",
];
const withAlvaras3FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  ALVARAS_3_TITLES.forEach((title, i) => copy.items.push({ cat: "Alvarás e Licenças", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9170 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_7_TITLES = [
  "Licenciamento Ambiental sintético de Obras ou Serviços Públicos (LP,LI,LO,RLO)/Portal SIMA Online",
  "Autorização Ambiental Específica sintética – AAE / Canteiro de obras públicas e armazenamento temporário de resíduos",
  "Licenciamento Ambiental sintético de Empreendimentos Imobiliários com previsão de supressão de vegetação nativa / Bosque Nativo Relevante",
  "Análise Preliminar de Ocupação sintética – APO / Supressão de Vegetação Nativa – Bosque Nativo Relevante",
];
const withMeioAmbiente7FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_7_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9180 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const IMOVEL_5_TITLES = [
  "Consulta Informativa sintética de Lote - CIL", "Alertas sintéticos na Consulta Informativa de Lote - CIL",
  "Prancha Autenticada sintética - Loteamento/projeto/croqui", "Pranchas Autenticadas sintéticas de Projeto Aprovado",
  "Lote sintético - Cadastramento", "Lote sintético - Regularização", "Lote sintético - Cadastramento - Cancelamento",
];
const withImovel5FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  IMOVEL_5_TITLES.forEach((title, i) => copy.items.push({ cat: "Imóvel e Construção", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9210 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_8_TITLES = [
  "Fiscalização Ambiental sintética - Recursos Administrativos",
  "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental",
  "Fiscalização Ambiental sintética - Recursos Administrativos de Auto de Infração Hidrossanitário",
];
const withMeioAmbiente8FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_8_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9200 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const ASSISTENCIA_4_TITLES = [
  "Inscrição sintética nos Conselhos Municipais",
  "Conselhos Municipais sintéticos de Curitiba",
  "Conselhos Municipais sintéticos de Direitos",
  "Protocolar Ofício Eletrônico sintético ao COMTIBA",
  "Solicitar Inscrição sintética ILPI no CMDPI",
  "Solicitar Renovação sintética ILPI no CMDPI",
  "Serviço sintético de Proteção Social Especial Pessoas com Deficiência, Idosas e suas Famílias",
];
const withAssistencia4FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  ASSISTENCIA_4_TITLES.forEach((title, i) => copy.items.push({ cat: "Assistência Social", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9220 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const MEIO_AMBIENTE_9_TITLES = [
  "Solicitação sintética de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental",
  "Legislação Ambiental Municipal sintética",
  "Solicitação sintética de Recurso Administrativo em 1ª Instancia de Auto de Infração Ambiental",
  "Apresentar sintético recurso 2ª instância de auto de infração - MASE",
  "Legislação Municipal sintética de Curitiba",
];
const withMeioAmbiente9FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  MEIO_AMBIENTE_9_TITLES.forEach((title, i) => copy.items.push({ cat: "Meio Ambiente", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9230 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const IMOVEL_6_TITLES = [
  "Cancelamento sintético de Projeto Aprovado", "Cancelamento sintético de Projeto Aprovado de Alvará de Obra",
  "Pranchas sintéticas de Projeto Aprovado - Retificação", "Cancelamento sintético de alvará de obra ou demolição",
  "Pavimentação sintética - Projetos e Vistorias", "Pavimentação sintética - Buraco na rua",
  "Vistoria sintética de pavimentação", "Alvará sintético de Projeto Aprovado por Certidão",
  "Cancelamento sintético de Projeto Aprovado de Demolição", "Cancelamento sintético de Pranchas de Projeto Aprovado",
];
const withImovel6FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  IMOVEL_6_TITLES.forEach((title, i) => copy.items.push({ cat: "Imóvel e Construção", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9240 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const COHAB_1_TITLES = [
  "Emitir Alvará Simplificado Sintético Para Moradia Popular", "Alvará Sintético de Moradia Popular", "Alvará Sintético de Reforma Simplificada",
  "2ª Via sintética do boleto para pagamento da prestação", "Boletos Sintéticos e Contratos", "Transferir sintético imóveis com financiamento ativo",
  "Transferência sintética de proprietário de Alvará de Obra", "Escritura sintética definitiva do imóvel",
  "Solicitar orientação sintética sobre escritura ou registro de imóvel popular", "Solicitar Contrato sintético da Casa Própria",
];
const withCohab1FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  COHAB_1_TITLES.forEach((title, i) => copy.items.push({ cat: "Cohab", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9250 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

const FUNERARIO_1_TITLES = [
  "Solicitar Certidão sintética de Inteiro Teor - cópia de documento - MASE",
  "Certidão sintética de inteiro teor - Serviço funerário",
  "Solicitar restituição sintética de valores - mase",
  "Restituição sintética de Valores",
  "Sugestão sintética de usuários",
  "Sugestões sintéticas relacionadas ao Serviço Funerário",
  "Apresentar recurso sintético 2ª instância de auto de infração - MASE",
  "Solicitação sintética de Recurso Administrativo em 1ª Instancia de Auto de Infração Ambiental",
  "Solicitar alteração sintética do contrato social de concessionária",
  "Multa sintética - Restituição de Valores",
];
const withFunerario1FileGuideServices = (copy: { count: number; items: Record<string, unknown>[] }) => {
  const what = "Texto sintético, serviço inventado para testar um guia escrito à mão que só existe no arquivo.";
  FUNERARIO_1_TITLES.forEach((title, i) => copy.items.push({ cat: "Serviços Funerários", title, what, url: `https://servicos.curitiba.pr.gov.br/servico-sintetico/${9260 + i}`, online: null }));
  return { ...copy, count: copy.items.length };
};

export function buildDataDir(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "curitibai-eval-")));
  const carta = withFileGuideServices(readFileSync(join(FIXTURES, "carta_servicos_synthetic", "carta-servicos.json"), "utf8")) as { count: number; items: Record<string, unknown>[] };
  writeFileSync(join(dir, "carta-servicos.json"), JSON.stringify(withFunerario1FileGuideServices(withCohab1FileGuideServices(withImovel6FileGuideServices(withMeioAmbiente9FileGuideServices(withAssistencia4FileGuideServices(withImovel5FileGuideServices(withMeioAmbiente8FileGuideServices(withMeioAmbiente7FileGuideServices(withAlvaras3FileGuideServices(withImovel4FileGuideServices(withMeioAmbiente6FileGuideServices(withSaude3FileGuideServices(withImovel3FileGuideServices(withMeioAmbiente5FileGuideServices(withMeioAmbiente4FileGuideServices(withMeioAmbiente3FileGuideServices(withTransitoProcecFileGuideServices(withTransitoFileGuideServices(withProcecMeioAmbienteFileGuideServices(withMeioAmbienteFileGuideServices(withImovelFileGuideServices(withSaudeFileGuideServices(withAlimentacaoFileGuideServices(withAlvarasFileGuideServices(carta))))))))))))))))))))))))));
  mkdirSync(join(dir, "urbs"));
  for (const kind of ["linhas", "pontosLinha", "tabelaLinha", "pois"]) {
    copyFileSync(join(FIXTURES, "urbs_synthetic", `${kind}.json`), join(dir, "urbs", `2026_11_20_${kind}.json`));
  }
  copyFileSync(join(FIXTURES, "csv", "synthetic_sample.csv"), join(dir, "synthetic_sample.csv"));
  mkdirSync(join(dir, "clique_economia"));
  for (const [fixture, date] of [["day_a_semicolon_utf8", "2026-12-08"], ["day_b_comma_latin1", "2026-12-05"]]) {
    copyFileSync(join(FIXTURES, "clique_economia", `${fixture}.csv`), join(dir, "clique_economia", `${date}_Clique_Economia_-_Cotacoes_-_Base_de_Dados.csv`));
  }
  const checkedAt = new Date(NOW - 3_600_000).toISOString();
  const entries = parsePhonesPage(readFileSync(join(FIXTURES, "useful_phones", "telefones_uteis_trimmed.html"), "utf8")).entries;
  mkdirSync(join(dir, "phones"));
  writeFileSync(
    join(dir, "phones", "phones.json"),
    JSON.stringify({ format: 1, source: PHONES_SOURCE_URL, checked_at: checkedAt, count: entries.length, dropped: 0, entries }),
  );
  mkdirSync(join(dir, "events"));
  writeFileSync(
    join(dir, "events", "events.json"),
    JSON.stringify({
      format: 1,
      source: "https://turismo.curitiba.pr.gov.br/eventos/",
      checked_at: checkedAt,
      list_date: TODAY,
      count: EVENTS.length,
      events: EVENTS,
    }),
  );
  // fuel_prices: invented stations in the collector's shape (scripts/fetch-fuel-prices.mjs), newest collection first.
  const station = (product: string, unit: string, price: number, day: string, bairro: string) => ({
    product, unit, brand: "BANDEIRA ALFA", street: "RUA INVENTADA", number: "100", complement: "", bairro, collected_on: day, price_brl: price,
  });
  mkdirSync(join(dir, "fuel"));
  writeFileSync(
    join(dir, FUEL_FILE),
    JSON.stringify({
      format: 1,
      license_note: ANP_LICENSE,
      dataset_url: ANP_DATASET_URL,
      fetched_at: checkedAt,
      files: [{ url: "https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/shpc/qus/ultimas-4-semanas-glp.csv", last_modified: null, bytes: 1000, records: 10, curitiba_rows: 2, skipped: 0 }],
      rows: [
        station("GASOLINA", "R$ / litro", 6.49, "2026-11-20", "CENTRO"),
        station("GLP", "R$ / 13 kg", 115, "2026-11-19", "PORTÃO"),
      ],
    }),
  );
  return dir;
}

/** place_at_point layers: synthetic answers with each layer's real fields (as test/placeFacade.test.ts). */
const attrs = (list: Record<string, unknown>[]) => JSON.stringify({ features: list.map((attributes) => ({ attributes })) });
const CENSUS_BAIRRO = "Centro";
/** q143's point (Rua XV de Novembro, about number 1000): its PGV codes come as a number and as text (0.71.0). */
const PGV_OTHER_TYPES = { lat: -25.4293, lon: -49.2652 };
function pointRoutes(lat: number, lon: number): Record<string, Route> {
  const p = roundPoint(lat, lon);
  const otherTypes = p.lat === PGV_OTHER_TYPES.lat && p.lon === PGV_OTHER_TYPES.lon;
  const bodies: Record<PointLayer, string> = {
    bairro: attrs([{ nome: "CENTRO", nm_regional: "MATRIZ" }]),
    zoning_decree: attrs([{ sg_zona: "ZC", nm_zona: "ZONA CENTRAL", legislacao: "DECRETO TESTE", data_versao: "2020-08" }]),
    zoning_law: attrs([]),
    street: JSON.stringify({
      spatialReference: { wkid: 4326 },
      features: [{ attributes: { gtm_nm_logradouro: "RUA TESTE" }, geometry: { paths: [[[p.lon + 0.0001, p.lat - 0.001], [p.lon + 0.0001, p.lat + 0.001]]] } }],
    }),
    pgv: otherTypes
      ? attrs([{ sg_zona: "ZF", nm_zona: "ZONA FISCAL TESTE", nm_bairro: "CENTRO", cd_microbairro: 99, cd_microrregiao: "1" }])
      : attrs([{ sg_zona: "ZF", nm_zona: "ZONA FISCAL TESTE", nm_bairro: "CENTRO", cd_microbairro: "99.0", cd_microrregiao: 0 }]),
    health_area: attrs([{ nome: "US TESTE", distrito: "DISTRITO TESTE", data: "março/2022", fonte: "SMS-PMC", geometriaaproximada: 0 }]),
    cras_territory: attrs([{ nome: "CRAS TESTE", tipo: "CRAS", regional: "MATRIZ", data: "MAR-2019", fonte: "FAS", geometriaaproximada: 0 }]),
    pm_company: attrs([{ nm_batalhao: "99º Batalhão", sg_batalhao: "99º BPM", nm_companhia: "1ª Companhia", sg_companhia: "1ª CIA", data_atualizacao: "09/2025", fonte: "PMPR TESTE" }]),
    civil_district: attrs([{ nm_divisao: "Divisão Teste", nm_distrito: "99º Distrito Policial", sg_distrito: "99º DP", fonte: "PCPR TESTE" }]),
    fire_platoon: attrs([{ batalhao: "Batalhão Teste", companhia: "Companhia Teste", pelotao: "Pelotão Teste", sigla: "9ª Pel. BM", fonte: "CBMPR TESTE" }]),
    property_registry: attrs([{ circunscricao: "9ª CIRCUNSCRIÇÃO", fonte: "Tribunal Teste, 1900" }]),
    civil_registry: attrs([{ servicos: "9º SERVIÇO DE REGISTRO CIVIL", fonte: "Lei Estadual Teste 1/1900" }]),
    electoral_zone: attrs([{ zona_eleitoral: "999ª", num_locais: 45, num_secoes: 415, data_alteracao: "31/08/2099" }]),
    census_sector: attrs([{ cd_setor: "410690205010084", nm_bairro: CENSUS_BAIRRO, v0001: 231, v0007: 129, area_km2: 0.19, dens_pop_km2: 1229.99, renda_media: 4583.33 }]),
    flood_susceptibility: attrs([{ classe: "Alta", ano: 2019 }]),
    mass_movement: attrs([]),
  };
  const out: Record<string, Route> = {};
  const totals = censusBairroUrl(CENSUS_BAIRRO, 20);
  if (totals) out[`GET ${totals}`] = { contentType: GEO_JSON, body: attrs([{ persons: 5008, households: 2395, area_km2: 1.3, sectors: 12 }]) };
  for (const layer of Object.keys(bodies) as PointLayer[]) out[`GET ${pointQueryUrl(layer, p)}`] = { contentType: GEO_JSON, body: bodies[layer] };
  return out;
}

const RIVER_FIXTURES: Record<string, string> = { "65010000": "ana/65010000_fazendinha.xml", "65019980": "ana/65019980_ete_araucaria.xml" };
/** Every bundled station answers: the two with fixtures their readings, the others "no recent data". */
function riverRoutes(): Record<string, Route> {
  const out: Record<string, Route> = {};
  for (const s of STATIONS) {
    const file = RIVER_FIXTURES[s.code];
    const body = file ? fixture(file) : fixture("ana/02549127_no_data.xml").replace("Código: 02549127", `Código: ${s.code}`);
    out[`GET ${stationDataUrl(s.code, NOW)}`] = { body, contentType: "text/xml; charset=utf-8" };
  }
  return out;
}

function guairaRoutes(): Record<string, Route> {
  const event = (slug: string) => `https://www.teatroguaira.pr.gov.br/Evento/${slug}`;
  const out: Record<string, Route> = {
    [`GET ${ROBOTS_URL}`]: { body: fixture("guaira/robots.txt"), contentType: "text/plain" },
    [`GET ${event("Muito-Barulho-por-Nada-Teatro-de-Comedia-do-Parana")}`]: { body: fixture("guaira/event_muito_barulho.html"), contentType: HTML },
  };
  for (const n of [0, 1, 2]) out[`GET ${listingPageUrl(n)}`] = { body: fixture(`guaira/list_page${n}.html`), contentType: HTML };
  return out;
}

function receitaRoutes(args: Args): Record<string, Route> {
  const date = (args.date as string | undefined) ?? TODAY;
  const json = (body: unknown): Route => ({ body: JSON.stringify(body), contentType: JSON_TYPE });
  const file = (name: string): Route => ({ body: fixture(`receita/${name}`), contentType: JSON_TYPE });
  return {
    [`GET ${VERSAO_URL}`]: file("versao.json"),
    [`GET ${ALIQUOTA_UNIAO_URL(date)}`]: json({ aliquotaReferencia: 0.9 }),
    [`GET ${ALIQUOTA_UF_URL(date)}`]: json({ aliquotaReferencia: 0.1 }),
    [`GET ${ALIQUOTA_MUNICIPIO_URL(date)}`]: json({ aliquotaReferencia: 0.0 }),
    [`GET ${NBS_URL(date)}`]: file("nbs_lista.json"),
    [`GET ${NCM_URL(date)}`]: file("ncm_vigentes.json"),
    [`GET ${CLASS_TRIB_URL(date)}`]: file("class_trib.json"),
  };
}

/** The stubbed routes a call of `tool` with `args` may reach. Local-only tools get none. */
export function routesFor(tool: string, args: Args): Record<string, Route> {
  switch (tool) {
    case "open_datasets_search":
    case "dataset_files":
    case "health_units_search":
    case "weather_forecast":
    case "weather_alerts":
    case "places_search":
      return happyRoutes();
    case "procurement_search": {
      if (args.mode === "plan") {
        const cnpj = typeof args.body_cnpj === "string" ? args.body_cnpj : "76417005000186";
        const year = typeof args.year === "number" ? args.year : Number(TODAY.slice(0, 4)) + 1;
        return {
          [`GET ${pcaUnitsUrl(cnpj, year)}`]: { body: fixture("pncp_pca_units_synthetic.json"), contentType: JSON_TYPE },
          [`GET ${pcaCategoriesUrl(cnpj, year)}`]: { body: fixture("pncp_pca_categories_synthetic.json"), contentType: JSON_TYPE },
        };
      }
      return typeof args.query === "string" ? pncpSearchRoutes(args.query, (args.modality as number | undefined) ?? 6) : happyRoutes();
    }
    case "vaccination_sites_search":
      return { [`GET ${VACCINATION_URL}`]: { body: fixture("imunizaja_locais_synthetic.html") } };
    case "city_facilities_search": {
      const t = typeof args.type === "string" ? resolveType(args.type) : null;
      const file = Object.entries(FACILITY_FIXTURES).find(([name]) => resolveType(name) === t)?.[1];
      return t && file ? { [`GET ${layerQueryUrl(t)}`]: { body: fixture(`geocuritiba/${file}`), contentType: GEO_JSON } } : {};
    }
    case "river_levels":
      return riverRoutes();
    case "guaira_events":
      return guairaRoutes();
    case "tax_reform_curitiba":
      return receitaRoutes(args);
    case "city_statistics":
      return ibgeRoutes(args.topic as Topic);
    case "place_at_point":
      return pointRoutes(args.lat as number, args.lon as number);
    default:
      return {};
  }
}
