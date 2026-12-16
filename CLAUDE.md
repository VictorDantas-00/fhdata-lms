@AGENTS.md

---

# fhdata-lms

Plataforma de gestão de aprendizado (LMS) interna da FH. O conteúdo vem do **Roadmap Tech**,
o roadmap de carreira da empresa: o curso básico, os grupos de área (Dev, Dados, Design e
Gestão) com seus ramos (Dev, DevOps, DevSec, Tester, BI, Engenharia, UX/UI…) e os níveis de
estagiário a tech lead, com exercícios, verificações de promoção e certificados.

O que este projeto acrescenta ao roadmap é **controle**: quem está matriculado em qual
trilha, o progresso de cada pessoa por curso e por nível, quem concluiu, e a visão do
gestor sobre o time.

## Domínios previstos

| Domínio | Responsabilidade |
|---|---|
| `catalogo` | Trilhas, ramos, níveis e cursos importados do Roadmap Tech |
| `usuarios` | Pessoas, cargo, área e nível atual; papéis (colaborador, gestor, admin) |
| `matriculas` | Vínculo pessoa ↔ trilha/curso, com início e situação |
| `progresso` | Conclusão de cursos e exercícios, certificados enviados, verificações de promoção |
| `relatorios` | Visões do gestor: consumo por área, por pessoa, por nível |

Cada domínio segue o molde de `src/server/example/` e ganha seu `prisma/schema/<domínio>.prisma`.

---

# Instruções para o Claude Code

## Padrões de código

- **Nunca use `let`**; use sempre `const`. Se o valor precisa mudar, reveja o design.
- **Imports sempre com alias `@/`** — nunca caminhos relativos (`../`, `./`).
  - Correto: `import { db } from "@/server/db"`
  - Errado: `import { db } from "../../server/db"`
- **Nomes descritivos** para variáveis, funções e tipos — sem abreviações obscuras.
  - Correto: `getUserByEmail`, `isAuthenticated`, `invoiceTotal`
  - Errado: `getData`, `flag`, `tmp`
- **Funções genéricas antes de duplicar** — se a lógica aparece pela segunda vez, extraia uma função reutilizável.
- **Sem comentários explicando o quê** — o código já diz. Comente apenas o *porquê* quando a razão não é óbvia.
- **Evite `else`** — prefira retorno antecipado (guard clause). Mais de um `if` sem `else` é preferível a blocos encadeados que dificultam leitura e manutenção futura.
  - Correto: `if (!user) return null; /* segue o fluxo feliz */`
  - Errado: `if (user) { /* fluxo feliz */ } else { return null }`
- **Nunca use `any` nem `as any`** — use `unknown` + narrowing, ou genéricos. `any` desliga o TypeScript naquele ponto; o erro que ele evitaria só aparece em produção.
  - Correto: `function parse(input: unknown): Invoice { if (!isInvoice(input)) throw new Error(...); return input }`
  - Errado: `function parse(input: any): Invoice { return input }`
- **Tipo de retorno explícito em toda função exportada** de `*.service.ts` e `*.controller.ts`. Sem isso, o tipo é inferido — se o corpo muda e o shape muda "por acidente", quem consome a função não é avisado pelo compilador.
- **Nunca `console.log`/`console.error` direto** — use o logger/OpenTelemetry já configurado (`shared/lib/metrics.ts`, `instrumentation.ts`). Log solto não tem contexto (trace id, domínio) e não aparece nos dashboards de observabilidade.
- **Variáveis de ambiente validadas num único ponto de entrada** (ex.: `shared/lib/env.ts`), com o mesmo padrão de schema (zod) usado nos domínios — falhe no boot, não em runtime, quando faltar uma env var.
- **Atomic Design com responsabilidade clara**: átomo nunca tem estado de negócio nem faz fetch; organismo não busca dado direto — quem busca é o Server Component da página, que passa como prop. Evita organismo virar "mini-página" acoplada a dado.

## Arquitetura de diretórios (respeite sempre)

```
src/
  app/              → rotas, layouts, páginas (sem regra de negócio)
  app/api/          → route handlers: só traduz HTTP e delega ao controller
  server/<domínio>/ → controller · service · schema (uma pasta por contexto)
  server/db/        → client Prisma
  server/http/      → erros HTTP padronizados
  server/auth/      → sessão / Auth.js
  shared/components/
    atoms/
    molecules/
    organisms/
  shared/lib/       → utilitários e helpers compartilhados
  proxy.ts          → auth e redirects de borda (proxy de borda, Next.js 16)
prisma/schema/      → um *.prisma por domínio
prisma/seed/        → orquestrador index.ts + um seeder por domínio
docs/               → documentação viva (docs-as-code)
```

Fluxo obrigatório: `app/api` → `controller` → `service`. A UI nunca chama service diretamente
— reforçado por lint, não só por convenção (ver ADR-0007 abaixo).

## Testes

- Após criar ou modificar qualquer função, **crie ou atualize os testes correspondentes**.
- Testes ficam co-localizados: `__tests__/` ao lado do arquivo ou `*.test.ts(x)` na mesma pasta.
- Use sempre `/quality-check` para rodar o pipeline completo de qualidade antes de considerar a tarefa pronta.

## Continuidade entre sessões

- **No início de qualquer sessão nova** (após `/clear`), leia `docs/PROGRESS.md` antes de
  tocar em qualquer arquivo — é o estado real do andamento (feito, próxima tarefa,
  bloqueios, decisões recentes ainda sem ADR). Use `/continue` para isso: ele lê
  `CLAUDE.md` + `docs/PROGRESS.md`, resume o estado e só então pergunta se pode prosseguir.
