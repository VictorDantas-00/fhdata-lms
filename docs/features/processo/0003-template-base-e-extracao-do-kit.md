# Template-base e extração do kit

**Status:** em-desenvolvimento
**Responsabilidade:** processo
**Branch:** feature/infra-INFRA05/template-base-e-extracao-do-kit
**Autor:** Adriano Rodrigues · **Data:** 2026-12-15

> Esta spec é também o **estado** da feature. O que o git sabe (commits, arquivos,
> camadas tocadas) é calculado pelo hook e não se escreve aqui. O que mora aqui é o
> que nenhum commit guarda: intenção, próximo passo e dívida.

## Estado

<!-- kit:camadas -->
- [x] prisma — não se aplica, feature de ferramental e processo
- [x] service — não se aplica, feature de ferramental e processo
- [x] controller — não se aplica, feature de ferramental e processo
- [x] route — não se aplica, feature de ferramental e processo
- [x] ui — tocada só na borda: `layout.tsx` trocou `./globals.css` pelo alias `@/`, exigido pela regra do kit. Nenhum componente, rota ou estilo mudou
- [x] teste — 10 casos para o gate de cobertura aqui e 13 para o instalador no repositório do kit, os dois conferidos por mutação. Os hooks `estado.mjs` e `contrato.mjs` seguem sem suíte: é a dívida de 2026-10-08, registrada em `docs/divida.md`, não camada em aberto desta branch
- [x] doc — índice de ADR derivado, CHANGELOG, lista de conciliação; falta o README do template-base (Fase 4)
<!-- /kit:camadas -->

**Próximo passo:** Fase 5 — a skill `/criar-projeto`. **Não depende de ninguém.** Fases 0 a 4 fechadas; o kit está em `v1.9.1` na organização e este repositório é o `template-base`.

## Problema / motivação

A spec [0002](./0002-kit-como-lib-e-templates.md) preparou a extração e não a executou. Os
sete critérios dela mediam o desenho — ADRs escritos, frota revisada, gate de cobertura
implementado — e todos estão verdes com o escopo intacto: o kit não saiu daqui, nada foi
publicado, e este repositório ainda não é `template-base`. A própria 0002 registra o
diagnóstico e a exigência: *"a próxima spec precisa de critério que fale do escopo, não só
da preparação."*

Esta spec é essa. Ela não decide nada novo — os ADRs 0024 a 0029 já decidiram topologia,
divisão em dois pacotes, manifesto de versões, renumeração de ADR semeado, cobertura e a
precedência do lado de dados. O que falta é execução, em ordem que respeite as dependências.

## Escopo

**Entra:**

- **Fase 0 — conformidade do template-base.** `eslint.kit.mjs` somado e exercitado;
  `engines.node` alinhado ao ADR-0026; `.fhkit.json` criado e lido pelos dois gates;
  `docs/adr/README.md` resolvido; destino dado aos 5 comandos órfãos.
- **Fase 1 — o instalador aprende, ainda morando aqui.** `DIRS_DO_KIT` corrigido; sementes
  sem número com renumeração na instalação (ADR-0027); suíte Vitest para `estado.mjs`,
  `contrato.mjs` e `kit.mjs`; `kit sync` cobrindo sementes.
- **Fase 2 — `fh-kit` nasce.** Monorepo `yarn workspaces` com `packages/kit` e
  `packages/kit-next`; os dois lints de fronteira desde o primeiro dia; `versoes.json` e
  `kit versoes`.
  Os **cinco comandos órfãos** (`continue`, `criar-testes`, `finish-feature`, `grill-me`,
  `iniciar-feature`) vão todos para `@fhdata/kit` — decidido em 2026-12-15, preservando-os
  em vez de deixar o corte matá-los.
- **Fase 3 — distribuição.** Deixou de ser publicação em registry (ADR-0031): o canal é o
  repositório privado por git. Sobra fixar a tag `v1.8.1` e exercitar a instalação a partir
  dela num repositório limpo.
- **Fase 4 — este repositório vira `template-base`**, esvaziado do kit e reconstituído por
  `npx`, renomeado, com README do fluxo novo.
- **Fase 5 — `/criar-projeto`** instalada globalmente e provada criando um projeto real.

**Não entra (fora de escopo):**

- `fh-dbt-utils` (ADR-0029). Corre em trilha paralela, destravada por credencial de
  warehouse — não bloqueia nem é bloqueado por nada aqui. Ver "Decisões em aberto".
