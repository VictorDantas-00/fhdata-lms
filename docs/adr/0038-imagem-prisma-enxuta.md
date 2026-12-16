# ADR 0038 — Imagem do `Dockerfile.prisma` isolada do `node_modules` do app

**Status:** Aceito · 2026-12-15

## Contexto

`Dockerfile.prisma` já fazia `yarn install --frozen-lockfile --production`, mas isso tinha
dois problemas reais, achados ao validar um build do zero:

1. **Não copiava `prisma.config.ts`** — sem ele, `prisma generate` procura em
   `prisma/schema.prisma` (arquivo único) e falha, porque este boilerplate usa schema modular
   (`prisma/schema/`). O build nunca tinha sido exercitado de ponta a ponta.
2. **`--production` remove `prisma` (CLI) e `tsx`** do `node_modules` — ambos
   `devDependencies`. Mas quem usa esta imagem roda, em runtime,
   `npx prisma migrate deploy && npx prisma db seed` — e o seed deste boilerplate é
   `tsx prisma/seed/index.ts` (`prisma.config.ts`). Sem os dois, o Job quebra. Era medido como
   "funcionando" só porque `npx` baixava uma versão não travada do `prisma` na hora, mascarando
   o problema.

Mesma causa raiz encontrada e corrigida no projeto nascido deste boilerplate
(`fh_forecast_hub`, ADR-0002 de lá): a imagem carregava o `package.json` inteiro do app
(Next.js, React, OpenTelemetry, ferramentas de dev) para rodar só uma migration.

## Decisão

`Dockerfile.prisma` vira multi-stage: um estágio `deps` com instalação completa só para
`prisma generate`, e um estágio final **isolado do `package.json` do app** — um
`package.json` mínimo gerado dentro do build (`printf` de um JSON com só
`@prisma/client`/`prisma`/`tsx`, travados na mesma versão do projeto), já que a config de
schema/seed deste boilerplate mora inteira em `prisma.config.ts`, sem depender de campo nenhum
do `package.json` real.

**Resultado medido:** build do zero agora funciona (antes falhava sempre). Tentativa
intermediária com `yarn add` sobre o `package.json` real do app deu **1.87GB** — descartada;
versão final com `package.json` isolado: **636MB**.

## Consequências

- ➕ Build do zero funciona pela primeira vez (bug pré-existente corrigido).
- ➕ Imagem enxuta sem perder `prisma`/`tsx` em runtime — validado (`prisma --version`,
  `tsx --version`, `@prisma/client` carregando).
- ➖ Mais um estágio e uma geração de `package.json` dentro do Dockerfile — menos óbvio que um
  `yarn install` simples; documentado aqui e no próprio arquivo.
- ⚠️ Se este boilerplate migrar o seed para fora do `prisma.config.ts` (ex. voltar a usar
  `package.json#prisma`, como o `fh_forecast_hub` ainda faz), revisitar — o `package.json`
  isolado hoje não carrega esse campo porque não precisa.
