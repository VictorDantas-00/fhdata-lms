---
name: modelar-schema-prisma
description: Entrevista o desenvolvedor, desenha o modelo para ele aprovar antes de qualquer arquivo ser escrito, e aplica os padrões de robustez da FH (ADR-0011) ao criar ou alterar qualquer model, enum, relação, índice ou constraint em prisma/schema/, ou de gerar uma migration em prisma/migrations/. Dispara sempre que outra skill, comando ou tarefa for gerar código que muda a estrutura do banco. Não dispara para queries (prisma.model.find/create/update/delete no código da aplicação), para leitura do schema sem alterá-lo, nem para qualquer mudança que não toque prisma/schema/ ou prisma/migrations/.
---

Antes de escrever a primeira linha de schema, pare e modele junto com o desenvolvedor — e
**mostre o modelo para ele aprovar antes de escrever qualquer arquivo** (passo 5). O
schema de banco é a mudança mais cara de reverter deste repo — ao contrário de código de
aplicação, uma PK errada, uma constraint ausente ou um JSONB usado de atalho só aparecem
quando já existe dado em produção.

## Quando parar

Pare e aplique esta skill quando a mudança:

- Cria um domínio novo (`prisma/schema/<domínio>.prisma` a partir do molde em
  `example.prisma`).
- Adiciona, remove ou muda o tipo/nullability de uma coluna.
- Cria ou altera uma relação entre models (inclusive o `onDelete`).
- Cria ou altera um índice, `@unique`/`@@unique`, ou um enum.
- Vai gerar uma migration em `prisma/migrations/`.

Não pare para: queries (`prisma.<model>.findMany`, `.create`, etc. em `*.service.ts`),
leitura do schema para entender o domínio sem alterá-lo, ou qualquer mudança que não toque
`prisma/schema/`/`prisma/migrations/`.

Não repita uma modelagem já feita nesta conversa — se a decisão de modelagem desta mudança já
foi resolvida no briefing do `/iniciar-feature` ou numa rodada anterior desta própria skill,
não pergunte de novo. Modele apenas a parte genuinamente nova.

## Como conduzir

1. Antes da primeira pergunta, leia por conta própria: o `<domínio>.prisma` atual (se já
   existir), a seção do domínio em `docs/db/modelo-de-dados.md`, a regra relevante em
   `docs/negocio/` (se a entidade carrega regra de negócio) e
   `docs/adr/0011-padroes-robustez-schema-prisma.md` — o baseline fixo. Não pergunte ao
   usuário nada que esses arquivos já respondem, e não pergunte nada que o baseline do
   ADR-0011 já decide (passo 3).
2. Chame a skill `grilling` para resolver só o que genuinamente varia por domínio e tem mais
   de uma resposta razoável:
   - Cardinalidade de cada relação nova (1:1, 1:N, N:N) e se ela é obrigatória ou opcional.
   - Quais colunas são de fato nullable (e por quê — vira o comentário exigido pelo ADR-0011).
   - Enum fechado vs. tabela de lookup, no caso concreto desta entidade.
   - `onDelete` de cada FK nova: `Restrict` (padrão), `Cascade` ou `SetNull` — e por quê.
   - Se este domínio específico precisa de soft delete (exceção ao hard delete padrão) e qual
     a razão documentável.
   - Quais colunas além das FKs precisam de índice, dado o padrão de acesso esperado
     (filtros, ordenação, paginação).
   - Qualquer exceção a um anti-padrão proibido do ADR-0011 (ver passo 4) — a exceção só entra
     se o desenvolvedor justificar explicitamente; na dúvida, a resposta padrão é "não".
3. Aplique sem perguntar o baseline fixo do ADR-0011: PK `id` UUID via
   `dbgenerated("gen_random_uuid()")`, nomenclatura PascalCase no Prisma mapeada para
   snake_case via `@map`/`@@map` (tabela no plural), `createdAt`/`updatedAt` em `Timestamptz`,
   unicidade de regra de negócio como `@unique`/`@@unique` no schema (nunca só validação na
   aplicação).