- Os outros 7 templates.
- Extração de módulos de domínio (auth, tenant, RBAC, auditoria).
- `kit raio-x` · `kit adotar` · `/aproximar` (ADR-0019) — corte posterior.
- Corrigir os achados da revisão nos projetos da frota.

## Comportamento / fluxos

O fluxo-alvo é o da spec 0002 e não muda: `/criar-projeto` numa pasta vazia → entrevista →
`clone --depth 1` do template → `rm -rf .git` + `git init` → renomeação → `npx` sobre a URL
git do `fh-kit`, **com a tag fixada** → `ansible/project.yml` → `yarn install` →
`dev:up` → `db:migrate` → `db:seed` → primeiro commit.

O que esta spec acrescenta é o **teste de integração do mecanismo** (Fase 4.2): depois de
esvaziar este repositório dos arquivos do kit, reinstalá-los por `npx` tem de devolver o
repositório ao estado funcional anterior. Se não devolver, a extração está errada — e a
renumeração da Fase 1.2 é exercitada de verdade contra os ADRs `0001`–`0008` que ficam.

## Conciliação pendente antes de empacotar

Levantado em 2026-12-15, depois da decisão de preservar os cinco comandos órfãos. O kit
hoje carrega **dois desenhos de continuidade de sessão ao mesmo tempo** — o anterior ao kit,
baseado em `docs/PROGRESS.md`, e o dos ADR-0032/0033, baseado em estado derivado do git mais
a spec da feature. Empacotar sem resolver distribui a contradição para os oito templates.

| # | Conflito | Evidência | Decide |
|---|---|---|---|
| 1 | **Dois `PROGRESS.md`, com designs opostos** | `PROGRESS.md` na raiz (semente do kit) diz que estado de feature mora na spec e que o hook calcula o resto; `docs/PROGRESS.md` diz ser "o estado real do andamento", com `## Feito` / `## Próximo` / `## Decisões recentes` | ADR-0033 |
| 2 | **O `CLAUDE.md` deste repositório ensina o desenho antigo** | linhas 61–67: manda ler `docs/PROGRESS.md` no início da sessão e atualizá-lo no fim. O `modelo/CLAUDE.md` do kit já está certo (cita `PROGRESS.md` só como prioridade e bloqueios) | ADR-0032 e 0010 |
| 3 | **`continue.md` codifica o desenho antigo** | "`docs/PROGRESS.md` é a fonte da verdade sobre onde a feature parou"; manda escrever em seções que só existem no arquivo de `docs/` | ADR-0033 |
| 4 | **`iniciar-feature.md` × `/feature` (modo abrir)** | os dois checam git, geram ID por escopo, criam branch, mapeiam camadas e dão briefing. `/feature` manda parar em 2 perguntas; `iniciar-feature` faz 7 etapas, uma pergunta por vez | — |
| 5 | **`finish-feature.md` × `/fechar`** | `finish-feature` não conhece a spec nem o contrato de estado: fecha a feature sem atualizar o arquivo que **é** o estado. Em compensação roda `yarn build`, que o `/fechar` não roda | ADR-0033 e 0011 |
| 6 | **Comando `criar-testes` × skill `criar-testes`** | mesmo nome, mesmo papel, dois caminhos. O comando pergunta o alvo; a skill dispara sozinha ao fim da implementação | ADR-0023 |

`grill-me.md` é o único dos cinco sem conflito: 7 linhas, agnóstico de stack, chama as skills
`grilling` e `documentar-regra-negocio`. Vai para `@fhdata/kit` como está.

**O que isto não é:** não é proposta de apagar os comandos — essa decisão já foi tomada no
sentido oposto, e vale. É a lista do que precisa ser reescrito para que os cinco convivam com
os quatro do kit sem ensinar duas verdades.

## Impacto técnico

- **Banco:** nenhum.
- **API:** nenhuma.
- **UI:** nenhuma.
- **Repositórios:** nascem `fh-kit` e `template-base` na organização;
  `adrianorodrigue-s/poupa_token` é origem de migração, não destino.
- **Ferramental:** `.claude/`, `scripts/kit.mjs`, `eslint.kit.mjs` e as sementes saem daqui
  na Fase 4. `package.json`, `.gitignore` e `eslint.config.mjs` mudam.
- **Quebra para quem consome este repositório como boilerplate** — daí o peso `major`.

