// Source of guides/guides.json (docs/adr/0019), GuideDef shape; each id keeps a remote() stub (title, routing) in GUIDES.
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
};
