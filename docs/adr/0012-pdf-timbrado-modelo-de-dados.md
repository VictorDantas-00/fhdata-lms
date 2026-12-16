# ADR 0012 — PDF com timbrado da FH para o modelo de dados, versionado no repo

**Status:** Aceito · 2026-10-22

## Contexto

A skill `modelar-schema-prisma` mantém `docs/db/modelo-de-dados.md` como a referência legível
do banco — mas um `.md` cru não é o formato que circula fora do repositório (revisão com
alguém que não abre o Git, anexo num checkpoint de projeto, handoff para outro time da FH).
Era preciso decidir: (a) gerar esse PDF do zero para esta skill, inventando timbrado, cores e
fontes; ou (b) reaproveitar um mecanismo que a FH já usa para o mesmo problema em outro
contexto.

A skill `infra-dimensionamento` (sincronizada globalmente, fora deste repo) já resolve
exatamente isso para documentos de infraestrutura: um PDF de timbrado pré-renderizado
(`assets/timbrado_fhdata.pdf`) servindo de fundo, conteúdo gerado via ReportLab a partir de um
JSON estruturado, mesclado sobre o timbrado página a página via `pypdf`. Cores (`#008E86`
teal, `#00C59C` verde, `#1F2A30` tinta, `#5C6B73` texto secundário, `#D5E3E1` linha, `#EEF8F6`
tinta de fundo) e tipografia (Poppins + DejaVu Sans Mono) vêm amostradas do próprio timbrado —
é a paleta oficial em uso num documento real entregue a cliente, não uma interpretação nossa
de assets de marketing (logo em `.docx`/`.pptx` usa uma combinação visual diferente, Archivo
Expanded + IBM Plex Sans, pensada para proposta comercial, não para relatório técnico).

Também era preciso decidir se o PDF gerado é artefato descartável (como `coverage/`) ou
versionado no repo.

## Decisão

1. **Reaproveitar o mecanismo de `infra-dimensionamento`**, não recriar um novo. Os assets
   (`timbrado_fhdata.pdf`, as 5 fontes TTF) foram copiados para
   `.claude/skills/modelar-schema-prisma/assets/`, e o script gerador
   (`scripts/gerar_modelo_dados.py`) é uma adaptação direta do `gerar_documento.py` daquela
   skill — mesmo schema de JSON (`eyebrow`/`titulo`/`lead`/`secoes`/`blocos`), mesma paleta,
   mesma mecânica de rodapé com numeração de página. A única adição é um tipo de bloco novo,
   `codigo` (texto monoespaçado, para SQL de `CHECK` e trechos de `*.prisma`), que o caso de
   uso de infraestrutura não precisava.
2. **O PDF é gerado a partir do `.md`, nunca o contrário.** `docs/db/modelo-de-dados.md`
   continua sendo a fonte da verdade legível (diffável em PR, editável por humano ou agente);
   o JSON de entrada do gerador é um formato de transporte descartável, montado a partir do
   `.md` a cada execução da skill, não um segundo lugar onde o conteúdo é mantido.
3. **O PDF é versionado** em `docs/db/modelo-de-dados.pdf`, no mesmo commit que o `.md` e o
   `*.prisma` que o motivaram — ao contrário de `coverage/`, não é saída de build descartável:
   é a documentação de banco no formato que efetivamente circula fora do Git, e precisa
   acompanhar a história do schema commit a commit.
4. **A geração depende de Python (`reportlab`, `pypdf`) no ambiente de quem roda a skill** —
   não é uma dependência do projeto Node/Next.js em si (não entra em `package.json`, não roda
   em CI, não afeta a imagem Docker do app). É um pré-requisito da skill, documentado nela,
   da mesma forma que `infra-dimensionamento` já assume um Python disponível para quem a usa.

## Consequências

- ➕ Um único mecanismo de "PDF com timbrado da FH" para manter — correção de bug ou ajuste de
  paleta num beneficia as duas skills (`infra-dimensionamento` e `modelar-schema-prisma`) o
  dia em que forem unificadas num pacote compartilhado.
- ➕ Paleta e tipografia vêm de um documento real já em uso com cliente, não de uma escolha
  nossa — reduz o risco de divergir do que a FH já considera "a cara" de um documento técnico.
- ➕ `docs/db/modelo-de-dados.pdf` versionado dá a qualquer pessoa (inclusive fora do time
  técnico) uma visão committed e historiável do banco, sem precisar rodar nada.
- ➖ O repo passa a versionar um binário gerado (o PDF) — todo PR que muda schema precisa
  regenerá-lo, e um diff de PDF não é revisável como texto; a revisão de verdade continua
  sendo o `.md` e o `*.prisma`, o PDF é conferido visualmente (rasterizado), não lido em diff.
- ➖ Introduz uma dependência de Python só para esta skill, num projeto 100% Node — quem for
  rodar `modelar-schema-prisma` precisa de `python3` e `pip install reportlab pypdf`
  disponíveis no ambiente onde o Claude Code roda. Não afeta `yarn dev`/CI do projeto.
- ⚠️ As fontes embutidas (Poppins, DejaVu Sans Mono) não cobrem todo o Unicode — o caractere
  `→` especificamente some do PDF sem erro. A skill usa `-&gt;` como convenção para indicar
  FK/dependência no texto; se aparecer texto sumindo do PDF gerado, suspeite primeiro de glifo
  ausente nessas duas fontes.
