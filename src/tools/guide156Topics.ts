/** Date the category pages below were read (docs/sources.md, "Central 156 category pages"). */
export const GUIDES_0_92_CHECKED_AT = "2026-12-09";

/** One request type of a category: the name is the page's own, the rest is this project's wording of what the page says. */
export interface RequestType156 {
  name: string;
  covers: string;
  /** What the page says to give when making this request. Absent when the page says nothing. */
  inform?: string;
  limit?: string;
}

export interface Topic156 {
  /** The category's name on the site. */
  name: string;
  /** Where the index page lists it: its "Principais Serviços" tab (10 categories), or only its full list, tab "Todos" (the other 4). */
  list: "principais" | "todos";
  /** The category page (id from the site's list), read 2026-12-09. */
  url: string;
  covers: string;
  types: readonly RequestType156[];
  /** An instruction the page gives for the whole category (a safety step, or where a kind of request must go instead). */
  notice?: string;
  /** This project's own rule for the conversation (not from the page). */
  chatRule?: string;
  /** Official pages the category page itself names: told as host/path text (no scheme), never opened by this project nor offered as a step. */
  extra?: readonly { what: string; url: string }[];
}

const topics = <K extends string>(t: Record<K, Topic156>) => t;

const PAGE_TAIL = "Veja-todos-tipos-servicos-para-atender-cidadao-da-central-156-prefeitura-curitiba";
const page = (name: string, id: number) => `https://156.curitiba.pr.gov.br/Servico/${name}/${id}/${PAGE_TAIL}`;

const OUTSIDE = "com o material do lado de fora do imóvel";
const PHOTOS = "fotos da situação, que ajudam a triagem a achar a equipe certa";
const SAME_ACCESS = "Se o local segue as regras de acessibilidade para deficientes, idosos e quem tem mobilidade reduzida";