4. Rode a **varredura anti-preguiça** antes de considerar o desenho pronto — cada item tem
   critério de exceção no ADR-0011; sem justificativa explícita do passo 2, a resposta padrão
   é recusar o atalho:
   - Nenhuma coluna `Json`/`Jsonb` sem justificativa de dado genuinamente sem schema fixo
     consultado só como blob — e, mesmo aí, todo campo lido/filtrado pela aplicação já saiu
     para coluna própria.
   - Toda invariante conhecida (faixa de valor, exclusividade entre colunas, obrigatoriedade
     condicional) tem uma `CHECK` constraint planejada para a migration — não só validação em
     `*.service.ts`.
   - Nenhuma "sopa de booleanos" — se duas ou mais colunas `boolean` descrevem juntas um
     estado, viram um enum de status único.
   - Nenhuma FK polimórfica (`referencia_tipo`/`referencia_id` ou equivalente) numa relação da
     qual o domínio depende para funcionar — só é aceitável em coluna de auditoria/cache sem
     necessidade de integridade garantida pelo banco.
   - Toda FK usada em filtro/JOIN recorrente tem `@@index`; toda unicidade de negócio tem
     `@unique`/`@@unique`.
5. **Mostre o modelo e PARE.** Este é o portão: nada em `prisma/schema/` é escrito antes de o
   desenvolvedor aprovar. Ele vem antes da escrita de propósito — um schema já aplicado se
   corrige com migration nova, nunca apagando a anterior, e o custo de descobrir a
   cardinalidade errada depois é pago em dado de produção.

   Monte uma página de aprovação com o que `references/modelo-para-aprovacao.md` descreve:
   diagrama de entidades e cardinalidades, as decisões do passo 2 com o motivo de cada uma,
   as exceções concedidas ao ADR-0011 e o que ficou em aberto. **O diagrama é o item que
   pega erro**: cardinalidade invertida salta aos olhos num `||--o{` e desaparece numa tabela
   de colunas.

   Entregue de um dos dois jeitos, nesta ordem de preferência:

   - **Artifact, com o link** — é o formato que circula: o desenvolvedor abre no celular e
     responde sem clonar nada.
   - **HTML em `.claude/.cache/modelo-proposto.html`**, quando a sessão não tiver ferramenta
     de artifact. Diga o caminho absoluto para ele abrir no navegador. O diretório é
     gitignorado (ADR-0032): a página é material de decisão, não entregável — o que fica
     versionado é o `modelo-de-dados.md` e o PDF, depois da aprovação.

   **Não caia para diagrama no terminal.** O portão existe para ele *ver* o modelo, e texto
   monoespaçado rolando no console é exatamente o que o diagrama veio substituir. A
   ferramenta de artifact é opcional; mostrar algo visual, não.

   Termine perguntando, explicitamente, se pode escrever o schema. Então espere.

   - **Aprovado** → siga para o passo 6.
   - **Reprovado** → volte à `grilling` **só nos pontos contestados** (não repita a entrevista
     inteira: o resto já foi respondido), regenere a página e apresente de novo. O ciclo fecha
     aqui dentro; não devolva a modelagem ao desenvolvedor pela metade.

6. Escreva ou atualize `prisma/schema/<domínio>.prisma`. Domínio novo: copie
   `example.prisma`, renomeie, descomente e apague os comentários de molde. Rode
   `yarn db:lint-schema` em seguida — é o gate automático (ADR-0013) que confirma
   mecanicamente duas das regras do passo 4 (`Json` sem exceção, `onDelete` ausente); se
   falhar, corrija antes de seguir, não é um aviso para ignorar.
7. Gere a migration: `yarn db:migrate` (pede o nome interativamente) ou passe o nome direto
   via docker exec, com um slug descritivo da mudança — nunca um nome genérico como
   `update` ou `fix`. Para cada `CHECK`/exclusion constraint/índice parcial identificado no
   passo 4, gere com `prisma migrate dev --create-only`, edite o SQL manualmente e registre o
   motivo num comentário SQL no topo do arquivo gerado — único caso em que SQL escrito à mão é
   esperado neste fluxo. Nunca edite uma migration já aplicada e mergeada em `main`; uma
   correção vira migration nova.
