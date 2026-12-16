# ADR 0011 — Padrões de robustez para schema Prisma e migrations

**Status:** Aceito · 2026-10-22

## Contexto

O boilerplate chega com `prisma/schema/` vazio de propósito (só o molde comentado em
`example.prisma`) — cada domínio real é modelado pelo time que adota o template. Sem um
baseline fixo, cada domínio corre o risco de fixar sozinho decisões que deveriam ser
uniformes em todo o banco (tipo de PK, nullability por padrão, comportamento de `onDelete`,
quando usar enum vs. tabela de lookup, se existe soft delete) — e, como o schema é escrito
com assistência de IA ao longo de várias sessões/domínios, a ausência de um padrão explícito
tende a gerar inconsistência entre domínios modelados em momentos diferentes, cada um
"razoável" isoladamente mas divergente dos demais.

As opções eram: (a) deixar cada domínio decidir ad hoc, documentando só o que já existe (como
`docs/db/modelo-de-dados.md` já propõe); (b) fixar um baseline central aqui, que uma skill
(`modelar-schema-prisma`) aplica automaticamente sempre que um model, relação, índice ou
migration é criado/alterado, reservando a entrevista ao desenvolvedor apenas para o que
genuinamente varia por domínio (cardinalidade, nullable vs. obrigatório, enum vs. lookup,
soft delete, quais colunas indexar para o padrão de acesso esperado).

Optamos por (b): o custo de registrar o baseline uma vez é menor que o custo de arrumar
inconsistência entre domínios depois que o schema já tem dado em produção — migration de
correção estrutural (trocar tipo de PK, adicionar `onDelete` que faltava, dividir enum em
tabela) é bem mais cara que decidir certo na primeira versão.

## Decisão

Todo model em `prisma/schema/<domínio>.prisma` segue, sem precisar de nova discussão:

- **PK `id`**: sempre `String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid` — UUID
  gerado no banco, nunca serial incremental (evita vazar contagem/ordem de criação e permite
  gerar o id antes do insert quando necessário).
- **Nomenclatura**: model/enum em PascalCase no Prisma, sempre mapeados para snake_case no
  banco via `@map`/`@@map`; nome de tabela no plural (`@@map("invoices")`).
- **Datas**: toda tabela de domínio (exceto tabela puramente associativa sem mutação própria)
  tem `createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz` e
  `updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz`.
- **Nullability**: campo é `NOT NULL` por padrão. Um campo nullable exige um comentário no
  schema explicando por que a ausência de valor é um estado válido — "pode não ter valor
  ainda" não é justificativa própria.
- **Enum vs. tabela de lookup**: Prisma `enum` (com `@@map`) só para conjuntos fechados e
  estáveis, que mudam por deploy de código (ex.: status de um fluxo interno). Conjunto aberto
  ou que cresce por ação de usuário/admin em runtime vira tabela de lookup com FK — alterar um
  `enum` em produção exige migration bloqueante em versões antigas do Postgres e não deveria
  ser o caminho para dado que o negócio adiciona livremente.
- **Foreign keys**: todo relacionamento declara `onDelete` explicitamente — nunca o default
  implícito do Prisma. `Restrict` é o padrão; `Cascade` só quando o registro filho não tem
  sentido sem o pai e a perda em cascata é o comportamento correto; `SetNull` quando a relação
  é opcional e o filho deve sobreviver à remoção do pai.
- **Índices e unicidade**: toda FK usada em filtro/JOIN recorrente ganha `@@index`. Toda
  unicidade de regra de negócio (ex.: e-mail único, um registro ativo por combinação de
  colunas) vira `@unique`/`@@unique` no schema — validação só na aplicação não impede
  condição de corrida; a constraint no banco é a última linha de defesa.
- **Invariante que o Prisma Schema não expressa** (CHECK constraint, exclusion constraint,
  índice parcial): gere a migration com `prisma migrate dev --create-only`, edite o SQL à mão
  e registre o motivo em um comentário SQL no topo do arquivo gerado — é o único lugar onde
  SQL escrito à mão é esperado neste fluxo.
- **Migrations**: uma migration = uma mudança coesa de schema, nome descritivo
  (`--name <slug>`). Uma migration já aplicada e mergeada em `main` é imutável — uma correção
  vira uma migration nova, nunca uma edição retroativa (mesmo princípio de ADR imutável, agora
  aplicado a schema de banco).
- **Soft delete**: não é o padrão. Hard delete é o comportamento default; soft delete
  (`deletedAt`) só entra quando o domínio tem uma razão documentada para reter o registro
  (ex.: obrigação regulatória, auditoria exigida) — registrada em `docs/negocio/` ou na seção
  do domínio em `docs/db/modelo-de-dados.md`, nunca adotada silenciosamente "por garantia".
