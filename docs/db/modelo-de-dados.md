# Modelo de dados

> 🧩 **Molde — preencha conforme o schema tomar forma.** Este documento é a **referência
> legível** do modelo de dados: descreve tabelas, colunas e relações em linguagem de domínio.
> A **fonte da verdade executável** é o schema Prisma em [`prisma/schema/`](../../prisma/schema/)
> (modular, um `*.prisma` por domínio); aqui explicamos o *porquê* e as regras que o schema
> sozinho não conta (invariantes, CHECK constraints, decisões de modelagem).

## Convenções (padrão FH)

O baseline de robustez (PK, nomenclatura, nullability, `onDelete`, índices, soft delete etc.)
está decidido em [ADR-0011](../adr/0011-padroes-robustez-schema-prisma.md) — não duplicado
aqui. Ao modelar um domínio novo ou alterar um existente, use a skill
`modelar-schema-prisma`, que aplica esse baseline e entrevista o que varia por domínio.

## Decisões de modelagem em aberto

Decisão tomada para destravar a modelagem, mas que **não** é regra de negócio fechada — é
uma hipótese assumida que pode mudar sem virar incidente. Regra de negócio fechada vai para
`docs/negocio/`, não aqui.

| Tema | Decisão adotada | Como mudar |
|---|---|---|
| … | … | … |

## Enums

Todo enum do schema, consolidado num só lugar — facilita ver o conjunto fechado de valores
sem abrir cada `*.prisma`.

| Enum | Valores |
|---|---|
| … | … |

## Constraints CHECK (adicionadas via SQL na migration)

O Prisma Schema não declara `CHECK` — toda invariante que depende disso é adicionada à mão na
migration (ver skill `modelar-schema-prisma`) e **listada aqui**, para ficar visível numa
revisão sem precisar abrir o SQL gerado.

```sql
-- <tabela>: <o que a constraint garante>
ALTER TABLE <tabela> ADD CONSTRAINT <nome> CHECK (<condição>);
```

## Domínios

Um bloco por área (numerada), um bloco por tabela dentro dela — no formato abaixo. Dependências
cruzadas (FK apontando para tabela de outro domínio) ficam explícitas em "Dependências".

### 1. <Área>

#### `<tabela>`

**Motivação:** por que esta tabela existe, em 1-2 frases. **Dependências:** `<coluna>` →
`<tabela_referenciada>` (e o porquê do `onDelete` escolhido, se não for óbvio).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| … | … | … |

`Unique (<colunas>)` — se houver, uma linha dizendo o que a unicidade impede.

## Diagrama (opcional)

<Um ER simples — em Mermaid ou imagem — ajuda a enxergar as relações principais.>