8. Atualize `docs/db/modelo-de-dados.md` — ele é construído por esta skill, não escrito à
   parte. Mantenha a estrutura do arquivo (veja o molde nele mesmo) e, para esta mudança:
   - Seção **Decisões de modelagem em aberto**: adicione uma linha para cada assunção do
     passo 2 que não é regra de negócio fechada (vai para `docs/negocio/` se for) — com a
     coluna "Como mudar".
   - Seção **Enums**: adicione/atualize a linha de qualquer enum novo ou alterado.
   - Seção **Constraints CHECK**: adicione o SQL de cada `CHECK` criado no passo 7 — é a lista
     única e revisável de invariantes de banco, não espalhadas pelas migrations.
   - Seção **Domínios**: crie ou atualize o bloco da tabela (Motivação, Dependências, tabela
     Coluna/Tipo/Objetivo, linha de `Unique` se houver) dentro da área correspondente.
9. Gere o PDF no timbrado da FH a partir do `docs/db/modelo-de-dados.md` atualizado (ver seção
   abaixo) e **versione-o** em `docs/db/modelo-de-dados.pdf`, no mesmo commit que o `.md` e o
   `*.prisma` — é a mesma mudança, não uma saída descartável.
10. Resuma em 2–3 frases o que mudou **em relação ao que foi aprovado no passo 5** — não
    repita o modelo inteiro, que ele já viu. Se nada divergiu, diga isso em uma linha. Se
    algo divergiu (um índice a mais que o lint pediu, um nome de constraint), diga o quê e
    por quê: é a única parte que ele ainda não leu.

## Gerando o PDF (timbrado FH)

Mesmo mecanismo da skill `infra-dimensionamento` (ReportLab + pypdf, overlay sobre um PDF de
timbrado pré-renderizado) — reaproveitado aqui para manter os documentos da FH consistentes
entre si, não reinventado:

1. Traduza o `docs/db/modelo-de-dados.md` atualizado para o JSON descrito em
   `references/formato_json.md` — uma seção por bloco do `.md` (Convenções, Decisões em
   aberto, Enums, Constraints CHECK, cada domínio numerado). O `.md` é a fonte; o JSON é só o
   formato de entrada do gerador, descartável depois de rodar.
2. Rode:

   ```bash
   python <caminho-da-skill>/scripts/gerar_modelo_dados.py <especificacao.json> docs/db/modelo-de-dados.pdf
   ```

   Requer `reportlab` e `pypdf` no Python do ambiente (`pip install reportlab pypdf`, uma vez
   por ambiente — não é dependência do projeto Node, só da skill).
3. Revise o resultado rasterizando as páginas antes de considerar pronto:
   `pdftoppm -r 100 -png docs/db/modelo-de-dados.pdf /tmp/pagina` — confira título órfão no
   rodapé, coluna espremida ou tabela cortada; ajuste `larguras` no JSON e rode de novo.
4. Use `-&gt;` para indicar FK/dependência no texto (`coluna -&gt; tabela`) — nunca o caractere
   `→`: as fontes embutidas (Poppins, DejaVu Sans Mono) não têm esse glifo e ele some
   silenciosamente do PDF.

## Por que separar baseline de entrevista

O ADR-0011 fixa o que deveria ser igual em todo domínio deste banco, incluindo os atalhos
proibidos por padrão — perguntar de novo a cada model só adiciona fricção sem gerar uma
decisão diferente. A entrevista via `grilling` fica reservada para o que de fato depende do
significado de negócio da entidade, onde a resposta errada (cardinalidade trocada, `onDelete`
incoerente com o domínio, uma exceção de JSONB concedida sem necessidade real) é tão cara de
reverter quanto o baseline, mas não existe uma resposta única válida para todo domínio.
