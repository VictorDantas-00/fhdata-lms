# Kit como lib e conjunto de 8 templates

**Status:** em-desenvolvimento
**Responsabilidade:** processo
**Branch:** feature/infra-INFRA04/kit-como-lib-e-templates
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
- [x] ui — não se aplica, feature de ferramental e processo
- [x] teste — a suíte do `src/` subiu de 3 para 65 casos; a dos hooks e do instalador segue inexistente (dívida de 2026-10-08, em `docs/divida.md`)
- [x] doc — revisão da frota, ADRs 0019–0029, CHANGELOG
<!-- /kit:camadas -->

> As duas camadas fecham agora. `doc`: revisão da frota, mapa de reuso, achados verificados,
> ADRs 0019 a 0029 e CHANGELOG. `teste`: a suíte do `src/` foi de 3 para 65 casos. O que
> continua sem teste são os hooks e o `scripts/kit.mjs` — e isso é dívida registrada em
> `docs/divida.md` desde 2026-10-08, não camada em aberto desta feature.

**Próximo passo:** extrair o kit para `fh-kit` — os ADRs de topologia estão escritos (0024 a 0029) e a decisão de cobertura está implementada e provada. O primeiro artefato a sair é o `fh-dbt-utils` (ADR-0029), que não depende do escopo npm existir.

## Problema / motivação

A FH construiu 27 projetos. O boilerplate existe para padronizá-los, mas a revisão de
2026-12-15 (ver [`docs/frota/revisao-2026-12.md`](../../frota/revisao-2026-12.md)) mostra que
ele chegou em três: só `lms-blackprime`, `ocr-heineken` e `rdo-heineken` seguem
`src/server/<domínio>/` + Atomic Design, e só esses três mais o próprio boilerplate têm o
ESLint completo com `boundaries` e `sonarjs`. O resultado é uma frota com Next em quatro
majors, Prisma em três, dois ORMs, e 9 de 15 aplicações sem security headers.

A causa não é falta de convenção — a convenção está escrita e tem ADR. É que não há
**mecanismo de distribuição**: o boilerplate se copia à mão uma vez e nunca mais recebe
melhoria, e o kit de estado mora num repositório pessoal que se instala por `git clone`.

Esta feature troca a cópia manual por um mecanismo: o kit vira lib npm pública, o
boilerplate vira um de oito templates, e um comando (`/criar-projeto`) monta o ambiente de
desenvolvimento a partir de uma entrevista.

## Escopo

**Entra:**

- Extrair o kit deste repositório para `fh-kit`, com dois pacotes em workspaces:
  `@fhdata/kit` (processo agnóstico de stack) e `@fhdata/kit-next` (skills de camada,
  `eslint.kit.mjs`, manifesto de versões).
- Publicar os dois no npm público sob o escopo `@fhdata`.
- Manifesto de versões canônicas (`versoes.json`) e o comando que compara o `package.json`
  do projeto contra ele.
- `/criar-projeto` instalada em `~/.claude/skills/` via `npx @fhdata/kit skills --global`.
- Este repositório vira `template-base`, limpo dos arquivos do kit.
- Corrigir no kit: `DIRS_DO_KIT` deixa de reivindicar `.claude/skills/` inteira;
  ADRs semeados param de ter número cravado e renumeram a partir do maior existente.
- Registrar a revisão da frota em `docs/frota/`.

**Não entra (fora de escopo):**

- Os outros 7 templates — este corte entrega o mecanismo e `template-base`.
- Extração de módulos de domínio (auth, tenant, RBAC, auditoria) para composição entre
  produtos. Depende dos templates existirem primeiro.
- Adaptar projeto já existente. O `/criar-projeto` nunca faz isso — quem faz é
  `kit raio-x` + `kit adotar` + `/aproximar`, decididos no ADR-0019 e implementados
  num corte posterior a este.
- Corrigir os achados da revisão nos projetos da frota (security headers ausentes,
  `onDelete` faltando, repos sem teste). A revisão é diagnóstico, não mutirão.

## Comportamento / fluxos

**Primeiro dev, projeto novo.** Digita `/criar-projeto` numa pasta vazia. O Claude entrevista
(que produto · qual destino de infraestrutura · nome e domínio), clona o template escolhido
com `--depth 1`, apaga o `.git` e faz `git init`, renomeia o projeto em todos os pontos
(`package.json`, `container_name` do compose, README, nome do banco), roda
`npx @fhdata/kit instalar` e `npx @fhdata/kit-next instalar`, gera o `ansible/project.yml`
com as respostas da entrevista, e então `yarn install` → `dev:up` → `db:migrate` → `db:seed`.
Termina com localhost:3000 de pé e o primeiro commit feito.

**Segundo dev.** `git clone` do projeto. Kit, CHANGELOG, ADRs e specs já estão lá, porque
foram commitados na criação. Nada de npx.

