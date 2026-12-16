# ADR 0025 — O kit se parte em dois pacotes: processo e stack

**Status:** Aceito · 2026-12-15

## Contexto

O kit de hoje é um diretório `.claude/` mais um `scripts/kit.mjs`, copiado à mão. Dentro
dele convivem duas coisas que não têm o mesmo público:

- **Processo** — hooks de estado, orçamento de contexto, higiene de leitura, os comandos
  `/feature`, `/fechar`, `/revisar`, os agentes `explorador` e `revisor`. Nada disso sabe o
  que é Prisma, React ou `proxy.ts`.
- **Stack** — as skills `camada-ui`, `camada-db`, `next16`, `modelar-schema-prisma`, o
  `eslint.kit.mjs` com `boundaries` e `sonarjs`, o manifesto de versões. Tudo isso só faz
  sentido num projeto Next com Prisma.

O achado 5 do [mapa de reuso](../frota/mapa-de-reuso.md) tornou a separação obrigatória em
vez de elegante: **três dos oito templates não são Next.** `template-etl`,
`template-agente-dados` e `template-agente-documento` nascem de código Python e dbt. Instalar
neles uma skill que ensina Atomic Design é ruído, e um `eslint.kit.mjs` é inaplicável.

Mas o processo serve aos três igualmente: um ETL também abre feature, também fecha com gate,
também precisa de estado derivado do git.

## Decisão

Dois pacotes, publicados juntos a partir de `fh-kit` (ADR-0024):

| Pacote | Contém | Instala em |
|---|---|---|
| `@fhdata/kit` | hooks de estado, comandos de processo, agentes, skills de entrevista e documentação, o instalador, as sementes de doc (`CLAUDE.md`, `AGENTS.md`, `PROGRESS.md`, ADRs de processo) | qualquer projeto, em qualquer linguagem |
| `@fhdata/kit-next` | skills de camada, `eslint.kit.mjs`, `versoes.json` (ADR-0026), sementes de ADR específicas da stack | só projeto Next |

Regras:

1. `@fhdata/kit-next` **depende** de `@fhdata/kit`. Nunca o contrário.
2. Nada em `@fhdata/kit` menciona Next, Prisma, React ou Atomic Design. É verificável por
   lint no próprio repositório do kit, e deve ser.
3. O instalador é um só, vive no `@fhdata/kit`, e o `kit-next` o reusa.
4. Os dois versionam em conjunto: mesma tag, mesmo CHANGELOG, publicação no mesmo comando.
5. Um terceiro pacote de stack (`@fhdata/kit-py`, por exemplo) pode nascer depois sem tocar
   nos dois — é o ponto de toda a separação.

## Alternativas rejeitadas

- **Pacote único com instalação seletiva por flag.** O usuário teria de saber escolher, e a
  escolha errada é silenciosa: um projeto Python com `eslint.kit.mjs` instalado não quebra,
  só carrega lixo. O limite precisa ser do pacote, não do flag.
- **Um pacote por skill.** Granularidade que ninguém pediu, com dez changelogs para manter e
  uma matriz de compatibilidade para resolver.
- **Deixar tudo junto e aceitar o ruído nos três templates Python.** Foi o que o boilerplate
  fez até aqui, e é parte do motivo de ele ter chegado a 3 de 28.

## Consequências

- ➕ Os três templates Python recebem o processo sem receber a stack.
- ➕ A fronteira vira verificável: se `@fhdata/kit` passar a falar de Prisma, o lint acusa.
- ➕ Abre caminho para `@fhdata/kit-py` sem redesenho.
- ➖ Dois pacotes para publicar, dois `package.json`, e um erro a mais possível (publicar um
  e esquecer o outro). Mitigado pela regra 4: um comando publica os dois.
- ⚠️ A fronteira é clara hoje porque só existe uma stack. Quando o `kit-py` existir, haverá
  pressão para mover para o `kit` agnóstico coisas que são "quase" agnósticas. A regra 2 é o
  que segura isso, e ela só vale se o lint existir desde o primeiro dia.
