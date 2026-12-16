# Mapa de reuso da frota

**Medido em 2026-12-15**, sobre clones rasos dos 28 repositórios em `~/workspace/_fh-analise/`.

> Este mapa responde a uma pergunta só: **"preciso de X — quem já tem?"**
> Ele é o complemento de [`revisao-2026-12.md`](./revisao-2026-12.md), que mede se o repositório
> *segue* o padrão. Aqui se mede o que dá para *arrancar* dele.
>
> **Regra de uso:** antes de escrever qualquer módulo novo para o kit ou para um template,
> consulte este mapa. Só se escreve do zero o que ninguém tem.
>
> **E antes de arrancar qualquer coisa**, veja a [ficha dos ativos](#ficha-dos-ativos-da-extração):
> a tabela de ativos diz quem tem; a ficha diz se presta. Nada sai no nível `lido`.

## Como foi levantado

Varredura mecânica de `package.json`, `requirements.txt` e `pyproject.toml`; presença de
`src/server/`, `src/shared/components/atoms/`, `eslint.kit.mjs`, `proxy.ts`/`middleware.ts`;
e busca por `ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`, `set_config`, `env.ts` e diretórios
de auditoria. Nenhuma leitura de lógica de negócio — o mapa aponta onde olhar, não resume o
que está lá.

**Segunda passada, no mesmo dia.** A primeira varredura classificou por manifesto na raiz
(`package.json`, `requirements.txt`, `pyproject.toml`) e perdeu três repositórios:
`etl-bwa-silvergold`, `etl-hebron-silvergold` e `frotas-brose`. Os dois primeiros são os
maiores ativos de teste de dados da frota. A lição está em
[`achados-2026-12.md`](./achados-2026-12.md): classificar por nome de arquivo erra para os
dois lados — conta como coberto o que não é teste, e descarta como "outro" o que é o melhor
ativo da casa.

**Terceira passada.** As duas primeiras só procuraram o que o kit já sabia querer. A
terceira varreu categorias que ninguém tinha perguntado (e-mail, formulário, estado,
i18n, upload, busca, fila, pagamento, flags, websocket, E2E), o CI de todos os 28, o
Docker de todos os 28, e abriu o `ocr-heineken`. Um detalhe de método: a primeira tentativa
dessa varredura deu "ninguém tem" para formulário, estado e e-mail porque a barra de
`@tanstack/react-query` fechava o literal de regex antes da hora e o erro ia para
`/dev/null`. Sete repositórios têm e-mail. **Busca que falha calada responde "ninguém".**

## Os ativos, por necessidade

| Preciso de | Melhor origem | Stack na origem | Portabilidade |
|---|---|---|---|
| **Multi-tenant com RLS** | `crm-labscrm` — 3 migrations de RLS, função `app.empresa_atual()`; a fiação em `src/lib/prisma-rls.ts` | Next 16.3.5 · Prisma · proxy.ts | **alta para o SQL, nenhuma para a fiação** — ver a ficha abaixo |
| **Multi-tenant por tipo** | `transpilacao-vero` (descontinuado — ver arquivo abaixo): modelos tenant-scoped **recusam** `tenantId` no `create`, em vez de sobrescrevê-lo. O compilador barra o vazamento, não o runtime | Next 16 · Prisma 6 | **alta** — é padrão de tipo, não SQL. Complementar ao RLS do `crm-labscrm`, não concorrente |
| **RBAC com perfis e negativa endereçável** | `transpilacao-vero` (descontinuado): quatro perfis padrão, `/403?motivo=` com `permissao`/`plano`/`sem_telas`, e E2E que prova decisões diferentes na mesma rota por perfil | Next 16 · Prisma 6 | **alta** — 2.011 linhas em `auth/`, `tenant/` e `provisionamento/`, sem acoplamento aos domínios agrícolas |
| **BetterAuth** | `vertice` | Next 16.3 · Prisma 7 · React 19.2 | **alta** |
| **Provedor OAuth2/OIDC próprio** | `vertice` — `@better-auth/oauth-provider` | idem | **alta** — candidato a IdP da FH |
| **Auditoria** | `vertice` — `app/(app)/auditoria` + migration dedicada; `site` — migration `audit_log` | alinhada | **alta** |
| **Env validada, com teste** | `site` — `src/lib/env.ts` + `src/__tests__/lib/env.test.ts` | Next 16.2.4 | **alta** — é o arquivo que o `CLAUDE.md` exige e o boilerplate não tem |
| **Arquitetura FH de referência** | `rdo-heineken` — `src/server/`, atomic, `proxy.ts` | **Next 16.2.4 · React 19.2.4 — versão idêntica à do boilerplate** | **máxima** |
| **Observabilidade OTel** | `rdo-heineken`, `site`, `crm-labscrm`, `lms-blackprime`, `questionario-datascore` — o mesmo conjunto de 6 pacotes nos cinco | varia | **alta** — já é padrão de fato |
| **Teste de dados no warehouse** | `etl-bwa-silvergold` — 1.121 testes de schema + 52 asserções em SQL | dbt | **alta** — é o padrão do time de dados |
| **Macros de validação dbt** | as três já compartilham por cópia; ver a seção abaixo | dbt | **máxima** — é um pacote esperando para nascer |
| **Histórico SCD2** | `etl-bwa-silvergold` e `etl-hebron-silvergold` — 6 snapshots | dbt | **alta** |
| **Validação de CPF/CNPJ** | `etl-hebron-silvergold` — macro `valid_cpf_cnpj` | dbt | **alta** — ninguém mais tem |
| **Next 16 só de front, sem backend** | `frotas-brose` — Next 16.1.1 · React 19.2.3 · Tailwind + cva, `src/core` e `src/shared` | sem Prisma, sem auth | **média** — layering próprio, e ainda usa `middleware.ts` em vez de `proxy.ts` |
| **Domínio de LMS completo** | `lms-blackprime` — 46 modelos, 26 módulos: trilha, módulo, avaliação, gabarito, progresso, gamificação, certificado | Next 15.5 · Prisma 6 · next-auth | **média** — o domínio sim, a identidade não |
| **LMS moderno com a forma FH** | `lms-abelardo` — `src/server/<domínio>/`, atomic, kit instalado | Next 16.5 · **Supabase** | **média** — a forma sim, o acesso a dados não |
| **Vídeo e progresso de vídeo** | `lms-abelardo` — `videos`, `video_progress`, `upload` | Supabase | média |
| **Gamificação** | `lms-blackprime` — ~1.580 linhas: nível, XP, conquista | Prisma | alta |
| **Avaliação, prova e gabarito** | `lms-blackprime` — `avaliacoes`, `perguntas` | Prisma | alta |
| **Geração de PDF** | `lms-blackprime`, `lms-abelardo`, `questionario-datascore` — `@react-pdf/renderer` nos três; `eventos-sustainable` usa `pdf-lib` | varia | **alta** — padrão de fato |
| **Planilha / exportação** | `vertice`, `comercial-starlife` — `exceljs`; `dashboards-hebron` — `xlsx` | varia | alta |
| **Componentes de UI** | `crm-fhdata`, `comercial-starlife`, `lms-mel`, `vertice` — Radix/shadcn nos quatro | varia | **alta** — base natural do `@fhdata/ui` |
| **Tabela de dados rica** | `vertice` — `@tanstack/react-table` | alinhada | alta |
| **Gráficos** | `crm-labscrm`, `dashboards-hebron`, `forecasthub`, `comercial-starlife` — `recharts` nos quatro | varia | alta |
| **Fila e cache** | `crm-labscrm`, `forecasthub`, `eventos-sustainable`, `landing-sustainable` — `ioredis`; `dashboards-hebron` soma `node-cron` | varia | média |
| **Armazenamento S3** | `eventos-sustainable`, `forecasthub`, `lms-blackprime` — `@aws-sdk/client-s3` | varia | alta |
| **BigQuery** | `dashboards-hebron`, `forecasthub` (Node); `etl-bwa-bronze`, `etl-hebron-bronze` (Python) | varia | alta |
| **Camada de LLM em Node** | `forecasthub` — `@anthropic-ai/sdk` + `openai` + `ai` | Next 14 | média |
| **Text-to-SQL, RAG, avaliação de agente** | `agente-fhbrain` — `anthropic`, `torch`, harness próprio | **Python** | **nenhuma para template Next** |
| **OCR e visão sobre documento** | `ocr-heineken` (monorepo), `search-candidato` — `torch`, `transformers`, `duckdb`, `fastapi` | **Python** | **nenhuma para template Next** |
| **ETL bronze/silver/gold** | `etl-hebron-*`, `etl-bwa-*` — `pandas`, `SQLAlchemy`, `google-cloud-*`; `agente-prospec` — dbt; `airflow-dags` | **Python / dbt** | **nenhuma para template Next** |
| **Ansible e K3s** | `infra-boilerplate` — `ansible/`, `manifests/`, `project.yml` com ~50 variáveis | — | alta — origem do `infra-fh` |
| **E-mail transacional** | sete repositórios; `nodemailer` em seis, `resend` em `lms-abelardo`, os dois em `lms-blackprime` | varia — nodemailer de 8 a 10 | **alta** — padrão de fato, versão por decidir |
| **Formulário** | `vertice`, `comercial-starlife`, `crm-fhdata`, `lms-mel` — `react-hook-form` | varia | alta |
| **Estado de servidor no cliente** | `lms-mel`, `frotas-brose` — `@tanstack/react-query` / `zustand` | varia | média — só 2 de 17 |
| **Notificação na tela (toast)** | sete repositórios — `sonner` / `react-hot-toast` | varia | alta |
| **i18n** | `eventos-sustainable`, `landing-sustainable` — `next-intl` | varia | alta |
| **Websocket** | `crm-labscrm` — `socket.io` | Next 16 | média — único caso |
| **Assinatura de PDF** | `eventos-sustainable` — `pdf-lib` | varia | alta — ninguém mais tem |
| **Monorepo com workspaces** | `ocr-heineken` — `apps/*` + `packages/*`, Storybook, 6 workflows | yarn workspaces | **alta** — é a forma que `template-monorepo` precisaria |
| **Docs-as-code completo** | `ocr-heineken` — 35 ADRs, `docs/features/`, `docs/negocio/`, `docs/ops/`, `docs/prd/`, `TEMPLATE.md` | — | **máxima** — ver achado 7 |
| **Design system documentado** | `chrome-getzap` — PDFs de Atoms, Molecules, Cores e Dimensões | — | é documento, não código |

## Ficha dos ativos da extração

A tabela acima responde *"quem tem X"*. Esta responde *"o X dele presta, onde está, e quanto
custa arrancar"* — só para o que já foi decidido extrair.

**Escala de evidência.** `lido` = inspeção de código, nada executado. `executado` = a suíte
do repositório rodou e passou. `provado` = o comportamento foi verificado contra um sistema
real, fora dos testes do próprio repositório. Esta sessão derrubou `lido` três vezes, então a
coluna não é decorativa: **nada sai daqui no nível `lido` sem alguém subir para `executado`
antes.**

| Ativo | Onde exatamente | Tamanho | Evidência | Ressalva |
|---|---|---|---|---|
| **RLS — o SQL** | `crm-labscrm/prisma/migrations/`, 3 migrations (`20260811232408_enable_rls`, `20260812200000_rls_unificada`, `20260924120000_rls_vinculo_…`) | **681 linhas de SQL** | **provado** — 38 migrations aplicadas num Postgres 16, 29/29 tabelas com `FORCE`, isolamento verificado nos quatro cenários, falha fechada | nenhuma; é o melhor ativo da frota |
| **RLS — a fiação** | `crm-labscrm/src/lib/prisma-rls.ts` | 146 linhas | **provado incompleto** | **não extrair como está.** Cai em silêncio para o client superusuário sem `DATABASE_URL_RLS`; 2 arquivos usam `withRLS` contra 46 que importam o client do dono; `rlsEfetiva()` não é chamada por ninguém; zero testes cobrem o arquivo. O padrão de transação interativa, sim, é para copiar |
| **BetterAuth + OIDC** | `vertice/lib/auth/` (13 arquivos) + `vertice/proxy.ts` + `app/.well-known/{openid-configuration,oauth-authorization-server,oauth-protected-resource}` + `app/api/auth/[...all]` | **1.752 + 238 linhas** | **executado** — suíte do repositório verde, 428 testes | **o `vertice` não tem `src/`**: usa `app/`, `lib/` e `components/` na raiz. O ativo é ótimo e o endereço não é o da arquitetura FH — a extração reendereça |
| **Env validada** | `site/src/lib/env.ts` + `src/__tests__/lib/env.test.ts` | 52 + 50 linhas | **executado** — o teste passa na suíte | nenhuma; é o menor e mais barato de todos |
| **Arquitetura de referência** | `rdo-heineken` — `src/server/`, `src/shared/components/`, `proxy.ts` | — | **executado** — 9 arquivos, 73 testes verdes no Node 22 | reprova no Node 26 e não declara `engines` |
| **Domínio de LMS** | `lms-blackprime/src/server/{gamificacao,avaliacoes,progresso,certificados,trilhas,modulos}` | **6.247 de código, 4.008 de teste** | **provado** — 994 testes verdes, e os quatro módulos de cálculo inspecionados caso a caso (XP zero, nível máximo, módulo sem vídeo, idempotência do certificado) | Next 15.5 com `next-auth`: o domínio vem, a identidade não |
| **Macros dbt** | `etl-bwa-silvergold`, `etl-hebron-silvergold`, `agente-prospec` — `macros/` | 5 comuns, 11 exclusivas | **lido** | rodar exige credencial de warehouse. **Nível mais baixo da tabela** — subir antes de empacotar |

### O que a ficha mostra que a tabela de ativos escondia

O ativo mais valioso da frota e o mais perigoso são **o mesmo arquivo em duas metades**. O SQL
do RLS está provado correto; a fiação em TypeScript que o acompanha está provada incompleta.
Quem copiasse "o RLS do `crm-labscrm`" levaria as duas, e a metade quebrada é justamente a que
some sem avisar — um `console.warn` uma vez por processo.

Soma dos ativos já dimensionados: **cerca de 13 mil linhas**, das quais **4 mil são teste** que
vem junto. O domínio de LMS sozinho é metade disso.

## Achados que mudam decisão

**1. Multi-tenant não é construção.** O `crm-labscrm` implementa o padrão exato que o kit
escolheu: transação com `set_config('app.empresa_id', …, TRUE)`, política com `USING` **e**
`WITH CHECK`, função SQL para o valor corrente, e o caso de dado compartilhado já resolvido.
A coluna chama `empresaId`, não `tenantId` — por isso buscas por "tenant" não acham.

**2. O gêmeo do boilerplate existe e está em produção.** `rdo-heineken` roda Next 16.2.4 e
React 19.2.4 — as mesmas versões exatas deste repositório — com `proxy.ts`, `src/server/` e
Atomic Design. É a referência viva de que a arquitetura funciona fora daqui.

**3. O Vértice está à frente do boilerplate.** Next 16.3, **Prisma 7.10** contra 6.19 aqui,
BetterAuth com provedor OAuth e um módulo de auditoria. Ele é a melhor origem para
`@fhdata/auth`, e levanta a pergunta de qual versão de Prisma o manifesto declara como canônica.

**4. OpenTelemetry já venceu.** Cinco repositórios, o mesmo conjunto de seis pacotes. O ADR de
observabilidade pode ser **descritivo** — registrar o que já é feito — em vez de prescritivo.

**5. Três dos oito templates não são Next.** `template-etl`, `template-agente-dados` e
`template-agente-documento` nascem de código Python. O `@fhdata/kit-next` não serve a eles;
ou o `@fhdata/kit` agnóstico cobre o processo e a stack fica de fora, ou aparece um
`@fhdata/kit-py`. Isso não estava previsto na spec.

**6. RLS está em oito repositórios, não em um.** `crm-labscrm` (13 arquivos),
`eventos-sustainable` (10), `lms-mel` (5), `landing-sustainable` (4), `comercial-starlife` (4),
`agente-fhbrain` (2), `lms-abelardo` (1), `crm-fhdata` (1). Nos que usam Supabase o RLS vem da
plataforma; nos de Prisma é escrito à mão.

**7. O adotante mais avançado da convenção estava escondido numa linha sobre OCR.**
O `ocr-heineken` tem **35 ADRs**, e os de número 0001 a 0008 são os mesmos arquivos deste
boilerplate — mesmos nomes, mesma numeração. Ele seguiu sozinho até o 0035 com decisões do
próprio domínio (`0033-treino-automatico-do-detector`, `0035-credenciais-cifradas-no-banco`),
tem `docs/features/` dividido por área, `docs/negocio/`, `docs/ops/`, `docs/prd/`,
`docs/adr/TEMPLATE.md` e `README.md`, mais `AGENTS.md`, `CLAUDE.md` e `CONTRIBUTING.md`.
É monorepo `yarn workspaces` com `apps/web` (Storybook incluído), `packages/contratos` e
`ml/` com CLAUDE.md próprio, e seis workflows.

Isso tem uma consequência direta sobre o kit: **o `@fhdata/kit` planeja semear ADRs com
número cravado de 0009 a 0018, e o `ocr-heineken` já ocupa de 0009 a 0035.** Instalar o kit
ali colidiria em dez números. A renumeração na instalação deixa de ser um detalhe do
instalador e vira requisito, com um caso real para testar contra.

## O que o CI já faz

Dezesseis dos 28 repositórios têm workflow. O par `deploy.yml` + `sonar.yml` é o padrão
dominante.

| Prática | Repositórios | Leitura |
|---|---|---|
| Deploy com build de imagem e push | 13 | job de qualidade, depois `docker/build-push-action` |
| SonarQube | 11 | já é padrão de fato |
| **Trivy** | **8** | `comercial-starlife` · `crm-labscrm` · `eventos-sustainable` · `landing-sustainable` · `lms-abelardo` · `lms-blackprime` · `ocr-heineken` · `rdo-heineken` |
| **Verificação de PR** (`pr.yml`) | **2** | `lms-abelardo` e `lms-blackprime` — exatamente os dois com o kit instalado |
| **Gate de segredo** | **0** | nenhum workflow roda gitleaks, trufflehog ou equivalente |
| Sem CI algum | 12 | inclui os quatro `etl-*` e os dois de infra |

Dois desses números mudam decisão já tomada. **O Trivy está em oito repositórios**: o
ADR-0010 pode ser descritivo, como o de OpenTelemetry, em vez de prescritivo. E o
**`pr.yml` existir só onde o kit foi instalado** é a medida mais limpa que temos do efeito
do kit — ele entrega o que promete, e só chegou a 2 de 28.

O gate de segredo em zero repositórios confirma, agora por varredura de todos os workflows,
a premissa do ADR-0022.

## Docker

Quinze repositórios têm `Dockerfile`, `docker-compose` ou os dois. O arranjo mais comum é
`Dockerfile` + `docker-compose.yml` + `docker-compose.prod.yml` — em `crm-labscrm`,
`dashboards-hebron`, `eventos-sustainable` e `landing-sustainable`. O `rdo-heineken`,
`forecasthub` e `lms-blackprime` usam `compose.dev` em vez de `compose.prod`, que é o arranjo
deste boilerplate.

## O mundo de dados já tem seu kit — por cópia

As três projetos dbt (`etl-bwa-silvergold`, `etl-hebron-silvergold`, `agente-prospec`)
carregam uma biblioteca de macros em comum, duplicada em cada repositório:

| Macro | bwa | hebron | prospec |
|---|:--:|:--:|:--:|
| `no_future_dates` | ✓ | ✓ | ✓ |
| `not_negative` | ✓ | ✓ | ✓ |
| gerador de nome de schema | `generate_schema_name` | `generate_name_schema` | `generate_schema_name` |
| `max_null_rate` | ✓ | — | ✓ |
| `range_between` | ✓ | ✓ | — |

E cada um tem as suas, que os outros não têm: `assert_true`, `cast_bool`, `nota_irp_valida`,
`sci_latest_run` e `test_relationships_target_filter` no bwa; `bq_incremental`,
`expression_is_true`, `temporal_coherence`, `valid_cpf_cnpj` e `closeup_regra_prazo_entrada`
no hebron; `latest_dt_ingest` no prospec.

Repare no gerador de nome de schema: **`generate_schema_name` no bwa e no prospec,
`generate_name_schema` no hebron.** É a mesma macro, copiada, cujo nome derivou. É a prova
mecânica de que isto é cópia e não convergência — e o argumento mais forte para um pacote
`fh_dbt_utils` do lado de dados, irmão do `@fhdata/kit` do lado Node.

O caminho é mais curto que o do Node: dbt já tem gerenciador de pacotes (`packages.yml`
apontando para um repositório git), não exige publicar em registry, e as cinco macros comuns
já estão escritas e em produção nos três.

Além das macros, há padrão estrutural pronto nos dois `*-silvergold`: **16 arquivos de
`sources.yml`**, **93 modelos incrementais** (74 no bwa, 19 no hebron) e **6 snapshots** de
histórico SCD2, três em cada. Os dois organizam os modelos de forma diferente — o bwa por
sistema de origem (`models/omie/silver`, `models/omie/gold`), o hebron por domínio de negócio
(`models/core`, `models/venda_direta`, `models/financeiro`, cada um com silver e gold). É a
mesma escolha que o lado Node faz entre organizar por tipo ou por domínio, e o
`template-etl` vai ter de decidir qual herda.

## Arquivo: `transpilacao-vero` (descontinuado)

Transpilação de um ERP agrícola em PHP legado para Next. **Onda 1 de 3 concluída**, Ondas 2 e
3 só modeladas (68 models, sem migration nem comportamento). Parada em 2026-10-28 e
descontinuada.

**Onde está:** tag `arquivo/vero-onda1` neste repositório. Não é branch de propósito — a
lista de branches é de trabalho vivo, e isto é acervo. Para abrir:

```bash
git fetch origin tag arquivo/vero-onda1
git switch -c espiar-vero arquivo/vero-onda1
```

### O que presta

| | Linhas | Por quê |
|---|---|---|
| `src/server/auth/` · `tenant/` · `provisionamento/` | 2.011 | Multi-tenant e RBAC sem acoplamento aos domínios agrícolas |
| `docs/negocio/provisionamento-de-tenant.md` | — | Provisionar tenant é **uma transação só** |
| `docs/negocio/rbac-perfis-padrao.md` | — | Dono, gestor, encarregado, consulta |
| `e2e/acesso-por-perfil.spec.ts` | — | A mesma rota com perfis diferentes dá decisões diferentes |

A decisão que vale por si: **o isolamento de tenant deixou de ser disciplina de runtime e
passou a ser tipo** — os modelos tenant-scoped *recusam* `tenantId` no `create`, em vez de
sobrescrevê-lo. Quem esquecer não vaza dado entre clientes: não compila. É o mesmo movimento
do ADR-0007 noutro eixo — tirar a garantia da disciplina de quem escreve e pô-la na
ferramenta.

Isso é **complementar** ao RLS do `crm-labscrm`, não concorrente: um barra no compilador, o
outro no banco. Um template multi-tenant sério provavelmente quer os dois.

### O que não presta

Os 11.737 linhas de domínio — `agro`, `estoque`, `financeiro-cadastros`, `maquinas`,
`pessoas`, `terceiros`, `tipos-atividade` — e as nove regras de negócio específicas
(`valvula-igual-talhao`, `horimetro-odometro-nao-regridem`, `custo-hora-da-maquina`…). São
conhecimento de uma operação agrícola, não padrão da FH.

### O risco de arrancar daqui

Nada disto foi exercitado desde outubro, contra um Next e um Prisma que já andaram. Tratar
como **referência de desenho**, não como código para copiar: o padrão de tenancy-como-tipo
vale independente de versão; a fiação que o implementa, não.

## O que ninguém tem

| Falta | Consequência |
|---|---|
| **Runbook de operação** | nenhum repositório tem `docs/runbooks/` |
| **Gate de segredo** | nenhum repositório barra `.env` no commit ou no CI |
| **Kit instalado** | só `lms-blackprime` e `lms-abelardo` têm `eslint.kit.mjs` — 2 de 28 |
| **Manifesto de versões** | Next vai de 14.2.5 a 16.5.0 e Prisma de 6 a 7 sem nada que declare o canônico |
| **Teste E2E escrito** | `dashboards-hebron` instalou Cypress e `site` instalou Playwright — **zero arquivos de teste nos dois**. Dependência sem substância |
| **Upload de arquivo** | nenhuma biblioteca em 17 repositórios Node; `lms-abelardo` resolve por storage do Supabase |
| **Busca full-text** | ninguém — sem Meilisearch, Algolia, Elastic ou Typesense |
| **Pagamento** | ninguém |
| **Rate limiting** | ninguém — e o `proxy.ts` do boilerplate tem a linha comentada esperando |
| **Feature flag** | ninguém |
| **Exportação CSV** | ninguém — exportação é sempre Excel (`exceljs`, `xlsx`) |

## Os dois mundos

Contagem reconciliada com o [placar de `achados-2026-12.md`](./achados-2026-12.md), por
manifesto e não por impressão: **17 têm `package.json`** (incluindo `chrome-getzap`, extensão
WXT, e `ocr-heineken`, que é monorepo com serviços Python ao lado do Node), **6 são Python**
(`agente-fhbrain`, `agente-prospec`, `airflow-dags`, `etl-bwa-bronze`, `etl-hebron-bronze`,
`search-candidato`), **3 são dbt** (`etl-bwa-silvergold`, `etl-hebron-silvergold`, e o
`agente-prospec` de novo, que é os dois), **2 são infra** (`infra-boilerplate`, `infra-bwa`) e
`dw-bronze-politica` é Python sem manifesto na raiz — foi por isso que escapou.

O kit foi desenhado para o mundo Node. Metade da frota não está nele.

**E o outro mundo não é terra arrasada — foi o que a primeira leitura concluiu, errado.**
O lado de dados declara **1.719 testes de schema e 96 asserções em SQL** nos três projetos
dbt, em colunas nomeadas, com descrição de chave composta e testes com nome de regra de
negócio (`contas_receber_quitado_deve_ter_valor`). Procurar `pytest` e `vitest` não acha
nada disso, porque teste de dado é declarativo e roda com `dbt test` contra o warehouse.
Está escrito; se está verde, só a execução com credencial diria, e isso não foi feito.

O que falta no mundo de dados não é disciplina de teste: é o empacotamento das macros e um
CI que rode `dbt test`.
