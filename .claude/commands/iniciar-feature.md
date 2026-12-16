Conduza o ritual de abertura de feature em sequência. Faça **uma pergunta por vez**, aguardando a resposta antes de continuar.

## 1. Verificar estado do git

Antes de qualquer coisa, execute:

```bash
git status
```

Se houver mudanças não commitadas (arquivos modificados ou staged), **pare e avise o usuário**:

> "Existem mudanças não commitadas nesta branch. Recomendo commitar ou fazer stash antes de criar uma nova branch, para não misturar contextos. Quer que eu liste as mudanças?"

Só continue após confirmação do usuário.

## 2. Coleta de contexto (uma pergunta por vez)

### a. Contexto geral

Pergunte:

> "O que essa mudança vai resolver ou entregar? Qual o problema ou oportunidade?"

Aguarde a resposta.

### b. Escopo

Pergunte:

> "Qual escopo da mudança? Escolha um: `auth`, `api`, `ui`, `db`, `infra`, `jobs`, `docs`."

Esse escopo compõe o nome da branch (`<tipo>/<escopo>-<ID>/<slug>`). Se a mudança for do
tipo `release` e tiver impacto na plataforma como um todo, sem um escopo técnico único,
use um nome descritivo no lugar da lista acima (ex.: `plataforma`).

### c. Gerar o ID da branch

O nome da branch não depende de nenhuma plataforma externa (Linear, GitHub Issues, Jira
etc.) — o ID é sequencial por escopo (ex.: `AUTH42`, `API08`) e é montado pelo próprio
Claude a partir das branches já existentes.

Abreviação do escopo usada no ID:

| Escopo | Abreviação |
|---|---|
| `auth` | `AUTH` |
| `api` | `API` |
| `ui` | `UI` |
| `db` | `DB` |
| `infra` | `INFRA` |
| `jobs` | `JOBS` |
| `docs` | `DOC` |

Para `release` com escopo descritivo (ex.: `plataforma`), use a abreviação do tipo: `REL`.

Execute:

```bash
git branch -a
```

Filtre os nomes que contêm a abreviação do escopo, pegue o maior número já usado e some 1
(dois dígitos, ex.: já existe `AUTH41` → novo ID é `AUTH42`). Se não houver nenhuma branch
com essa abreviação, comece em `01`. Não pergunte isso ao usuário — é o Claude quem
calcula.

### d. Tipo de mudança

Com base no contexto já coletado, **sugira o tipo mais adequado** antes de perguntar — e justifique brevemente. Depois pergunte:

> "Qual o tipo desta mudança?"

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

¹ Para `release` e `feature`, pergunte também:

> "Qual o peso SemVer dessa mudança — `major` ou `minor`?"

Para os demais tipos o peso padrão é `patch` — só pergunte se o usuário sinalizar que quer sobrescrever.

**Regras de validação do tipo:**
- Adiciona nova lógica de negócio ou capacidade → `feature`
- Corrige bug funcional sem urgência → `bugfix`
- Corrige comportamento crítico em produção → `hotfix`
- Correção pontual, não urgente e sem criticidade → `fix`
- Reorganiza código sem mudar o que ele faz → `refactor`
- Apenas documentação → `docs`
- Manutenção, dependências, config, CI → `chore`
- Entrega versionada com impacto significativo (ex.: corte de release) → `release`

Se o tipo escolhido pelo usuário divergir do que a descrição indica, apresente a análise diretamente:

> "Sua descrição soa mais como um `bugfix` porque [motivo]. Quer usar esse tipo?"

Respeite sempre a escolha final do usuário.

### e. Breaking change

Pergunte:

> "Essa mudança quebra alguma interface pública, endpoint de API ou contrato existente que outros times ou clientes consomem?"

Resposta sim/não. Guarde para usar no briefing final e no `/finish-feature`.

### f. Estratégia de teste

Pergunte:

> "Como vamos validar que isso está funcionando? (testes unitários, integração, manual — pode ser uma combinação)"

Aguarde a resposta. Guarde para o briefing final.

## 3. Sugerir e confirmar o nome da branch

Com o tipo, o escopo e o ID já calculados, monte o nome seguindo o padrão:

```
<tipo>/<escopo>-<ID>/<slug-em-kebab-case>
```

Exemplos:
- `release/plataforma-REL01/autenticacao-v2`
- `feature/auth-AUTH42/autenticacao-google`
- `fix/api-API08/corrige-timeout-relatorios`
- `bugfix/api-API09/corrige-nullpointer`
- `hotfix/infra-INFRA01/corrige-leak-memoria`
- `refactor/ui-UI03/extrai-componente-header`
- `chore/db-DB05/atualiza-dependencias`
- `docs/docs-DOC02/documenta-webhook`

Pergunte:

> "Sugiro o nome `<sugestão>`. Quer usar esse ou prefere outro?"

## 4. Criar a branch

Com o nome confirmado, execute em sequência:

```bash
git checkout main
git pull origin main
git checkout -b <nome-da-branch>
```

Confirme que a branch foi criada com sucesso antes de continuar.

## 5. Mapear as camadas da arquitetura

Com base no escopo informado, mostre quais camadas do projeto serão tocadas usando o diagrama abaixo como referência:

```
app/api (HTTP) → server/<domínio>/*.controller.ts → server/<domínio>/*.service.ts
                                                           ↓
                                                    prisma/schema/
```

Indique explicitamente quais camadas estão no caminho da mudança e quais não devem ser alteradas. Se o escopo envolver UI, inclua também:

```
shared/components/atoms/ → molecules/ → organisms/ → app/(página)
```

## 6. Ler o contexto de desenvolvimento

Leia os arquivos abaixo para internalizar os padrões antes de qualquer implementação:

- `CLAUDE.md` — padrões de código, arquitetura e convenções
- `AGENTS.md` — convenções do projeto e avisos sobre Next.js

Se o escopo mencionar um domínio existente (ex.: `usuarios`, `pagamentos`), leia também os arquivos dessa pasta em `src/server/<domínio>/` para entender os padrões já estabelecidos.

## 7. Briefing final

Apresente um resumo estruturado antes de tocar qualquer arquivo:

---

**Objetivo:** [o que será entregue]

**Escopo previsto:** [arquivos/domínios/camadas]

**Branch criada:** `<nome>`

**Tipo:** `<tipo>` — [justificativa]

**Peso SemVer:** `<major|minor|patch>` — [obrigatório e definido pelo usuário se `release`/`feature`; `patch` por padrão nos demais tipos]

**Breaking change:** sim / não — [impacto se sim]

**Estratégia de teste:** [como será validado]

**Padrões críticos para essa mudança:**
- [liste aqui as regras do CLAUDE.md mais relevantes para o escopo, ex.: "sem else — use guard clause", "imports com @/", "fluxo obrigatório api → controller → service"]

**Próximos passos:** [o que será implementado ou o que o usuário deve fazer]

**Fluxo de qualidade:**
1. Implementar → `/criar-testes` para cada camada alterada
2. `/quality-check` antes de abrir o PR
3. `/finish-feature` para fechar com lint, build, docs e mensagem de PR

---

Pergunte: "Posso começar a implementação ou quer ajustar alguma coisa antes?"

Só avance para o código após confirmação.
