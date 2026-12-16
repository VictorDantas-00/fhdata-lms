# ADR 0030 — O mapa de camadas é dado, não código

**Status:** Aceito · 2026-12-15

## Contexto

O hook `estado.mjs` classifica cada arquivo tocado numa das sete camadas (`prisma`,
`service`, `controller`, `route`, `ui`, `teste`, `doc`). A classificação está cravada no
código, em `camadaDe()`, com os padrões da stack deste boilerplate: `prisma/`, `.tsx`,
`src/server/<domínio>/*.service.ts`, `src/app/api/`.

O ADR-0025 partiu o kit em dois pacotes e declarou, na regra 2, que **nada em
`@fhdata/kit` menciona Next, Prisma, React ou Atomic Design** — e que isso deve ser
verificável por lint. O lint existe (`scripts/fronteira.mjs` no `fh-kit`) e mede 27
menções no pacote de processo. `estado.mjs` está entre os maiores contribuintes, e não
por descuido de redação: o modelo de camadas **é** da stack.

A consequência foi medida, não suposta. Num repositório Python com um arquivo de regra de
negócio (`src/dominio/cobranca.py`), um teste (`tests/test_cobranca.py`) e um modelo dbt
(`dbt/models/faturamento.sql`), o relatório do hook diz:

```
- camadas tocadas no código desde a base: nenhuma
```

A leitura de branch, de spec, de commits e de CI funciona. O modelo de camadas, não. E o
dano não para no relatório: duas das seis regras do `contrato.mjs` dependem dele e ficam
mortas — `camada-nao-marcada`, que nunca dispara porque não há camada tocada, e
`negocio-sem-doc`, cujo gatilho é o literal `src/server/<domínio>/*.service.ts`.

O ADR-0025 justifica a separação dizendo que os três templates Python "recebem o processo
sem receber a stack". Hoje eles receberiam um processo cuja metade mais útil é inerte, e
**sem nenhum sinal disso** — "nenhuma camada tocada" é exatamente o que um projeto Next
veria num commit que só mexeu em configuração. O silêncio é idêntico ao do caso legítimo.

Há ainda uma dívida antiga que esbarra no mesmo ponto: a lista das sete camadas vive em
**dois lugares** — a constante `CAMADAS` do hook e o checklist de `docs/features/TEMPLATE.md`.
Quem mudar a arquitetura precisa lembrar dos dois.

## Decisão

**O mapa de camadas vira dado, lido em tempo de execução. Nenhum pacote do kit decide em
código o que é uma camada.**

Uma camada é declarada como nome, ordem e padrões de caminho:

```json
{
  "camadas": [
    { "nome": "teste", "padroes": ["(^|/)__tests__/", "\\.(test|spec)\\.[jt]sx?$"] },
    { "nome": "doc", "padroes": ["^docs/", "^(CLAUDE|AGENTS|README)\\.md$"] },
    { "nome": "service", "padroes": ["^src/server/[^/]+/.*\\.service\\.ts$"], "regraDeNegocio": true }
  ]
}
```

Regras:

1. **A ordem é explícita e o primeiro padrão que casar vence.** Hoje a precedência é
   implícita na ordem dos `if` — um `src/app/api/**/route.test.ts` casa route e teste, e
   só a ordem decide. Implícito não sobrevive a quem edita sem ler.
2. **Pacote de stack entrega o seu mapa como arquivo do kit**, em
   `.claude/kit/camadas/<pacote>.json`, sobrescrito pelo `sync` como qualquer arquivo do
   kit. O `@fhdata/kit-next` entrega o mapa Next; um `@fhdata/kit-py` entregaria o seu.
3. **O projeto sobrepõe em `.fhkit.json`, sob a chave `camadas`** — arquivo do projeto,
   que o kit nunca toca. É onde mora a arquitetura que divergiu do template.
4. **`@fhdata/kit` não entrega mapa nenhum.** Ele é a máquina, não o conteúdo.
5. **Sem mapa instalado, o relatório diz isso, e não "nenhuma camada tocada".** As duas
   situações não podem parecer iguais: uma é um commit de configuração, a outra é o kit
   entregue pela metade. O contrato cala sobre camadas quando não há mapa, em vez de
   aprovar por vacuidade.
6. **`negocio-sem-doc` para de citar `*.service.ts`** e passa a cobrar a camada marcada
   com `regraDeNegocio: true`. Sem nenhuma marcada, a regra não se aplica.
7. **O checklist de `docs/features/TEMPLATE.md` deriva do mapa**, fechando a dívida de
   2026-10-08 da lista em dois lugares. Fonte única: o mapa.

## Alternativas rejeitadas

- **Deixar cravado e documentar a limitação.** É o estado de hoje. O custo não é a
  limitação, é o silêncio: o hook não distingue "não há camada" de "não sei o que é
  camada aqui", e quem instala não tem como perceber.
- **Um flag por linguagem dentro do `@fhdata/kit`** (`--python`, `--next`). Põe o
  conhecimento da stack de volta no pacote que o ADR-0025 proíbe de tê-lo, e a lista de
  linguagens vira responsabilidade de quem mantém o processo.
- **Cada pacote de stack com a sua cópia do hook.** Resolve a fronteira e cria três cópias
  de `estado.mjs` para manter em sincronia — a divergência silenciosa que o kit existe
  para evitar.
- **Inferir a camada pela linguagem do arquivo.** `.py` não diz se é regra de negócio,
  rota ou teste. A camada é decisão de arquitetura do projeto, não propriedade do arquivo.

## Consequências

- ➕ O `@fhdata/kit` passa a instalar honestamente em qualquer linguagem: as seis regras do
  contrato valem onde houver mapa, e o que falta é dito em voz alta.
- ➕ A regra 2 do ADR-0025 fica alcançável para `estado.mjs` — o maior contribuinte do piso
  da fronteira sai do piso.
- ➕ Um projeto que divergiu do template ajusta o mapa sem tocar no kit, e sem perder o
  `sync`.
- ➕ A precedência entre camadas deixa de ser implícita na ordem dos `if`.
- ➖ Mais um arquivo de configuração para entender, e um caminho de erro novo: mapa com
  regex inválida. O hook não pode falhar por causa disso (regra 2 do kit) — padrão
  inválido vira camada ignorada e aviso, nunca exceção.
- ➖ A suíte dos hooks precisa passar a montar o mapa em cada caso, em vez de depender do
  comportamento embutido.
- ⚠️ Mapa é configuração, e configuração apodrece. Se o `.fhkit.json` de um projeto ficar
  anos sem revisão enquanto a arquitetura muda, o relatório volta a mentir — só que agora
  em silêncio do lado do projeto. Vale um gatilho futuro: padrão do mapa que não casa com
  arquivo nenhum do repositório há N releases merece aviso.
