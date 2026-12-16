# fhdata-lms — Next.js

O **primeiro dos templates da FH**, e a base dos demais. Dá ao time que constrói o MVP
uma base pronta e consistente, de modo que a **passagem de bastão** para o time da
plataforma definitiva aconteça sem atrito: mesma estrutura de pastas, mesmas convenções e
mesmo fluxo de desenvolvimento.

O processo de sessão — hooks de estado, comandos, skills, contrato — **não mora aqui**.
Ele vem do [`fh-kit`](https://github.com/fhdataanalysis-projects/fh-kit), instalado por
uma linha, e é o mesmo em todos os templates, inclusive nos que não são Next:

```bash
# atualizar o kit neste projeto
yarn kit:sync --de <clone do fh-kit>/packages/kit --com <clone do fh-kit>/packages/kit-next

# instalar do zero, em outro projeto, sem clonar
npx -y -p "git+ssh://git@github.com/fhdataanalysis-projects/fh-kit.git#v1.9.1" fh-kit-next instalar --em .
```

**Arquivo do kit não se edita aqui.** Ele é do `fh-kit`: mude lá, suba a versão, sincronize.
O `.prettierignore` deste repositório os exclui de propósito — formatá-los localmente os faz
divergir da origem, e o `sync` passa a apontá-los como mudados para sempre.

> ⚠️ **Antes de escrever código, leia o [`AGENTS.md`](./AGENTS.md).**
> Este projeto usa o **Next.js 16**, que traz breaking changes em relação a versões
> anteriores (ex.: `middleware` foi renomeado para `proxy`). Consulte a documentação
> em `node_modules/next/dist/docs/` quando estiver na dúvida.

## Começando um projeto a partir deste boilerplate

Este repositório é um **template**: você não trabalha nele diretamente, e sim cria um
projeto novo a partir dele. Escolha um dos caminhos abaixo.

### Opção A — "Use this template" (recomendado)

Como o repositório está marcado como **template** no GitHub, o jeito mais simples é
clicar em **“Use this template” → “Create a new repository”** na página do repositório
(ou usar `gh repo create <seu-projeto> --template <sua-org>/<seu-boilerplate>`). O GitHub
cria um repositório **novo e independente**, já sem o histórico de commits do boilerplate —
não precisa recomeçar o `.git` na mão. Depois é só clonar o seu repo e instalar:

```bash
git clone <url-do-seu-repo> meu-projeto
cd meu-projeto
yarn install
cp .env.example .env.local
```

### Opção B — Clone manual (CLI)

Se preferir (ou não tiver acesso ao "Use this template"), clone e recomece o histórico
você mesmo.

> **Pré-requisito de acesso:** ter permissão no repositório do boilerplate e o host SSH
> correspondente configurado no seu `~/.ssh/config` (é o alias usado na URL de `origin`).

```bash
# 1. Clone o boilerplate com o nome do SEU projeto
git clone git@<seu-host-git>:<sua-org>/<seu-boilerplate>.git meu-projeto
cd meu-projeto

# 2. Recomece o histórico do zero (o seu projeto não herda os commits do boilerplate)
rm -rf .git
git init
git add -A
git commit -m "chore: início a partir do boilerplate FH"

# 3. Aponte para o repositório do SEU projeto e publique
git remote add origin <url-do-seu-repo>
git push -u origin main

# 4. Instale as dependências e prepare o ambiente
yarn install
cp .env.example .env.local
```

Depois disso, ajuste o campo `name` no [`package.json`](./package.json), leia o
[`AGENTS.md`](./AGENTS.md) e siga para [**Como subir o projeto**](#como-subir-o-projeto-para-desenvolvimento).

> Prefere não clonar o histórico? Se o boilerplate estiver espelhado em um host
> suportado (GitHub/GitLab), dá para baixar só os arquivos com
> `npx degit <owner>/<repo> meu-projeto` — que já vem sem `.git`, pulando o passo 2.

## Stack

- **Next.js 16** (App Router + Turbopack)
- **React 19**
- **TypeScript 5**
- **Tailwind CSS v4**
- **lucide-react** (ícones)
- **PostgreSQL 17** (via Docker, para desenvolvimento)
- **Prisma 6** (ORM — schema modular em `prisma/schema/`)
- **SonarQube** (análise estática de qualidade, opcional/local)

## Arquitetura de diretórios

A separação segue camadas com responsabilidades bem definidas — a ideia é que
qualquer pessoa do time saiba exatamente onde cada coisa mora.

```
.
├── src/
│   ├── app/                    # App Router — rotas, layouts e páginas
│   │   ├── (app)/              # Grupo principal (área logada) — page de boas-vindas
│   │   ├── (auth)/             # Fluxo de autenticação
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── forgot-password/
│   │   ├── admin/              # Área administrativa (layout próprio)
│   │   ├── api/                # Route handlers — a fronteira HTTP
│   │   ├── layout.tsx          # Layout raiz
│   │   └── globals.css         # Estilos globais (Tailwind)
│   │
│   ├── server/                 # Backend organizado por DOMÍNIO
│   │   ├── <domínio>/          #   uma pasta por contexto de negócio (ex.: usuarios/)
│   │   │   ├── *.controller.ts #     orquestra a requisição (chama o service)
│   │   │   ├── *.service.ts    #     regra de negócio isolada e testável
│   │   │   └── *.schema.ts     #     valida/normaliza a entrada (contrato da API)
│   │   ├── example/            #   molde comentado de um domínio → copie e renomeie
│   │   ├── db/                 #   infra: client único do Prisma (prisma.ts)
│   │   ├── http/               #   infra: erros HTTP padronizados (errors.ts)
│   │   └── auth/               #   infra: sessão/Auth.js (quando o projeto adotar)
│   │
│   ├── shared/
│   │   ├── components/         # UI padronizada seguindo Atomic Design
│   │   │   ├── atoms/          #   blocos mínimos (botão, input, label…)
│   │   │   ├── molecules/      #   composições simples de atoms
│   │   │   └── organisms/      #   seções completas de interface
│   │   └── lib/                # Utilitários, clients e helpers compartilhados
│   │
│   └── middleware.ts           # Middleware de borda (auth, redirects…)
│
├── prisma/                     # ORM: schema modular + seed (ver seção do Prisma)
├── prisma.config.ts            # Config do Prisma (schema folder + seed)
├── sonar/                      # SonarQube local (scripts + docker-compose)
├── docker/
│   └── storage/s3.json         # Credenciais do object storage (dev) — ver ADR-0009
├── docker-compose.dev.yml      # App + Postgres + object storage para desenvolvimento
├── docker-compose.yml          # Composição de produção
├── Dockerfile                  # Multi-stage: development / builder / runner
├── AGENTS.md                   # ⚠️ Convenções — leia antes de codar
└── package.json
```

> A infra do backend (`server/db/`, `server/http/`) já vem pronta e reaproveitável.
> Os domínios saem do molde comentado em `server/example/` — copie a pasta com o nome
> do seu domínio, descomente e apague o exemplo. Pastas ainda sem implementação
> (`server/auth/`, componentes, lib…) contêm um `.gitkeep` só para poderem ser
> versionadas; substitua por arquivos reais conforme for desenvolvendo.

### O fluxo de uma requisição

```
Route handler (app/api) → Controller → Service → (dados)
        HTTP              orquestra +   regra de negócio
                          valida (schema)
```

Controller, service e schema de cada domínio moram juntos em `src/server/<domínio>/`.
O route handler em `app/api/` só traduz HTTP e delega ao controller; erros de domínio
sobem e são padronizados por `server/http/errors.ts`. A UI consome esses endpoints e é
montada a partir dos componentes em `shared/components`, do átomo ao organismo.

## Documentação viva (docs-as-code)

O boilerplate já vem com uma **estrutura de documentação viva** em [`docs/`](./docs), no mesmo
espírito da passagem de bastão: mesma organização em todo projeto da FH, para que ninguém
precise adivinhar onde a informação mora. Seguimos **docs-as-code** — tudo é Markdown
versionado, revisado em PR e **atualizado no mesmo PR que muda o código**.

```
docs/
├── README.md          # hub + convenções (comece por aqui)
├── contexto.md        # o que o produto é e que problema resolve (molde)
├── negocio/           # regras de negócio (o que vale e por quê)
├── features/          # specs por responsabilidade (api, ui, seguranca, integracoes, dados, testes, design)
├── adr/               # decisões de arquitetura (imutáveis)
├── db/                # modelo de dados legível (fonte executável = prisma/schema/)
└── ops/               # runbook: deploy, env/secrets, observabilidade
```

Governança na raiz: [`CONTRIBUTING.md`](./CONTRIBUTING.md) (fluxo de branch, Conventional
Commits, Definition of Done), [`SECURITY.md`](./SECURITY.md), [`ROADMAP.md`](./ROADMAP.md),
[`CHANGELOG.md`](./CHANGELOG.md) e os templates de PR/Issue em [`.github/`](./.github).

> Esta estrutura vem **vazia de propósito** (moldes comentados). Ao iniciar um projeto,
> preencha `docs/contexto.md`, ajuste as responsabilidades em `docs/features/` e registre as
> primeiras decisões em `docs/adr/`. O passo a passo está em [`docs/README.md`](./docs/README.md).

## Pré-requisitos

- **Node.js 20+** e **Yarn**
- **Docker** e **Docker Compose** (para o ambiente dockerizado, o Postgres e o Sonar)

## Como subir o projeto para desenvolvimento

Há dois modos. Ambos escrevem o cache de build (`.next`) com o **seu usuário**, então
você pode alternar entre eles sem conflito de permissão.

### Modo A — Docker (recomendado)

Sobe a aplicação, o **Postgres** e o **object storage** (S3-compatível, ver seção
própria abaixo) já configurados. Os scripts injetam automaticamente o seu `UID`/`GID`,
garantindo que os arquivos gerados não fiquem como `root`.

```bash
yarn install     # instala as dependências no host (habilita o editor/typescript)
yarn dev:up      # builda a imagem e sobe app + postgres em segundo plano
```

Acesse **http://localhost:3000**.

```bash
# acompanhar os logs da aplicação
docker logs -f fhdata-lms-app-dev

yarn dev:down    # para os containers
yarn dev:reset   # recria tudo do zero (apaga volumes) — use após mudar dependências
```

> **Instalou uma dependência nova?** Rode `yarn dev:reset` (ou `yarn dev:up`, que já
> reconstrói a imagem com `--build`) para o container enxergar o novo `package.json`.

### Modo B — Local

Roda apenas o Next.js no host. Se precisar do banco, suba o Postgres à parte
(ex.: `docker compose -f docker-compose.dev.yml up -d postgres`).

```bash
yarn install
yarn dev
```

Acesse **http://localhost:3000**. A página inicial de boas-vindas está em
`src/app/(app)/page.tsx`.

## Testes

O boilerplate usa **Vitest** + **Testing Library** (ambiente `jsdom`).

Os testes ficam **co-localizados** com o código, em uma pasta `__tests__/` ao lado da
camada que cobrem (ou como arquivos `*.test.ts`/`*.test.tsx` avulsos):

```
src/
├── server/usuarios/
│   ├── usuarios.service.ts
│   └── usuarios.service.test.ts   # co-localizado ao lado da camada
└── app/(app)/
    ├── page.tsx
    └── __tests__/
        └── page.test.tsx        # exemplo já incluído
```

```bash
yarn test         # roda a suíte uma vez
yarn test:watch   # modo interativo (re-roda ao salvar)
yarn test:cov     # roda com cobertura → gera coverage/ (lcov.info + relatório HTML)
```

O relatório HTML fica em `coverage/index.html` e o `coverage/lcov.info` é consumido
pelo SonarQube. O diretório `coverage/` é gerado automaticamente e **não** vai para o
git.

## Qualidade de código com SonarQube

O boilerplate traz um **SonarQube 100% local** (via Docker) para análise estática de
bugs, code smells e vulnerabilidades. Nada é enviado para fora.

```bash
yarn sonar        # sobe o servidor SonarQube e roda a primeira análise
                  #   (na primeira vez pode levar ~2min para ficar pronto)
```

Ao terminar, o dashboard fica disponível em **http://localhost:9000**
(login inicial: `admin`; a senha é exibida ao final do script e pode ser
customizada pela variável `SONAR_ADMIN_PASS`).

```bash
yarn sonar:scan   # reanalisa o código (exige o servidor já no ar via `yarn sonar`)
yarn sonar:down   # derruba o servidor do Sonar e remove seus volumes
```

## Observabilidade (OpenTelemetry)

O boilerplate já vem instrumentado com o SDK do **OpenTelemetry** para exportar
**métricas** via OTLP/HTTP. A ideia é ser "plugável": em produção a infra sobe um
sidecar **OTel Collector** no mesmo pod e a app só envia métricas para
`localhost:4318` — a app **nunca** conhece o hub de observabilidade.

| Onde                          | O quê                                                    |
| ----------------------------- | -------------------------------------------------------- |
| `src/instrumentation.ts`      | Hook carregado pelo Next no boot; faz o guard de runtime |
| `src/instrumentation.node.ts` | Inicializa o `NodeSDK` (só no runtime Node)              |
| `src/shared/lib/metrics.ts`   | Instrumentos de métricas de negócio (crie uma vez, reuse)|
| `src/app/api/health/`         | Rota de **exemplo** usando as métricas                   |

CPU/RAM/pods a infra já entrega sozinha — o valor do SDK é medir o **seu domínio**.
Defina os instrumentos em `src/shared/lib/metrics.ts` e use-os nas rotas/services:

- **Counter** para "quantas vezes aconteceu" (só cresce) — sufixo `_total`.
- **Histogram** para durações/tamanhos — unidade no nome (`_segundos`, `_bytes`).
- **Atributos** só de baixa cardinalidade (`plano: 'pro' | 'free'` ✅; `user_id` ❌).

### Variáveis de ambiente

Nenhuma URL vai no código — a infra injeta em produção. Copie o template e ajuste:

```bash
cp .env.example .env.local
```

| Variável                     | Papel                                                       |
| ---------------------------- | ----------------------------------------------------------- |
| `OTEL_SDK_DISABLED`          | `true` desliga o SDK (default em dev local, sem collector)  |
| `OTEL_EXPORTER_OTLP_ENDPOINT`| Endpoint do collector (ex.: `http://localhost:4318`)        |
| `OTEL_SERVICE_NAME`          | Nome do serviço nas métricas (ex.: `fhdata-lms`)          |

> **Local, sem collector:** mantenha `OTEL_SDK_DISABLED=true`. O `NodeSDK` respeita
> essa variável nativamente (o `sdk.start()` vira no-op), então a app nunca quebra
> por causa de telemetria.
>
> **Instalou/atualizou dependências do OTel?** No fluxo Docker, rode `yarn dev:reset`
> (o container tem volume próprio de `node_modules`).

## Banco de dados (Prisma)

O ORM é o **Prisma**, e o diretório [`prisma/`](./prisma) já vem **modular** — mas
**vazio de propósito**. Ele não traz nenhum model ou dado pronto: entrega só a
estrutura e os moldes comentados para você montar o schema seguindo o padrão da FH.
A configuração fica em [`prisma.config.ts`](./prisma.config.ts) (o bloco `prisma` do
`package.json` foi descontinuado).

```
prisma/
├── schema/                     # Schema em MÚLTIPLOS arquivos (um por domínio)
│   ├── schema.prisma           #   só configuração: generator + datasource
│   └── example.prisma          #   molde comentado de um domínio → copie e renomeie
├── seed/                       # Seed modular
│   ├── index.ts                #   orquestrador: define a ORDEM dos seeders
│   ├── prisma.ts               #   PrismaClient único, reusado pelos seeders
│   └── seeders/
│       └── example.seeder.ts   #   molde de seeder → um por domínio
└── migrations/                 # Geradas por `yarn db:migrate` (vazio no início)
```

**Por que multi-file?** O Prisma junta todos os `*.prisma` de `prisma/schema/` em um
único schema. Assim cada domínio mora no seu arquivo, na mesma lógica das camadas do
projeto: uma responsabilidade por arquivo. Só há **um** `generator` e **um**
`datasource` no conjunto — ambos ficam em `schema.prisma`.

**Como montar o seu schema:**

1. Copie `schema/example.prisma` para `schema/<dominio>.prisma` (ex.: `user.prisma`),
   descomente e adapte os models. Apague o `example.prisma`.
2. Siga as convenções da FH (já documentadas no molde): PK `id` UUID, colunas em
   snake_case via `@map`, tabela via `@@map`, datas em `Timestamptz`.
3. Para popular dados, copie `seed/seeders/example.seeder.ts`, escreva o seed com
   `upsert` (idempotente) e registre-o no `seed/index.ts`.

**Pré-requisitos:** as dependências já vêm fixadas (`prisma` + `@prisma/client` na
linha **6.x**, compatível com Node 20, e `tsx` para rodar o seed em TypeScript). Só
falta a conexão: copie `.env.example` para `.env.local` — o `DATABASE_URL` já vem
apontado para o Postgres do `docker-compose.dev.yml`.

> Usamos a linha **Prisma 6** de propósito: a 7 exige Node ≥ 22 e o boilerplate roda
> em **Node 20** (imagem `node:20-alpine`). Ao subir o projeto para Node 22+, dá para
> migrar para a 7 — a config em `prisma.config.ts` já segue o formato dela.

Os scripts `db:*` rodam dentro do container `app` (fluxo Docker):

```bash
yarn db:migrate    # cria/aplica migrations a partir do schema e regenera o client
yarn db:generate   # (re)gera o Prisma Client
yarn db:seed       # roda o seed modular (prisma/seed/index.ts)
```

## Object storage (S3-compatível)

Em dev, o `docker-compose.dev.yml` sobe um serviço `storage` ([SeaweedFS](https://github.com/seaweedfs/seaweedfs))
que fala S3 (path-style, SigV4, presigned URL) — o mesmo contrato de um S3 gerenciado
em produção. Não é MinIO: o porquê está em
[`docs/adr/0009-object-storage-seaweedfs.md`](./docs/adr/0009-object-storage-seaweedfs.md).

```bash
cp .env.example .env.local   # já traz os S3_* apontados para o storage de dev
yarn dev:up                  # sobe app + postgres + storage
```

| Variável | Papel |
| --- | --- |
| `S3_ENDPOINT` | URL da API S3 (`http://localhost:9003` em dev) |
| `S3_BUCKET` | Bucket a usar — precisa bater com o criado pelo `storage-setup` |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | Credenciais — em dev, batem com `docker/storage/s3.json` |
| `S3_REGION` | Nominal — o SDK exige, o storage ignora |
| `S3_FORCE_PATH_STYLE` | `true` — bucket no caminho, não no subdomínio |

Navegador de arquivos (filer UI) para conferir uploads: **http://localhost:9004**.

> O boilerplate não traz client S3 pronto (presign, upload, download) — é decisão de
> cada projeto, feita com o `@aws-sdk/client-s3` apontado para `S3_ENDPOINT`. Em
> produção, aponte as mesmas envs para o S3 gerenciado da infra.

## Scripts disponíveis

| Script            | O que faz                                                        |
| ----------------- | ---------------------------------------------------------------- |
| `yarn dev`        | Next.js em modo desenvolvimento (local)                          |
| `yarn dev:up`     | Sobe app + Postgres via Docker (rebuild automático)              |
| `yarn dev:down`   | Para os containers de desenvolvimento                            |
| `yarn dev:reset`  | Recria containers e volumes do zero                              |
| `yarn dev:logs`   | Acompanha o log do container `app` em tempo real                 |
| `yarn db:logs`    | Acompanha o log do container `postgres` em tempo real            |
| `yarn build`      | Build de produção                                                |
| `yarn start`      | Sobe o build de produção                                         |
| `yarn test`       | Roda a suíte de testes (Vitest)                                  |
| `yarn test:watch` | Testes em modo interativo                                        |
| `yarn test:cov`   | Testes com cobertura (gera `coverage/`)                          |
| `yarn lint`       | Roda o ESLint                                                    |
| `yarn sonar`      | Sobe o SonarQube e roda a primeira análise                       |
| `yarn sonar:scan` | Reanalisa o código no SonarQube                                  |
| `yarn sonar:down` | Derruba o SonarQube                                              |
| `yarn db:generate`| Prisma: (re)gera o Prisma Client                                 |
| `yarn db:migrate` | Prisma: cria/aplica migrations a partir do schema                |
| `yarn db:seed`    | Prisma: roda o seed modular (`prisma/seed/index.ts`)             |

> Os scripts `db:*` rodam no serviço `app` do Compose e usam o schema **modular** em
> `prisma/schema/`. Veja [**Banco de dados (Prisma)**](#banco-de-dados-prisma) para
> montar o seu schema a partir dos moldes.

## SEO (robots.txt e sitemap.xml)

O boilerplate entrega `robots.txt` e `sitemap.xml` via **metadata routes** do Next.js —
arquivos TypeScript em `src/app/` que o framework compila e serve nos endpoints padrão.
Crawlers leem texto/XML puro, sem saber que há código por baixo.

| Arquivo                  | Endpoint gerado       | O que configura                        |
| ------------------------ | --------------------- | -------------------------------------- |
| `src/app/robots.ts`      | `/robots.txt`         | Regras de crawl por bot e link ao sitemap |
| `src/app/sitemap.ts`     | `/sitemap.xml`        | URLs públicas indexáveis               |

**Variável necessária:** `NEXT_PUBLIC_BASE_URL=https://your-domain.com` (`.env.local` em
dev, injetada pela infra em prod). Sem ela os arquivos usam um placeholder.

Detalhes, exemplos de expansão e verificação em [`docs/features/seo/README.md`](./docs/features/seo/README.md).

## Claude Code

O boilerplate traz comandos customizados para o **Claude Code** (`.claude/commands/`),
acessíveis como slash commands dentro do chat:

| Comando              | Quando usar                                                                        |
| -------------------- | ---------------------------------------------------------------------------------- |
| `/iniciar-feature`   | Antes de começar qualquer mudança — cria branch, define escopo e contexto          |
| `/continue`          | Ao retomar o trabalho numa sessão nova — lê `CLAUDE.md` + `docs/PROGRESS.md` e resume o estado antes de prosseguir |
| `/criar-testes`      | Após implementar — age como QA: mapeia casos, escreve e valida os testes           |
| `/quality-check`     | Antes de abrir o PR — roda testes, SonarQube e revalida                            |
| `/finish-feature`    | Para fechar a feature — build, lint, docs e geração da mensagem de PR              |

O fluxo esperado é: `/iniciar-feature` → implementa → `/criar-testes` → `/quality-check` → `/finish-feature`.

Features longas acabam cruzando várias sessões — inevitável para não estourar custo/contexto
de token numa única conversa. Para não perder continuidade, o `docs/PROGRESS.md` guarda o
estado real do andamento (o que foi feito, a próxima tarefa, bloqueios e decisões recentes),
e o ciclo entre sessões é: `/clear` → `/continue` → aprovar o resumo apresentado → trabalhar
→ a sessão atualiza o `docs/PROGRESS.md` sozinha antes de encerrar. Assim a sessão nova nunca
precisa reler a base de código inteira ou o histórico da conversa anterior para saber onde
parou.
