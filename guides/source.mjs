// Source of guides/guides.json (docs/adr/0019): guides read at run time, by id, in the GuideDef shape of
// src/tools/cityServiceGuide.ts. After a change run `node scripts/build-guides.mjs` and update GUIDES_SHA256.
// Each id keeps a stub with its title and Carta routing in GUIDES (remote()); step 1 must equal FIRST_STEP there.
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
    // The voucher is another guide (since 0.42.0); "Vale-Creche" folds to the words "vale" and "creche". Words, not a
    // phrase: a creche title with "vale" in another sense (a place name) would also go to vale_creche. Accepted: no
    // such Carta title is known, and that guide sends the citizen back to this one for the waiting list.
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
};