- **Ao final da sessão** (ou de cada tarefa concluída), **atualize `docs/PROGRESS.md`**
  antes de encerrar. Isso evita que a próxima sessão precise reler a base de código inteira
  ou rederivar uma decisão já fechada.

## Ferramentas de qualidade

Cada ferramenta abaixo tem um ADR em [`docs/adr/`](./docs/adr/) explicando o porquê,
as alternativas consideradas e os trade-offs — leia antes de reconfigurar qualquer
uma delas.

| Ferramenta | Script | O que garante | ADR |
|---|---|---|---|
| Prettier | `yarn format` / `yarn format:check` | Formatação única de código (TS/JS/JSON/CSS) | [ADR-0002](./docs/adr/0002-prettier-formatador-unico.md) |
| ESLint + simple-import-sort | `yarn lint` (`--fix` corrige) | Correção/qualidade + ordem de imports | [ADR-0003](./docs/adr/0003-ordenacao-automatica-imports.md) |
| Husky + lint-staged | roda sozinho no `git commit` | Lint + format só nos arquivos staged, antes do commit existir | [ADR-0004](./docs/adr/0004-husky-lint-staged.md) |
| `tsc --noEmit` | `yarn typecheck` | Erro de tipo isolado, sem depender do build | [ADR-0005](./docs/adr/0005-typecheck-formatcheck-ci.md) |
| Vitest coverage ratchet | `yarn test:cov` | Cobertura nunca regride (piso sobe sozinho) | [ADR-0006](./docs/adr/0006-coverage-ratchet-vitest.md) |
| eslint-plugin-boundaries | `yarn lint` | Fluxo `app → controller → service` travado por lint | [ADR-0007](./docs/adr/0007-boundaries-camadas-eslint.md) |
| ESLint (`max-lines*`) + eslint-plugin-sonarjs | `yarn lint` | Função/arquivo pequenos e duplicação sob controle (50 linhas/função, 300/arquivo, piso de duplicação no Sonar Gate) | [ADR-0008](./docs/adr/0008-limites-tamanho-duplicacao.md) |
| Trivy | step no `.github/workflows/deploy.yml` (sem script local) | Falha o deploy se a imagem publicada (app ou Prisma) tiver vulnerabilidade HIGH/CRITICAL corrigível | [ADR-0010](./docs/adr/0010-trivy-scan-imagens.md) |
| Lint do schema Prisma (`@prisma/internals`) | `yarn db:lint-schema` | Barra `Json` sem exceção e relação sem `onDelete` — baseline estruturalmente checável do ADR-0011 | [ADR-0013](./docs/adr/0013-lint-schema-prisma-adr-0011.md) |

## Git

### Branches
- Crie uma branch nova para cada escopo de mudança.
- Padrão: `<tipo>/<escopo>-<ID>/<slug>` — sem depender de nenhuma plataforma externa
  (Linear, Jira, GitHub Issues etc.): é o próprio Claude quem monta o nome completo da
  branch, a partir do contexto da alteração.

**Tipos disponíveis:**

| Tipo | Descrição | SemVer default |
|---|---|---|
| `release` | Entrega versionada com impacto significativo | peso obrigatório¹ |
| `feature` | Nova funcionalidade (grande ou menor) | peso obrigatório¹ |
| `fix` | Correção não urgente, sem criticidade | PATCH |
| `refactor` | Reestruturação sem mudança de comportamento | PATCH |
| `docs` | Documentação apenas | PATCH |
| `chore` | Branch de teste (unit, watch, sonar) | PATCH |
| `bugfix` | Correção de bug funcional | PATCH |
| `hotfix` | Correção urgente em produção | PATCH |

¹ `release` e `feature` não têm SemVer default — o peso (`major`/`minor`) precisa ser
definido manualmente. Para os demais tipos, o peso padrão é `patch`, mas pode ser
sobrescrito.

**Escopos disponíveis:** `auth` · `api` · `ui` · `db` · `infra` · `jobs` · `docs`

**ID:** sequencial por escopo (ex.: `AUTH42`, `API08`), gerado pelo Claude a partir das
branches já existentes (`git branch -a`) — nunca copiado de um ticket externo. Para
`release` com impacto na plataforma como um todo (sem um escopo técnico único), use um
nome descritivo no lugar da lista acima (ex.: `plataforma`) e abrevie o ID a partir do
tipo (`REL`).

**Exemplos:**
```
release/plataforma-REL01/autenticacao-v2
feature/auth-AUTH42/autenticacao-google
fix/api-API08/corrige-timeout-relatorios
bugfix/api-API09/corrige-nullpointer
hotfix/infra-INFRA01/corrige-leak-memoria
refactor/ui-UI03/extrai-componente-header
chore/db-DB05/atualiza-dependencias
docs/docs-DOC02/documenta-webhook
```

### Commits
- **Atômicos por contexto** — um commit = uma mudança coesa. Nunca misture escopos distintos.
- **Imperativo presente no título** — descreve o que o commit fará quando aplicado: "Adiciona", "Corrige", "Remove", "Extrai". Nunca "Adicionado", "foi corrigido".
- **Corpo obrigatório quando o título não é autoexplicativo** — explique o que muda, em qual camada, a motivação e o impacto. Detalhe suficiente para quem for corrigir ou fazer rollback entender sem ler o diff. Sem lista de arquivos.
  ```
  feat(auth): adiciona login via SSO

  Integra o provedor de identidade corporativo via OAuth2/OIDC. O fluxo
  redireciona para o IdP na ausência de sessão ativa e persiste o token
  na cookie segura existente. Requer as variáveis SSO_CLIENT_ID e
  SSO_CLIENT_SECRET no ambiente.
  ```

### PR
- Ao terminar as alterações de uma branch, use `/finish-feature` para gerar a mensagem de PR.