## Regras de negócio relacionadas

Nenhuma — feature de ferramental, sem regra de domínio.

## Critérios de aceite

> Diferente da 0002, cada critério abaixo fala de **escopo entregue**, não de preparação.

<!-- kit:criterios -->
- [x] `eslint.kit.mjs` somado ao `eslint.config.mjs`, com as 4 regras rodando contra `src/` e `yarn lint` verde
- [x] `engines.node` declara `^22.13.0 || ^24` (ADR-0026 nível 1)
- [x] `.fhkit.json` existe e é a fonte do teto do ratchet e do piso por arquivo — nenhum dos dois cravado em código
- [x] `docs/adr/README.md` gerado ou apagado, sem tabela manual desatualizada (ADR-0015)
- [x] Os 5 comandos órfãos têm destino registrado: vão para o kit ou saem do repositório
- [ ] Os 6 conflitos de conciliação resolvidos antes de os comandos entrarem no pacote — nenhum template recebe dois desenhos de continuidade de sessão
- [x] `DIRS_DO_KIT` não reivindica mais `.claude/skills/` inteira
- [x] Semente de ADR não chega com número cravado, e a instalação renumera a partir do maior existente (ADR-0027)
- [x] `estado.mjs`, `contrato.mjs`, `kit.mjs` e `cobertura-arquivos-novos.mjs` têm suíte que monta repositório git temporário por caso — 17 casos para os dois hooks e 13 para o instalador (`node:test`), 10 para o gate de cobertura (Vitest). Todas conferidas por mutação
- [x] `fh-kit` existe na organização, com `packages/kit` e `packages/kit-next` em workspaces
- [x] O lint de fronteira falha quando `@fhdata/kit` menciona Next, Prisma, React ou Atomic Design (ADR-0025 regra 2) — ratchet com piso de 27 menções, semeadura única, `--atualizar` recusando aumento
- [ ] O lint de semente falha quando uma semente cita número de ADR irmão (ADR-0027)
- [ ] `versoes.json` publicado no `kit-next` e `kit versoes` lista divergências sem escrever
- [x] Os dois pacotes chegam ao projeto por um comando só, na mesma versão — por git, não por registry (ADR-0031). Medido contra o repositório privado: `npx -y "git+ssh://git@github.com/fhdataanalysis-projects/fh-kit.git" instalar` entrega só o processo; `npx -y -p "..." fh-kit-next instalar` entrega processo e stack
- [ ] Este repositório não contém mais `.claude/`, `scripts/kit.mjs`, `eslint.kit.mjs` nem as sementes do kit
- [x] O repositório **esvaziado dos arquivos do kit** volta ao estado funcional por `npx -p <url-git> fh-kit-next instalar` — 24 arquivos removidos e reinstalados da tag `v1.9.1` num clone, com os ADRs byte a byte idênticos, toda referência resolvendo e o gate verde. **O critério mudou de redação porque a versão original estava errada:** esvaziar também as sementes não é reconstituir, é descartar a documentação do projeto (ver a dívida)
- [x] A instalação do kit no `ocr-heineken` (35 ADRs) não colide em nenhum número
- [x] `package.json` se chama `template-base` e o `README.md` descreve de onde vem o kit, como atualizá-lo e por que arquivo do kit não se edita aqui
- [ ] `/criar-projeto` cria um projeto real de ponta a ponta, com localhost:3000 de pé e primeiro commit feito
<!-- /kit:criterios -->

## Dívida / não exercitado

- **O boilerplate não tem logger, e o `CLAUDE.md` manda usar um.** A regra diz "use o
  logger/OpenTelemetry já configurado (`shared/lib/metrics.ts`, `instrumentation.ts`)" —
  `metrics.ts` expõe só `Counter` e `Histogram`, e o `NodeSDK` de `instrumentation.node.ts`
  registra apenas `metricReader`, sem `LoggerProvider`. O `console.error` de
  `src/server/http/errors.ts` ficou com `eslint-disable` **comentado e localizado**, porque
  perder o erro em silêncio seria pior. Não é falso positivo da regra: é promessa do
  `CLAUDE.md` sem implementação.
- **O mapa de reuso não cobre "logger".** Varri `docs/frota/` — a palavra não aparece — e
  os 28 `package.json` da frota: **zero declaram `pino`, `winston`, `bunyan` ou `loglevel`**.
  É uma categoria que as três passadas não perguntaram, como foram e-mail e formulário antes
  da terceira. O mapa segue válido; esta linha é o complemento dele.