- **Seed**: todo domínio novo ganha um `prisma/seed/seeders/<domínio>.seeder.ts` registrado no
  orquestrador `prisma/seed/index.ts`, para o ambiente de dev continuar populável.

### Anti-padrões proibidos por padrão (exigem exceção explícita para usar)

A motivação original deste ADR era uniformidade entre domínios; a prática de revisar schemas
gerados com assistência de IA mostrou que o risco maior não é inconsistência — é **preguiça
de modelagem**: resolver com um atalho genérico algo que merecia estrutura própria. Os
atalhos abaixo são proibidos por padrão; usá-los exige uma linha explícita no `grilling` da
skill `modelar-schema-prisma` justificando a exceção, registrada em
`docs/db/modelo-de-dados.md`.

- **Coluna `Json`/`Jsonb`**: proibida como atalho para "não modelar agora". Só é aceitável
  quando o dado é genuinamente sem schema fixo e consultado apenas como blob opaco (ex.:
  payload bruto de um webhook de terceiro, guardado para replay/auditoria) — e mesmo nesse
  caso, todo campo que a aplicação efetivamente lê ou filtra sai do JSONB e vira coluna
  própria ao lado dele. Qualquer outro uso é modelagem incompleta: separe em colunas ou numa
  tabela filha 1:N.
- **Toda invariante conhecida vira `CHECK` constraint na migration**, não só validação em
  `*.service.ts`. Se o schema permite um estado que a regra de negócio proíbe (faixa de
  valor, exclusividade entre duas colunas, campo obrigatório condicional a outro), falta uma
  `CHECK`, não uma validação adicional na aplicação — a aplicação pode ter bug ou ganhar um
  segundo caminho de escrita (seed, script, outro serviço) que pula a validação; o banco não.
- **"Sopa de booleanos"**: duas ou mais colunas `boolean` independentes que juntas descrevem
  um estado (ex.: `aprovado`, `recusado`, `pendente` como três booleans em vez de um status)
  é uma máquina de estados implícita, que permite combinações inválidas (`aprovado = true` e
  `recusado = true` ao mesmo tempo) que nenhuma constraint pega. Vira um enum de status único.
- **FK polimórfica (`referencia_tipo` + `referencia_id`, ou equivalente)** quebra a
  integridade referencial — o Postgres não valida esse apontamento. Só é aceitável em coluna
  de auditoria/cache que não precisa de integridade garantida pelo banco (ex.: rastrear a
  origem de uma linha de ledger). Nunca para uma relação da qual o domínio depende para
  funcionar corretamente — nesse caso, modele uma FK de verdade ou uma tabela de associação
  por tipo.
- **Índice e `unique` ausentes não são "otimização para depois"**: unicidade de regra de
  negócio sem `@unique`/`@@unique` é um bug de condição de corrida adiado, não uma pendência
  de performance.

O que **não** é fixado aqui — e continua sendo decisão por domínio, entrevistada pela skill
`modelar-schema-prisma` via `grilling` — é tudo que depende do significado de negócio da
entidade: cardinalidade das relações, quais campos são de fato opcionais, enum vs. lookup no
caso concreto, se aquele domínio específico precisa de soft delete, e quais colunas além das
FKs precisam de índice para o padrão de acesso esperado.

## Consequências

- ➕ Todo domínio modelado a partir de agora nasce consistente com os demais, sem depender de
  quem está na sessão lembrar o padrão — a skill aplica o baseline sem perguntar.
- ➕ Decisões caras de reverter (tipo de PK, `onDelete` ausente, enum que devia ser lookup)
  ficam fixadas antes da primeira migration de cada domínio, não descobertas depois com dado
  em produção.
- ➕ Separa claramente o que é padrão (não se discute) do que é modelagem de domínio (se
  discute) — a entrevista da skill fica mais curta e focada no que realmente varia.
- ➕ Os anti-padrões proibidos (JSONB como atalho, CHECK ausente, sopa de booleanos, FK
  polimórfica em relação crítica) têm nome e critério de exceção — deixam de depender de um
  revisor humano notar o smell durante o `/code-review` e passam a ser barrados na própria
  modelagem, antes da migration existir.
- ➖ Baseline fixo demais para um caso legítimo de exceção (ex.: um domínio que realmente
  precisa de PK sequencial por integração externa) exige revisitar este ADR explicitamente em
  vez de só desviar no código — é o custo aceito de ter um padrão.
- ⚠️ Este ADR nasce antes do primeiro domínio real ser modelado neste projeto — os padrões
  aqui são hipóteses informadas pela convenção já presente em `example.prisma` e
  `docs/db/modelo-de-dados.md`, não validadas ainda contra um caso real de produção. Revisite
  se o primeiro domínio modelado expuser um padrão que não se sustenta na prática.