export const TOPICS_156 = topics({
  abordagem_social: {
    name: "Abordagem Social - Situação de Rua",
    list: "todos",
    url: page("Abordagem-Social-Situacao-de-Rua", 440),
    covers: "Equipe de abordagem social para quem vive na rua, adulto, idoso, criança ou adolescente, em via pública.",
    notice:
      "Se a pessoa estiver inconsciente ou ferida, a página manda ligar direto para o SAMU 192. Se estiver desorientada " +
      "ou perdida, quem faz o pedido deve aguardar a equipe no local.",
    chatRule:
      "Não peça nesta conversa nome, descrição nem localização da pessoa: o cidadão informa isso só no formulário oficial.",
    types: [
      { name: "Criança ou Adolescente", covers: "Caso de menor de idade na rua." },
      { name: "Pessoa Adulta", covers: "Caso de adulto na rua." },
      { name: "Pessoa Idosa", covers: "Caso de idoso na rua." },
    ],
  },
  acessibilidade: {
    name: "Acessibilidade",
    list: "todos",
    url: page("Acessibilidade", 373),
    covers:
      "Elevadores de terminais e estações-tubo, rampas, ônibus adaptado e vagas reservadas: estudo de instalação e conserto.",
    types: [
      { name: "Implantação de elevador", covers: "Estudar a instalação de elevador nos terminais e nas estações-tubo." },
      { name: "Implantação de rampa", covers: "Projeto de nova rampa para pessoa com deficiência ou mobilidade reduzida na rua." },
      { name: "Manutenção de elevador", covers: "Conserto ou verificação de elevador de estação-tubo parado ou danificado." },
      { name: "Manutenção de rampa", covers: "Conserto de rampa de acesso à calçada usada por pessoa com deficiência." },
      { name: "Ônibus adaptado", covers: "Análise para pôr ônibus adaptado em uma linha do transporte coletivo." },
      { name: "Vaga para PCD/Idoso", covers: "Análise de vaga de estacionamento reservada na rua a idoso ou pessoa com deficiência." },
    ],
  },
  alvara_comercial: {
    name: "Alvará Comercial",
    list: "todos",
    url: page("Alvara-Comercial", 438),
    covers: "Manifestações sobre alvará comercial. A página diz que a informação sobre o tema pode ser consultada na página de perguntas e respostas da Prefeitura.",
    extra: [
      {
        what: "as perguntas e respostas frequentes da Prefeitura sobre alvará comercial",
        url: "https://www.curitiba.pr.gov.br/servicos/alvara-comercial-perguntas-e-respostas-frequentes/695",
      },
    ],
    types: [
      { name: "Autônomo (Pessoa física)", covers: "Alvará de autônomo: emitir, alterar, renovar ou dar baixa." },
      { name: "Caráter Temporário (Eventos)", covers: "Alvará para evento ou para estrutura temporária em espaço particular." },
      { name: "Microempreendedor Individual", covers: "Alvará de MEI: emitir, alterar, renovar ou dar baixa." },
      { name: "Pessoa Jurídica", covers: "Alvará de empresa: emitir, alterar, renovar ou dar baixa." },
      { name: "Taxas", covers: "Taxas cobradas na emissão, alteração ou renovação do alvará de empresa." },
    ],
  },
  animais: {
    name: "Animais",
    list: "principais",
    url: page("Animais", 6),
    covers: "Fiscalização de cão bravo que ataca pessoas na rua e denúncia de maus-tratos a animal doméstico.",
    types: [
      {
        name: "Cães bravos ou avançando em via pública - Fiscalização",
        covers: "Cão bravo solto na rua, que investe contra as pessoas e oferece risco.",
      },
      { name: "Maus-Tratos - Animais Domésticos", covers: "Local onde um animal doméstico está sendo maltratado." },
    ],
  },
  armazem_da_familia: {
    name: "Armazém da Família",
    list: "todos",
    url: page("Armazem-da-Familia", 241),
    covers: "Pedidos sobre os Armazéns da Família, do preço ao cadastro, passando por segurança, estrutura e atendimento.",
    types: [
      { name: "Atendimento ao Público", covers: "Reclamação ou elogio sobre como o público é atendido." },
      { name: "Cadastro", covers: "Registro do usuário que quer comprar nos Armazéns." },
      { name: "Conservação e Manutenção", covers: "Espaço mal conservado: sujeira ou problema de estrutura." },
      { name: "Preços", covers: "Preços cobrados nos Armazéns." },
      { name: "Segurança", covers: "Furto, segurança do local e falta de apoio a quem usa o Armazém." },
    ],
  },
  calcadas: {
    name: "Calçadas",
    list: "principais",
    url: page("Calcadas", 88),
    covers: "Fiscalização de calçada que falta ou está obstruída, em terreno baldio ou edificado.",
    types: [
      {
        name: "Acessibilidade em calçada",
        covers: "Notificação do dono do terreno para fazer a calçada acessível, pelo Decreto 1066/2006.",
      },
      { name: "Construção e reconstrução", covers: "Notificação do dono do terreno para construir ou refazer a calçada." },
      { name: "Obstrução da passagem", covers: "Calçada com algo que impede a passagem de pedestres." },
    ],
  },
  coleta: {
    name: "Coleta",
    list: "principais",
    url: page("Coleta", 27),
    covers:
      "Coleta de entulho e caliça (até 5 carrinhos de mão), de resíduo vegetal de jardim (até 10) e reclamação sobre a " +
      "coleta de lixo comum ou reciclável.",
    types: [
      {
        name: "Atendimento - domiciliar (Lixo comum)",
        covers: "Reclamação ou comentário sobre a equipe da coleta de lixo comum.",
        inform: "a rua por onde o caminhão passa e o horário da coleta; o fiscal pode procurar o cidadão para checar",
      },
      {
        name: "Atendimento - lixo que não é lixo",
        covers: "Reclamação ou comentário sobre a equipe da coleta de reciclável.",
        inform: "a rua por onde o caminhão passa e o horário da coleta; o fiscal pode procurar o cidadão para checar",
      },
      {
        name: "Caliças (Restos de construção)",
        covers: "Retirada de restos de obra.",
        limit: `até 5 carrinhos de mão, ${OUTSIDE}`,
      },
      { name: "Entulhos diversos", covers: "Retirada de entulho em pouca quantidade.", limit: `até 5 carrinhos de mão, ${OUTSIDE}` },
      { name: "Vegetais", covers: "Retirada de resto de grama e de poda.", limit: `até 10 carrinhos de mão, ${OUTSIDE}` },
    ],
  },
  disque_solidariedade: {
    name: "Disque Solidariedade",
    list: "principais",
    url: page("Disque-Solidariedade", 33),
    covers: "Agendar a retirada em casa de doações: eletrônicos, eletrodomésticos e móveis ainda utilizáveis.",
    types: [
      {
        name: "Doações",
        covers: "Doar objetos para retirada em casa.",
        limit: "quem precisa receber uma doação deve procurar um CRAS, para a entrevista social",
      },
    ],
  },
  fiscalizacao_comercio: {
    name: "Fiscalização do comércio estabelecido",
    list: "principais",
    url: page("Fiscalizacao-do-comercio-estabelecido", 52),
    covers: "Fiscalização de comércio e de templo religioso: situação regular e obediência ao alvará de funcionamento.",
    types: [
      { name: "Acessibilidade em comércio diurno", covers: `${SAME_ACCESS}, no horário diurno.` },
      { name: "Acessibilidade em comércio noturno", covers: `${SAME_ACCESS}, no horário noturno.` },
      { name: "Alvará - Comércio diurno", covers: "Se o comércio diurno está regular e segue o alvará, quando tem." },
      { name: "Alvará - Comércio noturno", covers: "Se o comércio noturno está regular e segue o alvará, quando tem." },
      { name: "Alvará - Templos religiosos", covers: "Se o templo religioso está regular e segue o alvará, quando tem." },
    ],
  },
  iptu: {
    name: "IPTU",
    list: "principais",
    url: page("IPTU", 63),
    covers: "Informação, reclamação e sugestão sobre o IPTU e a taxa de coleta de lixo.",
    notice:
      "Pelo que a página diz, revisão, benefícios fiscais e mudança de titular ou de endereço são protocolados só no " +
      "PROCEC, não neste pedido.",
    extra: [
      { what: "o PROCEC, onde a página manda protocolar esses pedidos", url: "https://procec.curitiba.pr.gov.br/" },
      { what: "o Portal da Secretaria de Finanças, que a página indica para os tributos municipais", url: "https://financas.curitiba.pr.gov.br/" },
      { what: "a consulta de débitos de imóveis, que a página indica", url: "https://isscuritiba.curitiba.pr.gov.br/GtmConsultaDebito/" },
    ],
    types: [
      {
        name: "Informação",
        covers: "Pergunta, reclamação ou sugestão sobre IPTU ou taxa de lixo.",
        limit: "para ver débitos de um imóvel, a página indica a consulta de débitos",
      },
    ],
  },
  iluminacao_publica: {
    name: "Iluminação Pública",
    list: "principais",
    url: page("Iluminacao-Publica", 58),
    covers: "Conserto da iluminação pública da rua, como a troca de lâmpadas e a inspeção das luminárias.",
    types: [{ name: "Manutenção", covers: "Reparo de ponto de luz na rua: troca de lâmpadas e inspeção de poste." }],
  },
  pavimentacao: {
    name: "Pavimentação",
    list: "principais",
    url: page("Pavimentacao", 424),
    covers: "Análise e orçamento para asfaltar, conserto do pavimento e recuperação total de vias.",
    types: [
      {
        name: "Implantação",
        covers: "Pedido para asfaltar uma via.",
        limit: "depende de análise técnica e de verba; a obra segue a programação do órgão responsável",
      },
      { name: "Manutenção", covers: "Buraco, afundamento ou ondulação em asfalto, saibro ou paralelepípedo." },
      {
        name: "Revitalização",
        covers: "Refazer por completo o asfalto (recape ou reconstrução).",
        limit: "depende de avaliação técnica e de verba",
      },
    ],
  },
  transito: {
    name: "Trânsito",
    list: "principais",
    url: page("Transito", 121),
    covers: "Fiscalização de estacionamento irregular, via bloqueada e veículo abandonado na rua.",
    types: [
      {
        name: "Fiscalização de bloqueio de pista",
        covers: "Via bloqueada.",
        limit: "registrar o protocolo somente no momento da ocorrência",
      },
      {
        name: "Fiscalização de estacionamento irregular",
        covers: "Veículo estacionado de forma irregular.",
        limit: "registrar o protocolo somente no momento da ocorrência, porque a SETRAN manda uma equipe ao local",
      },
      {
        name: "Fiscalização Programada",
        covers: "Outra irregularidade de trânsito, fora dos demais tipos.",
        inform: "descrição detalhada do que aconteceu",
      },
      { name: "Veículo abandonado", covers: "Veículo muito deteriorado, parado há muito tempo no mesmo lugar." },
    ],
  },
  arvore: {
    name: "Árvore",
    list: "principais",
    url: page("Arvore", 9),
    covers:
      "Árvore ou galho caído na rua, avaliação de corte, corte irregular, poda de manutenção, mudas e toco. A página diz " +
      "que o tipo certo define a equipe que recebe o pedido; para o resíduo da poda, use a categoria Coleta, tipo Vegetais.",
    types: [
      {
        name: "Árvore ou galho caído – com bloqueio de passagem",
        covers: "Árvore ou galho caído impedindo a rua ou a calçada.",
        inform: PHOTOS,
        limit: "só em via pública",
      },
      {
        name: "Árvore ou galho caído – sem bloqueio de passagem",
        covers: "Árvore ou galho caído sem impedir a passagem, ou galho lascado pendurado com risco de cair.",
        inform: PHOTOS,
        limit: "só em via pública",
      },
      {
        name: "Avaliação para corte em via pública",
        covers: "Avaliação técnica para cortar árvore de calçada (corte raso: a árvore sai inteira).",
        inform: PHOTOS,
      },
      {
        name: "Corte irregular - Desmate",
        covers: "Corte irregular ou dano a árvore, na rua ou em terreno particular.",
      },
      {
        name: "Mudas em vias públicas",
        covers: "Análise de viabilidade de plantio de muda nova; reposição ou cuidado de muda recém-plantada na rua.",
        limit: "vale só para árvore jovem, recém-plantada na rua",
      },
      {
        name: "Poda de manutenção em árvores",
        covers: "Poda leve de árvore de calçada: poucos galhos secos ou quebrados.",
        inform: PHOTOS,
        limit: "só árvore em calçada; tira no máximo 50% da massa verde, começando por baixo",
      },
      {
        name: "Remoção de tocos / destoca",
        covers: "Retirada de toco deixado depois de corte feito pela Prefeitura.",
        inform: "fotos",
        limit: "só toco em calçada; acima de 60 cm de altura, usar o tipo Avaliação para corte em via pública",
      },
    ],
  },
});

export type Topic156Id = keyof typeof TOPICS_156;
export const TOPIC_156_IDS = Object.keys(TOPICS_156) as [Topic156Id, ...Topic156Id[]];
