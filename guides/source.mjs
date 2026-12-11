// Source of guides/guides.json (docs/adr/0019), GuideDef shape. An id with a remote() stub in GUIDES keeps the stub's
// title and routing; any other id is a file-only guide (no stub), reached only through carta_id.
// After a change run `node scripts/build-guides.mjs` and update GUIDES_SHA256. Step 1 must equal FIRST_STEP there.
const FIRST_STEP = {
  action:
    "Pergunte ao cidadão o que ele quer fazer e se quer seguir este guia. Não peça nesta conversa CPF, senha, cartão, " +
    "endereço nem outro dado pessoal: esses dados ele digita só no site oficial.",
};

const CARTA_PAGE = {
  action: "Abrir a página oficial do serviço na Carta de Serviços da Prefeitura e ler os requisitos.",
  consent: "Abrir a página oficial do serviço no site da Prefeitura, no navegador do cidadão. Nada é digitado.",
  link: "carta_page",
};

const CHOOSE_TIME = {
  action: "Escolher o serviço, o dia e o horário entre as opções do site.",
  consent: "O cidadão escolhe o serviço, o dia e o horário no site oficial. Nada é enviado nesta etapa.",
  types: ["escolha de serviço, dia e horário"],
};

const PAY = {
  action: "Pagar, se houver valor a pagar.",
  consent:
    "O cidadão paga por conta própria, no banco, no app do banco ou por PIX. O assistente nunca digita dados de " +
    "cartão, senha de banco ou código PIX.",
  types: ["dados de pagamento, só no banco"],
};

const APP_LOGIN = (app) => ({
  action: `Entrar no ${app} ou fazer o cadastro, se ele pedir.`,
  consent:
    `O cidadão entra ou se cadastra no ${app} e digita ali os dados que ele pedir (como CPF). O assistente não ` +
    "digita a senha nem o CPF.",
  types: [`CPF e dados de cadastro que o ${app} pedir`, `senha do ${app}`],
});

const OPEN_156 = {
  action: "Abrir o site oficial da Central 156.",
  consent: "Abrir 156.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
  link: { fixed: "https://156.curitiba.pr.gov.br/" },
};

const NO_MESSAGE = "O CuritibAI não liga, não agenda e não manda mensagem: o cidadão usa os canais oficiais por conta própria.";

const openFixed = (action, url) => ({
  action,
  consent: `Abrir ${new URL(url).host} no navegador do cidadão. Nada é digitado.`,
  link: { fixed: url },
});

const facilities = (type) => `ferramenta city_facilities_search com o tipo "${type}"`;

const ALIMENTACAO_AT = "2026-12-10";
const LOCAIS = "https://locais.curitiba.pr.gov.br/";
const BANCO_ALIMENTOS_URL = "https://bancodealimentos.curitiba.pr.gov.br/";
const alimentacao = (pages) => ({
  checkedAt: ALIMENTACAO_AT,
  licenseNote:
    `Guide written by this project on ${ALIMENTACAO_AT} from ${pages}, read that day, in this project's own words; ` +
    "the Carta page of each service (servicos.curitiba.pr.gov.br) and www.curitiba.pr.gov.br were not read. Carta " +
    "links come from your local copy of the Prefeitura's Carta de Serviços. ",
});

const LOGIN_ECIDADAO = {
  action: "Entrar no site com a conta e-Cidadão, se o site pedir.",
  consent:
    "O cidadão entra com a conta e-Cidadão: ele mesmo digita CPF e senha no site oficial. O assistente não digita a senha.",
  types: ["CPF", "senha do e-Cidadão"],
};

const WRITE_156_OWN = {
  action: "O cidadão escreve o pedido direto no formulário oficial. Não peça para ver nem revisar o texto nesta conversa.",
  consent: "O cidadão escreve no formulário oficial a descrição e, se o site pedir, o endereço do local. O assistente não pede esse texto.",
  types: ["descrição do pedido", "endereço do local, se o site pedir"],
};

const SEND_156_REQUEST = {
  action: "Enviar o pedido e anotar o protocolo.",
  consent: "Enviar o pedido à Prefeitura. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
};

const SAUDE_AT = "2026-12-10";
const saude = (pages, at = SAUDE_AT) => ({
  checkedAt: at,
  licenseNote:
    `Guide written by this project on ${at} from ${pages}, read that day, in this project's own words: public ` +
    "service navigation, not medical advice. The Carta page of each service (servicos.curitiba.pr.gov.br) was not read. " +
    "Carta links come from your local copy of the Prefeitura's Carta de Serviços. ",
});
const SAUDE_JA = "https://saudeja.curitiba.pr.gov.br/";
const SMS_PAGE = "https://saude.curitiba.pr.gov.br/conteudo/";
const SAUDE_3_AT = "2026-12-11";
const MEIO_AMBIENTE_AT = "2026-12-10";
const SMMA = "https://meioambiente.curitiba.pr.gov.br/conteudo/";
const MID = "https://mid.curitiba.pr.gov.br/";
const OPEN_CARTA_ONLINE = {
  action: "Abrir o serviço online indicado pela página oficial do serviço.",
  consent: "Abrir o serviço online oficial no navegador do cidadão. Nada é digitado.",
  link: "carta_online",
};
const COLETA_LIXO = "https://coletalixo.curitiba.pr.gov.br/";
const MEIO_AMBIENTE_4_AT = "2026-12-11";
const MEIO_AMBIENTE_5_AT = "2026-12-11";
const ALVARAS_3_AT = "2026-12-11";
const MEIO_AMBIENTE_6_AT = "2026-12-11";
const MEIO_AMBIENTE_7_AT = "2026-12-11";
const MEIO_AMBIENTE_8_AT = "2026-12-11";
const MEIO_AMBIENTE_9_AT = "2026-12-11";
const PROTOCOLO_AMBIENTAL = `${SMMA}protocolo-de-licenciamento-ambiental/2043`;
const PLANTAS_AMBIENTAIS =
  "Plantas, projetos e levantamentos usam a mesma escala, com letras e números de ao menos 2 mm de altura, e trazem a escala, " +
  "o nome das ruas da testada do lote com as dimensões e um quadro de identificação (no máximo 17,5 x 9,0 cm, no canto inferior " +
  "direito) com nome e assinatura do responsável técnico e o texto de responsabilidade do documento. Marcam e numeram as árvores " +
  "isoladas com diâmetro de 15 cm ou mais a 1,30 m do chão, no imóvel e no passeio; a copa real das araucárias e de outras espécies " +
  "ameaçadas; o bosque, com faixa de proteção de 3 m; e os recursos hídricos e as APP (margens, nascentes, banhados, áreas úmidas e declividades).";
const meioAmbiente = (pages, at = MEIO_AMBIENTE_AT) => ({
  checkedAt: at,
  licenseNote:
    `Guide written by this project on ${at} from ${pages}, read that day, in this project's own words; ` +
    "the Carta page of each service (servicos.curitiba.pr.gov.br) was not read. Carta links come from your local copy " +
    "of the Prefeitura's Carta de Serviços. ",
});

const COHAB_1_AT = "2026-12-11";
const COHAB = "https://cohab.curitiba.pr.gov.br/conteudo/";
const COHAB_FAQ = `${COHAB}duvidas-frequentes/1869`;
const COHAB_ENDERECOS = `${COHAB}enderecos-de-atendimento/1868`;
const ALO_COHAB =
  "Alô Cohab: 0800 041 3233 ou (41) 3221-8133 (este, segundo a página Quitação, para celular ou interurbano), de segunda a sexta, das 9h às 15h";
const cohabSources = (pages) => ({
  checkedAt: COHAB_1_AT,
  licenseNote:
    `Guide written by this project on ${COHAB_1_AT} from ${pages} of the Companhia de Habitação Popular de Curitiba ` +
    "(cohab.curitiba.pr.gov.br), read that day, in this project's own words; the Carta page of each service " +
    "(servicos.curitiba.pr.gov.br) and www.curitiba.pr.gov.br were not read. Carta links come from your local copy of the " +
    "Prefeitura's Carta de Serviços. ",
});

const GUIDES_0_42_CHECKED_AT = "2026-11-25";
const GUIDES_0_43_CHECKED_AT = "2026-11-25";
const CGM_EMAIL = "falecomacgm@curitiba.pr.gov.br";
const FUNERARIO_1_AT = "2026-12-11";
const MASE_ID_PF =
  "Se for pessoa física: identificação com foto, frente e verso (RG, CPF, RNE, CNH, Carteira de Trabalho, entre outros) de quem pede.";
const MASE_ID_PJ =
  "Se for pessoa jurídica: cópia da última alteração contratual, desde que consolidada e registrada no órgão competente, ou do " +
  "contrato social e das alterações posteriores registradas, junto com a identificação com foto, frente e verso, do representante legal.";
const MASE_ID_PROCURADOR =
  "Se o pedido for assinado por procurador: documentos que comprovem a outorga de poderes e, se a procuração for particular, " +
  "a identificação de quem outorga e de quem recebe os poderes.";
const MASE_COMPLEMENTARES = "Durante a análise a Prefeitura pode pedir documentos complementares, conforme o caso.";

const TRANSITO_AT = "2026-12-10";
const transito = (pages) => ({
  checkedAt: TRANSITO_AT,
  licenseNote:
    `Guide written by this project on ${TRANSITO_AT} from ${pages}, read that day, in this project's own ` +
    "words; the Carta page of each service (servicos.curitiba.pr.gov.br) was not read. Carta links come from your " +
    "local copy of the Prefeitura's Carta de Serviços. ",
});
const DETRAN_CENTRAL = "0800-6437373";

const SINALIZACAO_PROJETO =
  "o projeto precisa mostrar as cores das pinturas e das placas, com as escritas legíveis, o quantitativo de pinturas " +
  "e placas e os detalhes dos dispositivos a implantar. ";
const SINALIZACAO_SUPERINTENDENCIA =
  "Segundo o assunto do PROCEC (SETRAN, tema Sinalização), as sinalizações horizontal e vertical devem seguir os " +
  "Manuais de Sinalizações do CONTRAN, o Manual de Sinalização da SETRAN e o caderno de encargos de sinalização da " +
  "Superintendência de Trânsito de Curitiba; ";
const VIARIO_OBSERVACOES =
  "Se árvores forem atingidas pelo projeto, o corte precisa de autorização da Secretaria Municipal do Meio Ambiente " +
  "(SMMA). Antes da execução da obra da via local e das ruas, a página diz que é preciso aprovar os projetos " +
  "complementares nos órgãos da Prefeitura que ela lista: sinalização horizontal e vertical (Superintendência de " +
  "Trânsito da Secretaria Municipal de Defesa Social e Trânsito, SMDT) e, na Secretaria Municipal de Obras Públicas " +
  "(SMOP), drenagem (Departamento de Pontes e Drenagem), iluminação pública (Departamento de Iluminação Pública, " +
  "conforme o Decreto Municipal 477/2024; se for preciso realocar estrutura(s) da rede de distribuição urbana de " +
  "energia elétrica, também o Projeto de Rede de Distribuição Urbana, na COPEL) e terraplenagem e pavimentação " +
  "(Departamento de Pavimentação). As diretrizes de cada projeto vêm dos respectivos órgãos. ";
const VIARIO_PROJETOS =
  "ela trata da aprovação do Projeto Geométrico e do Projeto de paisagismo/calçamento, que seguem as diretrizes que a página linka " +
  "(levantamento topográfico, projeto geométrico e projeto de paisagismo/calçamento).";

const PROCEC_AT = "2026-12-10";
const procec = (p, at = PROCEC_AT) => ({
  title: p.title,
  what: p.what,
  carta: p.carta,
  ...(p.notFor === undefined ? {} : { notFor: p.notFor }),
  fromDocument: {
    checkedAt: at,
    licenseNote:
      `Guide written by this project on ${at} from the public detail of the PROCEC subject it links ` +
      "(procec.curitiba.pr.gov.br, the text shown before login), in this project's own words. Carta links come from " +
      "your local copy of the Prefeitura's Carta de Serviços. ",
  },
  note:
    `Guide note (${p.id}): written from PROCEC subject ${p.subjects.map((s) => s[0]).join(" and ")} as read on ${at}. ` +
    "The screens after the e-Cidadão login were not seen here, so the fill-in, send and follow-up steps are generic; " +
    "documents and rules may change: follow what the PROCEC page says. " +
    (p.byName || p.subjects.some((s) => s[3]) ? "Matched by name, not by a code in its Carta link. " : "") +
    (p.noteExtra ?? "") +
    "If a link fails, open procec.curitiba.pr.gov.br and pick the subject, or use the Central 156 (phone 156). ",
  steps: [
    FIRST_STEP,
    CARTA_PAGE,
    ...p.subjects.map(([code, subject, when, byName]) => ({
      action:
        `${when ? `${when}: ` : ""}Abrir no PROCEC (Processo Eletrônico de Curitiba) o assunto "${subject}" ` +
        `${p.byName || byName ? "(assunto achado pelo nome do serviço na Carta; confira se é o seu caso) " : ""}` +
        `e ler ali ${p.noDocuments ? "o que a página explica" : "os documentos pedidos"}.`,
      consent: "Abrir procec.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
      link: { fixed: `https://procec.curitiba.pr.gov.br/Home/Index/${code}` },
    })),
    {
      action: "Entrar no PROCEC com a conta e-Cidadão (o site também mostra o login ISS-Curitiba).",
      consent: "O cidadão entra no PROCEC e digita ali o login. O assistente não digita a senha.",
      types: ["CPF e senha do e-Cidadão, ou o login ISS-Curitiba"],
    },
    p.noDocuments
      ? {
          action: `Preencher o pedido no PROCEC. A página do assunto não lista documentos: ${p.documents}`,
          consent: "O cidadão preenche o pedido no site oficial. Nada é enviado nesta etapa.",
          types: ["dados do pedido que o PROCEC pedir"],
        }
      : {
          action: `Preencher o pedido no PROCEC e anexar os documentos do assunto. Segundo a página do assunto: ${p.documents}`,
          consent: "O cidadão preenche o pedido e anexa os documentos no site oficial. Nada é enviado nesta etapa.",
          types: ["dados do pedido que o PROCEC pedir", "documentos anexados, só no PROCEC"],
        },
    {
      action: "Enviar o pedido e anotar o número do protocolo.",
      consent: "Enviar o pedido à Prefeitura pelo PROCEC. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
    },
    ...(p.fee
      ? [{
          action: p.fee,
          consent:
            "O cidadão paga a guia por conta própria, pelos meios que a guia indicar. O assistente nunca digita dados de " +
            "cartão, senha de banco ou código PIX.",
          types: ["dados de pagamento, só no banco ou no meio que a guia indicar"],
        }]
      : []),
    {
      action: "Acompanhar o protocolo no próprio PROCEC (\"Meus Protocolos\") e responder ali ao que a Prefeitura pedir. Não prometa prazo nem resultado.",
      consent: "O cidadão acompanha e responde no PROCEC, com o login dele. Só envia algo se confirmar.",
    },
    ...(p.contact
      ? [{ action: `Dúvidas sobre este assunto: a página do PROCEC indica o e-mail ${p.contact[0]}${p.contact[1] ? "; atendimento presencial só com dia e hora marcados na Agenda Online (guia agenda_online)" : ""}.` }]
      : []),
    ...(p.help ? [{ action: `Dúvidas sobre este assunto: ${p.help} ${NO_MESSAGE}` }] : []),
  ],
});

const IMOVEL_3_AT = "2026-12-11";
const IMOVEL_4_AT = "2026-12-11";
const IMOVEL_5_AT = "2026-12-11";
const IMOVEL_6_AT = "2026-12-11";
const PROCEC_HOME = "https://procec.curitiba.pr.gov.br/Home/Index/";
const SMOP_PAVIMENTACAO = "https://obras.curitiba.pr.gov.br/conteudo/pavimentacao-projetos-e-vistoria/196";
const UCT = "https://urbanismo.curitiba.pr.gov.br/";
const uctSources = (what) => ({
  checkedAt: IMOVEL_5_AT,
  licenseNote:
    `Guide written by this project on ${IMOVEL_5_AT} from pages of the Secretaria Municipal do Urbanismo ` +
    `(urbanismo.curitiba.pr.gov.br)${what} read that day, in this project's own words; the 2022 manual carries an ` +
    "all-rights-reserved notice, so nothing is copied from it. The Carta page of each service (servicos.curitiba.pr.gov.br) " +
    "was not read. Carta links come from your local copy of the Prefeitura's Carta de Serviços. ",
});
const ASSISTENCIA_4_AT = "2026-12-11";
const SMU_MANUAIS = "https://urbanismo.curitiba.pr.gov.br/Conteudo/manuais-e-modelos-uce/353";
const smuManual = (manual) => ({
  checkedAt: IMOVEL_3_AT,
  licenseNote:
    `Guide written by this project on ${IMOVEL_3_AT} from the Secretaria Municipal do Urbanismo page "Manuais e Modelos UCE" ` +
    `and its ${manual} (mid.curitiba.pr.gov.br), read that day, in this project's own words; the manual carries an ` +
    "all-rights-reserved notice, so nothing is copied from it. The Carta page of each service (servicos.curitiba.pr.gov.br) " +
    "was not read. Carta links come from your local copy of the Prefeitura's Carta de Serviços. ",
});
const SMU_NOTE =
  "the Carta link is the Serviço Digital portal (servicodigital.curitiba.pr.gov.br, robots.txt \"Disallow: /\"), which " +
  "was not read, so its screens, the fee and the deadlines are not described. The manual is the edition the SMU page " +
  "linked on that day; rules may have changed since: follow the manual the page lists and the notice of the form. ";