**Atualizar.** `npx @fhdata/kit sync` compara `.claude/VERSION` e a fiação dos hooks, mostra
o diff de cada arquivo e aplica só o que for confirmado. Passa a cobrir também as sementes
(`CLAUDE.md`, ADRs): mostra o que mudou no kit e deixa o dev aceitar arquivo por arquivo.

## Impacto técnico

- **Banco:** nenhum.
- **API:** nenhuma.
- **UI:** nenhuma.
- **Repositórios:** este deixa de hospedar `fh-kit-estado/` (hoje repo git aninhado, não
  commitado e não ignorado) e passa a ignorá-lo enquanto a extração não termina.
- **Ferramental:** `.claude/`, `scripts/kit.mjs`, `eslint.kit.mjs` e as sementes saem daqui
  ao fim da extração; `.gitignore` e `package.json` mudam.

## Regras de negócio relacionadas

Nenhuma — feature de ferramental, sem regra de domínio.

## Critérios de aceite

<!-- kit:criterios -->
- [x] ADRs do desenho escritos e numerados sem colisão com os 0001–0018 existentes
- [x] `docs/frota/` registra a revisão dos 28 repositórios, com os números medidos
- [x] `fh-kit-estado/` ignorado por este repositório, sem gitlink quebrado
- [x] Os dois defeitos achados pelo lint nos hooks corrigidos
- [x] `yarn lint` sem erro e sem aviso neste repositório
- [x] `yarn format:check` passa
- [x] Decidido e registrado o que fazer com a cobertura de 19,29% / 0% de branches
<!-- /kit:criterios -->

## Dívida / não exercitado

- O gate (`format:check` · `typecheck` · `lint` · `test:cov`) rodou pela primeira vez com
  `node_modules` instalado nesta sessão. Fecha o item de dívida "eslint.kit.mjs não
  exercitado", mas o `eslint.kit.mjs` em si continua sem ser somado ao
  `eslint.config.mjs` — as quatro regras dele (`prefer-const`, `no-explicit-any`,
  `no-console`, `no-restricted-imports`) seguem sem rodar.
- O piso do ratchet foi resolvido pelo **ADR-0028**: piso global com teto em 80 e
  `autoUpdate` desligado (termômetro), mais `yarn test:cov:novos`, que cobra 80% de
  statements e 70% de branches em cada arquivo que o PR tocou (gate). O gate foi exercitado
  nos três casos — sem teste reprova, teste parcial reprova por branches, coberto passa — e
  está ligado no `pr.yml`.
- **Os ADRs 0009 a 0013 estão duplicados neste repositório**: o kit semeia números
  cravados (`0009`–`0018`) e o boilerplate já tinha os seus (`0001`–`0013`). Commitado
  assim de propósito — renumerar aqui é trabalho jogado fora, porque na extração esses
  arquivos saem deste repositório e passam a ser semeados pelo `@fhdata/kit`, que é
  quem precisa aprender a renumerar.
- O índice manual em `docs/adr/README.md` parou no ADR-0013: não lista os 0014–0018 do
  kit nem os 0019–0023 escritos agora. O ADR-0015 diz que o índice é derivado dos
  arquivos (é o que o hook de estado imprime), então a tabela do README é resto do
  boilerplate. Decidir se ela é gerada ou apagada, em vez de remendar à mão.
- O escopo `@fhdata` no npm ainda não existe — é ação humana, fora do que esta sessão faz.
- O repositório do kit hoje é `adrianorodrigue-s/poupa_token` (pessoal, com nome de outro
  projeto) e precisa migrar para a organização.

- **Os critérios de aceite mediam o desenho, não a entrega.** Os sete estão marcados e o
  gate passa, mas o escopo da spec — extrair o kit para `fh-kit`, publicar no npm, este
  repositório virar `template-base` — não foi tocado. Nenhum critério cobria isso. Por
  isso o Status continua `em-desenvolvimento`: marcar `entregue` com os critérios verdes e
  o escopo intacto seria exatamente o falso verde que esta sessão passou o tempo todo
  derrubando nos outros repositórios. A próxima spec precisa de critério que fale do
  escopo, não só da preparação.
- **O gate por arquivo tocado nunca rodou num PR real.** Foi exercitado à mão nos três
  casos (sem teste, teste parcial, coberto), com sonda criada e removida, mas a comparação
  contra `origin/${{ github.base_ref }}` no GitHub Actions só acontece no primeiro PR.
- **O piso de 80/70 do ADR-0028 é palpite calibrado, não medida.** Nada na frota foi medido
  arquivo a arquivo contra esse número.
- **Os 28 clones ocupam 12 GB** em `~/workspace/_fh-analise/`, com `node_modules` instalados
  por esta sessão em 14 deles. São descartáveis; ninguém depende deles.

## Decisões em aberto

- Se os módulos de domínio compartilhados (auth, tenant, RBAC, auditoria) viram pacotes,
  pastas copiáveis pelo instalador, ou nada por ora.
- Se `template-crm` nasce da fusão de `crm-labscrm` + `comercial-starlife` (reescrita) ou
  de um só deles.
