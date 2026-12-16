# Estrutura do documento e formato do JSON

Mesmo mecanismo da skill `infra-dimensionamento` (ReportLab + pypdf sobre o timbrado da
FH Data) — a diferença é o conteúdo (modelo de dados, não infraestrutura) e um tipo de bloco
a mais (`codigo`, para SQL e trechos de `*.prisma`).

## Estrutura padrão do documento

Espelha as seções de `docs/db/modelo-de-dados.md` — o JSON é gerado a partir desse arquivo
(fonte da verdade legível e versionada), nunca escrito à mão do zero:

1. **Convenções gerais** — lista curta citando o ADR-0011 (baseline fixo) por nome; não repete
   o conteúdo do ADR.
2. **Decisões de modelagem em aberto** — tabela `Tema | Decisão adotada | Como mudar`.
3. **Enums** — tabela `Enum | Valores`.
4. **Constraints CHECK** — um bloco `codigo` com o SQL de cada `CHECK` da migration.
5. **Domínios** (uma seção por área numerada) — por tabela dentro da área: um `p` com
   Motivação/Dependências, uma `tabela` de colunas (`Coluna | Tipo | Objetivo`), e uma `nota`
   para a linha de `Unique`, quando houver.

Omita uma seção apenas quando ela genuinamente não se aplica ainda (ex.: nenhum enum no
schema) e renumere as demais.

## Formato do JSON

```json
{
  "eyebrow": "MODELO DE DADOS · NOME DO PROJETO",
  "titulo": "Modelo de Dados — Nome do Projeto",
  "lead": "Documentação do banco (PostgreSQL, acessado via Prisma). Fonte da verdade executável: prisma/schema/.",
  "rotulo_rodape": "Modelo de Dados · Nome do Projeto",
  "secoes": [
    {
      "titulo": "Convenções gerais",
      "blocos": [
        {"tipo": "lista", "itens": [
          "Baseline de robustez fixado em <b>ADR-0011</b> — PK UUID, nomenclatura, nullability, onDelete, índices, soft delete.",
          "Anti-padrões proibidos por padrão: JSONB como atalho, invariante sem CHECK, \"sopa de booleanos\", FK polimórfica em relação crítica."
        ]}
      ]
    },
    {
      "titulo": "Enums",
      "blocos": [
        {"tipo": "tabela", "cabecalho": ["Enum", "Valores"],
         "linhas": [["<font name=\"Mono\" size=\"8.3\" color=\"#00706A\">ExampleStatus</font>", "active, inactive"]],
         "larguras": [0.35, 0.65]}
      ]
    },
    {
      "titulo": "Constraints CHECK (adicionadas via SQL na migration)",
      "blocos": [
        {"tipo": "codigo", "texto": "ALTER TABLE examples ADD CONSTRAINT chk_example_name CHECK (char_length(name) > 0);"}
      ]
    },
    {
      "titulo": "1. Exemplo",
      "blocos": [
        {"tipo": "p", "texto": "<font name=\"Mono\" size=\"9\" color=\"#00706A\">examples</font> — <b>Motivação:</b> registro de demonstração do boilerplate. <b>Dependências:</b> <font name=\"Mono\" size=\"8.3\" color=\"#00706A\">owner_id</font> -&gt; <font name=\"Mono\" size=\"8.3\" color=\"#00706A\">accounts</font> (Restrict — um exemplo não sobrevive sem o dono)."},
        {"tipo": "tabela", "cabecalho": ["Coluna", "Tipo", "Objetivo"],
         "linhas": [["id", "uuid (PK)", "Identificador do registro."]],
         "larguras": [0.26, 0.24, 0.5]}
      ]
    }
  ]
}
```

### Tipos de bloco

| Tipo | Campos | Uso |
|---|---|---|
| `p` | `texto` | Parágrafo — Motivação/Dependências de uma tabela, texto livre de uma seção. |
| `tabela` | `cabecalho`, `linhas`, `larguras` (opcional, frações que somam 1) | Dados estruturados. Até 5 colunas. |
| `lista` | `itens` | Lista com marcadores. |
| `lista_numerada` | `itens` | Lista numerada. |
| `nota` | `texto` | Destaque com faixa verde — usado para a linha de `Unique (...)` e avisos. |
| `codigo` | `texto` | Bloco monoespaçado, **sem** marcação — SQL de `CHECK`/índice, trecho de `*.prisma`. |

### Cuidados com o texto

- Em `p`, `tabela`, `lista` e `nota` o texto aceita `<b>`, `<i>` e `<br/>`. Escreva `&` como
  `&amp;`, `<` como `&lt;` e `>` como `&gt;` fora das tags.
- Em `codigo` o texto é **literal** — não aceita marcação, preserva quebras de linha como
  estão. Não escape `&`/`<`/`>` aqui.
- Para nome de tabela/coluna/enum citado dentro de `p`/`tabela`/`nota`, use
  `<font name="Mono" size="8.3" color="#00706A">identificador</font>` — é a mesma convenção
  de `infra-dimensionamento` para nomes técnicos inline.
- Tabelas com mais de 5 colunas ficam apertadas; divida em duas ou reduza para o essencial.
- Use `-&gt;` para indicar dependência/FK (`coluna -&gt; tabela`), nunca o caractere unicode
  `→` — as fontes da marca (Poppins/DejaVu Sans Mono) embutidas nesta skill não têm esse
  glifo e o caractere some silenciosamente do PDF.