export default {
  agenda_online: {
    title: "Agenda Online: agendar atendimento na Prefeitura",
    what: "Agendamento online da Prefeitura; os serviços que podem ser agendados aparecem no próprio site.",
    carta: [["agendamento"]],
    steps: [
      FIRST_STEP,
      {
        action: "Abrir a Agenda Online oficial.",
        consent: "Abrir agendaonline.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://agendaonline.curitiba.pr.gov.br/" },
      },
      {
        action: "Escolher o serviço, o local e o horário.",
        consent: "O cidadão escolhe o serviço, o local e o horário no site oficial. Nada é enviado nesta etapa.",
        types: ["escolha de serviço, local, dia e horário"],
      },
      {
        action: "Digitar no site os dados de identificação que ele pedir.",
        consent: "O cidadão digita no site oficial os dados que ele pedir para identificá-lo. O assistente não digita esses dados.",
        types: ["dados de identificação que o site pedir"],
      },
      {
        action: "Confirmar o agendamento e anotar o comprovante.",
        consent: "Confirmar o agendamento no site oficial. Só se o cidadão confirmar.",
      },
    ],
  },
  creche: {
    title: "Creche (CMEI): cadastro para vaga",
    what: "Cadastro para vaga em creche e cadastro escolar da rede municipal.",
    carta: [["creche"], ["cadastramento", "escolar"]],
    notFor: ["vale"],
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      {
        action:
          "Abrir o portal oficial da Educação. O menu tem \"Cadastro Online\" e \"Cadastramento Escolar\"; confira na " +
          "página oficial do serviço qual deles é o cadastro para vaga em creche.",
        consent: "Abrir educacao.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://educacao.curitiba.pr.gov.br/" },
      },
      {
        action: "Preencher o cadastro no site oficial.",
        consent: "O cidadão digita no site oficial os dados da criança e do responsável que o site pedir. Só se ele confirmar.",
        types: ["dados da criança e do responsável que o site pedir"],
      },
      {
        action: "Enviar o cadastro e guardar o comprovante.",
        consent: "Enviar o cadastro à Prefeitura. Só se o cidadão confirmar.",
      },
    ],
  },
  distrito_midia: procec({
    id: "distrito_midia",
    title: "Anúncio ou letreiro no Distrito de Mídia: alvará no PROCEC",
    what: "Alvará para instalar anúncio ou letreiro no Distrito de Mídia da Rua Marechal Deodoro (Decreto municipal 1871/2024, segundo a página do PROCEC).",
    carta: [["distrito", "midia"]],
    subjects: [
      [7646, "Alvará para instalação de anúncio - Distrito de Mídia", "Para anúncio"],
      [7645, "Alvará para instalação de letreiro - Distrito de Mídia", "Para letreiro"],
    ],
    documents:
      "autorização ou procuração do estabelecimento, quando for o caso; indicação fiscal do imóvel (no letreiro, também o " +
      "sublote); certidão simplificada da Junta Comercial, certidão de breve relato, declaração de firma individual ou " +
      "CCMEI (no anúncio, da empresa de publicidade; no letreiro, do estabelecimento); foto atual e datada do local, e no " +
      "letreiro da fachada (não de ferramentas online); ART, RRT ou TRT quitada da instalação e da parte elétrica; termos " +
      "de responsabilidade; croqui de implantação; no anúncio, também a autorização do condomínio, assinada pelo síndico " +
      "com a ata de eleição, ou a de todos os proprietários, com certificado digital ou firma reconhecida, e a matrícula " +
      "do imóvel de até 90 dias; com empena na divisa do lote e balanço sobre o vizinho, a autorização do proprietário " +
      "vizinho, com certificado digital avançado ou qualificado.",
    fee: "Pagar a taxa de expedição; segundo a página, o valor está no Decreto municipal 2428/2023, com reajuste anual (a página não diz em que etapa a guia sai).",
    contact: ["publicidade@curitiba.pr.gov.br", false],
  }),
  alvara_publicidade: {
    title: "Alvará de publicidade (letreiro, anúncio): quando é dispensado e como pedir",
    what: "Alvará de publicidade, pedido no Portal do Requerente da SMU. Distrito de Mídia: guia distrito_midia.",
    carta: [["alvara", "publicidade"]],
    notFor: ["distrito", "midia"],
    fromDocument: {
      checkedAt: PROCEC_AT,
      licenseNote:
        `Guide written by this project on ${PROCEC_AT} from the home page of the SMU's Portal do Requerente ` +
        "(cpp.curitiba.pr.gov.br, the text shown before login), in this project's own words. Carta links come from your " +
        "local copy of the Prefeitura's Carta de Serviços. ",
    },
    note:
      `Guide note (alvara_publicidade): written from the portal's home page as read on ${PROCEC_AT}. Portaria 01/2026 ` +
      "and Decreto 976/2024 were not read here, only what the portal says of them; the screens after the e-Cidadão " +
      "login were not seen, so the fill-in and send steps are generic. If the link fails, write to " +
      "publicidade@curitiba.pr.gov.br or use the Central 156 (phone 156). ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Explicar ao cidadão o que o portal diz: pela Portaria 01/2026, quem tem Alvará de Funcionamento vigente não " +
          "precisa do Alvará de Publicidade para letreiro, mas segue as regras do Decreto 976/2024. A dispensa não vale nas " +
          "áreas do art. 15 desse decreto nem quando o Conselho Municipal de Urbanismo (CMU) precisa liberar antes; quem já tem " +
          "o Alvará de Funcionamento pode optar por não pedir ou pedir mesmo assim.",
      },
      CARTA_PAGE,
      {
        action: "Abrir o Portal do Requerente da SMU, onde se pede o alvará de publicidade.",
        consent: "Abrir cpp.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://cpp.curitiba.pr.gov.br/" },
      },
      {
        action: "Entrar no portal pelo botão Login, ou se cadastrar pelo botão Cadastrar; os dois levam ao e-Cidadão.",
        consent: "O cidadão entra ou se cadastra no e-Cidadão e digita ali o login. O assistente não digita a senha.",
        types: ["CPF e senha do e-Cidadão"],
      },
      {
        action: "Preencher o pedido no portal e anexar o que ele pedir.",
        consent: "O cidadão preenche o pedido no site oficial. Nada é enviado nesta etapa.",
        types: ["dados do pedido e anexos que o portal pedir"],
      },
      {
        action: "Enviar o pedido e anotar o número que o portal mostrar.",
        consent: "Enviar o pedido à Prefeitura pelo portal. Só se o cidadão confirmar.",
      },
      { action: "Dúvidas: o portal indica o e-mail publicidade@curitiba.pr.gov.br." },
    ],
  },
  laudos_alvara: procec({
    id: "laudos_alvara",
    title: "Laudos para regularizar o alvará (Bombeiros, PROJEVISA, licença ambiental): envio no PROCEC",
    what:
      "Enviar os laudos, vistorias ou certificados que a CPV exigiu antes do alvará. Segundo a página do PROCEC, só " +
      "quando a inscrição municipal foi atualizada pela REDESIM ou pelo Cadastro Sincronizado.",
    carta: [["laudos", "regularizacao", "alvaras"]],
    subjects: [[7059, "Laudos - apresentação de laudos para regularização de alvarás"]],
    documents:
      "ato de constituição ou alteração; a CPV com a carta resposta aprovada; os laudos, certificados e licenças que a CPV " +
      "pediu. O certificado dos Bombeiros cobre todas as CNAEs do local e o endereço completo; a licença ambiental vai com " +
      "todas as folhas; procuração, se o login não for do próprio interessado.",
  }),
  quadro_socios: procec({
    id: "quadro_socios",
    title: "Quadro de sócios ou diretoria: atualizar no cadastro da Prefeitura pelo PROCEC",
    what:
      "Atualizar no Município o quadro de sócios ou a diretoria. Segundo a página do PROCEC, não é preciso pedir se a " +
      "alteração foi registrada na Junta Comercial do Paraná depois de setembro de 2020; se o ato não passou pela REDESIM " +
      "e o quadro de sócios não está atualizado no CNPJ, o caminho é o DBE.",
    carta: [["quadro", "socios"]],
    subjects: [[6888, "Alteração de quadro de sócios/diretoria"]],
    documents:
      "cópia da alteração contratual ou da ata de eleição da diretoria, registrada; se houver procurador, o que prove os " +
      "poderes (em instrumento particular, também a identificação de quem outorga e de quem recebe); as " +
      "provas do que o pedido alega.",
  }),
  recuo_frontal: procec({
    id: "recuo_frontal",
    title: "Cobertura no recuo frontal para mesas e cadeiras: licença no PROCEC",
    what:
      "Cobertura temporária e de fácil remoção no recuo frontal obrigatório, para mesas e cadeiras de bar, restaurante, " +
      "lanchonete ou similar (Decreto 993/2026, segundo a página do PROCEC).",
    carta: [["recuo", "frontal"]],
    subjects: [[6668, "Uso temporário do recuo frontal"]],
    documents:
      "alvará de funcionamento vigente; documento com foto do responsável legal; a estatística do local e o termo de " +
      "manutenção, nos modelos da página; poderão pedir documentos complementares.",
    fee: "Pagar a taxa; segundo a página, o valor está no Anexo do Decreto 2673/2025, atualizado todo ano (a página não diz em que etapa a guia sai).",
    byName: true,
  }),
  protetor_passeio: procec({
    id: "protetor_passeio",
    title: "Protetor de passeio (estrutura que impede carro na calçada): licença no PROCEC",
    what: "Estruturas tubulares na calçada que impedem carros de estacionar ou manobrar sobre ela; segundo a página do PROCEC, a obra é paga pelo interessado.",
    carta: [["protetores", "passeio"]],
    subjects: [[6666, "Colocação de protetor de passeio"]],
    documents:
      "endereço e indicação fiscal; conforme o caso, anuência do síndico com a ata de eleição (condomínio residencial), " +
      "certidão simplificada da Junta Comercial (empresa) ou certidão de breve relato do ano (associação); o projeto de " +
      "implantação, no modelo da página.",
    contact: ["calcadas@curitiba.pr.gov.br", true],
    byName: true,
  }),
  iss_autonomos_volta_centro: procec({
    id: "iss_autonomos_volta_centro",
    title: "De Volta ao Centro: isenção para prestador autônomo de serviços, pedido no PROCEC (tema ISS)",
    what:
      "Isenção para prestadores autônomos de serviços com alvará de funcionamento ativo e vigente dentro do polígono " +
      "definido pelo art. 4º da Lei Complementar 150/2025, excluindo-se os domicílios tributários, segundo a página do " +
      "PROCEC. Quem decide é a Prefeitura; o CuritibAI não diz quem tem direito.",
    carta: [["isencao", "autonomos", "volta", "centro"]],
    subjects: [[7765, "Isenção de autônomos - De Volta ao Centro"]],
    noDocuments: true,
    documents: "ela só diz quem pode pedir; o que o PROCEC pede depois do login não foi visto aqui.",
  }),
  capc_cpv: procec({
    id: "capc_cpv",
    title: "Recurso à CAPC sobre Consulta Prévia de Viabilidade (CPV) negada ou condicionada: pedido no PROCEC",
    what:
      "Pedir à Câmara Técnica do Patrimônio Cultural Edificado e Paisagem Urbana (CAPC), pelo PROCEC, a análise de recurso " +
      "de uma Consulta Prévia de Viabilidade (CPV). O CuritibAI não consulta a CPV.",
    carta: [["capc", "cpv"]],
    subjects: [[7534, "CAPC - Consulta Prévia de Viabilidade - CPV"]],
    documents:
      "nome ou razão social, CPF ou CNPJ, telefone, endereço completo, e-mail e indicação fiscal; a consulta CPV negada ou " +
      "condicionada; o alvará de funcionamento anterior, no caso de renovação; fotos do imóvel. Outros documentos podem " +
      "ser pedidos na análise.",
    contact: ["capc@curitiba.pr.gov.br", false],
  }),
  capc_potencial: procec({
    id: "capc_potencial",
    title: "Imóvel do patrimônio cultural: cálculo e concessão de potencial construtivo pela CAPC no PROCEC",
    what:
      "Avaliação da CAPC, pelo PROCEC, para calcular e conceder potencial construtivo a imóvel do patrimônio cultural do " +
      "Município de Curitiba. Segundo a página do PROCEC, a concessão pede o alvará de restauro ou de reforma " +
      "simplificada, conforme a avaliação da CAPC, que pode dispensá-lo se o levantamento e o diagnóstico completo " +
      "mostrarem o bem em bom estado de conservação.",
    carta: [["capc", "calculo", "potencial"]],
    subjects: [[7576, "CAPC - CIL cálculo e concessão de potencial para imóvel do patrimônio cultural"]],
    documents:
      "nome ou razão social, CPF ou CNPJ, telefone, endereço completo, e-mail e indicação fiscal; matrícula ou transcrição " +
      "do imóvel atualizada em 90 dias; conforme o caso, levantamento arquitetônico e projeto de restauro aprovado. " +
      "Outros documentos podem ser pedidos na análise.",
    byName: true,
  }),
  emprega_curitiba: {
    title: "Emprega Curitiba: vagas de emprego e programas de qualificação (portal da Prefeitura)",
    what:
      "Portal oficial da Prefeitura para procurar vagas de emprego e se candidatar online. Segundo o texto do próprio " +
      "portal (lido em 2026-12-09), ele é da Secretaria Municipal de Desenvolvimento Econômico e Inovação e liga quem " +
      "procura emprego às empresas com vaga; o portal também lista programas presenciais, como o Sine Municipal (vagas, " +
      "cursos profissionalizantes e seguro-desemprego) e o Liceu de Ofícios (cursos gratuitos, segundo o portal). O " +
      "CuritibAI não lista vagas nem cursos, não faz o cadastro nem a candidatura: o cidadão faz tudo no portal.",
    carta: [["emprega", "curitiba"]],
    fromWebSearchAt: "2026-12-09",
    note:
      "Guide note (emprega_curitiba): the portal (step 2) is a page that runs in the browser; on 2026-12-09 only its " +
      "title, its description (\"Confira as vagas de emprego abertas ... Candidate-se online\") and the text inside its " +
      "script (its intro, its \"Candidatar-se\" button and its cards of in-person programs: Sine Municipal, Sine Móvel, " +
      "Liceu de Ofícios and others) were read, not the screens a citizen sees. The sign-up and application steps " +
      "(create an account and a résumé, filter vacancies by bairro or regional, apply, follow the selection) come from " +
      "the Prefeitura's news pages as listed by web search; those pages answer 403 to non-browser clients and were not " +
      "read here, so what the portal asks for and shows is not known. The course and unemployment-insurance statements " +
      "are the portal's own cards about the Sine and the Liceu, not about the portal's vacancy search. Not verified: " +
      "deadlines, and what a course asks. The servicos.curitiba.pr.gov.br pages those cards link return an empty shell " +
      "to a plain client and are not linked. The Aprendere course portal (aprendere.curitiba.pr.gov.br, linked by " +
      "the Educação portal) answers 403 to non-browser clients and is not linked. If a link fails, use the Prefeitura's " +
      "services page (step 3) or the Central 156 (phone 156). ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Abrir o Emprega Curitiba, o portal oficial da Prefeitura para procurar vagas de emprego e se candidatar. Os " +
          "cursos que o portal cita são dos programas presenciais Sine Municipal e Liceu de Ofícios (último passo).",
        consent: "Abrir emprega.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://emprega.curitiba.pr.gov.br/" },
      },
      CARTA_PAGE,
      {
        action:
          "Entrar no portal ou criar a conta e preencher o currículo, se o portal pedir (o que ele pede não foi conferido " +
          "aqui). Segundo notícias da Prefeitura, vistas só em resultado de busca: manter telefone e e-mail atualizados, " +
          "porque as empresas entram em contato direto com o candidato.",
        consent:
          "O cidadão cria a conta ou entra no Emprega Curitiba e digita ali os dados e o currículo que o portal pedir. " +
          "O assistente não digita a senha nem dados pessoais.",
        types: ["dados de cadastro e do currículo que o portal pedir", "senha do Emprega Curitiba"],
      },
      {
        action:
          "Procurar vagas no portal, com os filtros que ele oferecer (segundo notícias da Prefeitura, por exemplo bairro " +
          "ou regional), e ler a descrição de cada uma.",
        consent: "O cidadão procura vagas no site oficial. Nada é enviado nesta etapa.",
        types: ["termos e filtros de busca de vagas"],
      },
      {
        action: "Candidatar-se à vaga escolhida, pelo botão \"Candidatar-se\" do portal, e acompanhar a seleção onde o portal indicar.",
        consent: "Enviar a candidatura pelo portal oficial. Só se o cidadão confirmar; ele confere os dados antes.",
      },
      {
        action:
          "Para atendimento presencial, cursos ou seguro-desemprego: o portal cita o Sine Municipal (vagas, cursos " +
          "profissionalizantes, seguro-desemprego) e o Liceu de Ofícios (cursos gratuitos). Use city_facilities_search " +
          "com \"sine\" ou \"liceu de oficios\" para ver as unidades e os horários publicados. Não prometa vaga, " +
          "curso nem entrevista.",
      },
    ],
  },
  frequencia_escolar: {
    title: "Frequência escolar: como o responsável ou o aluno confere as faltas",
    what:
      "Como o responsável ou o aluno da rede municipal confere a frequência (as faltas) do estudante. O CuritibAI não " +
      "tem dados de frequência nem de alunos e não acessa nenhum sistema escolar: se a consulta pedir o login do aluno " +
      "ou do responsável (não conferido aqui), só o cidadão o digita no site ou no aplicativo oficial. Não foi achada uma página oficial da " +
      "Prefeitura que descreva esse passo a passo: este guia leva ao portal da Educação, e a escola é o canal que " +
      "confirma.",
    carta: [["frequencia", "escolar"]],
    fromWebSearchAt: "2026-12-09",
    note:
      "Guide note (frequencia_escolar): no official Prefeitura page that explains how a parent checks attendance was " +
      "found. The Educação portal (step 3, read 2026-12-09) has no attendance page; its student area (\"Crianças e " +
      "estudantes\") lists none either. The rest comes from web search results, whose pages were not read: the Curitiba " +
      "App launch coverage says the app shows school-network information including attendance (the screen, and whether " +
      "it needs a login, are not known), and the Paraná government's online report card (Dia a Dia Educação / PIÁ, on " +
      "www.parana.pr.gov.br, not on the link allowlist and not linked) is said to show absences and to accept " +
      "municipal-network students, with access for the student and the legal guardian only. Not verified: that either " +
      "channel shows the attendance of a Curitiba municipal-school student today, and what login each asks for. The " +
      "school office is the channel that can confirm. The Prefeitura's news pages answer 403 to non-browser clients. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      {
        action:
          "Abrir o portal oficial da Educação. Ele não tem página de frequência: use-o para achar a escola ou o Núcleo " +
          "Regional de Educação e os canais oficiais atuais.",
        consent: "Abrir educacao.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://educacao.curitiba.pr.gov.br/" },
      },
      {
        action:
          "Dizer ao cidadão onde a frequência pode aparecer, sem garantir, e que nada disto foi conferido aqui: no " +
          "Curitiba App (notícias sobre o app, vistas só em resultado de busca, dizem que ele traz informações da rede " +
          "municipal de ensino, entre elas a frequência) e no boletim online do Governo do Paraná (Dia a Dia Educação), " +
          "que, segundo o portal do Estado visto só em resultado de busca, aceita alunos de redes municipais. Qual deles " +
          "vale para a escola do aluno, a escola confirma.",
      },
      {
        action:
          "Conferir as faltas no app ou no site oficial. O CuritibAI não vê esses dados e não tem como confirmar o número.",
        consent:
          "O cidadão digita no app ou no site oficial o login do aluno ou do responsável e vê as faltas ali, só no " +
          "aparelho dele. O assistente não digita login, matrícula nem CPF.",
        types: ["login do aluno ou do responsável que o app ou o site pedir"],
      },
      {
        action:
          "Se não achar a frequência, ou se ela parecer errada: falar com a secretaria da escola do aluno (ou com o Núcleo " +
          "Regional de Educação). Pedidos de correção são feitos com a escola; o assistente não os faz.",
      },
    ],
  },
  detran: {
    title: "Detran-PR: serviços online e agendamento",
    what: "Serviços do Detran-PR. Calendário de licenciamento e unidades: detran_pr_info.",
    carta: [["detran"]],
    steps: [
      FIRST_STEP,
      {
        action: "Abrir o site oficial do Detran-PR e achar o serviço.",
        consent: "Abrir www.detran.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.detran.pr.gov.br/" },
      },
      {
        action: "Abrir o Portal de Serviços / Agendar Atendimento do Detran-PR.",
        consent: "Abrir o portal de agendamento do Detran-PR (www.agendamento.detran.pr.gov.br). Nada é digitado.",
        link: { fixed: "https://www.agendamento.detran.pr.gov.br/detran-agendamento/portal" },
      },
      {
        action: "Entrar no portal.",
        consent: "O cidadão entra no portal oficial e digita ali o login que ele pedir. O assistente não digita a senha.",
        types: ["login do portal"],
      },
      CHOOSE_TIME,
      {
        action: "Confirmar o pedido ou o agendamento e anotar o comprovante.",
        consent: "Confirmar o pedido ou o agendamento no site oficial. Só se o cidadão confirmar.",
      },
      PAY,
    ],
  },
  le_digital: {
    title: "Curitiba Lê Digital: livros digitais gratuitos no Curitiba App",
    what:
      "Plataforma gratuita de leitura dentro do Curitiba App, com mais de 200 livros (clássicos e autores locais), " +
      "segundo a Prefeitura. O CuritibAI não tem o acervo: a busca de títulos é no próprio app. Livros impressos: " +
      "bibliotecas e Casas da Leitura (places_search ou city_facilities_search).",
    carta: [["le", "digital"]],
    fromWebSearchAt: "2026-11-25",
    note:
      "Guide note (le_digital): no web page of Curitiba Lê Digital itself was found (it is inside the Curitiba App), so " +
      "the steps inside the app were not checked here. Step 3 links the Prefeitura's news page that names it (read in " +
      "a browser on 2026-11-23). If a link fails, use the Prefeitura's services page (step 2) or the Central 156 " +
      "(phone 156). ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      {
        action: "Abrir a notícia oficial da Prefeitura sobre o Curitiba App, que cita o Curitiba Lê Digital.",
        consent: "Abrir a página de notícia em www.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.curitiba.pr.gov.br/noticias/curitiba-app-ganha-nova-interface-para-facilitar-acesso-aos-servicos-da-prefeitura/85129" },
      },
      {
        action:
          "Instalar o Curitiba App pela loja oficial do celular; confira na loja que o vendedor é a Prefeitura Municipal de Curitiba.",
        consent: "O cidadão instala o Curitiba App por conta própria, na loja oficial do celular. Nada é digitado nesta etapa.",
      },
      APP_LOGIN("Curitiba App"),
      {
        action: "Abrir o Curitiba Lê no app, buscar o livro e baixá-lo.",
        consent: "O cidadão busca o livro e o baixa no Curitiba App. É gratuito: nada é pago nem enviado.",
        types: ["nome ou autor do livro, na busca do app"],
      },
    ],
  },
  estar: {
    title: "EstaR: estacionamento regulamentado (comprar e ativar tempo)",
    what:
      "Estacionamento regulamentado nas ruas de Curitiba, gerido pela URBS. Segundo a URBS e a Prefeitura, o motorista " +
      "compra créditos num aplicativo credenciado pela URBS ou num ponto de venda credenciado e ativa o tempo com a " +
      "placa, o local e o tempo. Horários, tempo máximo e valores: placas de sinalização da quadra e site da URBS; este " +
      "guia não traz números.",
    // All three words: "estar" alone is a verb, and "estacionamento regulamentado" alone is also in titles of other
    // services (an appeal, a credential) that the generated guide serves better. "Est@R" splits into "est" and "r",
    // loose words, so that group also needs "regulamentado" (since 0.39.1).
    carta: [["estar", "estacionamento", "regulamentado"], ["est", "r", "estacionamento", "regulamentado"]],
    // This guide buys and activates time; a notice, appeal, fine or credential is another service (since 0.38.1).
    notFor: [
      "aviso", "avisos", "irregularidade", "irregularidades", "recurso", "recursos", "notificacao", "notificacoes",
      "multa", "multas", "defesa", "credencial", "credenciais",
    ],
    // ...and a purchase or activation word, or the bare service title (since 0.39.1).
    needs: {
      words: ["compra", "comprar", "credito", "creditos", "ativacao", "ativar"],
      bare: [["estar", "estacionamento", "regulamentado"], ["est", "r", "estacionamento", "regulamentado"]],
    },
    fromWebSearchAt: "2026-11-25",
    note:
      "Guide note (estar): the URBS EstaR page (step 3, www.urbs.curitiba.pr.gov.br/EstaR, title \"Est@R - URBS\" in " +
      "web search) answers 403 to non-browser clients and was not read here; the app list, sales points and rules " +
      "are on that page or the street signs. If it fails, use the Prefeitura's services page (step 2) or the Central " +
      "156 (step 9, or phone 156). ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      {
        action:
          "Abrir a página do EstaR no site da URBS e procurar ali os aplicativos credenciados, os pontos de venda e as regras.",
        consent: "Abrir www.urbs.curitiba.pr.gov.br/EstaR no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.urbs.curitiba.pr.gov.br/EstaR" },
      },
      {
        action:
          "Instalar um aplicativo credenciado pela URBS, ou ir a um ponto de venda credenciado. Instale só um aplicativo " +
          "citado na página do EstaR da URBS (passo 3): há aplicativos de estacionamento que não são credenciados.",
        consent:
          "O cidadão instala por conta própria, na loja oficial do celular, um aplicativo da lista da URBS (ou vai a um " +
          "ponto de venda credenciado). Nada é digitado nesta etapa.",
      },
      {
        ...APP_LOGIN("aplicativo do EstaR"),
        action: "Se usar o aplicativo: entrar ou fazer o cadastro, se ele pedir.",
      },
      {
        action: "Cadastrar no aplicativo a placa do veículo.",
        consent:
          "O cidadão digita a placa do veículo no aplicativo (ou a informa no ponto de venda). Nada é pago nem ativado nesta etapa.",
        types: ["placa do veículo"],
      },
      {
        action: "Comprar créditos do EstaR.",
        consent:
          "O cidadão compra os créditos e paga por conta própria, no aplicativo ou no ponto de venda. O assistente nunca " +
          "digita dados de cartão, senha de banco ou código PIX.",
        types: ["dados de pagamento, só no aplicativo ou no ponto de venda"],
      },
      {
        action: "Ativar o tempo ao estacionar, dentro do limite da placa de sinalização da quadra.",
        consent:
          "Ativar o tempo no aplicativo ou no ponto de venda, com a placa, o local e o tempo. Só se o cidadão confirmar; " +
          "ele confere os dados antes.",
        types: ["local (quadra) e tempo de estacionamento"],
      },
      {
        ...OPEN_156,
        action:
          "Aviso de irregularidade do EstaR: ver na página do EstaR da URBS (passo 3) como consultar e regularizar; se " +
          "não achar, abrir a Central 156 e perguntar ali.",
      },
    ],
  },
  vale_creche: {
    title: "Vale-Creche: voucher para creche particular, decidido pela Prefeitura",
    what:
      "Programa Voucher Educacional \"Vale-Creche\" (Lei municipal 16.492, de 11 de março de 2025): em caráter " +
      "excepcional, para crianças de 0 a 3 anos que estão na fila de espera da creche municipal, uma bolsa para estudar " +
      "numa instituição particular até abrir vaga na rede pública. A família não escolhe entre o vale e a vaga: quem " +
      "decide é a Secretaria Municipal da Educação (SME). O CuritibAI não sabe se o programa está aberto hoje nem o " +
      "valor, e não promete o vale.",
    carta: [["vale", "creche"]],
    fromDocument: {
      checkedAt: "2026-11-25",
      licenseNote:
        `Guide written by this project on ${GUIDES_0_42_CHECKED_AT} from Lei municipal 16.492 of 2025-03-11 (the SME's ` +
        "PDF, step 4), an official act not protected by copyright (Lei 9.610/1998, art. 8, IV). Whether the program " +
        "runs today, its value and its deadlines were not verified (see note). Carta links come from your local copy " +
        "of the Prefeitura's Carta de Serviços. ",
    },
    note:
      "Guide note (vale_creche): written from Lei municipal 16.492 of 2025-03-11 (arts. 1, 3, 4 and 6), read on " +
      "2026-11-25. Not verified here: whether the program is open in 2026, the voucher's value (set every year by " +
      "decree), the age range and deadlines in force, and how families are called; a web search on 2026-11-25 listed " +
      "an SME page titled \"2026 - Programa Vale - Creche\", which was not read. The law describes no separate " +
      "application: the SME decides, from the waiting list. Never promise the voucher or state a value. If in doubt, " +
      "use the Educação portal (step 5) or the Central 156 (step 8, or phone 156). ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Explicar ao cidadão, sem prometer o vale: pela Lei 16.492/2025, o Vale-Creche é para crianças de 0 a 3 anos " +
          "que estão na fila de espera da creche municipal, em caráter excepcional. A família não escolhe entre o vale " +
          "e a vaga: a Secretaria Municipal da Educação (SME) decide. A lei não descreve um pedido separado do vale.",
      },
      CARTA_PAGE,
      {
        action: "Abrir o texto da Lei 16.492/2025 (PDF da Secretaria Municipal da Educação).",
        consent: "Abrir o PDF da lei em mid-educacao.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://mid-educacao.curitiba.pr.gov.br/2025/4/pdf/00517415.pdf" },
      },
      {
        action:
          "Abrir o portal oficial da Educação e procurar ali \"Vale-Creche\": regras, prazos e valor deste ano estão " +
          "nas páginas da SME.",
        consent: "Abrir educacao.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://educacao.curitiba.pr.gov.br/" },
      },
      {
        action:
          "Se a criança ainda não está na fila de espera, o primeiro passo é o cadastro para vaga em creche: siga o " +
          "guia city_service_guide com service \"creche\". A lei dá prioridade às famílias cadastradas no sistema " +
          "online da SME.",
      },
      {
        action:
          "Dizer ao cidadão como a lei escolhe: prioridade para famílias com renda mensal de até 3 salários mínimos " +
          "estaduais, cadastradas no sistema online da SME e em maior vulnerabilidade social. Os critérios da SME são " +
          "definidos por decreto, que não foi lido aqui e pode trazer outras regras: não diga ao cidadão que ele não " +
          "tem direito. Se a SME oferecer o vale, " +
          "a família escolhe a escola particular (com os atos regulatórios em dia) e faz a matrícula; o valor é fixado " +
          "por decreto a cada ano. Se surgir vaga num CMEI, a criança passa para a vaga pública no fim do ano letivo.",
      },
      OPEN_156,
    ],
  },
  ouvidoria: {
    title: "Ouvidoria da Prefeitura (CGM): canais oficiais, sem telefone no guia de 2024",
    what:
      "Canais da Ouvidoria da Controladoria Geral do Município (CGM) para pedir informações, sugerir, reclamar, " +
      "elogiar e denunciar, segundo o guia de uso da CGM de 2024: o Portal Curitiba Ouve (serviços públicos) e o " +
      `e-mail ${CGM_EMAIL} (atos ilícitos contra a Prefeitura e conduta antiética de servidores). Esse guia não ` +
      "publica telefone da Ouvidoria: o CuritibAI não dá nenhum número como sendo da Ouvidoria. Sem se identificar: " +
      "para denúncias, o guia de 2024 prevê a forma anônima (sem resposta nem acompanhamento) no Portal Curitiba " +
      "Ouve (o CuritibAI não conferiu isso hoje no site); para reclamação comum isso não foi verificado. O e-mail não é um canal anônimo: o endereço de quem envia " +
      "aparece nele (observação do CuritibAI, não do guia de 2024). Mesmo na forma anônima, o texto e os anexos podem " +
      "identificar o cidadão (observação do CuritibAI, não do guia de 2024). O CuritibAI não pode garantir que a forma " +
      "anônima proteja a identidade do cidadão (observação do CuritibAI, não do guia de 2024).",
    // Not the bare word: other offices have an ouvidoria of their own (Saúde, URBS); this guide is the CGM's.
    // "Ouvidoria-Geral do Município" is taken as the Prefeitura's (the note says that name was not verified).
    carta: [["ouvidoria", "cgm"], ["ouvidoria", "controladoria"], ["ouvidoria", "geral", "municipio"], ["curitiba", "ouve"]],
    fromDocument: {
      checkedAt: "2026-11-25",
      licenseNote:
        `Guide written by this project on ${GUIDES_0_43_CHECKED_AT} from "Ouvidoria da CGM – Guia de uso" (the ` +
        "Prefeitura's PDF, created 2024-05-10, step 9): facts and link only, in this project's own words. The Portal " +
        "Curitiba Ouve address is the one that PDF gives; it was not opened here. Carta links come from your local " +
        "copy of the Prefeitura's Carta de Serviços. ",
    },
    note:
      "Guide note (ouvidoria): written from the CGM's \"Ouvidoria da CGM – Guia de uso\", dated 2024-05-10, read on " +
      "2026-11-25; the channels may have changed since 2024. That guide publishes no phone number for the Ouvidoria. " +
      "Never give a phone number as the Ouvidoria's: the Central 156 (step 7) is where that guide sends a citizen for " +
      "a protocol, not the Ouvidoria's own line. The Portal Curitiba Ouve address (step 4) comes from that PDF and was " +
      "not opened here. Not verified: whether the \"Ouvidoria da CGM\" is the same office a citizen may call the " +
      "\"Ouvidoria-Geral do Município\" (the PDF does not use that name). That an e-mail shows the sender's address, so " +
      "e-mail is not an anonymous channel, is this project's own observation, not the PDF's. Not verified: what " +
      "registration the Curitiba Ouve site asks today (the 2024 PDF says the anonymous form needs no account), and " +
      "whether a plain reclamação, not a denúncia, can be anonymous (this project's record of the PDF does not say). " +
      "That the text and the attachments a citizen sends can identify them (the summary, steps 4 and 5) is also this " +
      "project's own observation, not the PDF's. So is \"o CuritibAI não pode garantir que a forma anônima proteja a " +
      "identidade do cidadão\", said in the summary and steps 4 and 5: this project does not know what the Curitiba " +
      "Ouve site records about the visit. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Explicar ao cidadão: o guia de uso da Ouvidoria da CGM (2024) não publica telefone da Ouvidoria; não dê " +
          "nenhum número como sendo dela. Os canais dependem do assunto: serviços públicos (Saúde, Educação, Ação " +
          "Social, Meio Ambiente e outros) vão ao Portal Curitiba Ouve; denúncias de atos ilícitos contra a Prefeitura " +
          "(por exemplo fraude de empresa contratada) ou de conduta antiética de servidor vão ao e-mail da CGM.",
      },
      CARTA_PAGE,
      {
        action:
          "Abrir o Portal Curitiba Ouve, o canal da Ouvidoria para assuntos de serviços públicos. Pelo guia de 2024, " +
          "uma denúncia também pode ser registrada ali: o cidadão escolhe a forma (identificada ou anônima) e pode " +
          "anexar fotos e documentos, e a forma anônima não pede cadastro e não recebe resposta nem acompanhamento (o " +
          "CuritibAI não conferiu isso hoje no site). Observação do CuritibAI, não do guia de 2024: " +
          "o texto e os anexos podem identificar o cidadão; para reduzir o risco de ser identificado, o cidadão pode " +
          "deixar de fora o que a denúncia não precisa: nome, endereço, telefone, rosto, a localização gravada na foto, o nome " +
          "do arquivo, nomes ou rostos de outras pessoas, placas de carro, números de documentos, e-mail, datas ou " +
          "lugares que identifiquem o cidadão e qualquer detalhe que só o cidadão conheça. Observação do CuritibAI, não do " +
          "guia de 2024: o CuritibAI não pode garantir que a forma anônima proteja a identidade do cidadão, e não sabe " +
          "o que o site registra sobre o acesso.",
        consent:
          "Abrir www.curitiba.pr.gov.br/lei13460/ no navegador do cidadão. Nada é digitado. O endereço vem do guia " +
          "de 2024 e não foi aberto pelo CuritibAI.",
        link: { fixed: "https://www.curitiba.pr.gov.br/lei13460/" },
      },
      {
        action:
          `Para denunciar ato ilícito contra a Prefeitura ou conduta antiética de servidor: o cidadão escreve, do seu ` +
          `próprio e-mail, para ${CGM_EMAIL}. O assistente não envia o e-mail. O e-mail não é um canal anônimo: o ` +
          "endereço de quem envia aparece nele (observação do CuritibAI, não do guia de 2024). O texto e os anexos do " +
          "e-mail também podem identificar o cidadão (observação do CuritibAI, não do guia de 2024). Quem não quer se " +
          "identificar usa a forma anônima no Portal Curitiba Ouve (passo 4), segundo o guia de 2024, que o CuritibAI " +
          "não conferiu hoje no site; o CuritibAI não pode garantir que a forma anônima proteja a identidade do " +
          "cidadão (observação do CuritibAI, não do guia de 2024).",
        consent:
          `O cidadão escreve e envia a mensagem só no seu próprio programa de e-mail, para ${CGM_EMAIL}, não nesta ` +
          "conversa. O assistente não escreve nem envia nada.",
        types: [`texto da denúncia, só no e-mail do cidadão para ${CGM_EMAIL}`],
      },
      {
        action:
          "Dizer ao cidadão as três formas que o guia de 2024 descreve: identificada (cadastro no e-Cidadão e protocolo " +
          "na Central 156), sigilosa (também com e-Cidadão, mas os dados pessoais de quem denuncia ficam em sigilo e a " +
          "resposta chega pelo e-mail cadastrado) e anônima (sem cadastro; a denúncia é registrada, mas sem resposta " +
          "nem acompanhamento). Quem escolhe é o cidadão. No site Curitiba Ouve (passo 4), o guia mostra só as opções " +
          "identificada e anônima. Cadastro: pelo guia de 2024, a identificada e a sigilosa pedem cadastro no e-Cidadão e a " +
          "anônima não; o que o site pede hoje não foi verificado (o CuritibAI não o abriu). O registro " +
          "do guia feito pelo CuritibAI não diz se essas formas valem também para uma reclamação comum: se ela pode " +
          "ser anônima não foi verificado.",
      },
      {
        ...OPEN_156,
        action:
          "Para a forma identificada, o guia de 2024 pede um protocolo da Central 156: abrir o site oficial da Central " +
          "156 (ou seguir o guia city_service_guide com service \"156\").",
      },
      {
        action:
          "Dizer ao cidadão o prazo que o guia de 2024 dá: a CGM tem 30 dias para responder (Lei federal " +
          "13.460/2017), prorrogáveis por igual período quando informado (não vale para a forma anônima, que não recebe " +
          "resposta). Não prometa prazo menor.",
      },
      {
        action: "Abrir o guia de uso da Ouvidoria da CGM (PDF de 2024 da Prefeitura).",
        consent: "Abrir o PDF em mid.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://mid.curitiba.pr.gov.br/2024/00446690.pdf" },
      },
    ],
  },
  itibus: {
    title: "ItiBus: onde está o ônibus agora (página oficial da URBS)",
    what:
      "O ItiBus, página oficial da URBS, abre sem pedir login; o cidadão abre o link no navegador dele. " +
      "O CuritibAI não consulta o ItiBus nem a URBS e não tem a posição dos ônibus. As posições vêm da URBS e, segundo a " +
      "documentação do WebService da URBS (2024), os veículos informam a posição a cada 2 minutos.",
    carta: [["itibus"]],
    fromDocument: {
      checkedAt: "2026-12-08",
      licenseNote:
        "Guide written by this project on 2026-12-09 from the research of " + "2026-12-08" +
        " in issues 119 to 121 (docs/adr/0015), in this project's own words; the ItiBus page was only checked in a browser, on 2026-12-09. ",
    },
    note:
      "Guide note (itibus): this server never calls ItiBus, the URBS site or the URBS WebService (its login is personal " +
      "and non-transferable, and the URBS site refuses non-browser clients), and the ItiBus page was only checked in a browser. The " +
      "2-minute figure is the WebService documentation's (2024-11-26) for how often vehicles report, not a stated " +
      "refresh rate of ItiBus. Not verified: whether the " +
      "Curitiba App shows live positions without a login. " +
      "The no-login statement rests on a direct browser check on 2026-12-09: the ItiBus page loads as \"URBS - ItiBus 5\" " +
      "with a map, no password field and the Urbs.Onibus.js scripts (curl gets 403). Not checked: whether buses render on the map. ",
    steps: [
      FIRST_STEP,
      {
        action: "Abrir o ItiBus, a página oficial da URBS com a posição dos ônibus, e procurar ali a linha.",
        consent: "Abrir www.urbs.curitiba.pr.gov.br/itibus no navegador do cidadão. Não pede login. Nada é digitado.",
        link: { fixed: "https://www.urbs.curitiba.pr.gov.br/itibus" },
      },
      {
        action:
          "Para horários programados, não em tempo real, usar as ferramentas next_buses_near (próximos ônibus perto de um " +
          "ponto), bus_departures (horários de uma linha ou de um ponto) e bus_stops_near; para itinerários, " +
          "bus_line_stops e bus_route_between. Não prometer posição nem hora de chegada.",
      },
    ],
  },
  legisladoc: {
    title: "LEGISLADOC: achar uma lei ou um decreto municipal de Curitiba",
    what:
      "O LEGISLADOC é o Sistema Municipal de Legislação da Prefeitura: dá acesso online aos atos oficiais e ao Diário " +
      "Oficial Eletrônico. O cidadão procura a lei ou o decreto no site do LEGISLADOC, no navegador dele. Quem trabalha " +
      "com dados pode baixar o arquivo CSV diário do conjunto de dados abertos (atualizado todo dia). O CuritibAI não lê " +
      "nem baixa atos: o texto de um ato cita nomes de pessoas.",
    carta: [["legisladoc"]],
    fromDocument: {
      checkedAt: "2026-12-09",
      licenseNote:
        "Guide written by this project on " + "2026-12-09" + " in its own words from the dataset page " +
        "\"Sistema Municipal de Legislação - LEGISLADOC\" of the Portal de Dados Abertos de Curitiba (Secretaria do " +
        "Governo Municipal (SGM); licence CC BY 4.0 as recorded for the portal in docs/sources.md, not seen in the page text " +
        "read that day). Conditions of use: cite the " +
        "body (SGM), say the data was accessed through the Portal de Dados Abertos de Curitiba, and note that o Portal e o " +
        "órgão não garantem sua autenticidade, qualidade, integridade e atualidade após terem sido disponibilizados para " +
        "uso secundário. ",
    },
    note:
      "Guide note (legisladoc): this server never calls the LEGISLADOC site, the dataset's files or the portal for this " +
      "guide. The files are on mid-dadosabertos.curitiba.pr.gov.br, whose robots.txt disallows everything, so they are " +
      "never fetched, and the LEGISLADOC site (legisladoc.curitiba.pr.gov.br) has the same rule. The LEGISLADOC site was " +
      "not opened here and not verified that it loads; its address is the one the project was given. Acts name people, so " +
      "there is no data tool for them. For legal use, rely on the official publication, not on this guide. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Abrir o site do LEGISLADOC (Sistema Municipal de Legislação). O CuritibAI não abriu este endereço: não verificado se ele carrega.",
        consent: "Abrir legisladoc.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://legisladoc.curitiba.pr.gov.br/" },
      },
      {
        action:
          "Procurar a lei ou o decreto no site. O que a busca do site aceita e mostra não foi verificado pelo CuritibAI.",
        consent: "O cidadão digita a busca no site do LEGISLADOC. Nada é enviado nesta conversa.",
        types: ["o que a busca do site pedir"],
      },
      {
        action:
          "Pelo conjunto de dados abertos, cada ato tem tipo (lei, decreto...), data de publicação e situação (Em Vigor, " +
          "Alterado, Revogado...). Antes de usar um ato, conferir no site oficial se ele ainda vale.",
      },
      {
        action:
          "Para trabalhar com muitos atos de uma vez, abrir a página do conjunto de dados \"Sistema Municipal de " +
          "Legislação - LEGISLADOC\" no Portal de Dados Abertos (arquivo CSV diário, licença CC BY 4.0).",
        consent: "Abrir dadosabertos.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://dadosabertos.curitiba.pr.gov.br/conjuntodado/detalhe?chave=4291e3f2-93e7-4921-8d19-618b469c798e" },
      },
      {
        action:
          "Avisar que o arquivo de atos tinha 1,35 GB em 2026-12-09 e que quem quiser baixa no navegador, por conta própria. O CuritibAI " +
          "não lê nem baixa esse arquivo. Ao usar os dados, citar a SGM como fonte e dizer que vieram do Portal de Dados " +
          "Abertos de Curitiba (CC BY 4.0).",
      },
    ],
  },
  ipardes: {
    title: "Ipardes: estatísticas do Paraná sobre Curitiba (Caderno Estatístico, Perfil dos Municípios, BDE)",
    what:
      "O Ipardes é o instituto de pesquisa do Governo do Paraná. Pelas Perguntas Frequentes do Ipardes, o menu Estatísticas " +
      "do site tem os produtos prontos Caderno Estatístico Municipal, Perfil dos Municípios e Perfil das Regiões, e a Base " +
      "de Dados do Estado (BDE) para série histórica e dados escolhidos (tema, variável, município, anos). Para Curitiba, " +
      "escolher o município Curitiba. O CuritibAI não consulta o Ipardes. Fonte: Ipardes, www.ipardes.pr.gov.br, lido em " +
      "2026-12-09" + ".",
    carta: [["ipardes"]],
    fromDocument: {
      checkedAt: "2026-12-09",
      licenseNote:
        "Guide written by this project on " + "2026-12-09" + " in its own words from the Ipardes pages " +
        "Perguntas Frequentes and Base de Dados do Estado (www.ipardes.pr.gov.br, read that day). Per its FAQ, Ipardes " +
        "information is public and free to use if the source is cited with the site address and the day of the query. ",
    },
    note:
      "Guide note (ipardes): this server never calls the Ipardes site. On " + "2026-12-09" + " the FAQ, the BDE " +
      "page and the Caderno Estatístico Municipal and Perfil dos Municípios pages answered 200; the Caderno Estatístico " +
      "Municipal and Perfil dos Municípios pages showed only their title and menus to this project, so what they hold, " +
      "their years and formats are not described here. The menu names and the BDE steps come from the FAQ and the BDE " +
      "page. If the Ipardes site refuses a visit, do not work around it: use another channel the FAQ gives. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Abrir o Caderno Estatístico Municipal, produto pronto do Ipardes, e procurar o município Curitiba (o que a página oferece não foi verificado: as Perguntas Frequentes dizem que o produto pode ser pesquisado por município).",
        consent: "Abrir www.ipardes.pr.gov.br (Caderno Estatístico Municipal) no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.ipardes.pr.gov.br/Pagina/Caderno-Estatistico-Municipal" },
      },
      {
        action:
          "Abrir o Perfil dos Municípios, outro produto pronto do Ipardes, e procurar o município Curitiba (o que a página oferece não foi verificado: as Perguntas Frequentes dizem que o produto pode ser pesquisado por município).",
        consent: "Abrir www.ipardes.pr.gov.br (Perfil dos Municípios) no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.ipardes.pr.gov.br/Pagina/Perfil-dos-Municipios" },
      },
      {
        action:
          "Para série histórica ou dados específicos, abrir a Base de Dados do Estado (BDE): escolher o tema, depois a " +
          "variável, depois combinar município (Curitiba) e anos; o resultado pode ser baixado. Para indicadores do IBGE só " +
          "de Curitiba, usar a ferramenta city_statistics.",
        consent: "Abrir www.ipardes.pr.gov.br (Base de Dados do Estado) no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.ipardes.pr.gov.br/Pagina/Base-de-Dados-do-Estado" },
      },
      {
        action:
          "Citar a fonte ao usar os números: o Ipardes diz que os dados são públicos desde que a fonte seja citada, com a " +
          "fonte original dos dados, o endereço do site e o dia da consulta. Abrir as Perguntas Frequentes para ver o " +
          "exemplo de citação.",
        consent: "Abrir www.ipardes.pr.gov.br (Perguntas Frequentes) no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.ipardes.pr.gov.br/Pagina/Perguntas-Frequentes" },
      },
    ],
  },
  gas_do_povo: {
    title: "Gás do Povo: vale para recarga do botijão de 13 kg",
    what:
      "Política pública do MDS: um vale para recarregar o botijão de 13 kg numa revenda credenciada, segundo a página do MDS. " +
      "A família precisa estar no Cadastro Único, atualizado nos últimos 24 meses, com renda de até meio salário mínimo " +
      "por pessoa, sem pendência cadastral (CPF irregular do responsável familiar, óbito indicado no Cadastro Único ou " +
      "averiguação cadastral); a seleção é automática e mensal, sem pedido, neste momento com prioridade às famílias do " +
      "Bolsa Família com 2 ou mais pessoas e conforme o orçamento. O CuritibAI não diz se a família tem direito.",
    carta: [["gas", "povo"]],
    fromDocument: {
      checkedAt: "2026-12-10",
      licenseNote:
        "Guide written by this project on 2026-12-10 from the MDS page \"Gás do Povo\" on gov.br, read that day, in this " +
        "project's own words; the Carta page of the service (servicos.curitiba.pr.gov.br) was not read. Carta links come " +
        "from your local copy of the Prefeitura's Carta de Serviços. ",
    },
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pela página do MDS: sem Cadastro Único, o primeiro passo é a inscrição (guia " +
          "city_service_guide com service \"cadunico\"). Selecionada, a família escolhe a revenda no aplicativo Meu " +
          "Social, na página de consulta do MDS ou no Portal Cidadão da CAIXA, e usa o vale com o cartão do Bolsa Família " +
          "com chip, o cartão de débito da CAIXA ou o CPF do responsável familiar com código por SMS (para esta opção, o " +
          "celular precisa estar atualizado no aplicativo CAIXA Tem). Os vales novos ficam disponíveis todo dia 10: a " +
          "família recebe 1 a cada 3 meses (2 ou 3 pessoas) ou a cada 2 meses (4 ou mais), enquanto cumprir as regras.",
      },
      {
        action: "Abrir a página do Gás do Povo no gov.br (MDS).",
        consent: "Abrir www.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.gov.br/mds/pt-br/acoes-e-programas/gas-do-povo/gas-do-povo" },
      },
      CARTA_PAGE,
    ],
  },
  tarifa_social: {
    title: "Tarifa Social de Energia Elétrica: desconto na conta de luz",
    what:
      "Desconto na conta de luz, segundo a página da ANEEL (modificada em 04/07/2025), para família no Cadastro Único " +
      "com renda de até meio salário mínimo por pessoa, família no Cadastro Único com renda de até 3 salários mínimos " +
      "com alguém que usa aparelho elétrico contínuo no tratamento, ou idoso de 65 anos ou mais ou pessoa com " +
      "deficiência que recebe o BPC. O CuritibAI não diz se a família tem direito.",
    carta: [["tarifa", "social", "energia"]],
    fromDocument: {
      checkedAt: "2026-12-10",
      licenseNote:
        "Guide written by this project on 2026-12-10 from the ANEEL page \"Tarifa Social\" on gov.br (last modified " +
        "2025-07-04), read that day, in this project's own words; the Carta page of the service " +
        "(servicos.curitiba.pr.gov.br) was not read. Carta links come from your local copy of the Prefeitura's Carta de " +
        "Serviços. ",
    },
    note: "Guide note (tarifa_social): the discount amounts on the ANEEL page come from a 2025 provisional measure; not given. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pela página da ANEEL: desde janeiro de 2022 o desconto é automático quando alguém da família " +
          "é titular da conta de luz e a família tem direito; não é preciso pedir. Só residência, uma unidade por família; Cadastro Único " +
          "atualizado nos últimos 2 anos, com o endereço (do Cadastro Único ou do BPC) atualizado e na área da " +
          "distribuidora. No caso de aparelho para tratamento, a família leva à distribuidora relatório e atestado " +
          "médico. Com direito e sem o desconto na conta, fale com a distribuidora. Os dois primeiros casos exigem o " +
          "Cadastro Único: sem ele, guia city_service_guide com service \"cadunico\".",
      },
      {
        action: "Abrir a página da Tarifa Social no gov.br (ANEEL).",
        consent: "Abrir www.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://www.gov.br/aneel/pt-br/assuntos/tarifas/tarifa-social" },
      },
      CARTA_PAGE,
    ],
  },
  doacao_fundos: {
    title: "Doar parte do Imposto de Renda aos fundos municipais da criança e do adolescente ou da pessoa idosa",
    what:
      "Pessoas físicas e jurídicas podem destinar parte do Imposto de Renda devido ao Fundo Municipal para a Criança e " +
      "o Adolescente (FMCA) ou ao Fundo Municipal da Pessoa Idosa (FMPI), e deduzir o valor no imposto a pagar no ano " +
      "seguinte, segundo a página de doações da Secretaria Municipal do Desenvolvimento Humano.",
    carta: [["doacao", "ir", "devido"]],
    fromDocument: {
      checkedAt: "2026-12-10",
      licenseNote:
        "Guide written by this project on 2026-12-10 from the SMDH page \"Doações aos Fundos Municipais\", read that " +
        "day, in this project's own words; the Carta page of the service (servicos.curitiba.pr.gov.br) was not read. " +
        "Carta links come from your local copy of the Prefeitura's Carta de Serviços. ",
    },
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pela página: o limite global das doações é de 6% do imposto devido para pessoa física e 1% para pessoa jurídica " +
          "(Instruções Normativas da Receita Federal citadas lá). O FMCA financia projetos aprovados pelo COMTIBA; o FMPI, " +
          "pelo CMDPI. A doação é feita num formulário com link na página, que o cidadão acessa e preenche. " +
          "Dúvidas: Assessoria Financeira da SMDH, (41) 3250-7923.",
      },
      {
        action: "Abrir a página \"Doações aos Fundos Municipais\" da Secretaria Municipal do Desenvolvimento Humano.",
        consent: "Abrir desenvolvimentohumano.curitiba.pr.gov.br no navegador do cidadão. Nada é digitado.",
        link: { fixed: "https://desenvolvimentohumano.curitiba.pr.gov.br/conteudo/doacoes-aos-fundos-municipais/1679" },
      },
      CARTA_PAGE,
    ],
  },
  restaurante_popular: {
    title: "Restaurante Popular: refeição a preço simbólico",
    what:
      "Restaurantes da Secretaria Municipal de Segurança Alimentar e Nutricional (SMSAN) que servem refeições " +
      "balanceadas a preços simbólicos para trabalhadores formais e informais, aposentados, estudantes e quem circula " +
      "pela cidade, segundo as páginas do portal Locais. O valor da refeição não está nas páginas lidas.",
    carta: [["restaurante", "popular"]],
    fromDocument: alimentacao("the SMSAN page and the pages of four Restaurante Popular units on the Locais portal"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelas páginas do portal Locais: Matriz (Pç. Rui Barbosa, 101, Rua da Cidadania Matriz), de " +
          "segunda a sexta, das 10h30 às 14h; Sítio Cercado (R. Mercúrio, 420), Pinheirinho (R. Mal. Rondon, 40, Capão " +
          "Raso) e Capanema (R. Ubaldino do Amaral, 1671, sob o Viaduto do Capanema), de segunda a sexta, das 11h às 14h. " +
          "A SMSAN fala em cinco unidades; para a lista completa, " + facilities("restaurante popular") + ". Contato: 156 " +
          "ou restaurantepopular@curitiba.pr.gov.br.",
      },
      openFixed("Abrir a página do Restaurante Popular Matriz no portal Locais.", `${LOCAIS}restaurante-popular-matriz/231`),
      CARTA_PAGE,
    ],
  },
  armazem_familia: {
    title: "Armazém da Família: compras mais baratas para famílias cadastradas",
    what:
      "Rede de 35 Armazéns da Família da SMSAN que vendem alimentos e produtos de higiene com preços, em média, 30% " +
      "mais baratos que no varejo, para famílias cadastradas, segundo a página da SMSAN no portal Locais. As regras do " +
      "cadastro (renda, documentos) não estão nas páginas lidas.",
    carta: [["armazem", "familia"], ["tabela", "precos"]],
    needs: { words: ["armazem"], bare: [["consultar", "tabela", "precos"]] },
    fromDocument: alimentacao(
      "the SMSAN page, the pages of two Armazém da Família units on the Locais portal, the SMSAN weekly price table and " +
        "the Central 156 category page \"Armazém da Família\"",
    ),
    note:
      "Guide note (armazem_familia): not verified: who may register and which documents are asked; the Carta page's online " +
      "link is not offered as a step because what it does was not verified. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelas páginas das unidades no portal Locais: as lidas abrem de terça a sexta, das 9h às 18h, e " +
          "sábado, das 9h às 14h; a cada dois meses cada unidade faz auditoria de estoque numa manhã, então é bom " +
          "perguntar à unidade antes de ir. Endereços: " + facilities("armazem da familia") + ". Pedido sobre cadastro, " +
          "preço ou atendimento: guia city_service_guide com service \"156\" e topic \"armazem_da_familia\". SMSAN: " +
          "(41) 3350-3800, smsan@curitiba.pr.gov.br.",
      },
      openFixed(
        "Abrir a tabela de preços da semana do Armazém da Família (site da SMSAN).",
        "https://segurancaalimentar.curitiba.pr.gov.br/conteudo/tabela-armazem-da-familia/2744",
      ),
      CARTA_PAGE,
    ],
  },
  sacolao_familia: {
    title: "Sacolão da Família: frutas e hortaliças a preço único por quilo",
    what:
      "Unidades da SMSAN que vendem frutas e hortaliças com preço único por quilo, segundo a página da SMSAN no portal " +
      "Locais. O preço do quilo não está nas páginas lidas.",
    carta: [["sacolao", "familia"]],
    fromDocument: alimentacao("the SMSAN page and the pages of two Sacolão da Família units on the Locais portal"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelas páginas do portal Locais, que o horário muda de uma unidade para outra: Rui Barbosa " +
          "(Rua da Cidadania Matriz), de segunda a sexta, das 8h às 18h, e sábado, das 8h às 14h; Boqueirão (Terminal " +
          "Boqueirão), segunda das 8h30 às 20h, terça a sexta das 8h às 20h, sábado das 8h às 18h. Outras unidades: " +
          facilities("sacolao da familia") + ". As páginas lidas não falam em cadastro.",
      },
      openFixed("Abrir a página do Sacolão da Família Rui Barbosa no portal Locais.", `${LOCAIS}sacolao-da-familia-rui-barbosa/2594`),
      CARTA_PAGE,
    ],
  },
  mesa_solidaria: {
    title: "Mesa Solidária: refeições gratuitas para quem está em vulnerabilidade",
    what:
      "Projeto da SMSAN com organizações sociais que oferece café da manhã, almoço e jantar gratuitos, todos os dias, " +
      "inclusive fins de semana e feriados, em instalações municipais (cinco unidades), para pessoas em situação de " +
      "rua e em vulnerabilidade social, segundo o site do Banco de Alimentos de Curitiba.",
    carta: [["mesa", "solidaria"]],
    fromDocument: alimentacao("the home page and the FAQ of the Banco de Alimentos de Curitiba site"),
    note:
      "Guide note (mesa_solidaria): not verified: the addresses and hours of each unit (the pages read do not list them; " +
      "see the city_facilities_search type \"mesa solidaria\"). ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelo site do Banco de Alimentos: a produção e a distribuição das refeições seguem a capacidade " +
          "e a disponibilidade das organizações parceiras em cada local; as páginas lidas não trazem endereço nem horário " +
          "das unidades (" + facilities("mesa solidaria") + "). Mais informações e parceria: (41) 3350-3831. Pessoa em " +
          "situação de rua: guia city_service_guide com service \"pop_rua\". " + NO_MESSAGE,
      },
      openFixed("Abrir o site do Banco de Alimentos de Curitiba (seção sobre o Mesa Solidária).", BANCO_ALIMENTOS_URL),
      CARTA_PAGE,
    ],
  },
  banco_alimentos: {
    title: "Banco de Alimentos de Curitiba: doar alimentos ou dinheiro, e cadastro de entidades",
    what:
      "Programa da SMSAN (Decreto Municipal 845/2019) que recebe alimentos de empresas cadastradas e os doa a " +
      "organizações sociais cadastradas que atendem pessoas em insegurança alimentar, segundo o site e o FAQ do Banco " +
      "de Alimentos. Quem recebe são, em regra, as organizações, não famílias. O CuritibAI não doa, não paga e não cadastra.",
    carta: [["banco", "alimentos"]],
    fromDocument: alimentacao("the home page and the FAQ of the Banco de Alimentos de Curitiba site"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Explicar ao cidadão, pelo site: empresas que vendem, armazenam ou processam alimentos se cadastram como " +
          "doadoras; organizações sociais sem fins lucrativos se cadastram como beneficiárias (pessoa física só se for " +
          "parceira do Mesa Solidária); qualquer pessoa pode doar dinheiro pelo Alimenta Curitiba, no próprio site, e o " +
          "valor vira alimento. O login é pelo e-Cidadão; login, cadastro e pagamento são do cidadão, no site. Dúvidas: " +
          "WhatsApp (41) 99207-9077 ou bancodealimentos@curitiba.pr.gov.br.",
      },
      openFixed("Abrir o site do Banco de Alimentos de Curitiba.", BANCO_ALIMENTOS_URL),
      openFixed("Abrir as perguntas frequentes do Banco de Alimentos.", `${BANCO_ALIMENTOS_URL}FAQ`),
      CARTA_PAGE,
    ],
  },
  mercado_municipal: {
    title: "Mercado Municipal de Curitiba e Mercado Regional do Cajuru: endereço e horário",
    what:
      "Mercados geridos pela SMSAN, segundo o portal Locais. O Mercado Municipal (Jardim Botânico) tem mais de 360 " +
      "unidades comerciais e um setor de orgânicos certificados; o Mercado Regional do Cajuru fica na Av. Pref. " +
      "Maurício Fruet, 1880.",
    carta: [["mercado", "municipal", "curitiba"], ["mercado", "municipal", "organicos"], ["mercado", "regional", "cajuru"], ["mercados", "municipais"]],
    fromDocument: alimentacao("the SMSAN page and the pages of the two markets on the Locais portal"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelo portal Locais: Mercado Municipal, Av. Sete de Setembro, 1865, de terça a sábado, das 8h " +
          "às 18h, e domingo, das 8h às 13h (restaurantes até 15h), (41) 3363-3764, mercadomunicipal@curitiba.pr.gov.br; " +
          "Mercado Regional do Cajuru, de terça a sexta, das 8h às 18h, sábado das 7h às 18h, domingo das 7h às 12h, " +
          "fechado na segunda, (41) 3350-3837. Outros mercados: " + facilities("mercado municipal") + ".",
      },
      openFixed("Abrir a página do Mercado Municipal no portal Locais.", `${LOCAIS}mercado-municipal-de-curitiba/766`),
      openFixed("Abrir a página do Mercado Regional do Cajuru no portal Locais.", `${LOCAIS}mercado-regional-cajuru/1080`),
      CARTA_PAGE,
    ],
  },
  fazenda_urbana: {
    title: "Fazenda Urbana do Cajuru: endereço, horário e inscrição em atividades",
    what:
      "Fazenda Urbana anexa ao Mercado Regional do Cajuru (Av. Pref. Maurício Fruet, 1880), de segunda a sexta, das 8h " +
      "às 12h e das 13h às 17h, segundo o portal Locais.",
    carta: [["fazenda", "urbana"], ["fazendas", "urbanas"]],
    fromDocument: alimentacao("the Fazenda Urbana Cajuru page on the Locais portal"),
    note:
      "Guide note (fazenda_urbana): only the Cajuru unit was read; other units not verified. The two sites the page " +
      "names for activity sign-up (guia and aprendere) were not read. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pela página do portal Locais: contato (41) 3267-9128, WhatsApp (41) 99951-0900, " +
          "fazendaurbana@curitiba.pr.gov.br. Para se inscrever nas atividades, a página manda consultar o Guia Curitiba " +
          "(guia.curitiba.pr.gov.br) e o Aprendere (aprendere.curitiba.pr.gov.br/cursos). Outras unidades: " +
          facilities("fazenda urbana") + ". " + NO_MESSAGE,
      },
      openFixed("Abrir a página da Fazenda Urbana Cajuru no portal Locais.", `${LOCAIS}fazenda-urbana-cajuru/2770`),
      CARTA_PAGE,
    ],
  },
  especialidades: {
    title: "Exames e consultas especializadas no SUS Curitiba: encaminhamento e confirmação no Saúde Já",
    what:
      "Consulta com especialista e exame não são marcados pelo cidadão: a Unidade de Saúde encaminha a partir do primeiro " +
      "atendimento. Quando a vaga sai, o cidadão recebe uma mensagem e confirma no Saúde Já, segundo as dúvidas " +
      "frequentes do Saúde Já. Não há promessa de data.",
    carta: [["consultas", "especializadas"], ["especialidades", "regulacao"]],
    fromDocument: saude("the Saúde Já FAQ"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelas dúvidas frequentes do Saúde Já: o Saúde Já não marca especialista nem exame; marca o " +
          "primeiro atendimento na Unidade de Saúde (também na recepção da unidade), e dali a equipe encaminha para " +
          "consulta, exame ou especialista conforme a necessidade.",
      },
      {
        action:
          "Com a mensagem de consulta ou exame marcado, o cidadão confirma no aplicativo Saúde Já; a guia com o código fica " +
          "salva no aplicativo e não precisa ser impressa. Pode cancelar até 2 vezes; no terceiro cancelamento sai da " +
          "fila. Não prometa data nem vaga, e não pergunte nesta conversa qual é o exame, a especialidade nem a doença.",
      },
      openFixed("Abrir as dúvidas frequentes do Saúde Já.", `${SAUDE_JA}duvidas-frequentes`),
      openFixed("Abrir o site oficial do Saúde Já.", SAUDE_JA),
      LOGIN_ECIDADAO,
      {
        action: "Confirmar ou cancelar a consulta ou o exame reservado e guardar a guia no aplicativo.",
        consent: "O cidadão confirma ou cancela no Saúde Já. Só se o cidadão confirmar.",
      },
      CARTA_PAGE,
    ],
  },
  dengue: {
    title: "Dengue: avisar um possível criadouro do mosquito pela Central 156",
    what:
      "A Central 156 recebe avisos de locais com grandes depósitos de água parada que podem ser criadouro do Aedes " +
      "aegypti (caixa d'água aberta, prédio abandonado, piscina sem tratamento, banheira ou tanque sem uso), segundo a " +
      "página Dengue da Secretaria Municipal da Saúde.",
    carta: [["denunciar", "dengue"], ["combate", "dengue"]],
    fromDocument: saude("the Dengue page of the Secretaria Municipal da Saúde"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pela página Dengue: o aviso é feito pela Central 156. Agentes de Combate às Endemias visitam " +
          "imóveis, terrenos e locais públicos, procuram focos e orientam. Não prometa prazo nem visita.",
      },
      openFixed("Abrir a página Dengue da Secretaria Municipal da Saúde.", `${SMS_PAGE}dengue/1434`),
      OPEN_156,
      LOGIN_ECIDADAO,
      WRITE_156_OWN,
      SEND_156_REQUEST,
      CARTA_PAGE,
    ],
  },
  medicamentos: {
    title: "Medicamentos do SUS Curitiba (Farmácia Curitibana): lista e retirada na Unidade de Saúde",
    what:
      "A farmácia da Unidade de Saúde fornece os medicamentos da lista da Farmácia Curitibana com receita de um serviço de " +
      "saúde do SUS Curitiba, segundo o procedimento da SMS para o fornecimento de medicamentos (2026). Não é orientação " +
      "médica.",
    carta: [["medicamentos"]],
    notFor: ["controlados"],
    fromDocument: saude("the Farmácia Curitibana page and the SMS procedure POP.DAPS.CAF.001 (issued 2026-03-18)"),
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pelo procedimento da SMS: levar a receita (remédio controlado: também o CPF de quem retira, " +
          "mostrado só na farmácia); ter cadastro definitivo na Unidade de Saúde (sem ele, a farmácia orienta a fazer); a " +
          "receita vem de um serviço de saúde do SUS Curitiba (a do aplicativo Saúde Já não precisa ser impressa) ou de " +
          "clínica ou hospital conveniado ao SUS. Receita de outro município ou de fora do SUS: passar por consulta na " +
          "Unidade de Saúde. O estoque não é conhecido. Não pergunte nesta conversa qual é o remédio nem a doença.",
      },
      openFixed("Abrir a página da Farmácia Curitibana: o cidadão procura ali o medicamento.", `${SMS_PAGE}farmacia-curitibana/1051`),
      openFixed("Abrir o procedimento da SMS sobre o fornecimento de medicamentos (PDF).", "https://mid.curitiba.pr.gov.br/2026/00464587.pdf"),
      CARTA_PAGE,
    ],
  },
  licenca_sanitaria: {
    title: "Licença sanitária de Curitiba: pedido e renovação digitais, e dispensa para atividade que não é de interesse à saúde",
    what:
      "Segundo a página \"Licença Sanitária Digital\" da Secretaria Municipal da Saúde, serviços de saúde e de interesse à " +
      "saúde com alvará ativo (como clínicas, escolas, creches, indústrias, restaurantes e supermercados) pedem pela internet, " +
      "com a conta e-Cidadão, a licença sanitária inicial ou a renovação; a atividade que não é de interesse à saúde pode " +
      "emitir pela internet a Dispensa de Licenciamento Sanitário, documento opcional. O MEI está dispensado de qualquer ato " +
      "público de liberação (Resolução CGSIM nº 59/2020).",
    carta: [["licenciamento", "sanitario"]],
    notFor: ["equipamento", "isentos"],
    fromDocument: saude(
      "the Secretaria Municipal da Saúde page \"Licença Sanitária Digital\" and its \"Manual do Cidadão Licença Sanitária " +
        "Pessoa Jurídica\" (PDF, version 1.1)",
      SAUDE_3_AT,
    ),
    note:
      "Guide note (licenca_sanitaria): the online service (servicodigital.curitiba.pr.gov.br, robots.txt \"Disallow: /\") was " +
      "not read; its screens are told only as the manual shows them. The fee amount is not given: the page says the fee is " +
      "adjusted every year by decree. The public-body dispensation, the \"Isentos\" dispensation (its Carta text describes " +
      "low-risk health activities, the SMS page activities not of interest to health) and the food truck licence keep their own Carta pages. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir a página \"Licença Sanitária Digital\" da Secretaria Municipal da Saúde e ler o caso do estabelecimento.", `${SMS_PAGE}licenca-sanitaria-digital/1496`),
      {
        action:
          "Dizer ao cidadão, pela página: o pedido digital não vale para quem se enquadra no Empresa Fácil ou está em registro " +
          "nele; a validade depende do grau de risco da atividade (Resolução SMS nº 02/2018) e a renovação deve ser pedida 30 " +
          "dias antes do fim da validade; o profissional autônomo pede pelo local onde trabalha, nunca por alvará de domicílio " +
          "tributário; licença de veículo é protocolada presencialmente, de preferência no Distrito Sanitário do endereço do " +
          "alvará. Não prometa prazo nem resultado.",
      },
      openFixed("Para pessoa jurídica, abrir o manual da Prefeitura com as telas do pedido (PDF).", `${MID}2026/00463500.pdf`),
      OPEN_CARTA_ONLINE,
      LOGIN_ECIDADAO,
      {
        action:
          "Preencher o requerimento; em algumas atividades o site faz perguntas para classificar o risco sanitário. Não peça " +
          "para ver nem revisar os dados nesta conversa.",
        consent: "O cidadão preenche o requerimento no site oficial. Nada é enviado nesta etapa.",
        types: ["dados do estabelecimento e do responsável técnico que o site pedir", "respostas sobre o risco sanitário"],
      },
      {
        ...PAY,
        action:
          "Emitir a taxa pelo próprio pedido e pagá-la. Guia vencida: a 2ª via pode ser pedida uma única vez, até 10 dias depois " +
          "do vencimento; sem pagamento nem 2ª via, o sistema encerra o pedido.",
      },
      {
        action:
          "Anotar o protocolo e acompanhar o pedido no site; os avisos chegam pelo e-mail do e-Cidadão. Liberada a licença, " +
          "imprimi-la e fixá-la em local visível ao público.",
        consent: "O cidadão acompanha o pedido no site oficial, com o login dele. Só envia algo se confirmar.",
      },
    ],
  },
  taxas_visa: procec({
    id: "taxas_visa",
    title: "Taxa de Vigilância Sanitária: isenção para prestador do SUS e restituição de valor pago a mais (PROCEC)",
    what:
      "Segundo os assuntos do PROCEC da Secretaria Municipal da Saúde: o estabelecimento que presta serviço ao SUS e está " +
      "vinculado ao Cadastro Nacional de Estabelecimentos de Saúde (CNES) pede a isenção da taxa de Vigilância Sanitária " +
      "(Lei Complementar nº 40/2001, art. 90); quem pagou a taxa indevidamente pede a restituição.",
    carta: [["isencao", "taxa", "vigilancia", "sanitaria"], ["restituicao", "taxas", "vigilancia", "sanitaria"]],
    subjects: [
      [7664, "Isenção de taxa de Vigilância Sanitária para prestadores de serviços ao SUS", "Isenção"],
      [7088, "Pedido de restituição de taxas Vigilância Sanitária", "Restituição"],
    ],
    documents:
      "a isenção não lista documentos, só pede o vínculo ao CNES; a restituição pede, de pessoa física, RG, CPF e o número " +
      "do NIT (PIS/PASEP), e de pessoa jurídica, contrato social e última alteração (ou ata de eleição ou estatuto), cartão " +
      "CNPJ e documentos do representante legal; nos dois casos, a parte do extrato que identifica banco, agência e conta; " +
      "quando couber, o comprovante do pagamento indevido, procuração específica com RG e CPF do procurador e a matrícula " +
      "do imóvel; outros documentos podem ser pedidos na análise.",
  }, SAUDE_3_AT),
  rt_farmacia: procec({
    id: "rt_farmacia",
    title: "Responsável técnico de farmácia e de farmácia hospitalar: ingresso e baixa na Vigilância Sanitária (PROCEC)",
    what:
      "Segundo os assuntos do PROCEC da Secretaria Municipal da Saúde, a farmácia (com ou sem manipulação) e a farmácia " +
      "hospitalar pedem à Vigilância Sanitária o ingresso e a baixa do responsável técnico (RT), cada caso no seu assunto. " +
      "Distribuidoras de medicamentos têm assuntos próprios, não cobertos aqui.",
    carta: [["ingresso", "baixa", "responsavel", "tecnico"], ["ingresso", "rt", "farmacia"], ["baixa", "rt", "farmacia"]],
    subjects: [
      [7617, "Ingresso de RT - Farmácia com ou sem manipulação", "Farmácia, ingresso"],
      [7618, "Baixa de RT - Farmácia com ou sem manipulação", "Farmácia, baixa"],
      [7629, "Ingresso de RT - Farmácia hospitalar", "Farmácia hospitalar, ingresso"],
      [7630, "Baixa de RT - Farmácia hospitalar", "Farmácia hospitalar, baixa"],
    ],
    documents:
      "sempre, cópia da carteira profissional ou do RG e CPF de quem pede e a habilitação no Conselho Regional de Farmácia " +
      "do Paraná; no ingresso, o vínculo do RT (CTPS com o contrato, contrato social ou contrato de trabalho) e, na farmácia " +
      "que não dispensa nem manipula medicamentos de controle especial (Portaria SVS/MS 344/98), declaração disso assinada " +
      "pelo RT e pelo responsável legal; na baixa, o desligamento (CTPS com a rescisão, alteração do contrato social, " +
      "distrato ou declaração do representante legal sobre a mudança de função) e, sobre os medicamentos de controle " +
      "especial, o BMPO do período ou a declaração de que não houve movimentação (farmácia hospitalar), ou a declaração de " +
      "baixa do modelo da Vigilância Sanitária ou a de que não houve comércio ou movimento (farmácia); o encerramento de " +
      "atividades pede ainda as notas fiscais e o destino dos medicamentos que o assunto lista (Resolução SESA nº 590/2014).",
  }, SAUDE_3_AT),
  receituarios: {
    title: "Talonários de notificação de receita (A, B, B2, retinoides, talidomida): numeração da Vigilância Sanitária pelo PROCEC",
    what:
      "Para profissional (médico, dentista, veterinário) ou instituição de saúde de Curitiba. Segundo os assuntos do PROCEC " +
      "da Secretaria Municipal da Saúde, a Vigilância Sanitária envia pelo PROCEC uma autorização com a faixa de numeração, " +
      "válida por 60 dias, e o talonário é impresso por conta do interessado conforme o modelo (a notificação A também, " +
      "desde 06/07/2026); os blocos de talidomida são fornecidos pela Vigilância Sanitária. Não é orientação sobre medicamentos.",
    carta: [["notificacao", "receita"], ["receituarios", "controlados"]],
    fromDocument: saude(
      "the public detail of PROCEC subjects 7503 and 7520 to 7527, the Secretaria Municipal da Saúde pages \"Orientação para " +
        "solicitação de receituários e portarias\" and \"Modelos de notificações de receitas e termos pertinentes\" and its " +
        "step-by-step PDF",
      SAUDE_3_AT,
    ),
    note:
      "Guide note (receituarios): the Carta links of the nine notification services carry these PROCEC codes; \"Vigilância " +
      "Sanitária - Receituários Controlados\" has no online link and is matched by name. The screens after the e-Cidadão " +
      "login were not seen. The misoprostol and retinoid dispensing authorizations (\"portarias\") are not covered. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Orientação para solicitação de receituários e portarias\" da Secretaria Municipal da Saúde, com o passo a passo e a relação de documentos.",
        `${SMS_PAGE}orientacao-para-solicitacao-de-receituarios-e-portarias/2731`,
      ),
      {
        action:
          "Dizer ao interessado, pelos assuntos do PROCEC: um protocolo para cada tipo de notificação; documentos em PDF, JPG ou " +
          "PNG, conforme quem tem o alvará do local (o profissional, a instituição de que ele é sócio, ou a instituição em que " +
          "ele é ou não o diretor clínico ou técnico): carteira do conselho de classe, alvará de localização e, conforme o caso, " +
          "contrato social, Certificado de Regularidade de Inscrição de Pessoa Jurídica ou declaração de vínculo do diretor. " +
          "Quantidade diferente da padrão: anexar documento assinado e carimbado com a justificativa técnica.",
      },
      openFixed("Abrir os modelos de notificação de receita e de termos da Secretaria Municipal da Saúde.", `${SMS_PAGE}modelos-de-notificacoes-de-receitas-e-termos-pertinentes/1511`),
      openFixed("Abrir o PROCEC; em Saúde, escolher \"Solicitação Receituários\" e o tipo de notificação.", "https://procec.curitiba.pr.gov.br/"),
      {
        action: "Entrar no PROCEC com a conta e-Cidadão ou com o login ISS-Curitiba.",
        consent: "O interessado entra no PROCEC e digita ali o login. O assistente não digita a senha.",
        types: ["CPF e senha do e-Cidadão, ou o login ISS-Curitiba"],
      },
      {
        action:
          "Escolher a modalidade da numeração em \"Descrição do Requerimento\", preencher o pedido e anexar os documentos. Não peça para " +
          "ver os documentos nesta conversa.",
        consent: "O interessado preenche o pedido e anexa os documentos no PROCEC. Nada é enviado nesta etapa.",
        types: ["dados do pedido que o PROCEC pedir", "documentos anexados, só no PROCEC"],
      },
      {
        action: "Confirmar o pedido e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura pelo PROCEC. Só se o interessado confirmar; ele anota o número de protocolo que o site mostrar.",
      },
      {
        action:
          "Acompanhar em \"Consultar Protocolos\" do PROCEC. Talidomida, pelo assunto do PROCEC: na primeira vez o profissional " +
          "retira os blocos pessoalmente, com o carimbo profissional, o número do protocolo e documento de identidade, na R. " +
          "Francisco Torres, nº 830, 3º andar, das 08h00 às 11h30 (outro horário: agendar pelo telefone 3350-9423). Não prometa prazo.",
        consent: "O interessado acompanha no PROCEC, com o login dele. Só envia algo se confirmar.",
      },
    ],
  },
  descarte_lixo: {
    title: "Lixo: coleta comum e reciclável, lixo tóxico, eletroeletrônico, Câmbio Verde e Ecopontos",
    what:
      "Segundo a página \"Sobre a Limpeza Pública\" da Secretaria Municipal do Meio Ambiente, a Prefeitura oferece a " +
      "coleta de lixo comum, a de recicláveis (programa Lixo Que Não É Lixo), o Câmbio Verde, a limpeza de rios e os " +
      "Ecopontos, que recebem recicláveis, lixo eletrônico, entulho de pequenas reformas (até 10 carrinhos de mão ou " +
      "1 m³), podas e móveis inservíveis. Pela Central 156, categoria \"Coleta\", pede-se a retirada de entulho (até 5 " +
      "carrinhos de mão) ou de resto de grama e poda (até 10), com o material do lado de fora do imóvel (guia " +
      "city_service_guide com service \"156\" e topic \"coleta\").",
    carta: [["limpeza", "publica"]],
    needs: { words: [], bare: [["limpeza", "publica"]] },
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente pages \"Sobre a Limpeza Pública\" and \"Câmbio Verde\", the Coleta de " +
        "Lixo site (home, \"Lixo tóxico\" and \"Lixo Eletroeletrônico\") and the Central 156 category page \"Coleta\"",
    ),
    note:
      "Guide note (descarte_lixo): the Coleta de Lixo pages are not dated and show 2018 figures; the lixo tóxico and " +
      "lixo eletroeletrônico pages also embed a table titled \"Calendário 2020\", so no date or place from it is given. " +
      "The calendars they link (lixo tóxico, Câmbio Verde) and the Ecopontos' addresses were not read: never give a " +
      "date, a terminal or a swap point. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Explicar ao cidadão, pelo site Coleta de Lixo: o lixo tóxico de casa (pilhas, baterias, toner, embalagens de " +
          "inseticida, tintas, cola, solventes, remédios vencidos até 10 kg, lâmpadas fluorescentes até 10 unidades, " +
          "equipamentos eletrônicos portáteis, óleos de origem animal e vegetal em garrafa PET de 2 litros) não vai na " +
          "coleta porta a porta: vai ao caminhão do lixo tóxico, que faz rodízio entre os terminais de Curitiba, das " +
          "7h30 às 15h, e só recebe pequenas quantidades de domicílios. O eletroeletrônico estragado ou fora de uso vai " +
          "ao caminhão da coleta seletiva, a um Ecoponto, aos pontos das " +
          "Administrações Regionais do Boqueirão (Rua da Cidadania do Carmo) e do Tatuquara ou aos mutirões " +
          "quadrimestrais.",
      },
      {
        action:
          "Explicar o Câmbio Verde, pela página da Secretaria: toda a população de Curitiba pode participar, levando a um " +
          "ponto de troca, de dia e hora marcados no calendário anual da Secretaria (a troca é quinzenal), 4 kg de " +
          "materiais recicláveis (papel, papelão, vidro, sucata ferrosa e não ferrosa) ou óleo de cozinha usado em " +
          "garrafas PET de 2 litros; 4 litros de óleo usado valem 1 kg de hortifrúti. Outras informações: Central 156, telefone 156.",
      },
      openFixed("Abrir o site Coleta de Lixo da Prefeitura: o que vai em cada coleta.", COLETA_LIXO),
      {
        action: "No site Coleta de Lixo, consultar a frequência e o turno da coleta na rua.",
        consent: "O cidadão escolhe o tipo de lixo e o endereço no site oficial, não nesta conversa. Nada é enviado.",
        types: ["tipo de lixo", "endereço, só no site oficial"],
      },
      openFixed(
        "Abrir a página \"Lixo tóxico\" e o link \"Calendário das coletas\" (a página também mostra uma tabela intitulada \"Calendário 2020\").",
        `${COLETA_LIXO}lixo-toxico`,
      ),
      openFixed("Abrir a página \"Lixo Eletroeletrônico\".", `${COLETA_LIXO}lixo-eletroeletronico`),
      openFixed("Abrir a página do Câmbio Verde e o link do calendário anual.", `${SMMA}cambio-verde/277`),
      openFixed("Abrir a página \"Sobre a Limpeza Pública\" (serviços e Ecopontos).", `${SMMA}sobre-a-limpeza-publica/276`),
      CARTA_PAGE,
    ],
  },
  varricao_rocada: {
    title: "Varrição e roçada de ruas: o que a Prefeitura faz e o que cabe ao dono do imóvel",
    what:
      "A Prefeitura faz a varrição manual e mecanizada e a roçada nas ruas e avenidas do Plano de Varrição e Limpeza " +
      "Especial do Município. Nos demais logradouros, pelo art. 90 da Lei Municipal 11.095/2004, que a página da " +
      "Secretaria Municipal do Meio Ambiente cita, o proprietário do imóvel mantém o passeio limpo, roçado e capinado, " +
      "sem mandar os resíduos para sarjeta, leito de rua, boca de lobo ou terreno baldio.",
    carta: [["limpeza", "publica", "varricao"], ["limpeza", "publica", "rocada"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Limpeza Pública - outros Serviços\" and the Central 156 category page \"Coleta\"",
    ),
    note:
      "Guide note (varricao_rocada): the page lists neither the streets of the Plano nor a request type for varrição or " +
      "roçada; never say whether a street is in the Plano. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão que a página não lista as ruas do Plano; para outras informações, ela indica a Central 156 " +
          "(telefone 156). Resto de grama e de poda do lado de fora do imóvel, até 10 carrinhos de mão, é pedido à " +
          "Central 156, categoria \"Coleta\", tipo \"Vegetais\" (guia city_service_guide com service \"156\" e topic \"coleta\").",
      },
      openFixed("Abrir a página \"Outros Serviços\" da Limpeza Pública (varrição, roçada, calçadões, feiras, rios).", `${SMMA}limpeza-publica-outros-servicos/280`),
      OPEN_156,
      CARTA_PAGE,
    ],
  },
  hortos_mudas: {
    title: "Mudas de árvores, plantio comunitário (Meio Milhão de Árvores) e visitas aos Hortos Municipais",
    what:
      "O Horto Municipal da Barreirinha produz as mudas plantadas em áreas públicas e no plantio comunitário, que a " +
      "população faz dentro das próprias propriedades no projeto Meio Milhão de Árvores para Curitiba (500 mil mudas " +
      "até 2028). Segundo a página dos Hortos Municipais, os hortos não vendem mudas ao público em geral; o da " +
      "Barreirinha doa árvores aos participantes do programa pelas Administrações Regionais, que têm calendário mensal " +
      "e regular das doações. O Horto do Guabirotuba produz flores só para os espaços municipais. Visitas técnicas e escolares aos dois " +
      "hortos são agendadas mediante contato prévio.",
    carta: [["plantios", "comunitarios"], ["meio", "milhao", "arvores"], ["horto", "guabirotuba"]],
    fromDocument: meioAmbiente("the Secretaria Municipal do Meio Ambiente page \"Hortos Municipais de Curitiba\""),
    note:
      "Guide note (hortos_mudas): the page gives no sign-up step and not the Regionais' calendar; the seedling " +
      "parameters PDF it links was not read. The Carta title \"Horto Municipal do Guabirotuba - Educação Ambiental\" " +
      "names a school programme; the page gives only the booking of technical and school visits. ",
    steps: [
      FIRST_STEP,
      {
        action:
          "Dizer ao cidadão, pela página: pedidos de plantio vão à Central 156 (árvore na rua: guia city_service_guide " +
          "com service \"arvore_rua\"); a doação aos participantes do programa é pelas Administrações Regionais, cujo " +
          "calendário a página não traz. Os hortos não abrem para visita livre; visitas técnicas e escolares são " +
          "agendadas mediante contato prévio. Horto da Barreirinha: Rua Anita Garibaldi, 5550, (41) 3585-3171, " +
          "hortobarreirinha@curitiba.pr.gov.br. Horto do Guabirotuba: Av. Salgado Filho, 1050, (41) 3221-2016, " +
          `atendimentohorto@curitiba.pr.gov.br. ${NO_MESSAGE}`,
      },
      openFixed("Abrir a página dos Hortos Municipais de Curitiba.", `${SMMA}hortos-municipais-de-curitiba/1246`),
      CARTA_PAGE,
    ],
  },
  bloqueio_hidrossanitario: procec({
    id: "bloqueio_hidrossanitario",
    title: "Bloqueio 119 ou alerta 345 hidrossanitário no imóvel: retirada e sistema alternativo de esgoto (PROCEC)",
    what:
      "O bloqueio 119 e o alerta 345 hidrossanitários marcam lotes com irregularidade, ou sem informação, nas " +
      "instalações hidrossanitárias, para o proprietário corrigir. Segundo os assuntos do PROCEC: com rede pública " +
      "coletora de esgoto, a retirada exige o certificado ou laudo de regularidade da ligação, da SANEPAR (pedido pelo " +
      "0800 200 0115); lote vago, em demolição ou em construção, que não gera esgoto, prova isso com fotos; sem rede, a " +
      "retirada depende de comprovar um sistema alternativo de tratamento de esgoto. Um pedido por matrícula de água.",
    carta: [["bloqueio", "hidrossanitario"], ["sistema", "alternativo", "esgoto"]],
    subjects: [
      [6998, "Alerta / bloqueio hidrossanitário - com rede", "Com rede de esgoto"],
      [7027, "Alerta / bloqueio hidrossanitário - sem gerador esgoto", "Lote que não gera esgoto"],
      [6999, "Cadastro de sistema alternativo de esgoto", "Sem rede de esgoto"],
    ],
    documents:
      "documento de identificação com foto, frente e verso, do proprietário e do interessado (empresa: inscrição CNPJ) e a " +
      "capa do talão do IPTU; com rede e sem rede, certificado ou laudo da SANEPAR de até dois anos; lote que não gera " +
      "esgoto, ao menos 3 fotos datadas cobrindo o terreno, uma da fachada; sem rede, também fatura de água de até 3 " +
      "meses, carta de viabilidade da SANEPAR, projeto do sistema, croqui, fotos datadas e memorial descritivo com ART e " +
      "o comprovante de recolhimento; sem alguma informação técnica, justificar no campo \"Outros documentos " +
      "complementares\" da aba \"Anexe os Documentos\".",
    contact: ["desbloqueio.marhs@curitiba.pr.gov.br", true],
  }),
  notificacao_hidrossanitaria: procec({
    id: "notificacao_hidrossanitaria",
    title: "Notificação hidrossanitária da Prefeitura: atender no prazo ou pedir prorrogação (PROCEC)",
    what:
      "Quem recebeu Notificação Hidrossanitária da Prefeitura (não a da SANEPAR) entrega no PROCEC, dentro do prazo, a " +
      "prova da regularização; se o prazo não basta, pede prorrogação com justificativa plausível. Segundo os assuntos do " +
      "PROCEC, novos pedidos de prorrogação são analisados com mais rigor e podem ser negados sem fato novo, e a " +
      "irregularidade pode levar a advertência, multa, embargo e outras sanções.",
    carta: [["notificacao", "hidrossanitaria"]],
    subjects: [
      [7530, "Atendimento de prazo de notificação hidrossanitária - MARHS", "Atender a notificação"],
      [7078, "Prorrogação de prazo. Notificação hidrossanitária", "Pedir mais prazo"],
    ],
    documents:
      "com rede de esgoto, o Certificado de Regularidade das Instalações Hidrossanitárias, emitido pela SANEPAR após " +
      "vistoria técnica (agendada pelo 0800-200-0115); sem rede, os documentos que a notificação pede sobre o sistema " +
      "alternativo de tratamento de esgoto. Na prorrogação, a justificativa; os documentos estão na aba \"Anexe os " +
      "Documentos\".",
  }),
  recurso_hidrossanitario: procec({
    id: "recurso_hidrossanitario",
    title: "Multa (auto de infração) hidrossanitária: recurso em 1ª e 2ª instância (PROCEC)",
    what:
      "Quem considera infundado ou desmedido o Auto de Infração Ambiental hidrossanitário recebido recorre no PROCEC em " +
      "1ª instância; quem discorda da decisão e tem fatos novos, em 2ª instância. O prazo é o que está em destaque no " +
      "auto; fora dele, o recurso é intempestivo. Segundo os assuntos, o Certificado de Regularidade das Instalações " +
      "Hidrossanitárias é peça fundamental da defesa e pode reduzir bastante a multa. O CuritibAI não diz se o recurso " +
      "será aceito.",
    carta: [["infracao", "hidrossanitario"]],
    subjects: [
      [7080, "Recurso 1ª instância. Auto de infração ambiental hidrossanitário", "1º recurso"],
      [7546, "Recurso 2ª instância - auto de infração ambiental hidrossanitário", "2º recurso"],
    ],
    documents: "ela manda ver a aba \"Anexe os Documentos\" do PROCEC.",
    noDocuments: true,
  }),
  recurso_malp: procec({
    id: "recurso_malp",
    title: "Auto de infração ambiental de limpeza pública (MALP): defesa prévia e recurso (PROCEC)",
    what:
      "Quem discorda de Auto de Infração Ambiental do assunto MALP (tema \"Limpeza Pública\" no PROCEC) apresenta a " +
      "defesa prévia (recurso em 1ª instância) no prazo indicado no auto; quem discorda do parecer da defesa prévia e " +
      "tem fato novo apresenta o recurso em 2ª instância (assunto \"CMMA (MALP)\"), no prazo contado da ciência do " +
      "parecer. O CuritibAI não diz se o recurso será aceito.",
    carta: [["malp"]],
    subjects: [
      [7209, "Recurso 1ª instância de auto de infração ambiental - MALP", "Defesa prévia"],
      [7210, "Recurso 2ª instância - auto de infração ambiental - CMMA (MALP)", "2º recurso", "byName"],
    ],
    documents:
      "a defesa ou o recurso com a justificativa e o fato novo, se houver; cópia digitalizada do auto; documento de " +
      "identificação com foto, frente e verso, do autuado (empresa: inscrição CNPJ, contrato social atualizado e " +
      "documento do representante legal); por terceiros, procuração e documento do procurador; no 2º recurso, o número " +
      "do protocolo do 1º.",
  }),
  recurso_fiscalizacao_ambiental: procec({
    id: "recurso_fiscalizacao_ambiental",
    title: "Multa (auto de infração) da Fiscalização Ambiental: defesa prévia e recurso em 2ª instância (PROCEC)",
    what:
      "A página \"Protocolo de Fiscalização Ambiental\" da Secretaria Municipal do Meio Ambiente lista quatro pedidos: " +
      "atendimento de notificação, defesa prévia de auto de infração, recurso em 2ª instância e levantamento de embargo. " +
      "Segundo os assuntos do PROCEC (tema \"Fiscalização Ambiental\", assunto MALF): quem discorda do Auto de Infração " +
      "Ambiental e tem dados novos apresenta a defesa prévia (recurso em 1ª instância) no prazo indicado no próprio auto; " +
      "quem discorda do resultado e tem fato novo apresenta o recurso em 2ª instância (assunto CMMA), cujo prazo está na " +
      "Lei Municipal 15.852/2021, que a página manda consultar. Fora do prazo o recurso é intempestivo, e a página avisa " +
      "que outros assuntos protocolados nesses pedidos podem ser indeferidos. Notificação e embargo estão no guia " +
      "notificacao_ambiental; autos hidrossanitário, de limpeza pública (MALP) e de fauna (MAPCF) têm assuntos próprios. " +
      "O CuritibAI não diz se o recurso será aceito.",
    carta: [["fiscalizacao", "ambiental", "recursos", "administrativos"]],
    notFor: ["hidrossanitario", "hidrossanitaria", "malp", "mapcf"],
    byName: true,
    subjects: [
      [7086, "Recurso 1ª instância de auto de infração ambiental - MALF", "Defesa prévia"],
      [7087, "Recurso 2ª instância - auto de infração ambiental - CMMA", "2º recurso"],
    ],
    documents:
      "nos dois, a justificativa da discordância e o fato novo, se houver (na defesa prévia, o que não foi apresentado na " +
      "ação de fiscalização; no 2º recurso, o que não foi apresentado na defesa prévia); cópia digitalizada do Auto de " +
      "Infração Ambiental; de pessoa física, documento de identificação com foto, frente e verso (RG, CPF, RNE, CNH ou " +
      "Carteira de Trabalho) do autuado; de empresa, inscrição CNPJ, contrato social atualizado e o documento de " +
      "identificação do representante legal; por terceiros, procuração e documento do procurador. No 2º recurso, também o " +
      "número do protocolo do recurso em 1ª instância.",
    noteExtra:
      "The Carta link of this service is empty in the local copy, so it is matched by title and by the Secretaria page " +
      "\"Protocolo de Fiscalização Ambiental\" (meioambiente.curitiba.pr.gov.br/conteudo/fiscalizacao-ambiental/1791, read " +
      `${MEIO_AMBIENTE_8_AT}), whose first sentence, after its first words, is the Carta line's (\"atua no atendimento de denúncias de poluição ambiental das atividades\"), and which lists the four requests that PROCEC holds ` +
      "as the subjects of its theme \"Fiscalização Ambiental\". The Carta page was not read, so that it means these appeals is " +
      "not confirmed. The generic 2ª instância title keeps the generated guide: its Carta link is the PROCEC protocols page " +
      "and PROCEC has one 2ª instância subject per kind of infraction. ",
  }, MEIO_AMBIENTE_8_AT),
  recurso_2a_instancia_ambiental: procec({
    id: "recurso_2a_instancia_ambiental",
    title: "Recurso em 2ª instância de auto de infração ambiental: o assunto do PROCEC depende do tipo de auto",
    what:
      "O PROCEC tem um assunto de recurso em 2ª instância para cada tipo de Auto de Infração Ambiental, e o pedido vai no " +
      "assunto do seu tipo (os da Fiscalização Ambiental e o hidrossanitário avisam que outros pedidos protocolados ali podem " +
      "ser indeferidos). Cada assunto dá o prazo de um jeito: Fiscalização Ambiental, o da Lei Municipal 15.852/2021, " +
      "que o assunto manda consultar, sob pena de ser intempestivo; limpeza pública (MALP), o prazo indicado, contado da ciência " +
      "do parecer da defesa prévia; fauna, por maus-tratos ou comércio ilegal de animais (MAPCF), até 20 dias úteis; " +
      "hidrossanitário, o que está em destaque no auto. Nos assuntos da Fiscalização Ambiental, de MALP e hidrossanitário o recurso é para quem " +
      "discorda da decisão anterior e tem fato novo; no de fauna, para quem não concordou com o resultado do 1º recurso, e " +
      "o Conselho Municipal de Proteção aos Animais o julga. Os autos da MASE (Serviços Especiais) têm assunto próprio no " +
      "PROCEC, que este guia não descreve. Confira no auto e na decisão da 1ª instância qual é o seu tipo; o CuritibAI não " +
      "decide por você nem diz se o recurso será aceito.",
    carta: [["recurso", "administrativo", "2ª", "instancia", "auto", "infracao", "ambiental"]],
    subjects: [
      [7087, "Recurso 2ª instância - auto de infração ambiental - CMMA", "Auto da Fiscalização Ambiental"],
      [7210, "Recurso 2ª instância - auto de infração ambiental - CMMA (MALP)", "Auto de limpeza pública (MALP)"],
      [7471, "Recurso em 2ª instância a auto de infração ambiental-MAPCF", "Auto de fauna: maus-tratos ou comércio ilegal de animais (MAPCF)"],
      [7546, "Recurso 2ª instância - auto de infração ambiental hidrossanitário", "Auto hidrossanitário"],
    ],
    documents:
      "cada assunto tem a sua lista, não misture. Fiscalização Ambiental e limpeza pública (MALP), a mesma lista: " +
      "o recurso com a justificativa da discordância e o fato novo, se houver, que não foi apresentado na defesa prévia; o número " +
      "do protocolo do recurso em 1ª instância; cópia digitalizada do Auto de Infração Ambiental; de pessoa física, " +
      "documento de identificação com foto, frente e verso (RG, CPF, RNE, CNH ou Carteira de Trabalho) do autuado; de " +
      "empresa, inscrição CNPJ, contrato social atualizado e o documento de identificação do representante legal; por " +
      "terceiros, procuração e documento do procurador. Fauna (MAPCF): documento oficial, CPF ou CNPJ, comprovante de " +
      "endereço, procuração, documento oficial e CPF do procurador, fotos e comprovantes. Hidrossanitário: a página do assunto " +
      "não lista documentos e manda ver a aba \"Anexe os Documentos\" do PROCEC, e diz que o Certificado de Regularidade das " +
      "Instalações Hidrossanitárias é peça fundamental da defesa e pode reduzir bastante a multa.",
    noteExtra:
      "The Carta link of this service is the PROCEC protocols page (procec.curitiba.pr.gov.br/Home/Protocolos, which answered a 302 " +
      "to the home page on " + MEIO_AMBIENTE_9_AT + " and was not followed), so no code ties the guide to one subject; the Carta page was not read, so which kind " +
      "of auto it means is not confirmed. The guide lists the four 2ª instância subjects that PROCEC gives for an Auto de Infração " +
      "Ambiental (themes 42, 23, 51 and 15). The 1ª instância twin of this title (Carta 1335) is filed under Serviços Funerários and " +
      "links the MASE subject 7559, and theme 65 has a 2ª instância subject for MASE autos (7560, read, not described): the twin and " +
      "the MASE title keep the generated guide. ",
  }, MEIO_AMBIENTE_9_AT),
  legislacao_ambiental_municipal: {
    title: "Legislação ambiental municipal: as listas de leis, decretos, portarias e resoluções da Secretaria do Meio Ambiente",
    what:
      "A página \"Legislação Municipal sobre Meio Ambiente\" da Secretaria Municipal do Meio Ambiente reúne alguns dos atos " +
      "normativos (leis, decretos, portarias e resoluções) que norteiam a Secretaria, em quatro listas, em ordem decrescente " +
      "pelo número do ato ou pelo ano de publicação. A página avisa que o conteúdo está em constante atualização e, para " +
      "outras legislações municipais, manda consultar a página de legislação municipal do site da Prefeitura. Cada item traz o " +
      "número, a data e a ementa do ato, com um link para o texto. O CuritibAI não abre nem resume nenhum ato.",
    carta: [["legislacao", "ambiental", "municipal"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Legislação Municipal sobre Meio Ambiente\" and its four lists (Leis, Decretos, Portarias, Resoluções)",
      MEIO_AMBIENTE_9_AT,
    ),
    note:
      "Guide note (legislacao_ambiental_municipal): the Carta entry has no online link and its page was not read; it is matched by " +
      "words of the title to the Secretaria page of the same subject, which names the same acts the Carta line says the citizen can " +
      "consult. The items of the lists link to legisladocexterno.curitiba.pr.gov.br, which this project does not use, or to " +
      "mid.curitiba.pr.gov.br PDFs, in different proportions in each list: no act was opened or summarised, so the guide gives no content of any act, fee or " +
      "penalty value. The page says it holds only some of the acts, so it may not list the one you need. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir a página \"Legislação Municipal sobre Meio Ambiente\" da Secretaria do Meio Ambiente, que dá acesso às quatro listas.", `${SMMA}legislacao-municipal-sobre-meio-ambiente/260`),
      openFixed("Abrir a lista de Leis, se o que o cidadão procura é uma lei municipal.", `${SMMA}leis/2624`),
      openFixed("Abrir a lista de Decretos, que traz também, por exemplo, os decretos que fixam taxas e atualizam multas por ano: conferir o ano do ato.", `${SMMA}decretos/2625`),
      openFixed("Abrir a lista de Portarias, que traz também, por exemplo, atos que atualizam o procedimento eletrônico de alguns pedidos da Secretaria.", `${SMMA}portarias/2626`),
      openFixed("Abrir a lista de Resoluções.", `${SMMA}resolucao/2677`),
      {
        action:
          "Explicar ao cidadão, pela página: cada item traz número, data e ementa e abre o texto em outro site da Prefeitura; a lista " +
          "pode não ter o ato que ele procura, e, para outras legislações municipais, a página manda usar a página de legislação " +
          "municipal do site da Prefeitura.",
      },
    ],
  },
  consulta_corte_arvore: {
    title: "Cortes e podas de árvores autorizados (e negados): conferir por ano e mês no site da Secretaria do Meio Ambiente",
    what:
      "Pela Lei Municipal 15.376/2019, a Prefeitura publica todos os cortes de árvores, isoladas ou em bosque, autorizados " +
      "pela Secretaria Municipal do Meio Ambiente desde janeiro de 2020. Segundo a página \"Resultado das solicitações de " +
      "cortes de árvores\" da Secretaria, o cidadão confirma ali se um corte ou poda em imóvel particular ou público foi " +
      "autorizado, pesquisando por ano e mês; a lista traz também os pedidos indeferidos e seus pareceres técnicos. O " +
      "CuritibAI não vê o resultado.",
    carta: [["consulta", "poda", "corte", "autorizados"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente pages \"Resultado das solicitações de cortes de árvores\" and \"Veracidade de documentos emitidos\"",
    ),
    note:
      "Guide note (consulta_corte_arvore): the Carta link of this service (www.curitiba.pr.gov.br/conteudo/" +
      "consulta-as-solicitacoes-de-cortes-de-arvores/3134) answered 403 to this project's requests and was not read; " +
      "the guide is written from the Secretaria's page of the same subject, so the citizen should confirm it. The " +
      "\"Pesquisar\" link of that page opens sima.curitiba.pr.gov.br, whose robots.txt disallows automated reads: " +
      "nothing of it was read, so the search form is not described. The page carries a notice that the Secretaria is " +
      "updating some procedures for its Departamento de Licenciamento e Fiscalização (MALF), so it may change. Not given: how to ask for a cut or a pruning, and " +
      "any fee. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir a página \"Resultado das solicitações de cortes de árvores\" da Secretaria do Meio Ambiente.", `${SMMA}resultado-das-solicitacoes-de-cortes-de-arvores/271`),
      {
        action:
          "Explicar ao cidadão, pela página: a pesquisa é por ano e mês; o quadro pode ser visto na tela ou baixado; ele " +
          "mostra as solicitações autorizadas e as indeferidas, com os pareceres técnicos; o QR Code no canto superior " +
          "direito do documento confirma que ele é autêntico.",
      },
      {
        action: "Abrir o link \"Pesquisar\" da página, que leva ao SIMA (sima.curitiba.pr.gov.br), e pesquisar por ano e mês, como a página explica.",
        consent: "O cidadão escolhe o ano e o mês no site oficial. O assistente não faz a pesquisa nem vê o resultado.",
        types: ["ano e mês da pesquisa, só no site oficial"],
        link: { fixed: "https://sima.curitiba.pr.gov.br/CorteArvore/Pesquisar" },
      },
      openFixed(
        "Para conferir se uma licença, autorização ou parecer do Departamento de Licenciamento e Fiscalização é autêntico, abrir a página \"Veracidade de documentos emitidos\".",
        `${SMMA}veracidade-de-documentos-emitidos/272`,
      ),
    ],
  },
  licenciamento_administrativo: procec({
    id: "licenciamento_administrativo",
    title: "Segunda via de parecer ou licença ambiental, declaração de nada consta e ressarcimento de taxa ambiental (PROCEC)",
    what:
      "Três serviços administrativos da Secretaria Municipal do Meio Ambiente, pedidos no PROCEC, no tema \"Licenciamento " +
      "Ambiental\": a 2ª via de parecer técnico ou de licença ambiental; " +
      "a Declaração de Nada Consta, que informa que não há licenças pendentes, bloqueios sobre o imóvel nem passivo " +
      "ambiental; e o ressarcimento de taxa ambiental recolhida em duplicidade ou que não corresponde ao serviço pedido. " +
      "Segundo os assuntos do PROCEC.",
    carta: [
      ["segunda", "via", "parecer", "tecnico", "licenca", "ambiental"],
      ["declaracao", "nada", "consta"],
      ["ressarcimento", "taxa", "ambiental"],
    ],
    notFor: ["debitos"],
    subjects: [
      [7091, "2ª via de parecer técnico ou de licença ambiental - MALF", "2ª via", "byName"],
      [7090, "Declaração de nada consta - MALF", "Nada consta", "byName"],
      [7118, "Ressarcimento de taxa ambiental", "Ressarcimento", "byName"],
    ],
    documents:
      "nos três, uma justificativa que indique o objetivo ou a solicitação a que o pedido se refere e, de pessoa física, documento de identificação com foto, " +
      "frente e verso (RG, CPF, RNE, CNH ou Carteira de Trabalho); de empresa, inscrição CNPJ e contrato social " +
      "atualizado, com o documento de identificação do representante legal; por terceiros, procuração e documento do " +
      "procurador. Mais: na 2ª via, a indicação da solicitação de que se quer a cópia e cópia do Comprovante da " +
      "Solicitação; no nada consta, cópia da matrícula do imóvel; no ressarcimento, a indicação do número e da " +
      "solicitação cujo valor se quer de volta, cópia do comprovante do recolhimento correto e cópia do comprovante do " +
      "recolhimento a ser ressarcido.",
  }),
  mhnci_colecoes: procec({
    id: "mhnci_colecoes",
    title: "Museu de História Natural do Capão da Imbuia: consultar o material zoológico, pedir carta de aceite e depositar material científico (PROCEC)",
    what:
      "O Museu de História Natural do Capão da Imbuia (MHNCI), da Secretaria Municipal do Meio Ambiente, recebe estudantes " +
      "e pesquisadores para consultar a coleção zoológica e recebe material biológico de fauna, preferencialmente da " +
      "Mata Atlântica, para depósito. Segundo os assuntos do PROCEC: a consulta depende de contato, autorização e " +
      "agendamento com o curador da coleção; a carta de aceite é pedida à parte e emitida pelo Serviço de Curadoria de " +
      "Coleções; e a página pede que a entrega do material seja presencial, nunca por correio, motoboy ou aplicativo.",
    carta: [
      ["mhnci", "consulta", "material", "zoologico"],
      ["mhnci", "carta", "aceite"],
      ["mhnci", "deposito", "material", "cientifico"],
    ],
    subjects: [
      [7417, "Solicitação de consulta ao material zoológico - MHNCI", "Consulta ao acervo"],
      [7415, "Solicitação de carta de aceite - depósito de material biológico - MHNCI", "Carta de aceite"],
      [7416, "Solicitação de depósito de material científico - MHNCI", "Depósito do material"],
    ],
    noDocuments: true,
    documents:
      "o que ela traz são condições. A página pede que a entrega do material seja presencial, por pessoa com vínculo " +
      "formal com a empresa de consultoria ambiental; a carta de aceite tem validade de dois anos; amostras em desacordo com as diretrizes das " +
      "coleções podem ser devolvidas, mesmo depois da entrega; o MHNCI pode pedir documentação complementar; e o " +
      "acesso às coleções deve ser citado nos trabalhos científicos.",
  }),
  pgrcc_rgrcc: {
    title: "PGRCC e RGRCC: plano e relatório de gerenciamento de resíduos da construção civil, pelos formulários da Secretaria do Meio Ambiente",
    what:
      "O Plano de Gerenciamento de Resíduos da Construção Civil (PGRCC) e o Relatório (RGRCC) são formulários da Secretaria " +
      "Municipal do Meio Ambiente. A página \"Protocolo de Licenciamento Ambiental\" lista o PGRCC para a emissão do Alvará " +
      "de Construção na SMU e para demolição de obras e outros casos, e o RGRCC para a emissão do CVCO na SMU e para demolição " +
      "de obras e outros casos. Pelo " +
      "termo de responsabilidade do PGRCC, o relatório é apresentado ao fim da obra, ao obter o Certificado de Vistoria de " +
      "Conclusão de Obras ou a Certidão de Demolição. O CuritibAI não preenche nem envia nada.",
    carta: [["pgrcc", "plano"], ["rgrcc", "relatorio"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and its PGRCC and RGRCC forms and responsibility terms (mid.curitiba.pr.gov.br, 2026/00463670, 00463671, 00463672 and 00463699)",
      MEIO_AMBIENTE_4_AT,
    ),
    note:
      "Guide note (pgrcc_rgrcc): the Carta links are a Serviços Digitais page (PGRCC with the Alvará de Construção) and SIMA " +
      "(the other two); SIMA's robots.txt disallows automated reads and neither was read, so the filing screens, the fee " +
      "and the deadline are not described. Matched by words of the title (PGRCC with plano, RGRCC with relatório); the " +
      "generic PGRCC title and the construction waste carrier registration keep the generated guide. The RGRCC form lists " +
      "only \"Parcial de Obras\" and \"Final de Obras\" as requests; the PGRCC responsibility term ties the report to the " +
      "Certidão de Demolição too, so confirm the case on the Carta page. The forms may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, na seção \"Gerenciamento de Resíduos\", que lista o PGRCC e o RGRCC de cada caso e seus documentos complementares.",
        `${SMMA}protocolo-de-licenciamento-ambiental/2043`,
      ),
      openFixed("Para o PGRCC, baixar o \"Termo de Referência para elaboração do PGRCC\" (documento Word) e conferir o que ele pede.", `${MID}2026/00463670.docx`),
      openFixed("Para o RGRCC, baixar o \"Termo de Referência para elaboração do RGRCC\" (documento Word) e conferir o que ele pede.", `${MID}2026/00463671.docx`),
      {
        action:
          "Explicar ao cidadão, pelos formulários: ambos pedem a identificação do solicitante e do empreendimento (indicação " +
          "fiscal, endereço, título, área e processo construtivo da obra), a do responsável técnico, e a quantidade de " +
          "resíduos, em m³, das classes A, B, C e D. No campo \"Solicitação desejada\", o PGRCC oferece \"Execução de Obras\" e " +
          "\"Execução de Demolição\" e o RGRCC, \"Parcial de Obras\" e \"Final de Obras\". O PGRCC pede ainda o responsável " +
          "técnico pela execução da obra, a anuência " +
          "assinada do proprietário e dos responsáveis técnicos (assinatura reconhecida em cartório ou por certificado " +
          "digital) e o que será reutilizado ou reciclado na própria obra. O RGRCC pede o período da obra, o número do alvará " +
          "de construção da SMU e, se houver, o da licença ambiental, e o número da ART.",
      },
      {
        action:
          "Explicar os termos de responsabilidade, também na página: no PGRCC, o Decreto Municipal 906/2022, a Portaria 280/2020 " +
          "do MMA e o SINIR (cadastro de gerador, transportador e destinação final, MTR com o endereço completo da obra e " +
          "CDF), a segregação dos resíduos e a proibição de descartá-los em áreas não licenciadas, bota-fora, encostas, " +
          "corpos d'água, fundos de vale, APP e lotes vagos; no RGRCC, o MTR nacional online dos resíduos gerados após " +
          "01/01/2021 e o CDF com os respectivos MTRs.",
      },
      {
        action: "Preencher o formulário do caso e assinar o termo, como a página manda. Não peça para ver nem revisar o texto nesta conversa.",
        consent: "O cidadão e os responsáveis técnicos preenchem e assinam os formulários por conta própria. O assistente não pede esses dados.",
        types: ["dados do empreendimento e dos responsáveis técnicos", "assinaturas dos termos, só nos documentos oficiais"],
      },
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o pedido pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  aes_evento_sonoro: {
    title: "Autorização Ambiental para Uso de Equipamento Sonoro em eventos (AES): o que o memorial descritivo e as instruções da Secretaria pedem",
    what:
      "A AES é exigida quando um evento, em área pública ou particular, usa equipamentos sonoros fixos ou móveis. Segundo as " +
      "instruções e o memorial descritivo da AES, da Secretaria Municipal do Meio Ambiente: em imóvel particular é preciso " +
      "antes a Consulta Prévia de Viabilidade (CPV) para Alvará para Eventos; com trio elétrico, carro de som, palco ou " +
      "deslocamento (passeio ciclístico, caminhada, corrida) a solicitação leva um croqui e o percurso; e eventos de grande " +
      "porte precisam da aprovação da CAGE e de alvará pedido à Secretaria Municipal de Urbanismo. O CuritibAI não preenche nem envia nada.",
    carta: [["aes", "equipamento", "sonoro"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and its form \"Memorial Descritivo, Termo de Ciência e Responsabilidade da AES\" (mid.curitiba.pr.gov.br, 2026/00464285)",
      MEIO_AMBIENTE_4_AT,
    ),
    note:
      "Guide note (aes_evento_sonoro): the Carta link is SIMA, whose robots.txt disallows automated reads: nothing of it was " +
      "read, so the request screens, the fee and the deadline are not described. Matched by words of the title (AES, equipamento, " +
      "sonoro); the \"AAE - Evento SEM uso de equipamento sonoro\" title keeps the generated guide. The form may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista a AES e o formulário.",
        `${SMMA}protocolo-de-licenciamento-ambiental/2043`,
      ),
      openFixed("Baixar o \"Memorial Descritivo, Termo de Ciência e Responsabilidade da AES\" (documento Word) e ler as instruções no começo.", `${MID}2026/00464285.docx`),
      {
        action:
          "Explicar ao cidadão, pelas instruções: em área pública, o cadastro do imóvel leva o CEP do local; em imóvel " +
          "particular, é preciso obter antes a liberação da CPV para Alvará para Eventos; com trio elétrico, carro de som, " +
          "palco ou deslocamento, a solicitação leva um croqui com a localização do carro de som ou do palco e dos " +
          "equipamentos e a descrição do percurso (ruas, praças ou parques, e os pontos de início, de paradas e de término).",
      },
      {
        action:
          "Explicar também: nas Praças Rui Barbosa, Santos Andrade e Osório (Boca Maldita) há estabelecimentos de saúde e " +
          "de ensino nas imediações, geradores de zona de silêncio (GZS), e é preciso apresentar a anuência formal do " +
          "representante da entidade; em outros locais ela pode ser pedida depois da análise técnica. Evento de grande porte precisa da aprovação da CAGE e do Alvará de Licença para " +
          "Localização temporária, pedido à Secretaria Municipal de Urbanismo com antecedência mínima de 45 dias.",
      },
      {
        action:
          "Preencher o memorial descritivo: responsável pelo evento e representante legal (promotor), local, título e " +
          "descrição, público máximo simultâneo previsto, equipamentos, datas e horários do evento e da montagem e " +
          "desmontagem; e assinar o termo de responsabilidade. Não peça para ver nem revisar o texto nesta conversa.",
        consent: "O cidadão preenche e assina o formulário por conta própria. O assistente não pede esses dados.",
        types: ["dados do responsável e do promotor do evento", "dados do evento", "assinaturas do termo, só no documento oficial"],
      },
      OPEN_CARTA_ONLINE,
      {
        action:
          "Enviar a solicitação no serviço online e anotar o número do protocolo. Pelo termo, se a AES for deferida, " +
          "valem os horários e os níveis máximos de pressão sonora dela, inclusive na montagem, nos testes e na passagem de som.",
        consent: "Enviar a solicitação à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  pesquisa_unidade_conservacao: {
    title: "Autorização para pesquisa científica ou atividade docente em Unidade de Conservação de Curitiba",
    what:
      "A Carta linka o requerimento da Secretaria Municipal do Meio Ambiente para pesquisa científica ou atividades docentes " +
      "nas Unidades de Conservação de Curitiba (documento com última atualização em 26/11/2021). Segundo ele, o protocolo é " +
      "presencial, no Protocolo Geral da Secretaria, com o requerimento assinado pelo responsável técnico do projeto, o " +
      "projeto de pesquisa detalhado, o currículo resumido dos pesquisadores e o termo de compromisso de entrega do produto " +
      "final à Secretaria. A autorização não dispensa as de IBAMA, ICMBio ou CNPq, quando necessárias.",
    carta: [["pesquisa", "unidade", "conservacao"]],
    fromDocument: meioAmbiente(
      "the requerimento the Carta links (mid.curitiba.pr.gov.br, 2023/00376954, last updated 26/11/2021 per the document) and the Secretaria Municipal do Meio Ambiente page \"Contatos\"",
      MEIO_AMBIENTE_4_AT,
    ),
    note:
      "Guide note (pesquisa_unidade_conservacao): the document is dated 26/11/2021 and says the filing is in person at the " +
      "Protocolo Geral of the Secretaria; the Carta text of the service was not read, so confirm the channel on the Carta page. " +
      "Address, hours and phone are from the Secretaria's Contatos page (sector \"Protocolo\"; the page does not say it is the Protocolo Geral of the document). Not given: a fee or a deadline. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir o requerimento e as orientações que a Carta linka (documento Word) e ler os documentos necessários.", `${MID}2023/00376954.docx`),
      {
        action:
          "Explicar ao cidadão, pelo documento: o requerimento vai assinado pelo responsável técnico; o projeto de pesquisa " +
          "traz objetivos, metodologia, resultados esperados e duração provável (cronograma das coletas); vão o currículo resumido " +
          "dos pesquisadores e o termo de compromisso de entrega do produto final, assinado. A assinatura pode ser por " +
          "certificado digital ou, no protocolo presencial, compatível com o documento de identidade, sem firma reconhecida " +
          "(Lei Federal 13.726/2018, como o documento cita). Arquivos digitais devem estar em PDF/A pesquisável e legível.",
      },
      {
        action:
          "Preencher o requerimento (solicitante, unidade de conservação, nível do trabalho, instituição de ensino, " +
          "financiador, título, duração da coleta, material a coletar e ferramentas, e se é pesquisa científica, atividade docente ou as duas) e assinar. Não peça para ver nem revisar o texto nesta conversa.",
        consent: "O cidadão preenche e assina o requerimento por conta própria. O assistente não pede esses dados.",
        types: ["dados do pesquisador e do projeto", "assinatura do requerimento e do termo, só nos documentos oficiais"],
      },
      openFixed(
        "Conferir na página \"Contatos\" da Secretaria o endereço (Avenida Manoel Ribas, 2727, Mercês), o horário (das 8h às 12h e das 14h às 18h, de segunda a sexta) e o telefone do setor Protocolo (3350-8033).",
        `${SMMA}contatos/380`,
      ),
      {
        action:
          "Protocolar os documentos pessoalmente no Protocolo da Secretaria. Segundo o documento, depois da análise prévia o " +
          "analista pode pedir documentos complementares, vistoria no local e adequações. Não prometa prazo nem resultado.",
        consent: "O cidadão entrega os documentos por conta própria, no balcão. O assistente não protocola nada.",
      },
    ],
  },
  ara_estudos_ambientais: {
    title: "ARA: investigação de áreas contaminadas por combustíveis e laudo hidrogeológico, pelos documentos da Secretaria do Meio Ambiente",
    what:
      "Na página \"Protocolo de Licenciamento Ambiental\", a Secretaria Municipal do Meio Ambiente lista, em \"Licença e Análise de " +
      "Risco Ambiental\", a ARA para investigação e diagnóstico de área contaminada, para investigação detalhada de passivo " +
      "ambiental com risco à saúde e plano de remediação, e para estudo hidrogeológico e laudo geológico. Os documentos da " +
      "página são: o termo de referência da investigação e do diagnóstico de contaminação por combustíveis em empreendimentos " +
      "com tanques subterrâneos (SASC), as diretrizes mínimas do laudo geológico/hidrogeológico (última atualização em 26/11/2021) e a " +
      "declaração de responsabilidade técnica pelo estudo, plano ou relatório. Os estudos são feitos por profissional " +
      "habilitado, com ART. O CuritibAI não preenche nem envia nada.",
    carta: [
      ["ara", "investigacao", "diagnostico"],
      ["ara", "investigacao", "detalhada"],
      ["ara", "estudo", "hidrogeologico", "laudo", "geologico"],
    ],
    needs: { words: ["investigacao"], bare: [["relatorio", "estudo", "plano", "ambiental", "ara", "estudo", "hidrogeologico", "laudo", "geologico"]] },
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and three documents it lists (mid.curitiba.pr.gov.br, 2020/00302953, 2021/00329710 and 2026/00465136)",
      MEIO_AMBIENTE_5_AT,
    ),
    note:
      "Guide note (ara_estudos_ambientais): the Carta links are SIMA, whose robots.txt disallows automated reads: nothing of it " +
      "was read, so the request screens, the fee and the deadline are not described. The term of reference is for fuel " +
      "(hydrocarbon) contamination; the page offers no document for other contaminants. For the investigação detalhada the term " +
      "gives the report contents and aim but its step-by-step stops at the preliminary and confirmatory stages, and it points to " +
      "Annex VII of Resolução SEDEST 003/2020 and ABNT NBR 15515-3 (not read); the health risk assessment and the remediation plan " +
      "are not described, so title 1244 is the weakest tie of this guide. Matched by words of the title; the " +
      "semestral monitoring report and the monitoring-well plugging plan, which the page lists but no document read describes, " +
      "and \"Análise de ... Estudo Hidrogeológico-Laudo Geológico\", which the page does not list, keep the generated guide. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista as ARA e os documentos complementares.",
        PROTOCOLO_AMBIENTAL,
      ),
      openFixed("Abrir o termo de referência da Secretaria para a investigação e o diagnóstico ambiental de áreas contaminadas por combustíveis (PDF).", `${MID}2020/00302953.pdf`),
      {
        action:
          "Explicar ao cidadão, pelo termo: vale para empreendimentos que recebem, armazenam, revendem ou distribuem combustíveis " +
          "derivados de hidrocarbonetos, e atende as Resoluções CONAMA 273/2000 e 420/2009. Começa pela avaliação preliminar " +
          "(histórico, entorno de até 200 m, caracterização do empreendimento e modelo conceitual inicial) e segue para a " +
          "investigação confirmatória: malha de vapores, sondagens e amostras de solo e de água subterrânea (BTEX, HPA e TPH) em " +
          "laboratório com ABNT NBR ISO/IEC 17025 e cadastro no Instituto Água e Terra, com número mínimo de amostras por área e " +
          "por número de tanques: relatório que não o alcance não é aceito. O relatório leva ART e a declaração de responsabilidade.",
      },
      {
        action:
          "Explicar também, pelo termo: o roteiro dele é o da avaliação preliminar e o da investigação confirmatória. Se algum " +
          "composto passa do valor de referência ou de intervenção, a área é considerada contaminada e a investigação detalhada é " +
          "obrigatória, pelo Anexo VII da Resolução SEDEST 003/2020 e pela ABNT NBR 15515-3, que este guia não leu. O termo diz " +
          "que o relatório de diagnóstico leva histórico, sondagens, mapa potenciométrico e laudos e que o objetivo inclui delimitar " +
          "a contaminação e justificar a remediação; avaliação de risco à saúde e plano de remediação não são descritos. Produto em " +
          "fase livre ou residual basta para declarar a área contaminada; com fase livre, o responsável legal comunica o órgão " +
          "ambiental por ofício em até 10 dias corridos e, depois da comunicação, tem até 90 dias corridos para apresentar a " +
          "delimitação da pluma, o projeto executivo e o cronograma e implantar o sistema de extração do produto.",
      },
      openFixed(
        "Para o estudo hidrogeológico e o laudo geológico, abrir as diretrizes mínimas da Secretaria (PDF) e explicar: valem para " +
        "empreendimentos com subsolo ou escavação e para imóveis com nascentes, cursos d'água ou surgências; o laudo vem de " +
        "profissional habilitado, com ART, e descreve a ocupação do terreno e a geologia, a geotecnia (com boletins de sondagem) " +
        "e a hidrogeologia (mapa potenciométrico, poços num raio de 500 m), e conclui sobre a contaminação do lençol freático, a " +
        "surgência de água e a viabilidade do empreendimento. É um dos documentos do relatório de Análise de Risco Ambiental.",
        `${MID}2021/00329710.pdf`,
      ),
      {
        action:
          "Baixar a declaração de responsabilidade técnica pelo estudo, plano ou relatório da ARA (documento Word), preencher e " +
          "assinar: o responsável legal da empresa e o responsável técnico assinam com certificado digital, declarando que as " +
          "informações são verdadeiras. Não peça para ver nem revisar o texto nesta conversa.",
        consent: "O responsável legal e o responsável técnico preenchem e assinam a declaração por conta própria. O assistente não pede esses dados.",
        types: ["dados da empresa e do responsável técnico", "assinatura digital da declaração, só no documento oficial"],
        link: { fixed: `${MID}2026/00465136.docx` },
      },
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o estudo e a declaração pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  aat_movimentacao_solo: {
    title: "AAT: autorização ambiental para aterro, escavação e terraplenagem, pelo termo de responsabilidade da Secretaria do Meio Ambiente",
    what:
      "A página \"Protocolo de Licenciamento Ambiental\" da Secretaria Municipal do Meio Ambiente lista a AAT, autorização para " +
      "execução de aterro, escavação e terraplanagem, em \"Licença e Análise Ambiental de Áreas Verdes\", e oferece nesse grupo o " +
      "\"Termo de Responsabilidade quanto à execução de corte, aterro e movimentação de solo\". Nele o proprietário e o " +
      "responsável técnico assumem o projeto e a execução da obra, a destinação do solo a áreas licenciadas e a proibição de " +
      "dispor resíduos da construção civil em áreas não licenciadas. O CuritibAI não preenche nem envia nada.",
    carta: [["aat", "movimentacao", "solo"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and its form \"Termo de Responsabilidade quanto à execução de corte, aterro e movimentação de solo\" (mid.curitiba.pr.gov.br, 2026/00463677)",
      MEIO_AMBIENTE_5_AT,
    ),
    note:
      "Guide note (aat_movimentacao_solo): the Carta link is SIMA, whose robots.txt disallows automated reads: nothing of it was " +
      "read, so the request screens, the fee and the deadline are not described. The page puts the term in the same group as " +
      "the AAT but does not say it is only for the AAT, and the group's other documents (image-only PDFs) are not described here. " +
      "Matched by words of the title (AAT, movimentação, solo). The form may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista a AAT e o termo.",
        PROTOCOLO_AMBIENTAL,
      ),
      openFixed("Baixar o \"Termo de Responsabilidade quanto à execução de corte, aterro e movimentação de solo\" (documento Word) e ler o texto.", `${MID}2026/00463677.docx`),
      {
        action:
          "Explicar ao cidadão, pelo termo: o proprietário e o responsável técnico respondem pela elaboração do projeto e pela " +
          "execução da obra, inclusive a estabilidade e os aspectos estruturais do aterro ou corte de solo solicitado, e pela " +
          "correta destinação do solo a áreas licenciadas. É vedado dispor resíduos da construção civil em áreas não licenciadas, " +
          "aterros domiciliares, bota-fora, encostas, corpos d'água, lotes vazios e áreas protegidas por lei; os de classe A seguem " +
          "a Resolução CONAMA 307/2002. Informação omitida ou falsa pode gerar ação judicial e penalidades.",
      },
      {
        action: "Preencher o termo (proprietário e responsável técnico, com CPF) e assinar. Não peça para ver nem revisar o texto nesta conversa.",
        consent: "O proprietário e o responsável técnico preenchem e assinam o termo por conta própria. O assistente não pede esses dados.",
        types: ["nome e CPF do proprietário e do responsável técnico", "assinaturas do termo, só no documento oficial"],
      },
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o pedido pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  cvc_restricoes_ambientais: {
    title: "CVC: certificado de restrições ambientais para a conclusão de obra, pelo termo de responsabilidade da Secretaria do Meio Ambiente",
    what:
      "A página \"Protocolo de Licenciamento Ambiental\" da Secretaria Municipal do Meio Ambiente lista o CVC, certificado quanto às " +
      "restrições ambientais (laudo da Secretaria) para o CVCO da Secretaria de Urbanismo, e oferece o \"Termo de Responsabilidade " +
      "de atendimento de condicionante ambiental para obtenção do CVC\". Nele o proprietário e o responsável técnico pela execução " +
      "declaram a obra concluída, em parte ou toda, conforme o projeto do Alvará de Construção e as condicionantes da AEO ou da LI " +
      "(o título do documento diz \"atendimento das condicionantes da AEO/LI\"). " +
      "O CuritibAI não preenche nem envia nada.",
    carta: [["certificado", "conclusao", "obra", "cvc", "integrado"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and its form \"Termo de Responsabilidade de atendimento de condicionante ambiental para obtenção do CVC\" (mid.curitiba.pr.gov.br, 2026/00463678)",
      MEIO_AMBIENTE_5_AT,
    ),
    note:
      "Guide note (cvc_restricoes_ambientais): the Carta link is a Serviços Digitais page whose robots.txt disallows automated " +
      "reads, so the request screens, the fee and the deadline are not described. The page also lists a CVC that does not " +
      "depend on the CVCO (SIMA), which is not in the Carta copy; the page does not say which of the two the term serves. " +
      "Matched by words of the title (certificado, conclusão, obra, CVC, integrado). The form may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista o CVC e o termo.",
        PROTOCOLO_AMBIENTAL,
      ),
      openFixed("Baixar o \"Termo de Responsabilidade de atendimento de condicionante ambiental para obtenção do CVC\" (documento Word) e ler o texto.", `${MID}2026/00463678.docx`),
      {
        action:
          "Explicar ao cidadão, pelo termo: o proprietário e o responsável técnico declaram a obra concluída, parcial ou total, " +
          "conforme o Alvará de Construção e as condicionantes da AEO ou da LI; que os recursos ambientais a preservar (bosques, " +
          "árvores, nascentes, banhados, córregos) e as árvores do imóvel e da via pública na testada foram protegidos, sem " +
          "intervenções não autorizadas; que a compensação ambiental da Lei Municipal 9806/2000 (artigos 21 e 19), pela área " +
          "construída e pela supressão de vegetação, se houver, foi feita por plantio ou doação de mudas, como a licença fixou; que " +
          "a vegetação será mantida, sem roçada em sub-bosque nem intervenção em APP; que toda escavação, nivelamento ou aterro foi " +
          "licenciado e os resíduos tiveram destino correto; e que as instalações hidrossanitárias destinam bem os efluentes.",
      },
      {
        action: "Preencher o termo (número do Alvará de Construção e da AEO ou da LI, obra parcial ou total) e assinar. Não peça para ver nem revisar o texto nesta conversa.",
        consent: "O proprietário e o responsável técnico preenchem e assinam o termo por conta própria. O assistente não pede esses dados.",
        types: ["números do alvará e da licença", "nomes do proprietário e do responsável técnico", "assinaturas do termo, só no documento oficial"],
      },
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o pedido pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  pra_plano_recuperacao: {
    title: "PRA: plano de recuperação ambiental e plano de enriquecimento florestal, pelas orientações da Secretaria do Meio Ambiente",
    what:
      "A página \"Protocolo de Licenciamento Ambiental\" da Secretaria Municipal do Meio Ambiente lista a PRA, autorização para " +
      "execução de plano de recuperação ambiental, em \"Licença e Análise Ambiental de Áreas Verdes\", e oferece nesse grupo as " +
      "\"Orientações para Elaboração e Execução do Plano de Recuperação Ambiental\" (última atualização em 06/02/2023) e as " +
      "\"Orientações para Plano de Enriquecimento Florestal para Pequenas Áreas\". Elas dizem o que o plano precisa trazer: " +
      "a área do dano, o dano, as ações de reparo e o cronograma, ou, no enriquecimento, espécies nativas, mudas e plantio. O CuritibAI não preenche nem envia nada.",
    carta: [["pra", "plano", "recuperacao", "ambiental"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and two documents it lists (mid.curitiba.pr.gov.br, 2023/00376883 and 2023/00376882)",
      MEIO_AMBIENTE_6_AT,
    ),
    note:
      "Guide note (pra_plano_recuperacao): the Carta link is SIMA, whose robots.txt disallows automated reads: nothing of it was " +
      "read, so the request screens, the fee, the deadline and how the plan is filed are not described. The page does not say which " +
      "of the two documents serves which request; the Carta title names both (\"Áreas Degradadas e Enriquecimento Florestal\"), so the " +
      "guide gives both. The first document sends contamination by fuel tanks (SASC) to a specific rule, not read. Matched by " +
      "words of the title (PRA, plano, recuperação, ambiental); the ARA \"Plano Ambiental\" titles are not matched. The documents may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista a PRA e os documentos complementares.",
        PROTOCOLO_AMBIENTAL,
      ),
      openFixed("Abrir as orientações da Secretaria para o plano de recuperação ambiental (PDF).", `${MID}2023/00376883.pdf`),
      {
        action:
          "Explicar ao cidadão, pelas orientações: todo dano ambiental precisa ter a recuperação assegurada, e o plano é " +
          "apresentado em formato A4, com registros fotográficos. Ele traz a caracterização da área de influência do dano " +
          "(delimitação por microbacia e sub-bacia e planta planialtimétrica com bosques, árvores isoladas, rios, nascentes, " +
          "banhados, APP, edificações e depósitos); a descrição do dano, com levantamentos como inventário florestal e análises " +
          "de água e de solo; a ação reparadora, por vegetação (local em planta, espécies, quantidade, plantio com espaçamento " +
          "não alinhado, tutoramento, rega, replantio), solo, recursos hídricos e atmosfera; e o cronograma com contagem " +
          "progressiva a partir do início. Contaminação por tanques subterrâneos de combustível segue norma específica.",
      },
      openFixed("Para o enriquecimento florestal, abrir as orientações da Secretaria para pequenas áreas (PDF).", `${MID}2023/00376882.pdf`),
      {
        action:
          "Explicar também, pelas orientações do enriquecimento: o plano introduz espécies nativas da Floresta com Araucárias em " +
          "área que já tem vegetação nativa de baixa diversidade ou com falhas. Traz croqui com as restrições ambientais e a " +
          "área do plano, ao menos 5 espécies nativas com nome popular e científico, uma muda a cada 6,0 m² com 1,8 m de altura " +
          "entre o colo e a primeira bifurcação, tamanho da cova, substrato, tutoramento e tratos culturais. Leva assinatura do " +
          "responsável técnico e do proprietário, iguais às do documento de identidade, e ART. Acompanham: documento do " +
          "solicitante (RG e CPF, ou contrato social e documento do dirigente, ou procuração registrada em cartório), registro de " +
          "imóveis com validade de cento e oitenta dias e a ART. A Secretaria pode pedir mais documentos.",
      },
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o plano e os documentos pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  lic_obras_servicos_publicos: {
    title: "Licenciamento ambiental de obras ou serviços públicos (LP, LI, LO e RLO): documentos complementares da Secretaria do Meio Ambiente",
    what:
      "A página \"Protocolo de Licenciamento Ambiental\" da Secretaria Municipal do Meio Ambiente lista esse licenciamento " +
      "(licenças prévia, de instalação e de operação e a renovação da LO, pelo SIMA Online) e oferece o documento \"Documentos " +
      "complementares para licenciamento ambiental de obras/serviços públicos e critérios para apresentação de plantas, projetos e " +
      "levantamentos\" (6 páginas, sem data de atualização). Ele diz o que anexar a cada licença quando o caso se aplica. O " +
      "próprio documento se diz complementar, e a página da Carta e o SIMA Online não foram lidos: o pedido completo não está " +
      "descrito aqui. O CuritibAI não preenche nem envia nada.",
    carta: [["licenciamento", "obras", "servicos", "publicos"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and the document it lists for public works (mid.curitiba.pr.gov.br, 2026/00463705)",
      MEIO_AMBIENTE_7_AT,
    ),
    note:
      "Guide note (lic_obras_servicos_publicos): the Carta link is SIMA, whose robots.txt disallows automated reads: nothing of it was " +
      "read, so the request screens, whatever else the request asks, the fee and the deadline are not described. The document is an " +
      "image-only PDF, read by eye, whose title calls the documents complementary; the page lists the title with this Carta id and the " +
      "document under the same name. Matched by words of the title (licenciamento, obras, serviços, públicos); the AAE title " +
      "\"Canteiro de obras públicas\" and the AEO titles are not matched. The document may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista esse licenciamento e os documentos complementares.",
        PROTOCOLO_AMBIENTAL,
      ),
      openFixed("Abrir os documentos complementares da Secretaria para obras e serviços públicos (PDF).", `${MID}2026/00463705.pdf`),
      {
        action:
          "Explicar ao cidadão, pelo documento, o que se anexa à Licença Prévia (LP), quando o caso se aplica: matrícula ou " +
          "transcrição do imóvel do Cartório de Registro de Imóveis, de no máximo 90 (noventa) dias; Carta de Viabilidade da " +
          "SANEPAR quando há edificação (sem rede de esgoto, projeto do tratamento de efluentes com ART quitada); cadastro de uso " +
          "de água ou publicação da outorga quando há uso de água ou intervenção em recurso hídrico; anuência de outro município e " +
          "de órgãos externos à Secretaria (como IPPUC, SMOP e DNIT); portaria específica para tanques subterrâneos de compostos " +
          "químicos (SASC); e, havendo supressão de bosque nativo relevante da Mata Atlântica, o parecer favorável da APO, o " +
          "inventário florístico, o memorial, o histórico por aerofotos, mapas, a certidão negativa de débitos ambientais, o " +
          "relatório fotográfico e o cronograma, entre outros itens.",
      },
      {
        action:
          "Explicar, pelo documento, a Licença de Instalação (LI): em obras de infraestrutura urbana, projetos detalhados " +
          "(geométrico, paisagismo, calçadas e obras de arte especial, pavimentação, drenagem e sinalização) com ART quitada e visto " +
          "dos órgãos competentes, relatório e proposta aprovados pela SETRAN sobre os caminhões da obra, relatório da SMOP sobre a " +
          "pavimentação antes da obra, plano de ataque e planos e programas ambientais; decreto municipal quando há " +
          "desapropriação; em edificações, o protocolo do plano de gerenciamento de resíduos da construção civil se a área " +
          "construída for de 600,0 m² ou mais; projeto de aterro, corte e terraplenagem com termo de responsabilidade quando há " +
          "movimentação de solo; e itens para poços de monitoramento, caixas separadoras de água e óleo, tanques e árvores " +
          "isoladas atingidas, e o parecer do Conselho Municipal do Urbanismo, se couber.",
      },
      {
        action:
          "Explicar, pelo documento, a Licença de Operação (LO) e a renovação (RLO). LO: termos de recebimento das obras de " +
          "infraestrutura urbana e da sinalização; em edificações, se a área construída for de 600,0 m² ou mais, o protocolo ou parecer de aprovação do " +
          "relatório de gerenciamento de resíduos (a LO só sai com o parecer), a carta de anuência ou o certificado de vistoria da " +
          "SANEPAR quando o imóvel é atendido pela rede de esgoto e, sem rede, a foto da estação de tratamento de efluentes ou o " +
          "parecer do sistema alternativo; relatórios de poços, caixas separadoras e tanques. RLO: " +
          "comprovante da outorga ou do cadastro de uso de água; laudos do automonitoramento semestral dos poços e das caixas " +
          "separadoras, com certificado de cadastramento do laboratório no IAT; comprovantes do destino dos resíduos das caixas; e, " +
          "nos tanques subterrâneos, o ensaio de estanqueidade e o relatório técnico de vistoria.",
      },
      { action: `Explicar, pelo mesmo documento: ${PLANTAS_AMBIENTAIS}` },
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o pedido e os documentos pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  lic_empreendimento_bosque: {
    title: "Licenciamento ambiental de empreendimento imobiliário com supressão de bosque nativo: documentos adicionais da Secretaria do Meio Ambiente",
    what:
      "A página \"Protocolo de Licenciamento Ambiental\" da Secretaria Municipal do Meio Ambiente lista o licenciamento de " +
      "empreendimento imobiliário com supressão de vegetação nativa (bosque) e oferece os \"Documentos adicionais para projetos com " +
      "previsão de supressão (corte) de vegetação nos estágios secundários avançado e médio de regeneração do bioma Mata Atlântica " +
      "- Bosque Nativo Relevante\" (2 páginas, sem data de atualização), que se anexam para a análise do licenciamento. A página da " +
      "Carta e o SIMA Online não foram lidos: o pedido completo não está descrito aqui. O CuritibAI não preenche nem envia nada.",
    carta: [["empreendimentos", "imobiliarios", "supressao", "vegetacao", "nativa"]],
    fromDocument: meioAmbiente(
      "the Secretaria Municipal do Meio Ambiente page \"Protocolo de Licenciamento Ambiental\" and the document it lists for the suppression of native forest (mid.curitiba.pr.gov.br, 2026/00463682)",
      MEIO_AMBIENTE_7_AT,
    ),
    note:
      "Guide note (lic_empreendimento_bosque): the Carta link is SIMA, whose robots.txt disallows automated reads: nothing of it was " +
      "read, so the request screens, whatever else the request asks, the fee and the deadline are not described. The document is an " +
      "image-only PDF, read by eye, whose title calls the documents additional and which says they are attached to the licensing analysis; the page lists the title with " +
      "this Carta id and the document in the same group. Matched by the words of the title (empreendimentos, imobiliários, supressão, " +
      "vegetação, nativa); the APO title (\"Análise Preliminar de Ocupação\") is not matched. The model declaration of the last " +
      "document step is the one the page lists; the document only says \"modelo da SMMA\". The documents may change: follow the page. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Protocolo de Licenciamento Ambiental\" da Secretaria do Meio Ambiente, que lista esse licenciamento e os documentos adicionais.",
        PROTOCOLO_AMBIENTAL,
      ),
      openFixed("Abrir os documentos adicionais da Secretaria para projetos com supressão de bosque nativo (PDF).", `${MID}2026/00463682.pdf`),
      {
        action:
          "Explicar ao cidadão, pelo documento, o que se anexa: o parecer favorável da Análise Preliminar de Ocupação (APO, outro " +
          "serviço da Carta); o inventário florístico por amostragem de toda a vegetação nativa da Mata Atlântica do imóvel, com ART " +
          "quitada, conforme o Anexo II da Portaria nº 104/2024 do IAT; o memorial descritivo com ART, ligado ao levantamento " +
          "planialtimétrico com o perímetro georreferenciado (SIRGAS 2000, UTM zona 21 ou 22, ou coordenadas geográficas); o " +
          "histórico por aerofotos; o mapa digital da área de supressão com as APP e restrições da Lei Federal nº 12.651/2012 (PDF); " +
          "o mapa de delimitação do imóvel com as coordenadas dos vértices, em KMZ e SHP, com precisão de 8 cm; a certidão negativa " +
          "de débitos ambientais municipal, estadual e federal; o estudo de fauna, quando couber; o relatório fotográfico; o laudo " +
          "geológico-geotécnico, se houver área úmida, ou a declaração de inexistência de atingimento por área úmida; e o cronograma.",
      },
      { action: `Explicar, pelo mesmo documento: ${PLANTAS_AMBIENTAIS}` },
      openFixed(
        "Abrir o modelo da Secretaria da declaração de inexistência de atingimento por área úmida, que a página lista (Word).",
        `${MID}2026/00463680.docx`,
      ),
      OPEN_CARTA_ONLINE,
      {
        action: "Enviar o pedido e os documentos pelo canal que a página da Carta indicar e anotar o número do protocolo.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
    ],
  },
  alerta_autuacao_pj: {
    title: "Alerta de Autuação para empresa: pedir ao Detran-PR o aviso por e-mail dos autos de trânsito dos veículos da pessoa jurídica",
    what:
      "Segundo a página do Detran-PR, o Serviço Alerta de Autuação envia mensagens eletrônicas ao e-mail cadastrado " +
      "sempre que é liberado um novo auto de infração de trânsito, emitido pelo Detran-PR ou por órgão de trânsito " +
      "permissionário que use o sistema GIT, de veículo registrado em nome da pessoa jurídica que aderiu. Só a pessoa " +
      "jurídica proprietária do veículo pode pedir; o serviço é gratuito e a análise do pedido leva até 30 dias. O aviso " +
      "é informativo e não substitui as notificações previstas na legislação de trânsito.",
    carta: [["alerta", "autuacao"]],
    fromDocument: transito("the Detran-PR page \"Solicitar Adesão ao Serviço Alerta de Autuação\""),
    note:
      "Guide note (alerta_autuacao_pj): the page names the Detran-PR and permissionary traffic bodies that use the GIT " +
      "system as issuers and does not name the Prefeitura de Curitiba, so never promise that the city's fines are " +
      "covered. The screens after \"Solicitar\" and the login were not opened here, so the fill-in and send steps are " +
      "generic. The page shows two neighbourhoods for the Detran address: no address is given. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página do Detran-PR \"Solicitar Adesão ao Serviço Alerta de Autuação\".",
        "https://www.detran.pr.gov.br/servicos/Infracoes/Adesoes-e-convenios/Solicitar-Adesao-ao-Servico-Alerta-de-Autuacao-lqNJ9nox",
      ),
      {
        action:
          "Explicar ao cidadão, pela página: o serviço é só para veículos registrados em nome de pessoa jurídica e só a " +
          "pessoa jurídica proprietária pode pedir; é gratuito; é informativo, ajuda a controlar os prazos de " +
          "identificação de condutor e de defesa e não substitui as notificações previstas na legislação de trânsito. " +
          "A página cita os autos do Detran-PR e de órgãos de trânsito permissionários que usam o sistema GIT; ela não " +
          "cita a Prefeitura de Curitiba pelo nome.",
      },
      {
        action:
          "Reunir os documentos que a página pede: documento constitutivo da pessoa jurídica (CNPJ, contrato social ou " +
          "estatuto atualizado), documento de identificação do representante legal, declaração de ciência para o Termo " +
          "de Adesão e, quando for o caso, procuração.",
      },
      {
        action:
          "Clicar em \"Solicitar\" e seguir o passo a passo da página. O requerimento é um formulário eletrônico " +
          "gerado depois de entrar, como pessoa física, na Central de Segurança do Estado do Paraná.",
        consent:
          "O cidadão entra na Central de Segurança do Estado do Paraná e digita ali o login. O assistente não digita a senha.",
        types: ["login e senha da Central de Segurança do Estado do Paraná"],
      },
      {
        action: "Preencher o requerimento e juntar os documentos como o passo a passo do site indicar.",
        consent: "O cidadão preenche o requerimento e junta os documentos no site oficial. Nada é enviado nesta etapa.",
        types: ["dados do requerimento da empresa", "documentos da empresa, só no site oficial"],
      },
      {
        action: "Enviar o pedido e anotar o comprovante que o site mostrar.",
        consent: "Enviar o pedido ao Detran-PR. Só se o cidadão confirmar; ele anota o comprovante que o site mostrar.",
      },
      {
        action:
          "Dizer ao cidadão, pela página: depois da solicitação, o prazo de análise é de até 30 dias. Dúvidas: central de " +
          `atendimento do Detran-PR, telefone ${DETRAN_CENTRAL}. ${NO_MESSAGE}`,
      },
    ],
  },
  extrato_debitos_veiculo: {
    title: "Extrato de débitos do veículo: consulta no site do Detran-PR pelo Renavam",
    what:
      "A Carta de Serviços descreve o serviço como consultar e emitir o extrato de débitos relacionados ao veículo. O " +
      "link da Carta leva à página \"Consulta Consolidada do Veículo\" do Detran-PR, que abre sem login e pede o " +
      "Renavam do veículo e o texto de uma imagem de controle; o botão \"Pesquisar\" faz a consulta. A página também " +
      "tem o botão \"Autenticar - Pesquisa Completa\". O CuritibAI não vê o resultado.",
    carta: [["extrato", "debitos", "multa", "veiculo"]],
    fromDocument: transito("the Detran-PR page \"Consulta Consolidada do Veículo\" (the extrato form) and the Carta text of the service"),
    note:
      "Guide note (extrato_debitos_veiculo): the Carta link is http://www.detran.pr.gov.br/servico/extratodebito; the " +
      "guide links the same address in https, which the Detran-PR redirects to its extrato site " +
      "(www.extratodebito.detran.pr.gov.br, a host the link allowlist does not hold, so it is not linked). Nothing was " +
      "typed or sent: the result screen and the \"Pesquisa Completa\" button were not opened, so what the extrato shows is " +
      "not described. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir a página \"Consulta Consolidada do Veículo\" do Detran-PR.", "https://www.detran.pr.gov.br/servico/extratodebito"),
      {
        action:
          "Digitar no site o Renavam do veículo e o texto da imagem de controle, e clicar em \"Pesquisar\".",
        consent:
          "O cidadão digita no site oficial o Renavam e o texto da imagem de controle. O assistente não digita nem recebe " +
          "esses dados.",
        types: ["Renavam do veículo, só no site oficial", "texto da imagem de controle"],
      },
      {
        action:
          "Ler o resultado na tela do site. A página tem também o botão \"Autenticar - Pesquisa Completa\"; o que ele " +
          "acrescenta não foi visto aqui, então o cidadão confere no site.",
      },
    ],
  },
  pontuacao_cnh: {
    title: "Pontuação da CNH: consultar no site do Detran-PR com a conta da Central de Segurança",
    what:
      "A Carta de Serviços descreve o serviço como consultar a pontuação registrada na CNH. O link da Carta leva ao " +
      "serviço do Detran-PR, que pede o login da Central de Segurança do Estado do Paraná (não o e-Cidadão da " +
      "Prefeitura). O CuritibAI não vê a pontuação.",
    carta: [["consulta", "pontuacao", "carteira", "nacional", "motorista"]],
    fromDocument: transito("the title of the login screen the Detran-PR link opens (Central de Segurança) and the Carta text of the service"),
    note:
      "Guide note (pontuacao_cnh): the Carta link is http://www.detran.pr.gov.br/servicos/consultar-a-pontuacao-da-cnh/; " +
      "the guide links the same address in https, which opens the Central de Segurança login screen. The screens after " +
      "the login were not seen here, so what the service shows is not described. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir o serviço de consulta da pontuação da CNH do Detran-PR.", "https://www.detran.pr.gov.br/servicos/consultar-a-pontuacao-da-cnh/"),
      {
        action:
          "Entrar na Central de Segurança do Estado do Paraná, que o link abre. Não é o login e-Cidadão da Prefeitura.",
        consent:
          "O cidadão entra na Central de Segurança do Estado do Paraná e digita ali o login que ela pedir. O assistente " +
          "não digita a senha.",
        types: ["login e senha da Central de Segurança do Estado do Paraná"],
      },
      {
        action: "Depois de entrar, consultar a pontuação na tela do site. Esta leitura parou na tela de login: o que aparece depois não foi visto.",
      },
    ],
  },
  alerta_guia_amarela: procec({
    id: "alerta_guia_amarela",
    title: "Alertas na Guia Amarela (consulta informativa do lote): pedido de informações ao IPPUC pelo PROCEC",
    what:
      "Segundo o assunto do PROCEC (IPPUC, tema Sistema Viário), o alerta na consulta informativa de lotes (Guia " +
      "Amarela) traz informações sobre o Sistema Viário, Transporte, Ciclomobilidade, Planejamento Viário, Patrimônio " +
      "Histórico, Uso do Solo e Calçadas, pertinentes ao lote. A Carta diz que é possível obter informações sobre os " +
      "alertas e bloqueios que constam na Guia Amarela, decorrentes de estudos e projetos.",
    carta: [["alertas", "bloqueios", "consulta", "informativa", "lote"]],
    subjects: [[7599, "Alertas na consulta informativa de lotes/Guia Amarela", ""]],
    documents:
      "a Consulta informativa de lotes / Guia Amarela do lote a analisar; documentos do pedido que possam esclarecer o " +
      "assunto, se houver (levantamento topográfico, projetos, estudos, pareceres etc.); a matrícula do imóvel, com o " +
      "nome do requerente; a procuração do proprietário autorizando a busca de informações.",
  }),
  via_local_projeto: procec({
    id: "via_local_projeto",
    title: "Projeto de via local (geométrico e calçamento): aprovação no IPPUC pelo PROCEC",
    what:
      "Segundo o assunto do PROCEC (IPPUC, tema Sistema Viário): em lotes onde há a obrigatoriedade de implantação " +
      "de via local, consoante a Lei Municipal 15.511/2019, é necessária a aprovação do Projeto Geométrico e do " +
      "Projeto de paisagismo/calçamento no IPPUC. Os dois devem seguir as diretrizes e os modelos que a página linka (modelos para " +
      "vias externas dos eixos estruturais e para a Av. Comendador Franco), que variam com a via, a posição do lote em " +
      "relação à quadra e a extensão da testada do lote. " + VIARIO_OBSERVACOES,
    carta: [["projeto", "via", "local"]],
    subjects: [[7579, "Projeto de via local (geométrico e calçamento)", ""]],
    documents: VIARIO_PROJETOS,
    noDocuments: true,
  }),
  arruamento_projeto: procec({
    id: "arruamento_projeto",
    title: "Projeto de arruamento (geométrico e calçamento): aprovação no IPPUC pelo PROCEC",
    what:
      "Segundo o assunto do PROCEC (IPPUC, tema Sistema Viário): quando pareceres ou alvarás exigem a implantação de " +
      "arruamento ou a aprovação de projetos viários, é necessária a aprovação do Projeto Geométrico e do Projeto de " +
      "paisagismo/calçamento, que seguem as diretrizes que a página linka. " + VIARIO_OBSERVACOES,
    carta: [["protocolar", "projeto", "arruamento"]],
    subjects: [[7583, "Projeto de arruamento (geométrico e calçamento)", ""]],
    documents: VIARIO_PROJETOS,
    noDocuments: true,
  }),
  termo_referencia_pgt: procec({
    id: "termo_referencia_pgt",
    title: "Termo de referência do estudo de tráfego de polo gerador de tráfego (PGT): pedido pelo PROCEC",
    what:
      "Segundo o assunto do PROCEC (IPPUC, tema Sistema Viário), o termo de referência é um roteiro a seguir para " +
      "apresentar o estudo de impacto de tráfego, para aprovação de empreendimentos caracterizados como polos geradores " +
      "de tráfego (PGT), conforme condição do Conselho Municipal de Urbanismo (CMU) ou exigência da legislação vigente " +
      "(RAP ou EIV).",
    carta: [["termo", "referencia", "estudo", "trafego", "pgt"]],
    subjects: [[7644, "Termo de referência para elaboração de estudo de tráfego para PGT", ""]],
    documents:
      "a prancha de implantação, com a localização dos acessos de veículos, de pedestres e de carga/descarga (se " +
      "houver); o parecer do CMU com a condicionante de aprovação do Estudo de Polo Gerador de Tráfego (PGT), ou o " +
      "requerimento informando a exigência de RAP ou EIV.",
  }),
  sinalizacao_projeto_geometria: procec({
    id: "sinalizacao_projeto_geometria",
    title: "Análise de projeto de sinalização viária, com ou sem alteração da geometria: pedido à SETRAN pelo PROCEC",
    what:
      "Segundo os assuntos do PROCEC (SETRAN, tema Sinalização), as sinalizações horizontal e vertical devem seguir os " +
      "Manuais de Sinalizações do CONTRAN, o Manual de Sinalização e o caderno de encargos da SETRAN, que a página diz " +
      "estar no site transito.curitiba.pr.gov.br; " + SINALIZACAO_PROJETO +
      "Há um assunto para projeto sem alteração da geometria e outro para projeto com alteração.",
    carta: [["projeto", "sinalizacao", "geometria"]],
    subjects: [
      [7777, "Análise de projeto sinalização - sem alteração da geometria", "Sem alteração da geometria"],
      [7778, "Análise de projeto sinalização - com alteração da geometria", "Com alteração da geometria"],
    ],
    documents:
      "sem alteração da geometria, a solicitação de origem informando que é para aprovar o projeto de sinalização na " +
      "Setran, o projeto de sinalização viária para análise e a ART/RRT do projeto de sinalização viária; com alteração " +
      "da geometria, os mesmos três e também o projeto geométrico/calçamento e acessibilidade aprovados pelo IPPUC.",
  }),
  sinalizacao_guia_rebaixada: procec({
    id: "sinalizacao_guia_rebaixada",
    title: "Análise de projeto de sinalização para adequação em guia rebaixada: pedido à SETRAN pelo PROCEC",
    what:
      SINALIZACAO_SUPERINTENDENCIA + SINALIZACAO_PROJETO,
    carta: [["analise", "projeto", "sinalizacao", "guia", "rebaixada"]],
    subjects: [[7412, "Análise de projeto de sinalização - adequação em guia rebaixada", ""]],
    documents:
      "a solicitação da SMU informando que é para aprovar o projeto de sinalização na Setran; o projeto aprovado pela " +
      "SMU que mostra a guia rebaixada; o projeto de sinalização da adequação da sinalização; a ART/RRT do projeto de " +
      "sinalização.",
  }),
  sinalizacao_vaga_condominio: procec({
    id: "sinalizacao_vaga_condominio",
    title: "Análise de projeto de sinalização para retirada parcial de estacionamento em frente a condomínio: pedido à SETRAN pelo PROCEC",
    what:
      SINALIZACAO_SUPERINTENDENCIA + SINALIZACAO_PROJETO,
    carta: [["analise", "projeto", "sinalizacao", "retirada", "parcial", "estacionamento", "condominio"]],
    subjects: [[7413, "Análise projeto de sinalização - retirada parcial de estacionamento em frente a condomínio", ""]],
    documents:
      "a ata do condomínio em que conste o pedido; o projeto de sinalização da retirada da vaga; a ART/RRT do projeto " +
      "de sinalização.",
  }),
  cvco_demolicao: {
    title: "CVCO (habite-se) e Certidão de Demolição: o que o Manual do Usuário da SMU pede antes de pedir a vistoria",
    what:
      "O CVCO atesta a conclusão de uma obra licenciada por alvará de construção, reforma, ampliação, restauro, " +
      "regularização ou reforma simplificada; a Certidão de Demolição, a de um alvará de demolição. Segundo o Manual do " +
      "Usuário da Secretaria Municipal do Urbanismo (3ª edição, julho de 2021, que a página \"Manuais e Modelos UCE\" da " +
      "SMU lista), cada pedido é um protocolo à parte, feito pelo responsável técnico da obra, pelo proprietário ou por " +
      "procurador, e a Prefeitura só analisa depois de compensada a taxa. O CuritibAI não preenche nem envia nada.",
    carta: [["certificado", "vistoria", "conclusao", "obras", "cvco"], ["certidao", "demolicao"]],
    notFor: ["retificacao", "segunda", "via", "cancelamento", "prorrogacao", "transferencia"],
    fromDocument: smuManual("Manual do Usuário do CVCO e da Certidão de Demolição (00320285)"),
    note:
      `Guide note (cvco_demolicao): ${SMU_NOTE}Matched by the words of two titles ("Certificado de Vistoria Conclusão Obras - ` +
      'CVCO" and "Certidão de Demolição"); the titles for retificação, segunda via, "Vistorias para CVCO" and the CVC of ' +
      "the SIMA keep the generated guide. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir a página \"Manuais e Modelos UCE\" da Secretaria Municipal do Urbanismo, que lista o manual vigente do CVCO e da Certidão de Demolição.", SMU_MANUAIS),
      openFixed("Abrir o Manual do Usuário do CVCO e da Certidão de Demolição (PDF) e conferir se é o que a página lista.", `${MID}2021/00320285.pdf`),
      {
        action:
          "Explicar ao cidadão, pelo manual: o formulário tem três opções, CVCO (construção, reforma, ampliação, restauro e " +
          "regularização), Certidão de Demolição e CVCO de reforma simplificada, e cada uma é um protocolo próprio. Pedem o " +
          "responsável técnico da obra (com ciência do proprietário), o proprietário (com ciência do responsável técnico) ou " +
          "o procurador do proprietário. Se o responsável técnico ou o proprietário do alvará mudou, a transferência vem " +
          "antes, em processo próprio. Todos assinam com certificado digital ICP-Brasil, menos o proprietário pessoa física.",
      },
      {
        action:
          "Explicar o que ter pronto antes de abrir o formulário: os documentos que o alvará deixou condicionados; a certidão " +
          "negativa de ISS da mão de obra, sempre; no CVCO dos alvarás comuns (construção, reforma, ampliação, restauro e " +
          "regularização), o laudo da Sanepar sobre a ligação do esgoto ou, sem rede, a fossa aprovada pela Secretaria do " +
          "Meio Ambiente; o relatório de resíduos da construção civil, quando o alvará o condiciona (na demolição, ele vem " +
          "antes, pedido à Secretaria do Meio Ambiente); e as fotos: no CVCO comum, fachadas, passeio público, recuo frontal " +
          "ajardinado, número predial, sanitário, cozinha e ambientes internos; na reforma simplificada, fachadas, número " +
          "predial e os serviços concluídos; na demolição, o lote sem as edificações e o passeio com vedação e número predial.",
      },
      OPEN_CARTA_ONLINE,
      {
        action:
          "Preencher o formulário do serviço: indicação fiscal, número do alvará, vistoria total ou parcial, fotos, " +
          "condicionantes e termos de compromisso do proprietário e do responsável técnico. Não peça para ver nem revisar " +
          "esses dados nesta conversa.",
        consent: "O cidadão preenche o formulário e anexa os documentos e as fotos no site oficial. O assistente não pede esses dados.",
        types: ["indicação fiscal e número do alvará", "documentos e fotos do imóvel, só no site oficial", "assinatura digital dos termos"],
      },
      {
        action: "Concluir e enviar o pedido e anotar o número do protocolo. Depois de concluído, o manual diz que o formulário não pode mais ser editado.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
      {
        action:
          "Explicar o andamento, pelo manual: a análise começa quando a taxa é compensada (o valor não consta no manual); " +
          "depois vêm a triagem, a vistoria com a análise (a vistoria presencial pode ser dispensada) e a análise superior; " +
          "uma nova vistoria tem taxa adicional; pendências não atendidas no prazo do parecer levam ao indeferimento e a " +
          "novo protocolo com nova taxa. Não prometa prazo nem resultado.",
        consent: "O cidadão acompanha o protocolo e paga a guia por conta própria. O assistente nunca digita dados de cartão, senha de banco ou código PIX.",
        types: ["dados de pagamento, só no banco ou no meio que a guia indicar"],
      },
    ],
  },
  alvara_obra_projeto: {
    title: "Alvará de Obra e Certidão de Aprovação de Projeto: o que o Manual do Autor do Projeto da SMU pede",
    what:
      "Segundo o Manual do Autor do Projeto da Secretaria Municipal do Urbanismo (3ª edição, setembro de 2020, que a página " +
      "\"Manuais e Modelos UCE\" da SMU lista), só o profissional habilitado autor do projeto, entrando com o próprio CPF, " +
      "cadastra o pedido de alvará de obra ou de Certidão de Aprovação de Projeto, com o aval do proprietário. A certidão " +
      "não permite começar a obra: só o alvará permite. O CuritibAI não preenche nem envia nada.",
    carta: [["alvara", "obra", "emissao", "eletronica"], ["certidao", "aprovacao", "projeto", "emissao", "eletronica"]],
    notFor: ["retificacao", "segunda", "via", "cancelamento", "prorrogacao", "transferencia"],
    fromDocument: smuManual("Manual do Autor do Projeto (00304555)"),
    note:
      `Guide note (alvara_obra_projeto): ${SMU_NOTE}Matched by the words of two titles ("Alvará de Obra - Emissão ` +
      'Eletrônica" and "Certidão de Aprovação de Projeto - Emissão Eletrônica"); the demolição, muro frontal, ' +
      'cancelamento, prorrogação, transferência, retificação and segunda via titles and "Alvará de Obra e Demolição" keep ' +
      "the generated guide. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed("Abrir a página \"Manuais e Modelos UCE\" da Secretaria Municipal do Urbanismo, que lista o manual vigente do alvará de obra e os modelos de autorização.", SMU_MANUAIS),
      openFixed("Abrir o Manual do Autor do Projeto, do alvará de obra (PDF), e conferir se é o que a página lista.", `${MID}2020/00304555.pdf`),
      {
        action:
          "Explicar ao cidadão, pelo manual: o proprietário contrata o profissional, que faz o projeto e cadastra o pedido " +
          "com o CPF dele; o formulário tem três etapas (confirmar os dados do autor e gerar o número do protocolo, preencher " +
          "os dados do projeto, emitir a taxa e acompanhar), e dá para parar e continuar depois. Se o responsável técnico da " +
          "obra ainda não está definido, sai a Certidão de Aprovação de Projeto, que depois precisa virar alvará; começar a " +
          "obra sem alvará é obra irregular.",
      },
      {
        action:
          "Explicar o que o profissional anexa: a matrícula atualizada do imóvel (até 90 dias), o levantamento topográfico " +
          "assinado digitalmente pelo topógrafo, o projeto simplificado, a ART, o RRT ou o TRT, e, quando houver, certidões de " +
          "potencial construtivo, CEPAC e deliberações do CMU ou da CAPC. Há ainda questionários de Meio Ambiente, Trânsito, " +
          "IPPUC e Obras Públicas, e o autor precisa estar regular no ISS (ou a empresa da ART/RRT).",
      },
      {
        action:
          "Explicar o que cabe ao proprietário: constam todos os donos da matrícula; para o alvará sair em nome de só alguns " +
          "ou de terceiros, cada outro dono assina uma autorização (modelo no formulário e na página da SMU), todas num " +
          "único PDF; o novo dono sem registro só entra com escritura pública, nunca com contrato particular. Os termos de " +
          "responsabilidade do proprietário, do autor e do responsável técnico vão assinados.",
      },
      OPEN_CARTA_ONLINE,
      {
        action:
          "O profissional preenche o formulário do serviço, com os dados do lote, do projeto e dos participantes. Não peça " +
          "para ver nem revisar esses dados nesta conversa.",
        consent: "O profissional (autor do projeto) preenche o formulário e anexa os documentos no site oficial. O assistente não pede esses dados.",
        types: ["CPF do autor e dados do projeto", "matrícula, topográfico, ART/RRT/TRT e termos assinados, só no site oficial"],
      },
      {
        action:
          "Enviar o pedido, anotar o número do protocolo e acompanhá-lo em \"Meu Painel\": Novo espera o pagamento da taxa " +
          "(o valor não consta no manual), Aguardando espera o autor, Pendente já foi respondido, Em andamento está em análise e " +
          "Fechado foi deferido ou indeferido. Pelo manual, o projeto devolvido sem atender todas as secretarias é indeferido. " +
          "Não prometa prazo nem resultado.",
        consent: "Enviar o pedido à Prefeitura e pagar a taxa por conta própria, no site oficial. Só se o cidadão confirmar; o assistente nunca digita dados de cartão, senha de banco ou código PIX.",
        types: ["dados de pagamento, só no banco ou no meio que a guia indicar"],
      },
    ],
  },
  evento_grande_porte: procec({
    id: "evento_grande_porte",
    title: "Evento de grande porte em área pública (público acima de 3.999 pessoas): pedido de licenciamento à SMU pelo PROCEC",
    what:
      "Licenciamento de evento em local aberto sem delimitação (praças, parques, largos, terrenos vagos sem vedação e " +
      "outros) com capacidade acima de 3.999 pessoas. Segundo o assunto do PROCEC (Secretaria Municipal do Urbanismo, tema " +
      "Eventos), o pedido vai com no mínimo 45 dias de antecedência, por empresa promotora de eventos, e não tem taxa de " +
      "análise; as anuências de outros órgãos podem ter custo. O CuritibAI não preenche nem envia nada.",
    carta: [["evento", "grande", "porte", "area", "publica"]],
    subjects: [[7340, "Eventos de grande porte em área pública", ""]],
    documents:
      "os dados do evento (nome, endereço, dias, horários e público previsto); o documento da empresa promotora, com ramo " +
      "que permita eventos; as certidões negativas municipais; documento com foto do solicitante e procuração, se for por " +
      "terceiros; ART ou RRT de palco, arquibancada, infláveis, geradores e outras estruturas; licenças sanitárias, se houver " +
      "alimentos; a licença ambiental de sonorização AES/AFU; memorial descritivo e croqui da montagem, com a programação; " +
      "contratos de limpeza, de ambulância, de segurança e de banheiros químicos; apólice de seguro quitada; anuência do " +
      "Corpo de Bombeiros, da Polícia Militar e da DEMAFE; e a Declaração de Veracidade. Os anexos levam certificação " +
      "ICP-Brasil ou assinatura manual digitalizada, e a análise pode pedir documentos complementares.",
    contact: ["eventosmu@curitiba.pr.gov.br"],
  }, IMOVEL_3_AT),
  evento_esportivo_area_publica: procec({
    id: "evento_esportivo_area_publica",
    title: "Evento esportivo em área pública: pedido de licenciamento à SMU pelo PROCEC",
    what:
      "Licenciamento de evento em imóvel público. Segundo o assunto do PROCEC (Secretaria Municipal do Urbanismo, tema " +
      "Eventos), o pedido vai, de preferência, de 30 a 60 dias antes do evento, e com público acima de 3.999 pessoas em " +
      "local aberto delimitado ele passa a ser de grande porte. Não tem taxa de análise; as anuências de outros órgãos " +
      "podem ter custo. O CuritibAI não preenche nem envia nada.",
    carta: [["evento", "esportivo", "area", "publica"]],
    subjects: [[7343, "Evento esportivo em área pública", ""]],
    documents:
      "os dados do evento (endereço, nome, dias, horários e público total e por dia); o documento da empresa promotora, " +
      "com ramo que permita eventos; as certidões negativas municipais; documento com foto do solicitante e procuração, se " +
      "for por terceiros; ART ou RRT das estruturas montadas; a licença ambiental de sonorização AES/AFU, se houver som; " +
      "memorial descritivo e croqui da montagem, com o percurso de corrida ou caminhada; contratos de limpeza, de " +
      "ambulância, de segurança e de banheiros químicos, compatíveis com o público; apólice de seguro quitada; anuência do " +
      "Corpo de Bombeiros, da Polícia Militar e da DEMAFE; e a Declaração de Veracidade. Os anexos levam certificação " +
      "ICP-Brasil ou assinatura manual digitalizada, e a análise pode pedir documentos complementares.",
    contact: ["eventosmu@curitiba.pr.gov.br"],
  }, IMOVEL_3_AT),
  recolhimento_10_area_liquida: procec({
    id: "recolhimento_10_area_liquida",
    title: "Parcelamento do solo: recolhimento em dinheiro de 10% da área líquida, guia pedida no PROCEC",
    what:
      "Serviço de quem tem projeto de parcelamento do solo em andamento, com decisão do Conselho Municipal do Urbanismo " +
      "(CMU) de recolher aos cofres municipais o valor equivalente a 10% da área líquida (art. 15, II, do Decreto " +
      "Municipal 255/2026). Segundo o assunto do PROCEC (Secretaria Municipal do Urbanismo, tema Cadastro Técnico), o " +
      "protocolo só resulta na guia de recolhimento, emitida com decisão prévia do CMU e com o protocolo de parcelamento " +
      "em andamento; sem anuência do CMU, ou de outro assunto, ele é indeferido. O CuritibAI não calcula o valor.",
    carta: [["recolhimento", "valores", "10", "area", "liquida"]],
    subjects: [[7640, "Recolhimento de valores - 10% área líquida"]],
    noDocuments: true,
    documents:
      "ela não lista documentos: diz só que o protocolo resulta apenas na guia de recolhimento e exige a decisão prévia do " +
      "CMU; o que o PROCEC pede depois do login não foi visto aqui.",
    fee:
      "Pagar a guia de recolhimento quando a Prefeitura a emitir. A página do assunto não diz o valor, o prazo nem como " +
      "pagar; ela diz que o valor é avaliado com base no valor de referência da SMF usado no cálculo do ITBI.",
  }, IMOVEL_4_AT),
  termo_execucao_obra_viaria: procec({
    id: "termo_execucao_obra_viaria",
    title: "Termo de Compromisso de Execução de Obra Viária (arruamento) em parcelamento do solo ou alvará de obra, no PROCEC",
    what:
      "Formalização do Termo de Compromisso de Execução de Obra Viária exigido nos processos de parcelamento do solo " +
      "urbano e de alvará de obra, segundo o assunto do PROCEC (Secretaria Municipal do Urbanismo, tema Cadastro Técnico). " +
      "O termo segue o modelo do Decreto Municipal 255/2026 e vai com a documentação da garantia, que é o valor orçado " +
      "das obras de infraestrutura, oferecida em imóveis remanescentes. O CuritibAI não prepara o termo.",
    carta: [["compromisso", "execucao", "arruamento"]],
    notFor: ["cancelamento", "retificacao", "prorrogacao"],
    byName: true,
    subjects: [[7779, "Compromisso execução arruamento"]],
    documents:
      "o termo conforme o modelo anexo ao Decreto Municipal 255/2026 (a página diz onde obtê-lo) e a documentação para " +
      "constituir a garantia mediante os imóveis remanescentes. A Secretaria Municipal do Urbanismo analisa e pode pedir " +
      "complementações durante a instrução.",
  }, IMOVEL_4_AT),
  subvencao_economica_centro: procec({
    id: "subvencao_economica_centro",
    title: "Programa de Subvenção Econômica do Centro de Curitiba (De volta ao Centro): inscrição de proposta no PROCEC",
    what:
      "Programa que reembolsa gastos com obras de construção e requalificação de edifícios e empreendimentos do Centro: " +
      "até 25% nas intervenções em edifícios inteiros e até 50% para comércios no térreo, segundo o assunto do PROCEC " +
      "(tema Subvenção Econômica, De volta ao Centro). A página não diz se há inscrições abertas nem datas, e o Edital e " +
      "o Anexo IV não foram lidos aqui. O CuritibAI não diz quem pode receber nem quanto.",
    carta: [["subvencao", "economica", "comercios", "ativos"], ["subvencao", "economica", "intervencoes", "globais"]],
    notFor: ["prestacao", "contas", "recurso"],
    subjects: [[7776, "Subvenção Econômica - Comércios Ativos", "Comércios Ativos"], [7775, "Subvenção Econômica - Intervenções Globais", "Intervenções Globais"]],
    documents:
      "o requerimento de inscrição (Modelo 1 do Anexo IV), a caracterização do proponente (Modelo 2), a ficha da proposta " +
      "de intervenção (Modelo 3), a ficha de pontuação (Modelo 4), a declaração de responsabilidade, ciência e compromisso " +
      "(Modelo 5), o comprovante de inexistência de débitos municipais, os documentos de titularidade do imóvel e os de " +
      "identificação do proponente. Titularidade: proprietário, certidão atualizada da matrícula; adquirente, compromisso " +
      "de compra e venda registrado; representante do proprietário e locatário, Modelo 8 (o representante junta também o " +
      "contrato e o Modelo 6); condomínio, atas da eleição do síndico, da reforma e da participação no chamamento. " +
      "Identificação: empresas e associações, CNPJ e contrato social ou estatuto; MEI, CNPJ, identidade e CPF; pessoa " +
      "física, identidade e CPF. Opcionais: o Modelo 7, para pontuar em certificação sustentável, e a declaração de poderes " +
      "específicos. Empresas em consórcio juntam o termo de compromisso de constituição do consórcio.",
  }, IMOVEL_4_AT),
  domingo_centro_patrocinio: procec({
    id: "domingo_centro_patrocinio",
    title: "Domingo no Centro: proposta de patrocínio ao Edital de Chamamento Público, no PROCEC",
    what:
      "O Edital de Chamamento Público seleciona patrocinadores, pessoas jurídicas, para ações e eventos da Prefeitura. " +
      "Segundo o assunto do PROCEC (SGM, tema Cópia de Protocolos 156), o patrocínio não envolve repasse financeiro do " +
      "Município e a única contrapartida é explorar publicidade nos materiais e locais autorizados, conforme as regras " +
      "da Secretaria Municipal da Comunicação Social. A página não diz prazos nem se o edital está aberto. O CuritibAI " +
      "não envia propostas.",
    carta: [["domingo", "centro", "edital", "chamamento"]],
    subjects: [[7677, "Domingo no Centro - Edital de Chamamento Público"]],
    documents:
      "a proposta de patrocínio; o projeto detalhado da ação, quando aplicável; o ato constitutivo, estatuto ou contrato " +
      "social, com a última ata de eleição (S/A); a certidão unificada de tributos federais e previdenciários (ou positiva " +
      "com efeitos de negativa); o certificado de regularidade do FGTS; as certidões de regularidade fiscal municipal " +
      "(Curitiba) e estadual; a certidão de regularidade trabalhista; a declaração de não inscrição municipal, quando " +
      "aplicável; e a licença sanitária válida, quando exigida (a lista da página termina aí). A página lista também as " +
      "obrigações do patrocinador aprovado: executar o projeto (instalação, operação, manutenção e desmontagem), obter as " +
      "licenças técnicas (CREA, CAU, Vigilância Sanitária, Corpo de Bombeiros, entre outras), garantir segurança, limpeza " +
      "e funcionamento da estrutura, fornecer ART ou RRT, seguro, EPIs, sinalização e acessibilidade, e reparar danos a " +
      "bens públicos.",
  }, IMOVEL_4_AT),
  mase_inteiro_teor: procec({
    id: "mase_inteiro_teor",
    title: "Cópia de documento ou processo do serviço funerário (certidão de inteiro teor, MASE), no PROCEC",
    what:
      "Pedido de cópia de documentos e processos do serviço funerário (assunto \"Certidão de inteiro teor - cópia de documento - " +
      "MASE\" do PROCEC, tema Serviço Funerário). A página diz que o atendimento segue as Leis nacionais 12.527/2011 e 13.709/2018 " +
      "e os Decretos Municipais 1135/2012 e 1111/2004, que tratam do fornecimento de cópias de documentos públicos e privados, e que " +
      "o atendimento preferencial segue a Lei 10741/2003 (Estatuto do Idoso). Só o título da Carta com \"MASE\" usa este assunto. " +
      "O CuritibAI não preenche nem envia nada.",
    carta: [["certidao", "inteiro", "teor", "mase"]],
    subjects: [[7558, "Certidão de inteiro teor - cópia de documento - MASE / e-SUP"]],
    documents:
      "o requerimento, que diga qual é o documento, ou o número do processo, do ofício, do auto de infração ou da notificação " +
      `de que se quer a cópia. ${MASE_ID_PF} ${MASE_ID_PJ} ${MASE_ID_PROCURADOR} ${MASE_COMPLEMENTARES}`,
    fee:
      "A página do assunto avisa que pode incidir taxa, conforme decreto específico com reajuste anual, e manda consultar a " +
      "página de taxas municipais da Prefeitura; o valor não foi lido aqui. Se houver guia, confira o valor ali antes de pagar.",
  }, FUNERARIO_1_AT),
  mase_restituicao: procec({
    id: "mase_restituicao",
    title: "Restituição de valores pagos ao serviço funerário (MASE), no PROCEC",
    what:
      "Pedido de restituição de valores recolhidos em duplicidade, ou de taxa paga que não corresponde ao serviço solicitado, " +
      "relacionados ao serviço funerário de Curitiba (assunto \"Pedido de restituição de valores - MASE / e-SUP\" do PROCEC, tema " +
      "Serviço Funerário). Só o título da Carta com \"MASE\" usa este guia: outro título da Carta linka o mesmo assunto, mas fala " +
      "de multas de trânsito. O CuritibAI não preenche nem envia nada.",
    carta: [["restituicao", "valores", "mase"]],
    subjects: [[7507, "Pedido de restituição de valores - MASE / e-SUP"]],
    documents:
      "1) requerimento com os fatos e os motivos do ressarcimento; 2) cópia do comprovante do pagamento correto " +
      "e da guia de recolhimento (se for o caso); 3) cópia do comprovante do pagamento a ressarcir e da guia de recolhimento " +
      `(se for o caso); 4) ${MASE_ID_PF} ${MASE_ID_PJ} ${MASE_ID_PROCURADOR} 5) as provas com que se quer demonstrar os fatos alegados; ` +
      "6) cópia do extrato da conta bancária, só a parte que mostra banco, agência e conta corrente. A conta deve ter a mesma " +
      "titularidade de quem pede a devolução; conta de terceiros só é aceita com procuração específica, e havendo procuração o " +
      "empenho sai no nome indicado nela.",
  }, FUNERARIO_1_AT),
  mase_sugestao: procec({
    id: "mase_sugestao",
    title: "Reclamação, sugestão, elogio ou denúncia sobre o serviço funerário, no PROCEC",
    what:
      "Manifestação ao Departamento de Serviços Especiais sobre o serviço funerário de Curitiba (assunto \"Reclamação e/ou " +
      "sugestão de usuários\" do PROCEC, tema Serviço Funerário). A página diz que serve para elogio, sugestão, reclamação e " +
      "denúncia, inclusive sobre serviços de terceiros, como funerárias, seguro de vida e plano funerário. A reclamação leva ao " +
      "Departamento uma conduta ligada ao serviço funerário que ameace ou viole direito do usuário ou de terceiros, e deve se " +
      "referir a serviço que não foi prestado, ou foi prestado de forma insatisfatória ou fora das normas; a sugestão " +
      "contribui com a administração. O CuritibAI não escreve nem envia nada.",
    carta: [["sugestao", "usuarios"]],
    subjects: [[7373, "Reclamação e ou sugestão de usuários / e-SUP"]],
    documents:
      "por escrito, em requerimento padrão ou próprio, a descrição dos fatos e os documentos que o cidadão achar necessários " +
      `para apoiar o que diz. ${MASE_ID_PF} ${MASE_ID_PJ} ${MASE_ID_PROCURADOR} O atendimento preferencial segue a Lei ` +
      `10741/2003 (Estatuto do Idoso). ${MASE_COMPLEMENTARES} A página diz que a denúncia pode ser anônima: nesse caso basta ` +
      "informar os dados da denúncia (a descrição dos fatos e os documentos). Ela não explica como isso funciona dentro do " +
      "PROCEC, que pede login.",
  }, FUNERARIO_1_AT),
  mase_recurso_2a: procec({
    id: "mase_recurso_2a",
    title: "Recurso de segunda instância contra auto de infração do serviço funerário (MASE), no PROCEC",
    what:
      "Recurso de quem foi autuado, depois de a defesa de primeira instância ser julgada e o resultado não satisfazer (assunto " +
      "\"Recurso 2ª instância de auto de infração - MASE / e-SUP\" do PROCEC, tema Serviço Funerário). Podem recorrer pessoas " +
      "físicas ou jurídicas autuadas ou seus representantes; a página diz que o recurso não precisa ser assinado por advogado. " +
      "Ela cita a Lei Municipal 10595/2002 e o Decreto Municipal 699/2009 e manda verificar os prazos: na leitura de " +
      "2026-12-11 dizia que \"atualmente\" a Lei 10595/2002 estabelece 5 (cinco) dias úteis, contados da notificação do " +
      "indeferimento da impugnação de primeira instância. O custo não é dado aqui: confira no PROCEC. O " +
      "CuritibAI não preenche nem envia nada.",
    carta: [["recurso", "instancia", "infracao", "mase"]],
    subjects: [[7560, "Recurso 2ª instância de auto de infração - MASE / e-SUP"]],
    documents:
      "1) o formulário de defesa, com os motivos de fato e de direito pelos quais o autuado entende que a infração é " +
      "improcedente; 2) se o autuado for pessoa física, identificação com foto, frente e verso (RG, CPF, RNE, CNH, Carteira de " +
      "Trabalho, entre outros); se for pessoa jurídica, cópia da última alteração contratual consolidada e registrada, ou do contrato social e das " +
      "alterações posteriores registradas, e a identificação do representante legal; se o recurso for assinado por procurador, " +
      "documentos que comprovem a outorga de poderes e a identificação, com foto, frente e verso, de quem outorga e de quem " +
      "recebe (obrigatório); 3) os documentos que o autuado julgar necessários para apoiar as alegações; 4) se o auto aplicou multa " +
      "pecuniária, o comprovante de recolhimento da importância (art. 15 da Lei Municipal 10595/2002). " +
      MASE_COMPLEMENTARES,
  }, FUNERARIO_1_AT),
  mase_alteracao_contrato: procec({
    id: "mase_alteracao_contrato",
    title: "Anuência para alterar o contrato social de concessionária do serviço funerário, no PROCEC",
    what:
      "Pedido de anuência prévia da Secretaria Municipal do Meio Ambiente para alterar o contrato social de concessionária " +
      "(assunto \"Alteração contrato social de concessionária / e-SUP\" do PROCEC, tema Serviço Funerário). A página cita o " +
      "art. 19 do Decreto Municipal 699/2009: toda alteração contratual da concessionária de serviço público depende dessa " +
      "anuência prévia, sob pena de cassação do instrumento de outorga. Serve a concessionárias e seus sócios, não a quem " +
      "busca atendimento funerário. A página cita ainda a Lei Municipal 10595/2002 e a concorrência pública 018/2008. O " +
      "CuritibAI não preenche nem envia nada.",
    carta: [["alteracao", "contrato", "social", "concessionaria"]],
    subjects: [[7315, "Alteração contrato social de concessionária / e-SUP"]],
    documents:
      "1) requerimento com os motivos de fato e de direito da alteração; 2) cópia da última alteração contratual consolidada e " +
      "registrada no órgão competente, ou do contrato social e das alterações posteriores registradas, junto com a " +
      "identificação com foto, frente e verso, do representante legal; 3) se o pedido for assinado por procurador, documentos " +
      "que comprovem a outorga de poderes e, se a procuração for particular, a identificação de quem outorga e de quem recebe; " +
      "4) a minuta do novo contrato social; 5) se mudar o quadro societário, observar o art. 17 do Decreto Municipal 699/2009 e " +
      "o item 3 do edital de concorrência pública 018/2008 (não lidos aqui) e apresentar declaração do sócio que entra de que " +
      "não integra o quadro societário de outra empresa funerária; 6) outros documentos que a concessionária considerar " +
      `necessários para apoiar o pedido. ${MASE_COMPLEMENTARES}`,
  }, FUNERARIO_1_AT),
  cmas_inscricao: procec({
    id: "cmas_inscricao",
    title: "Inscrição ou renovação de entidade no Conselho Municipal de Assistência Social (CMAS), no PROCEC",
    what:
      "Inscrição e renovação de inscrição, no Conselho Municipal de Assistência Social (CMAS) de Curitiba, das entidades ou " +
      "organizações de assistência social e dos seus serviços, programas, projetos e benefícios socioassistenciais, segundo o " +
      "assunto do PROCEC que a Carta linka. O título da Carta fala de conselhos municipais; este guia trata só do CMAS. A " +
      "página do assunto pede a leitura completa da Resolução CMAS nº 370/2021 e dos seus anexos, que trazem os parâmetros " +
      "da inscrição e não foram lidos aqui. O CuritibAI não preenche nem envia nada.",
    carta: [["inscricao", "conselhos", "municipais"]],
    subjects: [[7766, "Inscrição / Renovação no Conselho Municipal de Assistência Social - CMAS"]],
    documents:
      "os requerimentos, os planos de ação e, na renovação, o relatório de atividades seguem os modelos do Portal do CMAS " +
      "(portaldosconselhos.curitiba.pr.gov.br) ou da página do CMAS no site da FAS, com o logo da instituição no cabeçalho. " +
      "Em \"Outros documentos complementares\": na renovação, anexar o relatório de atividades. Se a entidade for fundação, " +
      "anexar também a cópia da escritura registrada no Cartório de Registro Civil de Pessoa Jurídica (ou o ato normativo de " +
      "criação) e o comprovante de aprovação dos estatutos e das alterações, se houver, pelo Ministério Público do Estado do Paraná. A " +
      "página não lista outros documentos e manda ler a Resolução CMAS nº 370/2021 e os anexos, não lidos aqui.",
    help:
      "a página do PROCEC indica a Secretaria Executiva do CMAS, pelo e-mail cmascuritiba@curitiba.pr.gov.br ou pelos " +
      "telefones 3250-7943 / 3250-7411 / 3250-7661 / 3250-7992 (WhatsApp).",
  }, ASSISTENCIA_4_AT),
  comtiba_oficio: procec({
    id: "comtiba_oficio",
    title: "Ofício eletrônico ao COMTIBA: validação de curso de aprendizagem, no PROCEC",
    what:
      "Ofício eletrônico ao Conselho Municipal da Criança e do Adolescente (COMTIBA). O assunto do PROCEC que a Carta linka " +
      "(SMDH, tema Criança e Adolescente) trata só da validação de cursos de aprendizagem no COMTIBA; outros ofícios ao " +
      "conselho não estão descritos ali. O CuritibAI não escreve nem envia o ofício.",
    carta: [["oficio", "comtiba"]],
    subjects: [[6529, "Ofício Eletrônico"]],
    documents:
      "o ofício de solicitação, o Plano de Ação, a ementa do programa, o modelo de calendário e a Declaração CNAP. O Plano de " +
      "Ação traz a ocupação ou o arco ocupacional (com as CBO associadas) e a descrição conforme a Nomenclatura do Programa " +
      "de Aprendizagem do Catálogo CONAP; a distribuição da carga horária (total, prática e teórica, com a teórica específica, " +
      "a básica e a inicial, dizendo se a inicial é a distância e se há atividades complementares); e a modalidade " +
      "(presencial, ou presencial com teórico inicial à distância). Nesta última, a entidade descreve como atende às " +
      "condições do Art. 21 incisos 2º e 5º da Portaria nº 3.872/2023.",
  }, ASSISTENCIA_4_AT),
  ilpi_cmdpi: procec({
    id: "ilpi_cmdpi",
    title: "Inscrição ou renovação de ILPI com fins lucrativos no Conselho Municipal dos Direitos da Pessoa Idosa (CMDPI), no PROCEC",
    what:
      "Inscrição e renovação de ILPI com fins lucrativos no CMDPI, segundo os dois assuntos do PROCEC que a Carta linka " +
      "(SMDH, tema Pessoa Idosa - CMDPI). A página diz que a inscrição garante a legalidade das ILPIs junto ao Ministério " +
      "Público, à Vigilância Sanitária e ao Conselho do Idoso, e cita a RDC 502/2021, art. 31: toda ILPI deve elaborar um " +
      "plano de trabalho com as atividades previstas no art. 6º. A página não lista documentos. O CuritibAI não preenche " +
      "nem envia nada.",
    carta: [["ilpi", "cmdpi"]],
    subjects: [
      [7719, "Inscrição com fins lucrativos (ILPIs) no CMDPI", "Primeira inscrição"],
      [7720, "Renovação com fins lucrativos (ILPIs) no CMDPI", "Renovação"],
    ],
    noDocuments: true,
    documents:
      "as normativas do CMDPI ficam no Portal dos Conselhos (portaldosconselhos.curitiba.pr.gov.br), que a página indica e " +
      "que não foi lido aqui; o que o PROCEC pede depois do login não foi visto aqui.",
    help:
      "a página do PROCEC indica o telefone (41) 3350-3576, no horário das 9H às 16H, para dúvidas sobre como anexar as " +
      "documentações no PROCEC.",
  }, ASSISTENCIA_4_AT),
  certidao_iat: procec({
    id: "certidao_iat",
    title: "Certidão direcionada ao IAT: renovar laudo ambiental com a certidão do alvará de funcionamento (PROCEC)",
    what:
      "Segundo o assunto do PROCEC da Secretaria Municipal do Urbanismo, a Certidão Direcionada ao IAT serve para renovar " +
      "laudos ambientais no Instituto Água e Terra (IAT, antigo IAP) e atesta que a empresa tem alvará de funcionamento " +
      "vigente e de acordo com as atividades.",
    carta: [["certidao", "direcionada", "iat"]],
    byName: true,
    subjects: [[6663, "Certidão direcionada ao IAT"]],
    documents: "o CNPJ, a inscrição municipal (IMU), o endereço (rua, CEP e bairro) e a indicação fiscal do imóvel.",
    fee: "Pagar a taxa da certidão; segundo a página, o valor está na Tabela X do Decreto 1725/2020, com reajuste anual (a página não diz em que etapa a guia sai).",
    contact: ["protocolouus@curitiba.pr.gov.br", false],
  }, ALVARAS_3_AT),
  ambulante_ponto: procec({
    id: "ambulante_ponto",
    title: "Comércio ambulante, o ponto: desistência, afastamento, transferência de local e troca de ponto (PROCEC)",
    what:
      "Segundo os assuntos do PROCEC da Secretaria Municipal do Urbanismo, o vendedor ambulante cadastrado desiste do " +
      "ponto, pede afastamento dele (por motivo de saúde ou outro), pede para transferi-lo a outro local ou o troca com " +
      "outro vendedor; cada caso tem o seu assunto e o pedido usa o login do próprio interessado. Dúvidas: " +
      "comercioambulante@curitiba.pr.gov.br. A autorização de vendedor tem guia própria e a troca de preposto ou " +
      "autorizado, outro assunto.",
    carta: [
      ["desistencia", "ponto", "comercio", "ambulante"],
      ["afastamento", "ponto", "vendedor", "ambulante"],
      ["transferencia", "local", "ambulante"],
      ["troca", "ponto", "vendedor", "ambulante"],
    ],
    subjects: [
      [6751, "Desistência ponto de comércio ambulante", "Desistência"],
      [6752, "Afastamento do ponto vendedor ambulante", "Afastamento"],
      [6748, "Transferência de local ambulante", "Transferência de local"],
      [6750, "Troca de ponto vendedor ambulante", "Troca de ponto"],
    ],
    documents:
      "em todos, documento com foto (RG ou CNH), telefone, e-mail, endereço completo e cópia do crachá vigente; no " +
      "afastamento, a justificativa (atestado médico, viagem, férias ou outra); na transferência de local, a cópia do CPF, o " +
      "endereço do novo local (rua, número e entre quais ruas), a ciência por escrito e assinada de quem é dono ou " +
      "comerciante do imóvel em frente ao qual o vendedor vai se instalar e, se o ponto ficar perto de colégio, hospital, " +
      "igreja, delegacia, panificadora, restaurante, lanchonete ou outros, a ciência dos titulares; na troca de ponto, um " +
      "dos dois vendedores faz o pedido com os documentos de ambos (CPF e endereço dos pontos também) e a declaração de " +
      "comum acordo, e a Comissão Permanente do Comércio Ambulante (CPCA) analisa a compatibilidade de produto e dos " +
      "pontos da área central e entre bairros; a análise pode pedir documentos complementares.",
  }, ALVARAS_3_AT),
  ambulante_pessoas: procec({
    id: "ambulante_pessoas",
    title: "Comércio ambulante, as pessoas: preposto, autorizado provisório e transferência da autorização (PROCEC)",
    what:
      "Segundo os assuntos do PROCEC da Secretaria Municipal do Urbanismo: o vendedor ambulante com mais de um ano na " +
      "atividade pede a inclusão ou troca de preposto (pai, mãe, filho ou cônjuge); o de 60 anos ou mais, com 12 meses no " +
      "ponto, pede a de autorizado provisório (ajudante sem parentesco), que a CPCA analisa; a autorização só passa a outra " +
      "pessoa com a morte do titular, ao cônjuge ou ao filho maior que prove desemprego ou dependência econômica da " +
      "atividade (Lei Municipal 6407/1983, art. 3º, § 5º). O pedido usa o login do próprio interessado.",
    carta: [
      ["inclusao", "troca", "preposto"],
      ["inclusao", "troca", "autorizado", "provisorio"],
      ["transferencia", "autorizacao", "vendedor", "ambulante"],
    ],
    subjects: [
      [6747, "Inclusão/troca de preposto", "Preposto"],
      [7468, "Inclusão / troca de autorizado provisório (ambulante)", "Autorizado provisório"],
      [6749, "Transferência de autorização vendedor ambulante", "Transferência da autorização"],
    ],
    documents:
      "no preposto e no autorizado, documento com foto (RG ou CNH) do vendedor e do preposto ou autorizado, cópia do crachá " +
      "vigente do vendedor, telefone, e-mail e endereço completo de ambos, foto 3x4 do preposto (crachá) ou do autorizado " +
      "(Autorização Provisória), no preposto a prova do parentesco e, para vender alimentos, o certificado vigente do curso " +
      "de Manipulação de Alimentos em nome de quem entra; na transferência, nome, documento com foto e CPF de quem pede, " +
      "telefone, e-mail, endereço, cópia do crachá e da certidão de óbito do titular, a certidão de casamento ou de união " +
      "estável (se for o cônjuge) e a declaração de desemprego, dependência socioeconômica ou outra; a página da transferência manda " +
      "consultar o Instituto Municipal de Turismo (fone 3250-7741) para artesanato e a Secretaria Municipal de Segurança " +
      "Alimentar e Nutricional (fone 3350-3800) para feiras livres, e lembra que é proibida a venda de bebidas alcoólicas " +
      "em área pública; a análise pode pedir documentos complementares.",
    contact: ["comercioambulante@curitiba.pr.gov.br", false],
  }, ALVARAS_3_AT),
  valet_tapume: procec({
    id: "valet_tapume",
    title: "Licença de serviço de valet e licença de tapume, apoio à obra e estande de vendas (PROCEC)",
    what:
      "Segundo os assuntos do PROCEC da Secretaria Municipal do Urbanismo: a empresa de valet precisa de licença da " +
      "Prefeitura, uma para cada endereço do serviço, e o pedido eventual vai com pelo menos 30 dias de antecedência; a " +
      "licença de tapume, instalações de apoio à obra e estande de vendas cobre a instalação provisória, e a Portaria nº " +
      "11/2020 lista as condições em que o licenciamento específico é dispensado, com alvará de construção, reforma, " +
      "restauro, ampliação, reforma simplificada ou demolição vigente.",
    carta: [["licenca", "servico", "valet"], ["tapume", "estande", "vendas"]],
    byName: true,
    subjects: [
      [6667, "Licença para serviço de valet", "Valet"],
      [6665, "Licença para tapume, instalações de apoio à obra, estande de vendas", "Tapume"],
    ],
    documents:
      "valet: cópia dos alvarás do estabelecimento contratante, da empresa de valet (que deve ser de Curitiba) e dos " +
      "estacionamentos usados; apólice de seguro (incêndio, furto, roubo e colisão) com declaração de que atende ao Decreto " +
      "1279/2015; declarações sobre os condutores (nomes, com cópia da CNH), o horário do serviço e do estabelecimento e a " +
      "ciência de que eles se uniformizam e se identificam; anuência do estabelecimento contratante e contrato com o " +
      "estacionamento, ambos com firma reconhecida e os documentos de quem representa; croquis dos trajetos e croqui cotado " +
      "da testada, dos acessos, do totem e guarda-sol no passeio e dos cones ou sinalizadores na via, com as vagas de " +
      "embarque e desembarque (a instalação deles segue o projeto aprovado pela SETRAN e autorizado pela SMU); tapume: endereço, indicação fiscal, alvará de construção da obra, croqui de implantação e a " +
      "declaração sobre a Portaria nº 11/2020.",
    fee:
      "Pagar a taxa do valet; segundo a página, o valor consta em decreto específico, com reajuste anual, e ela cita o " +
      "Decreto 2116/2021. O assunto do tapume não cita taxa. Pague só pelos meios que a Prefeitura indicar.",
    contact: ["calcadas@curitiba.pr.gov.br", true],
  }, ALVARAS_3_AT),
  smsan_equipamentos: procec({
    id: "smsan_equipamentos",
    title: "Equipamentos da Segurança Alimentar: alterar permissão de uso de mercado, sacolão ou feira livre e usar espaço público (PROCEC)",
    what:
      "Segundo os assuntos do PROCEC da Secretaria Municipal de Segurança Alimentar e Nutricional (SMSAN, tema Equipamentos " +
      "Comerciais): quem tem permissão de uso de mercado, sacolão ou feira livre pede alterações nela; o uso dos " +
      "espaços públicos que a SMSAN administra segue o Decreto Municipal nº 729/2024, que prevê uso gratuito e também " +
      "casos em que a autorização está sujeita a preço público. Defesa prévia, recurso e revogação da permissão têm " +
      "assuntos próprios, não cobertos aqui.",
    carta: [["permissao", "uso", "mercado", "sacolao", "feiras", "livres"], ["solicitar", "uso", "espaco", "publico"]],
    notFor: ["evento", "eventos"],
    noDocuments: true,
    subjects: [
      [7545, "Permissão de uso - mercado/sacolão/feiras livres", "Permissão de uso"],
      [7808, "Uso do espaço público - SMSAN", "Espaço público"],
    ],
    documents:
      "na permissão de uso, preencher todos os dados da permissão e detalhar o pedido (fotos e documentos podem ser " +
      "anexados); para aumentar a metragem, informar a metragem pretendida e em quais unidades; para afastamento, a data de " +
      "início e de fim; para incluir ou mudar estrutura comercial ou ramo de produto, fotos ajudam; no uso do espaço " +
      "público, a página só explica o Decreto 729/2024 e não lista documentos.",
  }, ALVARAS_3_AT),
  lote_cadastramento_regularizacao: {
    title: "Lote: cadastramento ou regularização no Cadastro Técnico da SMU (o que conferir antes de pedir)",
    what:
      "Pedido ao Departamento de Cadastro Técnico (UCT) da Secretaria Municipal do Urbanismo para cadastrar um lote ou " +
      "gleba que não consta de planta de loteamento aprovada (cadastramento) ou para reconhecer o lote como está no " +
      "Registro de Imóveis quando ele difere da planta aprovada (regularização). Segundo o manual de 2025 do UCT, quem " +
      "solicita é o responsável técnico pelo projeto, no portal da Prefeitura, com login e-Cidadão. O CuritibAI não " +
      "preenche nem envia nada.",
    carta: [["lote", "cadastramento"], ["lote", "regularizacao"]],
    notFor: ["cancelamento", "retificacao"],
    fromDocument: uctSources(
      ", the Manual do Usuário of the Parcelamento do Solo (April 2025, 29 pages, mid.curitiba.pr.gov.br/2025/00460700.pdf, no rights notice seen)",
    ),
    note:
      "Guide note (lote_cadastramento_regularizacao): the Carta link is the Serviço Digital portal (servicodigital.curitiba.pr.gov.br, " +
      'robots.txt "Disallow: /"), which was not read; the form fields come from the 2025 manual\'s screens and may have changed: ' +
      "the conditions the portal shows now are the ones that count. The Guia de Serviço pages (document list of each modality) " +
      'were not read. No fee amount, no deadline for the analysis. Matched by the words of two titles. ',
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Regulamentação da documentação - Lote Resolvido\" da SMU e conferir qual caminho serve. Antes de " +
          "pedir, comparar a matrícula, a planta de loteamento ou o projeto de parcelamento aprovado, a Consulta Informativa " +
          "de Lote (CIL) ou a Declaração Unificada de Cadastro de Imóvel (DUCI) e o levantamento topográfico: os dados devem " +
          "coincidir entre si e com o que existe no local. Cadastramento: lote ou gleba que não integra planta de loteamento " +
          "aprovada, conforme o título do Registro de Imóveis, com acesso por sistema viário existente e com a destinação de " +
          "áreas públicas ao Município. Regularização: a matrícula (área ou dimensões) bate com o levantamento, mas diverge da " +
          "planta aprovada e da CIL; só mudam a planta e os dados cadastrados na Prefeitura. Se o erro está na matrícula, a " +
          "regularização não serve: a retificação administrativa é pedida no Registro de Imóveis e, com a nova matrícula, o " +
          "proprietário protocola processo na Prefeitura para atualizar o cadastro.",
        `${UCT}Conteudo/regulamentacao-da-documentacao-lote-resolvido/350`,
      ),
      openFixed(
        "Abrir a página \"Orientações para Prova de Domínio do Imóvel\" da SMU. Ela diz que a prova de domínio é a matrícula ou " +
          "a transcrição e que pendências podem atrasar ou impedir a aprovação; cada caso é avaliado pelo responsável técnico. " +
          "Exemplos da página (os outros casos dependem do imóvel, leia a página): nome do cônjuge ou regime de bens, certidão " +
          "de casamento; divórcio, certidão de divórcio; proprietário falecido com inventário em andamento, certidão de óbito e " +
          "a decisão ou escritura que nomeou o inventariante. Só se o projeto abre novas matrículas (unificação, subdivisão), a " +
          "página lista ainda locação, usufruto, penhora, hipoteca e alienação fiduciária, cada uma com a sua exigência.",
        `${UCT}Conteudo/orientacoes-para-prova-de-dominio-do-imovel/351`,
      ),
      openFixed(
        "Abrir a página \"Manuais e Modelos UCT\" da SMU. Ela pede não salvar os arquivos e usar sempre os links da página, que " +
          "têm a versão atual: o manual do usuário do Parcelamento do Solo (lista a versão de maio de 2025) e os modelos do projeto, " +
          "do levantamento topográfico, do carimbo e do termo de responsabilidade do proprietário. Pelo manual de abril de 2025 (telas " +
          "do exemplo de unificação, páginas 13 a 17; as dos outros tipos podem diferir): " +
          "o tipo da solicitação é Unificação, Subdivisão, Regularização ou Cadastramento (mais de um ao mesmo tempo é possível); " +
          "o formulário pede a indicação fiscal e a matrícula ou transcrição atualizada (data de até 90 dias retroativos), os dados " +
          "do proprietário com o termo de responsabilidade assinado, os dados do responsável técnico e, no projeto, respostas " +
          "(APA ou APP, órgão externo, alinhamento, áreas públicas) que abrem ou fecham outros campos, mais o projeto assinado " +
          "digitalmente pelo responsável técnico e a ART, RRT ou TRT. Os anexos variam conforme as respostas; o formulário e os " +
          "guias de serviço dizem quais.",
        `${UCT}Conteudo/manuais-e-modelos-uct/349`,
      ),
      OPEN_CARTA_ONLINE,
      {
        action:
          "Preencher o formulário do serviço (o responsável técnico entra com o e-Cidadão e escolhe o tipo de solicitação). " +
          "Não peça para ver nem revisar esses dados nesta conversa.",
        consent: "O responsável técnico preenche o formulário e anexa os documentos no site oficial. O assistente não pede esses dados.",
        types: ["indicação fiscal, dados do proprietário e do responsável técnico", "matrícula, projeto, ART e termo de responsabilidade, só no site oficial"],
      },
      {
        action:
          "Concluir o formulário. O manual diz que o responsável técnico declara antes que o projeto representa as intenções do " +
          "proprietário e que as dimensões e a área batem nos documentos e no local; só se declarar.",
        consent: "Enviar o pedido à Prefeitura, no site oficial. Só se o responsável técnico confirmar; ele anota o número de protocolo.",
      },
      {
        action:
          "Explicar o que vem depois, pelo manual: a guia de recolhimento fica no \"Meu Painel\" (o valor não consta no manual; a " +
          "isenção é só para órgãos públicos); a análise só começa depois do pagamento e da compensação bancária, que pode levar " +
          "até 3 dias úteis; a guia vencida cancela o processo. Pendências chegam como parecer, que se responde no \"Meu Painel\" " +
          "em \"Atender\". Sem transferência de área ao Município, o projeto aprovado sai como prancha assinada para baixar; com " +
          "transferência, segue a escritura de doação e a matrícula em nome do Município, depois ativa a indicação fiscal e sai a " +
          "nova CIL. Não prometa prazo nem resultado.",
        consent: "O responsável técnico ou o proprietário paga a guia por conta própria. O assistente nunca digita dados de cartão, senha de banco ou código PIX.",
        types: ["dados de pagamento, só no banco ou no meio que a guia indicar"],
      },
      {
        action:
          "Dúvidas sobre cadastramento e regularização: e-mail cadastrotecnico@curitiba.pr.gov.br; atendimento do Cadastro " +
          "Técnico só com dia e hora marcados na Agenda Online (guia agenda_online), segundo a página \"Plantão Técnico\" da SMU.",
      },
    ],
  },
  prancha_autenticada_lote: {
    title: "Planta aprovada do lote (prancha autenticada): consulta e download no Mapa Cadastral",
    what:
      "Cópia da planta de loteamento ou do projeto de parcelamento aprovado de um lote. Segundo a página \"Lote Resolvido\" da " +
      "SMU, a cópia autenticada da planta aprovada do lote sai direto no Mapa Cadastral online, sem protocolo nem processo " +
      "administrativo. O manual do Cadastro Técnico (2ª edição, fevereiro de 2022) mostra a busca do lote e onde ficam as " +
      "plantas e os projetos. O CuritibAI não consulta o mapa por você.",
    carta: [["prancha", "autenticada", "loteamento", "projeto", "croqui"]],
    fromDocument: uctSources(
      ", the Manual do Usuário \"Consulta de Plantas de Loteamento e Projetos de Parcelamento Aprovados\" (2nd edition, February 2022, 12 pages, mid.curitiba.pr.gov.br/2022/00336019.pdf)",
    ),
    note:
      "Guide note (prancha_autenticada_lote): the Carta link is the Mapa Cadastral of GeoCuritiba (geocuritiba.ippuc.org.br/mapacadastral), " +
      "which is not on this tool's link allowlist and was not opened: the screens are described from the 2022 manual and may have " +
      "changed. The page says the authenticated copy is obtained there; the manual calls the file \"doc original\" and does not " +
      "say whether it is the authenticated one, so ask the Cadastro Técnico if a stamped copy is required. No fee is mentioned. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Regulamentação da documentação - Lote Resolvido\" da SMU e ler a parte \"Prancha Autenticada do Lote\".",
        `${UCT}Conteudo/regulamentacao-da-documentacao-lote-resolvido/350`,
      ),
      {
        action:
          "Abrir o Mapa Cadastral online do GeoCuritiba (geocuritiba.ippuc.org.br/mapacadastral, o serviço que o link da Carta " +
          "indica). Este site não está na lista de links desta ferramenta: o cidadão digita o endereço no navegador.",
        consent: "O cidadão digita o endereço do site no navegador. Nenhum dado pessoal é digitado nesta etapa.",
      },
      {
        action:
          "Explicar a busca, pelo manual de 2022: no menu \"Localizar\", aba \"Lote\", informar a indicação fiscal (que consta no " +
          "carnê do IPTU) ou o endereço da testada, com o nome oficial da rua e a numeração oficial do lote; em lote de esquina " +
          "sem resultado, tentar a outra testada. Não peça esses dados nesta conversa.",
        consent: "O cidadão digita a indicação fiscal ou o endereço no site oficial. O assistente não pede esses dados.",
        types: ["indicação fiscal ou endereço do lote, só no site oficial"],
      },
      {
        action:
          "Explicar o resultado, pelo manual: a aba \"Planta\" lista as plantas de loteamento aprovadas que incidem no lote e a aba " +
          "\"Projeto\" os projetos de unificação, subdivisão, regularização e cadastramento, além do projeto de rua (pode faltar " +
          "em alguns lotes; dúvidas: projetoderua@curitiba.pr.gov.br). Escolhida a planta, o arquivo é baixado em \"Download do doc " +
          "original\". Se o lote não tem projeto aprovado, o mapa avisa, e o caso é de cadastramento (guia do serviço \"Lote - " +
          "Cadastramento\"). O croqui foreiro ainda estava sendo disponibilizado: se não achar, pedir por cadastrotecnico@curitiba.pr.gov.br.",
      },
    ],
  },
  consulta_informativa_lote: {
    title: "Consulta Informativa de Lote (CIL, antiga guia amarela): o que ela mostra e o que conferir nela",
    what:
      "A CIL (antiga guia amarela) traz os dados oficiais do lote na Prefeitura. Segundo a SMU, quem vai construir, " +
      "subdividir, unificar ou regularizar um lote confere a CIL contra a matrícula, a planta ou o projeto aprovado e o " +
      "levantamento topográfico, e nela vê a situação dos alvarás de construção do lote. O CuritibAI não emite a CIL.",
    carta: [["consulta", "informativa", "lote", "cil"]],
    notFor: ["alerta", "alertas", "bloqueios"],
    fromDocument: uctSources(
      ", the Manual do Usuário \"Consulta de Plantas de Loteamento e Projetos de Parcelamento Aprovados\" (2nd edition, February 2022, mid.curitiba.pr.gov.br/2022/00336019.pdf) and the Parcelamento do Solo manual (April 2025, mid.curitiba.pr.gov.br/2025/00460700.pdf)",
    ),
    note:
      "Guide note (consulta_informativa_lote): the Carta link is guiaamarela.curitiba.pr.gov.br, whose robots.txt answered 403, so the " +
      "host was not read: how the CIL is requested there, its fee and its layout are not described. The 2022 manual says the CIL " +
      "can also be issued from the lot's data in the Mapa Cadastral (geocuritiba.ippuc.org.br, not on this tool's link allowlist); " +
      "that manual may be out of date. Matched by the title words with \"CIL\". ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      {
        action: "Abrir o serviço online que a Carta indica (guiaamarela.curitiba.pr.gov.br). O que esse site pede e mostra não foi visto aqui.",
        consent: "Abrir o serviço online oficial no navegador do cidadão. Nada é digitado.",
        link: "carta_online",
      },
      {
        action:
          "Outro caminho, em outro site, pelo manual de 2022 do Cadastro Técnico: no Mapa Cadastral do GeoCuritiba, a busca pede a " +
          "indicação fiscal (no carnê do IPTU) ou o endereço da testada, com o nome oficial da rua e a numeração oficial do lote; a " +
          "barra lateral mostra os dados oficiais do lote e permite emitir a CIL. Não peça esses dados nesta conversa.",
        consent: "O cidadão digita a indicação fiscal ou o endereço no site oficial. O assistente não pede esses dados.",
        types: ["indicação fiscal ou endereço do lote, só no site oficial"],
      },
      openFixed(
        "Abrir a página \"Lote Resolvido\" da SMU e conferir a CIL: matrícula, planta de loteamento ou projeto aprovado e CIL (ou " +
          "DUCI) devem trazer as mesmas informações, iguais ao que existe no local; o levantamento topográfico ajuda. Se não " +
          "baterem, a página indica os caminhos: regularização de lote, retificação administrativa no Registro de Imóveis ou a " +
          "prancha autenticada do lote.",
        `${UCT}Conteudo/regulamentacao-da-documentacao-lote-resolvido/350`,
      ),
      openFixed(
        "Abrir a página \"Alvarás de Construção Cadastrados no Lote\" da SMU: para unificar ou subdividir, a CIL mostra a " +
          "situação de cada alvará do lote (substituído ou cancelado, em andamento ou obra concluída) e a SMU diz o que pedir em " +
          "cada uma antes do projeto (cancelamento, alteração do alvará, alvará de demolição ou de reforma).",
        `${UCT}Conteudo/alvaras-de-construcao-cadastrados-no-lote/452`,
      ),
      {
        action:
          "Dúvidas sobre dados do lote e processos em andamento: e-mail cadastrotecnico@curitiba.pr.gov.br; atendimento " +
          "do Cadastro Técnico só com dia e hora marcados na Agenda Online (guia agenda_online), segundo a página \"Plantão Técnico\" da SMU.",
      },
    ],
  },
  cancelamento_parcelamento_solo: {
    title: "Cancelamento de projeto aprovado de unificação ou subdivisão de lotes ainda não levado ao Registro de Imóveis: pedido no PROCEC",
    what:
      "Cancelamento de um projeto de unificação e/ou subdivisão de lotes já aprovado pela Secretaria Municipal do Urbanismo, " +
      "desde que ainda não tenha sido levado ao Registro de Imóveis. Segundo o assunto do PROCEC (Urbanismo, tema Cadastro " +
      "Técnico), ele se refere apenas à unificação e/ou subdivisão, e os lotes voltam à configuração anterior à aprovação, " +
      "com novas indicações fiscais. O CuritibAI não preenche nem envia nada.",
    carta: [["cancelamento", "projeto", "aprovado"]],
    notFor: ["alvara", "demolicao", "pranchas"],
    fromDocument: {
      checkedAt: IMOVEL_6_AT,
      licenseNote:
        `Guide written by this project on ${IMOVEL_6_AT} from the public detail of PROCEC subject 6993 (procec.curitiba.pr.gov.br, ` +
        "the text shown before login), in this project's own words. Carta links come from your local copy of the Prefeitura's " +
        "Carta de Serviços. ",
    },
    note:
      "Guide note (cancelamento_parcelamento_solo): written from PROCEC subject 6993 as read on 2026-12-11. The Carta link is " +
      "the PROCEC protocol list, with no subject code: the match rests on item 10 of the subject, which points to the Carta page " +
      "of this service (760), and on the Carta excerpt, which is the subject's first sentence. The screens after the e-Cidadão " +
      "login were not seen. The page names no document but the owners' authorization, no fee amount and no analysis deadline. " +
      "The model of the anuência term is linked by the page on www.curitiba.pr.gov.br (robots.txt 403), which was not opened. " +
      "Rules may change: follow what the PROCEC page says. If a link fails, open procec.curitiba.pr.gov.br and pick the " +
      "subject, or use the Central 156 (phone 156). ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        'Abrir no PROCEC o assunto "Cancelamento projeto parcelamento do solo" e conferir as condições antes de pedir. Vale só ' +
          "para projeto de unificação e/ou subdivisão de lotes que ainda não foi levado ao Registro de Imóveis. Quem pede é o " +
          "proprietário registrado na matrícula ou o procurador. Os lotes voltam à configuração anterior à aprovação do projeto " +
          "e ganham novas indicações fiscais; não dá para voltar à indicação fiscal anterior, porque o histórico do lote é preservado.",
        `${PROCEC_HOME}6993`,
      ),
      {
        action:
          "Avisar o cidadão do que a página diz sobre custo e débitos: o cancelamento pode gerar suplementação de IPTU, conforme " +
          "análise da Secretaria Municipal de Finanças, e a Prefeitura pode pedir a quitação total dos débitos municipais do " +
          "imóvel relativos ao ano vigente para deferir o pedido. A página não traz valores.",
      },
      {
        action: "Entrar no PROCEC com a conta e-Cidadão (o site também mostra o login ISS-Curitiba).",
        consent: "O cidadão entra no PROCEC e digita ali o login. O assistente não digita a senha.",
        types: ["CPF e senha do e-Cidadão, ou o login ISS-Curitiba"],
      },
      {
        action:
          "Preencher o pedido no PROCEC. O único documento que a página cita é a autorização: havendo mais de um proprietário " +
          "registrado, todos precisam anuir com autorização assinada, anexada ao processo (a página linka um modelo de termo de " +
          "anuência, em outro endereço da Prefeitura que não foi aberto aqui). Ela não lista outros documentos, e o que o PROCEC " +
          "pede depois do login não foi visto aqui.",
        consent: "O cidadão preenche o pedido e anexa a autorização no site oficial. Nada é enviado nesta etapa.",
        types: ["dados do pedido que o PROCEC pedir", "autorização assinada dos proprietários, só no PROCEC"],
      },
      {
        action:
          "Enviar o pedido e anotar o número do protocolo. A página não diz o valor da taxa nem como ou quando pagá-la; só diz que " +
          "um novo protocolo, depois de um indeferimento, exige novo recolhimento de taxa.",
        consent: "Enviar o pedido à Prefeitura pelo PROCEC. Só se o cidadão confirmar; ele anota o número de protocolo que o site mostrar.",
      },
      {
        action:
          "Explicar o que vem depois da análise do Departamento de Cadastro Técnico: se houver pedido de complementação, o prazo " +
          "para atender é de 30 dias depois da publicação do parecer, e só se admite uma complementação. O protocolo é " +
          "indeferido se os prazos e critérios não forem atendidos. A página não diz em quanto tempo a análise termina.",
      },
      {
        action:
          'Acompanhar o protocolo no próprio PROCEC ("Meus Protocolos"): a página diz que acompanhar é responsabilidade do ' +
          "interessado. Não prometa prazo nem resultado.",
        consent: "O cidadão acompanha e responde no PROCEC, com o login dele. Só envia algo se confirmar.",
      },
    ],
  },
  pavimentacao_projetos_vistorias: {
    title: "Pavimentação de ruas: aprovação do projeto e vistoria da obra na Secretaria Municipal de Obras Públicas (SMOP)",
    what:
      "Os projetos de obras de pavimentação de ruas do Município (loteamentos, vias locais, abertura de ruas como " +
      "condicionante de alvará de construção e outras) passam por análise e aprovação da SMOP, que também vistoria os " +
      "serviços. Segundo a página da SMOP e o procedimento de junho de 2019 que ela linka, o projeto é protocolado para " +
      "análise e a obra só pode começar depois da aprovação. O CuritibAI não protocola nem analisa nada.",
    carta: [["pavimentacao", "projetos", "vistorias"]],
    fromDocument: {
      checkedAt: IMOVEL_6_AT,
      licenseNote:
        `Guide written by this project on ${IMOVEL_6_AT} from the SMOP page "Pavimentação - Projetos e Vistoria" ` +
        "(obras.curitiba.pr.gov.br) and the procedure PDF it links (mid.curitiba.pr.gov.br/2019/00274129.pdf, June 2019 " +
        "revision, no rights notice seen), read that day, in this project's own words. The Carta page of the service " +
        "(servicos.curitiba.pr.gov.br) was not read. Carta links come from your local copy of the Prefeitura's Carta de Serviços. ",
    },
    note:
      "Guide note (pavimentacao_projetos_vistorias): the Carta entry has no online link; the SMOP page's title and first " +
      "paragraph are the Carta title and excerpt. The PDF is the June 2019 revision and predates the Decreto 255/2026 the page " +
      "now cites, so deadlines and lists in it may have changed; the guide gives the page's phones and hours, not the PDF's. " +
      "Annexes I and II of the PDF (technical criteria, meio-fio drawing) are not described. The Decreto (legisladocexterno) " +
      "was not opened. No fee amount: the R$ figures are the page's cost per km to measure the guarantee under the parcelamento decree, and the page " +
      "does not say to whom they apply. Follow what the SMOP page and its protocol say. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        'Abrir a página "Pavimentação - Projetos e Vistoria" da SMOP. Ela diz que o projeto de pavimentação de rua precisa ser ' +
          "analisado e aprovado pela SMOP, que também vistoria os serviços; que a execução é de responsabilidade do proprietário " +
          "e do responsável técnico (engenheiro ou arquiteto); e que obra feita sem autorização da Prefeitura sujeita a autuação e " +
          "multas (Lei 11.095/2004). Ela também diz que, em atendimento ao Decreto 255/2026 (procedimentos do parcelamento do solo " +
          "de glebas ou lotes), a garantia deve ser medida pelo custo do km: R$ 8,5 milhões por km em rua de tráfego leve e R$ 14,5 " +
          "milhões por km em rua de tráfego médio a pesado. A página não diz a quem nem em que casos isso se aplica.",
        SMOP_PAVIMENTACAO,
      ),
      {
        action:
          "Dizer onde protocolar, segundo a página: sede da SMOP, Rua Emílio de Menezes, 450, São Francisco; telefones (41) " +
          "3350-9666 e (41) 3350-9667; segunda a sexta, das 9h às 12h e das 14h às 17h. A página não diz se há protocolo online " +
          "nem taxa de análise. A página se dirige ao responsável técnico, que encontra ali os documentos exigidos; o PDF chama " +
          "quem protocola de requerente, empreendedor ou interessado. Não peça dados pessoais nesta conversa.",
      },
      openFixed(
        "Abrir o procedimento de aprovação (PDF, revisão de junho de 2019) que a página linka. Item 1, o que se protocola, com " +
          "índice da folha de cada documento: cópia do alvará de construção ou do parecer da SMU ou do IPPUC com as medidas " +
          "mitigadoras; documento do imóvel com a doação da área da rua, quando for o caso; projeto geométrico e de paisagismo ou " +
          "calçamento, aprovados no IPPUC; projeto de galerias de águas pluviais, aprovado na SMOP; sinalização horizontal e vertical " +
          "(e semafórica, se exigida), aprovada na SETRAN; projeto de iluminação pública, aprovado na COPEL (antes, " +
          "consultar a SMOP por escrito sobre a necessidade desse projeto e anexar o parecer dela ao processo); projeto de " +
          "contenção ou declaração de que não precisa; terraplenagem; e o projeto de pavimentação, com estudo de tráfego, " +
          "estudos geotécnicos e ensaios. A ART vem com o comprovante de quitação. Pelo PDF, só a doação da área da rua " +
          "(\"quando for o caso\") e a sinalização semafórica (\"se exigido\") são condicionais; os demais itens constam da " +
          "lista sem essa ressalva. Os elementos mínimos do projeto de pavimentação e dois anexos técnicos estão no PDF.",
        `${MID}2019/00274129.pdf`,
      ),
      {
        action:
          "Explicar o prazo do PDF: parecer em até 30 dias, contados do recebimento de toda a documentação. Protocolo incompleto " +
          "não é analisado nem corrigido, e o novo prazo de até 30 dias só começa quando o que faltava for entregue; se estiver " +
          "completo mas precisar de correções, conta-se novo prazo de até 30 dias de reanálise depois de protocoladas. O PDF é " +
          "de 2019, anterior ao Decreto 255/2026, e a página não repete esse prazo.",
      },
      {
        action:
          "Explicar o que vem depois da aprovação, pelo PDF: o Departamento de Pavimentação emite o Termo de Responsabilidade, " +
          "assinado pelo responsável legal do empreendimento, e só então a obra pode começar. A empresa executora precisa de " +
          "cadastro na SEPLAD e de comprovação de qualificação técnica, dela e do engenheiro responsável. No mesmo processo vão " +
          "a data de início da obra (com pelo menos 15 dias de antecedência), nome e contato da executora, ART da execução, " +
          "cronograma, alvará da COC e cópia do Termo assinado. A SMOP designa um fiscal; laboratório e topografia são do executor.",
      },
      {
        action:
          "Explicar a conclusão, pelo PDF: feitas as correções da fiscalização, o interessado pede por escrito à SMOP, no " +
          "protocolo, o Termo de Recebimento da Obra. A SMOP junta os termos de conclusão de drenagem e iluminação; os de " +
          "sinalização o interessado pede à SETRAN; a SMU vistoria calçamento, guias rebaixadas e rampas. Sai primeiro o Termo " +
          "Provisório; o Definitivo, 90 dias depois, se pedido e atendidas as observações do provisório. Obra sem projeto " +
          "aprovado ou sem acompanhamento da fiscalização fica sujeita ao Termo de Compromisso padrão da SMOP.",
      },
    ],
  },
  cohab_alvara_simplificado: {
    title: "Alvará simplificado de moradia popular da Cohab (projeto gratuito): o que a página da Cohab diz",
    what:
      "Segundo a página \"Projetos gratuitos para construção e ampliação\" da Cohab, famílias de Curitiba com renda mensal de " +
      "até cinco salários mínimos que vão construir ou ampliar a casa por conta própria podem ter o projeto e a orientação " +
      "técnica da Cohab, com o alvará simplificado para moradia popular, nas condições que a página lista. A Cohab decide cada " +
      "caso: o CuritibAI não diz se alguém se enquadra e não envia nada.",
    carta: [["alvara", "moradia", "popular"]],
    fromDocument: cohabSources("one page (Projetos gratuitos para construção e ampliação), the Contatos page and the Dúvidas Frequentes page"),
    note:
      "Guide note (cohab_alvara_simplificado): the page shows no date and no page read links to it (found by a web search, " +
      "then read directly); its phones and e-mail may be out of date, so the Alô Cohab line (Contatos and Dúvidas pages) is given too. " +
      "The page lists two documents only; it states no opening hours and does not say whether an appointment is needed. " +
      "Matched by the words of two titles. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Projetos gratuitos para construção e ampliação\" da Cohab e conferir as condições. Segundo a página: " +
          "é um serviço gratuito da Cohab para famílias de Curitiba com renda mensal de até cinco salários mínimos que vão " +
          "construir por conta própria ou ampliar; vale para moradia térrea de até 70 m², com todas as construções do lote " +
          "somando no máximo isso. O alvará simplificado só vale para residência térrea de até 70,00 m², em terreno onde as " +
          "construções não passem de 70,00 m² de área construída, em imóvel exclusivo de uso residencial e para quem não tenha " +
          "outro imóvel no município. A página diz que a Cohab responde pelo projeto e que o proprietário fica dispensado de " +
          "contratar responsável técnico para a obra. Quem confirma se o caso se enquadra é a Cohab.",
        `${COHAB}projetos-gratuitos-para-construcao-e-ampliacao/1860`,
      ),
      {
        action:
          "Dizer o que levar, segundo a página: comprovante de renda mensal de até 5 salários mínimos e documento do terreno " +
          "(escritura ou contrato de compra e venda). A página lista só esses dois; outros documentos podem ser pedidos no " +
          "atendimento, caso a caso, então confirme com a Cohab antes de ir.",
      },
      {
        action:
          "Atendimento, segundo a página: Setor de Aprovação de Projetos da Cohab, 5º andar da sede, Rua Barão do Rio Branco, 45; " +
          "telefones 3221-8074 ou 3221-8073; e-mail setpcohab@curitiba.pr.gov.br. A página não traz horário nem diz se precisa " +
          "agendar. Pelas páginas de contatos e de dúvidas da Cohab: " + ALO_COHAB + ". " + NO_MESSAGE,
      },
      {
        action:
          "Explicar o que a página diz sobre o depois: o alvará é entregue num prazo médio de 45 dias (média, não promessa); ao " +
          "terminar a obra o proprietário pede vistoria da Prefeitura para obter o CVCO (Certificado de Vistoria de Conclusão " +
          "de Obras), que permite averbar a edificação no cartório de registro de imóveis. Como vantagens a página lista o " +
          "projeto gratuito, a dispensa de responsável técnico pela obra e a isenção de taxas municipais e de INSS.",
      },
    ],
  },
  cohab_segunda_via_boleto: {
    title: "Cohab: segunda via do boleto da prestação (o que a página de dúvidas da Cohab diz)",
    what:
      "Segundo a página \"Dúvidas Frequentes\" da Cohab, o mutuário tira a segunda via do boleto da prestação nas agências " +
      "da Cohab, no site da Cohab ou pelo Alô Cohab. O CuritibAI não pede CPF nem CNR e não emite boleto: o cidadão faz isso " +
      "por conta própria.",
    carta: [["via", "boleto", "prestacao"]],
    fromDocument: cohabSources("the Dúvidas Frequentes, Endereços de atendimento and Contatos pages"),
    note:
      "Guide note (cohab_segunda_via_boleto): the Carta link (www2.cohabct.com.br) is not on the link allowlist and was not " +
      "read; the Dúvidas page says the site has a link \"Segunda via de boletos\", which points to a Carta page on " +
      "www.curitiba.pr.gov.br, not read either. No fee is stated. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Dúvidas Frequentes\" da Cohab, parte Prestações. Ela diz que a segunda via sai: nas agências da Cohab " +
          "que funcionam nas Ruas da Cidadania e nas sedes das Administrações Regionais; no site da Cohab, no link \"Segunda via de " +
          "boletos\"; ou pelo Alô Cohab, informando CPF e nome completo do titular do financiamento (nesse caso o boleto vem por e-mail).",
        COHAB_FAQ,
      ),
      {
        action:
          "Para obter o documento, a página diz ter em mãos o CNR (Código Numérico Reduzido) e o CPF do titular do financiamento. " +
          "O CNR está num boleto já pago, no terceiro campo do canto esquerdo (\"Nosso Número\"): são os seis algarismos que vêm " +
          "depois dos oito primeiros dígitos do número. O cidadão informa esses dados só no site da Cohab ou na agência; não peça " +
          "CPF nem CNR nesta conversa.",
        consent: "O cidadão digita o CPF do titular e o CNR no site da Cohab ou os informa na agência. O assistente não pede nem digita esses dados.",
        types: ["CPF do titular do financiamento", "CNR (Código Numérico Reduzido)"],
      },
      openFixed(
        "Se preferir uma agência, abrir a página \"Endereços de atendimento\" da Cohab: ela lista as agências com endereço e horário " +
          "de cada uma (os horários diferem). Segundo a página de dúvidas, as agências não atendem por telefone. Lista das " +
          "agências: " + facilities("cohab") + ".",
        COHAB_ENDERECOS,
      ),
      PAY,
      {
        action:
          "Para os financiamentos da Cohab, se uma prestação foi paga em duplicidade, a página de dúvidas diz que o crédito é " +
          "lançado automaticamente no mês seguinte; se não for, ir a uma agência com os dois comprovantes. Para outras dúvidas: " + ALO_COHAB + ". " + NO_MESSAGE,
      },
    ],
  },
  cohab_transferir_financiamento: {
    title: "Cohab: transferir imóvel com financiamento ativo (o que a página de transferência da Cohab diz)",
    what:
      "Segundo a página \"Transferência\" da Cohab, o mutuário ou morador atual agenda atendimento pela Agenda Online e vai a " +
      "uma agência com o comprador, levando os documentos que a página lista; depois da análise a Cohab entrega a lista " +
      "completa para concluir. O CuritibAI não agenda nem envia nada.",
    carta: [["transferir", "imoveis", "financiamento"]],
    fromDocument: cohabSources("the Transferência and Dúvidas Frequentes pages"),
    note:
      "Guide note (cohab_transferir_financiamento): the Transferência page shows no date. No fee is stated on these pages; the " +
      "Cohab site also has a Tabela de Tarifas, but the pages read do not say which item applies to a transfer, so the guide gives none. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Transferência\" da Cohab. Segundo a página, no dia e horário marcados o mutuário (ou o procurador) e o " +
          "comprador vão juntos à agência indicada. Vendedor (mutuário): RG, CPF do titular do financiamento e o contrato do " +
          "imóvel. Comprador: CPF, RG e certidão de nascimento ou casamento (e do cônjuge, se casado). Procurador: procuração e " +
          "substabelecimento, se houver, RG e CPF dele e RG, CPF e certidão de nascimento ou casamento do vendedor. A página diz " +
          "que depois da análise a Cohab entrega a lista completa de documentos para concluir a transferência: esta é a lista " +
          "inicial, não a final.",
        `${COHAB}transferencia/1862`,
      ),
      {
        action:
          "Conferir as condições que a página destaca: o comprador não pode ter outro imóvel quitado ou financiado em seu nome; " +
          "se for apartamento, o condomínio deve estar em dia; o IPTU deve estar quitado; as prestações do financiamento devem " +
          "estar em dia ou o contrato ter sido repactuado. Quem decide é a Cohab.",
      },
      openFixed(
        "Abrir a página \"Dúvidas Frequentes\" da Cohab, parte Compra de terceiros. Ela recomenda que comprador e vendedor " +
          "procurem a Cohab antes de fechar negócio para ver a situação do imóvel (prestações, cobrança judicial, condomínio); diz " +
          "que o contrato de gaveta não tem valor perante a Cohab e que o seguro habitacional só cobre sinistro quando o contrato " +
          "está no nome do comprador.",
        COHAB_FAQ,
      ),
      {
        action:
          "Agendar o atendimento pela Agenda Online (guia agenda_online); o cidadão escolhe dia e horário, o assistente não " +
          "agenda. Agências: " + facilities("cohab") + ". Dúvidas: " + ALO_COHAB + ". As páginas lidas não informam valor para a " +
          "transferência nem prazo. " + NO_MESSAGE,
      },
    ],
  },
  cohab_escritura: {
    title: "Cohab: escritura do imóvel financiado (o que as páginas da Cohab dizem)",
    what:
      "Segundo a página de dúvidas e a página \"Quitação\" da Cohab, depois de confirmada a quitação o mutuário pode iniciar o " +
      "processo da escritura na Cohab ou em cartório de sua preferência, com as condições que as páginas listam. O CuritibAI " +
      "não agenda nem envia nada.",
    carta: [["escritura", "definitiva", "imovel"], ["orientacao", "escritura", "registro"]],
    fromDocument: cohabSources("the Dúvidas Frequentes and Quitação pages"),
    note:
      "Guide note (cohab_escritura): neither page lists the documents for the escritura nor a fee or deadline; the Quitação " +
      "page describes the Carta de Encaminhamento in the context of the FCVS discount (contracts signed before 31 December " +
      "1987) and of negotiated debts, and does not say whether it is required in other cases. ",
    steps: [
      FIRST_STEP,
      CARTA_PAGE,
      openFixed(
        "Abrir a página \"Dúvidas Frequentes\" da Cohab, parte Prestações (depois de pagas todas as prestações). Ela diz que, " +
          "confirmada a quitação, o mutuário pode iniciar o processo de escritura procurando a Cohab ou um cartório de sua " +
          "preferência; para receber a escritura, as taxas de condomínio e o IPTU precisam estar em dia e a matrícula do imóvel " +
          "não pode ter ônus.",
        COHAB_FAQ,
      ),
      openFixed(
        "Abrir a página \"Quitação\" da Cohab. Ao descrever o pedido de desconto na quitação de contrato do Sistema Financeiro " +
          "de Habitação com cobertura do FCVS assinado antes de 31 de dezembro de 1987, ela diz que depois de pagar os boletos " +
          "liberados pela Cohab o mutuário providencia a escritura pedindo a Carta de Encaminhamento da Escritura na própria " +
          "agência, e que, se houve negociação de parcelas atrasadas ou de saldo devedor, a carta só é entregue depois da " +
          "quitação total da dívida. A página não diz se a carta é necessária em outros casos de quitação: pergunte à Cohab.",
        `${COHAB}quitacao/1861`,
      ),
      {
        action:
          "Para atendimento presencial, a página Quitação diz agendar pela Agenda Online (guia agenda_online); o cidadão agenda por " +
          "conta própria. Agências: " + facilities("cohab") + ". Dúvidas: " + ALO_COHAB + ", com CPF e nome completo do titular " +
          "do contrato, ditos só na ligação. As páginas lidas não listam documentos, valor nem prazo. " + NO_MESSAGE,
      },
    ],
  },
};
