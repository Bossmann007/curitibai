# Como contribuir

Obrigado por querer ajudar. O CuritibAI é TypeScript (Node.js 22.18.0 ou mais novo; o `.nvmrc`, 26.13.1, é a versão do dia a dia), com o SDK
oficial do MCP e o `zod`.

## Antes de começar

Rode `scripts/verify`. Ele precisa terminar com `verify: OK` antes e depois da sua mudança. Ele confere que nenhum
catálogo, export da URBS, saída do coletor de eventos ou página HTML capturada entrou no git e que todo link relativo
dos arquivos Markdown (README, `docs/` e estes guias) aponta para um arquivo e uma âncora que existem, e roda `npm ci`,
`tsc --noEmit`, `eslint`, os testes (`vitest`), o build, um teste do servidor por stdio e os limites de tempo de
`bus_stops_near`, `next_buses_near` e `bus_route_between`. Os testes rodam sem rede: toda chamada é simulada.

## Regras

- **Só fatos.** Do conteúdo de terceiros guardamos fatos (datas, horários, nomes de órgãos, endereços públicos) e
  links, nunca texto copiado (descrições, notícias, páginas inteiras). Fonte sem licença encontrada fica fora do
  repositório; o usuário guarda a cópia dele em `CURITIBAI_DATA_DIR`.
- **robots.txt e nada de contornar.** Confira o robots.txt de um host antes de usá-lo e registre em
  `docs/sources.md`. Um caminho que ele proíbe nunca é acessado. Um 401, 403, CAPTCHA ou login nunca é contornado:
  nada de trocar cabeçalhos, tentar de novo ou usar um navegador automatizado. `src/http.ts` já trata isso; não mude
  esse comportamento.
- **Nenhum dado pessoal.** Nem no código, nem em testes, nem em fixtures, nem em issues. Use valores inventados. CPF
  de teste tem dígito verificador inválido (um teste confere), exceto `123.456.789-09` nos testes que checam o
  mascaramento de um CPF válido (`test/pncp.test.ts` e `test/fetchEvents.test.ts`). Uma ferramenta nova não devolve nomes de pessoas físicas, e texto livre passa pelo mesmo mascaramento
  de contato que os objetos do PNCP.
- **Fonte nova ou alterada.** Atualize `docs/sources.md` (formato, termos, robots.txt, data da checagem), as
  licenças em [docs/licences.md](docs/licences.md), o `license_note` da ferramenta e o `CHANGELOG.md`. Host novo entra em `ALLOWED_HOSTS`
  (`src/config.ts`) e na lista de hosts de [docs/privacy.md](docs/privacy.md#details).
- **Só leitura.** Nenhuma ferramenta grava, faz login, paga, agenda ou abre protocolo.

As decisões que dão forma ao projeto (só fatos de fontes sem licença, coleta noturna no branch `data`, o limite de
requisições por host, nada de acesso automático a hosts que proíbem) estão em [docs/adr/](docs/adr/README.md). Uma
mudança que contraria uma delas traz uma ADR nova no mesmo pull request.

## Fluxo do pull request

1. Crie um branch a partir de `main`.
2. Faça a mudança com teste. Comportamento novo vem com teste que falhava antes.
3. Atualize README, `docs/tools.md` (e os outros arquivos de `docs/` afetados) e `docs/sources.md` quando o
   comportamento mudar, e adicione um fragmento `changes/<branch>.md` (entrada do CHANGELOG e spec). Não mude a versão,
   o `CHANGELOG.md` nem o `SPEC.md`: isso fica para o pull request de release
   ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md), em `docs/development.md`).
4. Rode `scripts/verify`.
5. Abra o pull request para `main` com o modelo preenchido e o fim da saída do `scripts/verify`. O
   `scripts/verify` local é a verificação obrigatória; o workflow `.github/workflows/verify.yml` está configurado para
   rodar o mesmo script em pull requests.
6. Depois do merge de um pull request de release, que muda a versão (`package.json` e um novo `## X.Y.Z` no `CHANGELOG.md`),
   quem faz o merge cria a tag no commit de merge e a envia: `git tag vX.Y.Z && git push origin vX.Y.Z`
   ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Até a tag existir, `scripts/verify` falha na `main`
   de um clone com tags (`main is at X.Y.Z with no tag vX.Y.Z`), e a versão seguinte falha em qualquer branch.

## Tamanho do pull request

Pull requests pequenos, até cerca de 400 linhas alteradas (adicionadas mais removidas, contra a base). O passo
"PR-size" do workflow `verify.yml` (`scripts/pr-size.mjs`, só em pull requests) falha acima de 400. Testes contam
(`test/` entra na soma). Não contam: `package-lock.json`, arquivos `*.lock` de qualquer pasta e os dois snapshots
gerados `test/fixtures/tool-contracts.json` e `test/fixtures/structured-outputs.json`. Um arquivo renomeado ou movido
(por exemplo dentro de `docs/`) conta só as linhas editadas, porque o git detecta a renomeação; um arquivo movido de um
caminho que não conta (lockfile ou snapshot) para fora conta inteiro. Texto copiado de um arquivo para outro novo (por
exemplo um trecho do README que vira um arquivo em `docs/`) não é renomeação e conta inteiro. Linhas apagadas em
`changes/` não contam: o pull request de release só move os fragmentos para o `CHANGELOG.md` e o `SPEC.md`.
Um pull request de release verificado não tem limite: o script refaz o `scripts/release.mjs` sobre os fragmentos da
base e isenta só quando os cinco arquivos de release batem byte a byte e nada mais mudou (ADR 0016), porque esse texto
já contou nos pull requests dos fragmentos.

Fora o release verificado, acima de 400 só passa com uma linha visível no corpo do pull request (dentro de um
comentário HTML ou de um bloco de código ela não vale), e só por dois motivos que o script confere:

- `Large PR because: generated: <caminho>[, <caminho>]`: os arquivos nomeados que estão no diff e têm `@generated`
  ou `DO NOT EDIT` (maiúsculas) nas primeiras 10 linhas deixam de contar, e o resto precisa caber em 400.
- `Large PR because: mechanical rename ANTIGO -> NOVO` (dois identificadores literais): em cada arquivo contado,
  toda linha removida com ANTIGO trocado por NOVO tem de ser igual à linha adicionada que faz par com ela, e nenhuma
  outra linha muda. Reescrita, arquivo novo ou só com remoções não passa.

O script confere o marcador e o formato, não a verdade: marcar à mão um arquivo escrito à mão aparece no diff e é
problema de revisão. Qualquer outro motivo (uma ferramenta nova, "testes", "fixtures") não vale: divida o pull request. Editar o corpo roda
o workflow de novo.

Ideia de fonte nova: use o formulário
[Sugerir uma fonte de dados](https://github.com/Bossmann007/curitibai/issues/new?template=data-source.yml) antes de
escrever código. Falha de segurança: veja [SECURITY.md](SECURITY.md).
