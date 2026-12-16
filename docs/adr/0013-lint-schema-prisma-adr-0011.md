# ADR 0013 — Lint automático do schema Prisma contra o baseline do ADR-0011

**Status:** Aceito · 2026-10-22

## Contexto

O ADR-0011 fixa um baseline de robustez para `prisma/schema/` (PK UUID, nomenclatura,
`onDelete` explícito, proibição de JSONB como atalho, etc.) e a skill `modelar-schema-prisma`
aplica esse baseline durante a modelagem — mas até aqui a aplicação dependia inteiramente da
skill ser chamada e seguida à risca. Nada barra, no `yarn lint`/`typecheck`/CI, um
`*.prisma` escrito fora desse fluxo (edição manual, outra sessão de IA sem a skill, PR de
outra pessoa) com uma coluna `Json` solta ou uma relação sem `onDelete`.

A maioria das regras do ADR-0011 depende de semântica de negócio que só uma entrevista capta
(cardinalidade, nullable, enum vs. lookup, soft delete, quais colunas indexar) — não dá pra
automatizar sem gerar falso positivo. Duas regras, porém, são checáveis estruturalmente sem
ambiguidade a partir do schema compilado (DMMF): campo `Json` sem comentário de exceção, e
relação (`@relation(fields: ..., references: ...)`) sem `onDelete` explícito.

Avaliamos regex sobre o texto do `.prisma` vs. usar o parser real do Prisma (`@prisma/internals`,
`getDMMF`). Regex quebra com formatação diferente, comentário no meio do atributo, ou
`@relation` multi-linha; `getDMMF` dá a AST verdadeira e distingue com segurança "onDelete
omitido" (`relationOnDelete: undefined`) de "onDelete definido" (`relationOnDelete: "Restrict"`
etc.), confirmado empiricamente antes de implementar.

## Decisão

Um script `scripts/lint-schema-prisma.ts`, rodado via `yarn db:lint-schema` (usa `tsx`, mesmo
runner do seed), lê todos os `prisma/schema/*.prisma`, pede o DMMF via `getDMMF` de
`@prisma/internals` (mesma versão do `prisma`/`@prisma/client` do projeto) e falha
(`process.exitCode = 1`) se encontrar:

- **`json-sem-excecao`**: campo escalar `Json` cujo `/// comentário` não contém o marcador
  `jsonb-ok:`. A exceção documentada no ADR-0011 (dado genuinamente sem schema fixo, campos
  lidos extraídos para coluna própria) vira esse comentário — sem ele, o atalho é barrado.
- **`on-delete-ausente`**: campo de relação que é dono da FK (`relationFromFields` não vazio)
  sem `relationOnDelete` definido — ou seja, `@relation(...)` sem `onDelete:`.

As demais regras do ADR-0011 (unique de negócio, índice por padrão de acesso, "sopa de
booleanos", FK polimórfica, enum vs. lookup) continuam fora do gate automático — exigem
julgamento de domínio que o `grilling` da skill `modelar-schema-prisma` cobre, e um gate que
tentasse adivinhar isso geraria falso positivo com frequência maior que o valor que adiciona.

Adicionado a `/quality-check` logo após `yarn lint` — mesmo estágio de "correção estrutural
antes de rodar teste", e é tão rápido quanto o `typecheck` (não sobe container, não acessa o
banco).

## Consequências

- ➕ As duas violações mais caras de reverter (migration já aplicada com `Json` solto ou FK sem
  `onDelete`) ficam barradas antes do PR, mesmo quando o schema foi editado fora do fluxo da
  skill `modelar-schema-prisma`.
- ➕ Usa o parser real do Prisma, não regex — não quebra com formatação diferente ou atributo
  multilinha, e não precisa ser atualizado se a sintaxe do `.prisma` mudar em detalhes que não
  afetam a DMMF.
- ➖ Mais uma dependência de build (`@prisma/internals`) fixada na mesma versão do `prisma` —
  precisa subir junto numa atualização de versão do Prisma, ou o `getDMMF` pode divergir do
  schema real.
- ⚠️ O gate só cobre as duas regras estruturalmente checáveis do ADR-0011. Não deixa o
  schema "seguro" sozinho — as regras de julgamento continuam dependendo da skill ou de
  revisão humana no `/code-review`. Não tratar "passou no `db:lint-schema`" como "schema
  revisado".