- **`no-restricted-imports` não pega `import()` dinâmico.** `src/instrumentation.ts` faz
  `await import('./instrumentation.node')` e o lint passou verde. A regra do kit cobre só o
  import estático, e ela vai para o `@fhdata/kit-next` com esse buraco.
- **Esvaziar as sementes e reinstalar embaralha os números dos ADR, em silêncio.** Medido
  num clone: `ADR-0034` era o contrato de estado e virou a higiene de contexto; cinco
  sementes trocaram de número. O ADR-0027 garante estabilidade enquanto a semente está
  presente pelo slug — apagá-la destrói essa âncora, e as referências do projeto passam a
  apontar para o ADR errado sem nenhum sinal. **Arquivo do kit é reinstalável; semente
  não.** O critério da Fase 4 foi reescrito por causa disso.
- **O projeto formatava arquivo do kit, e isso virava laço.** O Prettier daqui reescrevia
  os `.mjs` do kit, eles divergiam da origem, o `sync` os apontava como mudados para
  sempre, sincronizar reprovava o `format:check` e o lint-staged reformatava. Eram 15
  arquivos presos no ciclo; com o `.prettierignore` o `sync` não aponta mais nenhum.
- **A tag `v1.9.1` nasceu apontando para um commit com a suíte do pacote vermelha.** Eu li
  `# fail 0` de um comando que imprime dois números e empurrei sem ver o segundo. A tag foi
  movida para o commit corrigido antes de qualquer consumidor existir, mas o erro foi meu e
  o hábito que falhou é o de ler a saída inteira.
- **`@fhdata/kit-next` cita ADR do boilerplate por número** — 0003, 0006, 0007, 0011 — e
  esses não são semente de ninguém. Acertam aqui e mentem em qualquer outro projeto Next.
  Ou o `kit-next` passa a entregá-los como semente, ou a citação perde o número: é decisão.
- **O ADR-0030 foi aceito e ainda não foi implementado.** O mapa de camadas segue cravado
  no código, e com ele o relatório inerte em projeto que não é Next.
- **A tag `v1.8.1` não existe.** Sem ela, `npx` sobre a URL git instala o `main` do momento.
  Serve para quem quer o mais novo, não serve para reprodutibilidade, e o `/criar-projeto`
  precisa da tag fixada.
- **O modelo de camadas: decidido no ADR-0030, ainda não implementado.** O ADR está
  **Proposto** — precisa do aceite antes de virar trabalho. Enquanto não for implementado,
  o que está escrito abaixo continua valendo em produção.
- **O modelo de camadas é da stack, e está no código do pacote que não podia tê-lo.**
  `estado.mjs` classifica por `prisma/`, `.tsx` e `src/server/**/*.service.ts`. Medido num
  repositório Python com regra de negócio, teste e modelo dbt: o hook relata **"camadas
  tocadas: nenhuma"**, e as regras `camada-nao-marcada` e `negocio-sem-doc` do contrato
  ficam mortas — duas das seis. O `@fhdata/kit` instala nos três templates Python e entrega
  metade do que promete. Tirar o modelo de camadas do código para configuração é o que
  fecha a regra 2 do ADR-0025 de verdade, e é decisão de arquitetura: merece ADR próprio.
  O lint de fronteira existe para que isso não seja esquecido — é o que domina o piso.
- **`@fhdata/kit-next` não tem um único teste.** O `yarn test` do monorepo roda `0 tests`
  nele e sai com 0, que é o pior formato de silêncio.
- **`fh-kit-estado/` neste repositório virou cópia morta.** O kit mora em
  `~/workspace/fh-kit` e na organização; a pasta embutida aqui aponta para o repositório
  pessoal antigo e vai divergir. Precisa ser apagada ou reapontada antes do próximo `sync`.
- **O trabalho do kit mora em `fh-kit-estado/`, fora deste PR.** Decidido em 2026-12-15: as
  sementes (`modelo/`) só existem lá, então a 1.2 foi feita e commitada naquele repositório
  (`b0c4b08`, `06e91ad`), que a Fase 2 migra para `fh-kit`. A cópia instalada aqui é
  espelhada e foi conferida: lógica idêntica, só a formatação difere.
