# ADR 0024 — Topologia: um repositório por template, um monorepo para o kit

**Status:** Aceito · 2026-12-15

## Contexto

A extração cria dez artefatos: dois pacotes npm (ADR-0025) e oito templates de projeto. A
pergunta é onde eles moram.

A frota já tem os dois arranjos em produção, e medidos. Vinte e sete repositórios
independentes, e um monorepo — `ocr-heineken`, com `yarn workspaces` sobre `apps/*` e
`packages/*`, seis workflows e Storybook. Os dois funcionam.

O que decide não é preferência, é como cada artefato é **consumido**:

- O pacote npm é consumido por `npx @fhdata/kit instalar`. Quem instala nunca vê o
  repositório. Versão, changelog e publicação são do pacote, não do repo.
- O template é consumido por `git clone --depth 1` seguido de `rm -rf .git` e `git init` —
  é o fluxo do `/criar-projeto`, já descrito na spec. Clonar um template de dentro de um
  monorepo exige `sparse-checkout`, que é mais fiação para o mesmo resultado, e traz junto
  o histórico dos outros sete.

Há ainda um fato de pessoas: um template é o ponto de partida de um produto, e ganha vida
própria — `rdo-heineken` e `lms-blackprime` divergiram do boilerplate em meses, e está certo
que tenham divergido. Um monorepo convida ao commit atravessado entre templates que não têm
relação nenhuma entre si.

## Decisão

**Um repositório por template. Um monorepo só para o kit.**

1. `fh-kit` — monorepo com `yarn workspaces`, contendo `packages/kit` e `packages/kit-next`.
   Os dois versionam juntos e publicam juntos; a separação é de conteúdo, não de ciclo.
2. `template-base`, `template-lms`, `template-crm` e os demais — um repositório cada, sem
   dependência de build entre eles.
3. Nenhum template depende de outro template. O que for comum sobe para o kit ou para um
   pacote de domínio, nunca é importado de um template irmão.
4. O kit **não** é submódulo de template nenhum. Templates recebem o kit por `npx`, como
   qualquer outro projeto — inclusive para que o caminho de instalação seja exercitado toda
   vez que um template é criado.
5. Todos sob a organização da FH. O repositório pessoal
   `adrianorodrigue-s/poupa_token`, onde o kit mora hoje, é origem de migração, não destino.

## Alternativas rejeitadas

- **Monorepo único com tudo.** Clonar um template viraria `sparse-checkout`; o histórico de
  oito produtos sem relação se misturaria; e o `/criar-projeto` ficaria dependente de uma
  ferramenta a mais no caminho crítico.
- **Um repositório por pacote npm.** Os dois pacotes mudam juntos quase sempre — uma skill de
  camada nova no `kit-next` costuma vir com um comando novo no `kit`. Dois repositórios
  significariam PR coordenado em dois lugares para uma mudança só.
- **Templates como branches de um repositório.** `git clone --branch` funciona, mas merge
  entre branches de produtos diferentes é um acidente esperando acontecer, e o histórico
  comum sugere que ele é desejável.

## Consequências

- ➕ O `/criar-projeto` fica simples: `git clone --depth 1 <template>`, sem ferramenta extra.
- ➕ Cada produto diverge do seu template sem pedir licença a ninguém.
- ➕ O caminho de instalação do kit é exercitado na criação de todo projeto.
- ➖ Uma melhoria que vale para os oito templates precisa de oito PRs. É o preço de não
  acoplar — e o motivo de o kit existir: o que é comum deveria estar nele, não copiado nos
  oito.
- ⚠️ Nada impede que os oito divirjam a ponto de "template" virar nome vazio. A medida de
  saúde é a do ADR-0021 aplicada aos templates: quanto cada um se afastou do `template-base`.
  Se a divergência virar regra, o corte entre kit e template está errado e volta à mesa.
