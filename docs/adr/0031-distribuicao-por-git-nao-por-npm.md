# ADR 0031 — Distribuição por git, não por npm

**Status:** Aceito · 2026-12-15

> Substitui a parte de **distribuição** do ADR-0024 (regra 4 e o contexto sobre `npx
> @fhdata/kit`) e do ADR-0025 (publicação conjunta em registry). A topologia dos dois e a
> separação em dois pacotes continuam valendo — muda o canal, não o desenho.

## Contexto

O ADR-0024 e o ADR-0025 fixaram que o kit chega aos projetos como **pacote npm** sob o
escopo `@fhdata`. Nenhum dos dois examinou o que esse canal exige na prática, e três fatos
que apareceram depois o inviabilizam.

**O plano do npm é o gratuito, e nele só existe pacote público.** Publicar `@fhdata/kit`
significaria tornar público o que ele carrega: as sementes de `CLAUDE.md` e `AGENTS.md` com
as convenções internas da FH, os dez ADRs de processo, o `pr.yml`, a dívida técnica. O
repositório `fh-kit` foi criado **privado** justamente por isso. O canal escolhido anularia
a decisão sobre o conteúdo.

**Todo mundo que vai consumir o kit já tem acesso à organização.** O problema que um
registry resolve — distribuir para quem não tem acesso ao código — não existe aqui.
Pagar por ele em complexidade é pagar por um problema que não temos.

**A frota já tinha decidido o contrário, uma vez.** O ADR-0029, três decisões antes, optou
por git para o `fh-dbt-utils` com este argumento textual: "não exige publicar em registry,
não precisa de escopo npm criado por ação humana". O kit ficou do outro lado sem que a
diferença fosse justificada.

Há ainda uma contradição menor com a regra 1 do próprio kit — "zero dependência, só `node:`
e `git`". Um kit que precisa de conta, escopo e publicação em registry para chegar ao
destino não é zero dependência; é zero dependência **depois** de instalado.

O caminho por git foi medido antes desta decisão, contra o repositório privado real:

```bash
npx -y "git+ssh://git@github.com/fhdataanalysis-projects/fh-kit.git" instalar --em .
npx -y -p "git+ssh://git@github.com/fhdataanalysis-projects/fh-kit.git" fh-kit-next instalar --em .
```

O primeiro entregou as quatro skills de processo sem `eslint.kit.mjs` — o caminho de um
projeto Python. O segundo entregou 32 arquivos, nove skills e as dez sementes de ADR
numeradas. Mesma ergonomia de uma linha, sem registry no meio.

## Decisão

**O kit é distribuído por git. Nenhum pacote do kit é publicado em registry.**

1. **O canal é o repositório privado da organização**, por SSH. Quem tem acesso ao código
   tem acesso ao kit; quem não tem, não deveria ter nenhum dos dois.
2. **A instalação é `npx` sobre a URL git**, com os dois binários declarados na raiz do
   monorepo: `fh-kit` entrega só o processo, `fh-kit-next` entrega processo e stack. Não é
   preciso clonar nem gerenciar cópia local.
3. **A versão é a tag git**, e `.claude/VERSION` continua sendo o que o `sync` compara. Para
   fixar uma versão, a URL recebe `#<tag>`. Os dois pacotes seguem versionando juntos, como
   o ADR-0025 regra 4 manda — muda só o que carrega o número.
4. **Nenhum `package.json` do monorepo declara dependência entre os pacotes, nem
   `publishConfig`.** Dependência que nenhum resolvedor resolve é mentira no manifesto, e
   `publishConfig: public` num repositório privado é um acidente esperando acontecer. Os
   dois pacotes viajam no mesmo clone; o `kit-next` encontra o `kit` ao lado.
5. **Nada no monorepo exige `yarn` ou `npm install` para funcionar ou para ser testado.** A
   regra 1 do kit vale para o próprio kit.
6. **Se um dia houver motivo para publicar** — um consumidor fora da organização, ou plano
   pago com pacote privado — esta decisão é revisitada por um ADR novo. O desenho em dois
   pacotes já está pronto para isso; só o canal mudaria de volta.

## Alternativas rejeitadas

- **Publicar público e aceitar a exposição.** O conteúdo não é código genérico: são as
  convenções internas, a dívida e o processo da FH. Tornar público é uma decisão de
  negócio, não um efeito colateral de escolher um canal de distribuição.
- **Plano pago do npm para pacote privado.** Custo recorrente para resolver um problema
  que a organização do GitHub já resolve de graça, com o controle de acesso que já existe.
- **Submódulo git em cada template.** O ADR-0024 regra 4 já rejeitou, e com razão:
  submódulo acopla o template à versão do kit e exige que todo clone saiba disso.
- **Clone manual e caminho absoluto.** Funciona, e continua disponível para quem quer fixar
  uma cópia local, mas como caminho padrão transfere para o usuário a tarefa de manter o
  clone atualizado — que é exatamente o que o `sync` existe para evitar.

## Consequências

- ➕ A Fase 3 do plano de extração deixa de existir: não há escopo a criar, nem publicação
  a automatizar, nem segredo de CI para `npm publish`.
- ➕ O conteúdo interno continua interno, com o controle de acesso da organização.
- ➕ Uma coisa a menos entre o commit e o consumidor: `git push` e já está distribuído.
- ➖ Sem registry não há página de pacote, nem `npm outdated`. O aviso de versão defasada
  depende do `sync` comparando `.claude/VERSION`, que já é o mecanismo em uso.
- ➖ Instalar exige acesso SSH configurado ao GitHub. Para a frota atual isso é verdade; para
  um consumidor futuro fora da organização, não seria.
- ⚠️ `npx` sobre git resolve a URL a cada execução. Sem `#<tag>`, instala o `main` do
  momento — o que é bom para quem quer o mais novo e ruim para quem precisa de
  reprodutibilidade. O `/criar-projeto` deve fixar a tag.