- **A suíte dos hooks achou um defeito que estava em produção.** Campo em negrito era lido
  com `\s*`, que atravessa a quebra de linha: `**Próximo passo:**` vazio devolvia a linha
  seguinte como valor, e a regra do contrato que cobra campo não preenchido nunca disparava.
  A dívida de 2026-10-08 dos dois hooks fecha com isso, e o kit vai a 1.8.1.
- **A cobertura dos hooks é por fora.** Os 17 casos chamam os hooks como subprocesso e
  afirmam sobre o `--json`. É o contrato que o Claude Code consome, mas não mede linha: o
  cálculo de orçamento de contexto, o cache e o modo `checkpoint` não têm caso nenhum.
- **Suíte verde não é suíte que pega.** As duas suítes novas foram conferidas por mutação, e
  isso achou dois falsos verdes **nos próprios testes**: a do gate passava com o filtro de
  exclusão removido (cobria o conversor e a lista, nunca a fiação entre eles), e a do `sync`
  passava com `--nenhum` quebrado, porque o `confirmar` geral já barrava antes e o teste
  acertava pelo motivo errado. Mutação precisa virar hábito de quem escrever as duas que
  faltam, senão o número de casos cresce e a rede não.
- **A suíte da 1.3 não pode ser Vitest no kit.** A regra 1 do `CLAUDE.md` do kit é "zero
  dependência: só `node:` e `git`" — é o que o faz instalar sem `yarn install`. O runner tem
  de ser o `node:test` embutido. O critério abaixo fala em Vitest e precisa ser lido assim:
  Vitest para `cobertura-arquivos-novos.mjs`, que é deste repositório, e `node:test` para o
  que é do kit.
- A conciliação pendente antes do empacotamento está na seção própria acima — são seis
  conflitos, e dois deles em arquivo que é semente.
- **O `sync` que cobre sementes nunca rodou contra uma semente que o dev tenha editado.**
  Os quatro testes usam semente substituída por texto inteiro; o caso real — o projeto
  escreveu decisão própria dentro do `CLAUDE.md` e o kit mudou outra parte — é justamente o
  que torna o "uma a uma" necessário, e não foi exercitado. Não há merge: aceitar substitui.
- **O gate por arquivo tocado reprovava arquivo que a cobertura exclui de propósito.**
  Achado no fechamento desta sessão: ele filtrava por `src/**.{ts,tsx}` e ignorava o
  `coverage.exclude`, então `src/app/layout.tsx` entrava como "falta teste". Corrigido
  movendo a lista para o `.fhkit.json` e fazendo os dois lerem a mesma. O ADR-0028 dizia que
  o gate tinha sido exercitado em três casos — nenhum deles tocava arquivo excluído.
- **A lógica do próprio gate continua sem teste automatizado.** O `globParaRegExp` novo foi
  conferido à mão em 10 casos (layout, `.d.ts`, `__tests__/`, route group com parênteses,
  e os que devem ser cobrados), e nada impede regressão. Entra no escopo da Fase 1.3, que já
  cobre os outros scripts.
- O gate por arquivo tocado (`test:cov:novos`) continua sem ter rodado num PR real.
- O piso de 80/70 do ADR-0028 segue sendo palpite calibrado, não medida da frota.
- A lista de `CAMADAS` continua em dois lugares (`estado.mjs` e `docs/features/TEMPLATE.md`).

## Decisões em aberto

- **Ordem contra o ADR-0029.** A spec 0002 registrou o `fh-dbt-utils` como primeiro
  artefato a sair. A regra 4 do próprio ADR-0029 o bloqueia: as macros dbt são o único
  ativo ainda em `lido` na ficha do mapa de reuso, e subir para `executado` exige credencial
  de warehouse — ação humana, fora desta sessão. Soma-se a ⚠️ do ADR: renomear
  `generate_name_schema` no `etl-hebron-silvergold` é migração em produção e precisa de plano
  próprio. Esta spec segue pelo `template-base`, que não tem bloqueio, **sem inverter o
  ADR-0029** — a precedência dele vale a partir do momento em que a precondição for atendida.
- **Qual logger o template-base adota**, e se o `CLAUDE.md` muda ou se a implementação
  chega. Atinge os 8 templates e ninguém na frota resolveu — é ADR, não conserto de linha.
  Enquanto não houver decisão, o `eslint-disable` de `errors.ts` é o único no repositório.
- Se os módulos de domínio compartilhados (auth, tenant, RBAC, auditoria) viram pacotes,
  pastas copiáveis, ou nada por ora.
