<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Convenções do projeto

> Este é o boilerplate padrão da FH. O objetivo é que o time do MVP e o time da
> plataforma trabalhem sobre a mesma estrutura, facilitando a passagem de bastão.
> Leia estas convenções antes de escrever código. Documentação de uso (como subir o
> projeto, testes, Sonar) está no [`README.md`](./README.md).

## Onde cada coisa mora

Cada camada tem uma responsabilidade única. Não misture responsabilidades.

| Diretório                   | Responsabilidade                                                        |
| --------------------------- | ----------------------------------------------------------------------- |
| `src/app/`                  | App Router: rotas, layouts e páginas. Nada de regra de negócio aqui.    |
| `src/app/api/`              | Route handlers — a fronteira HTTP. Só traduz HTTP e delega ao controller. |
| `src/server/`               | Backend por **domínio**: uma pasta por contexto (ex.: `usuarios/`) com `*.controller.ts` (orquestra), `*.service.ts` (regra de negócio) e `*.schema.ts` (valida a entrada). |
| `src/server/db/` · `http/` · `auth/` | Infra do backend compartilhada: client do Prisma (`db/`), erros HTTP padronizados (`http/`) e sessão/Auth.js (`auth/`). |
| `src/shared/components/`    | UI em Atomic Design: `atoms/` → `molecules/` → `organisms/`.            |
| `src/shared/lib/`           | Utilitários, clients e helpers compartilhados.                          |
| `src/proxy.ts`              | Proxy de borda (auth, redirects) — renomeado de `middleware` no Next.js 16. |
| `prisma/schema/`            | Schema Prisma **modular**: um arquivo `*.prisma` por domínio.            |
| `prisma/seed/`              | Seed modular: orquestrador em `index.ts` + um seeder por domínio.       |

**Fluxo de uma requisição:** `app/api` (HTTP) → `server/<domínio>/*.controller.ts`
(orquestra) → `server/<domínio>/*.service.ts` (regra de negócio). A UI consome esses
endpoints e é montada do átomo ao organismo.

Cada domínio mora numa pasta sob `src/server/` e agrupa suas três camadas + os testes
co-localizados. A pasta `src/server/example/` traz o **molde comentado** dessas camadas:
copie-a com o nome do seu domínio, descomente e apague o exemplo. A infra genérica
(`db/`, `http/`) já vem pronta e reaproveitável.

Pastas ainda vazias contêm um `.gitkeep` só para serem versionadas — ao implementar,
crie os arquivos reais e remova o `.gitkeep`.

## Testes

- Runner: **Vitest** + **Testing Library** (ambiente `jsdom`).
- Testes ficam **co-localizados** com o código, em `__tests__/` ao lado da camada que
  cobrem, ou como arquivos `*.test.ts(x)` avulsos. Nunca no diretório `coverage/`.
- `coverage/` é **saída gerada** por `yarn test:cov` (não versionar; já está no
  `.gitignore`). O `coverage/lcov.info` alimenta o SonarQube.

## Fluxo de desenvolvimento (regras que evitam dor de cabeça)

- O container de dev roda com o **UID/GID do host** (injetado por `dev:up`/`dev:reset`).
  Não remova o `user:` do `docker-compose.dev.yml` nem rode o container como `root` —
  isso faz o `.next` nascer como root e trava o `yarn dev` local depois.
- **Instalou uma dependência nova?** Rode `yarn dev:reset` (ou `yarn dev:up`, que já usa
  `--build`). O container tem um volume próprio de `node_modules`; sem rebuild ele não
  enxerga o novo pacote.
- Não rode o fluxo Docker (`dev:up`) e o `yarn dev` local **ao mesmo tempo** — os dois
  disputam a porta 3000 e o `.next`. Alternar entre eles é ok; simultâneo não.

## Qualidade de código

- Rode `yarn lint` antes de commitar.
- Análise estática opcional com SonarQube local (`yarn sonar` / `yarn sonar:scan`).

## Documentação

- A documentação viva mora em [`docs/`](./docs) (docs-as-code). Onde cada coisa fica está no
  hub [`docs/README.md`](./docs/README.md); regra em `docs/negocio/`, spec em `docs/features/`,
  decisão em `docs/adr/`.
- **Uma fonte da verdade por fato** — se precisa repetir, linke. **Atualize a doc no mesmo PR**
  que muda o comportamento (é item da Definition of Done no [`CONTRIBUTING.md`](./CONTRIBUTING.md)).

## Atenção ao Next 16

Além do aviso no topo: convenções foram renomeadas (ex.: `middleware` → `proxy`).
Na dúvida sobre uma API, consulte `node_modules/next/dist/docs/` — não confie na
memória de versões antigas.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
