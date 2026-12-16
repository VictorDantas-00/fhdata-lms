# ADR 0026 — Manifesto de versões canônicas, com o Node incluído

**Status:** Aceito · 2026-12-15

## Contexto

A frota roda Next de 14.2.5 a 16.5.0, Prisma de 6 a 7, e dois ORMs. Nada em lugar nenhum
declara qual é a versão certa. O `vertice` está em Prisma 7.10 e este boilerplate em 6.19 —
os dois "corretos", porque não existe referência contra a qual estarem errados.

A sessão de testes de 2026-12-15 acrescentou um dado que muda o desenho do manifesto. Quatro
dos treze repositórios com suíte **reprovam no Node 26 e passam no 22**: `crm-labscrm` (767
testes), `rdo-heineken` (4), `ocr-heineken` (3) e `comercial-starlife`, que nem instala. Em
três deles a mensagem é a mesma — `Cannot read properties of undefined (reading 'clear')` — e
as falhas se concentram toda na camada React/jsdom, nada no servidor.

**Só o `comercial-starlife` declara `engines`.** Por isso ele falhou em zero segundo, com a
mensagem exata do problema. Os outros três falharam depois de instalar, pareciam defeito de
lógica, e custaram diagnóstico. A diferença entre as duas experiências é uma linha de
`package.json`.

Um manifesto que declare Next e Prisma e esqueça o Node resolve o problema menor e deixa o
maior de pé.

## Decisão

`@fhdata/kit-next` publica um `versoes.json` com as versões canônicas, e o Node é a primeira
entrada.

```json
{
  "node": "^22.13.0 || ^24",
  "next": "16.2.4",
  "react": "19.2.4",
  "prisma": "6.19.2",
  "vitest": "4.1.10"
}
```

Regras:

1. **`kit versoes`** compara o `package.json` do projeto contra o manifesto e lista as
   divergências. É leitura, nunca escrita — mesma postura do `kit raio-x` (ADR-0019).
2. **`engines.node` declarado é item de nível 1 do baseline** (ADR-0020). Não é sugestão: é
   a entrada mais barata e a de maior retorno medido da tabela toda.
3. O manifesto declara **uma** versão por pacote, não um intervalo — exceto `node`, onde o
   intervalo é a forma correta de expressar compatibilidade de runtime.
4. Divergir é permitido e não bloqueia. O que não é permitido é divergir sem saber: o
   `kit versoes` roda no `/fechar` e no `pr.yml`, como aviso.
5. A versão canônica sobe quando o `template-base` sobe, nunca antes. O manifesto descreve
   o que está exercitado, não o que é mais novo.

## Alternativas rejeitadas

- **Renovate ou Dependabot.** Resolvem atualizar, não resolvem convergir: cada repositório
  continuaria indo para um ponto diferente, só que mais rápido.
- **Travar por `resolutions` no kit.** O kit é uma devDependency de ferramental; forçar a
  versão do Next do projeto a partir dele inverte quem manda.
- **Manifesto só com Next e Prisma.** Era o desenho original. Os quatro repositórios quebrados
  pelo Node mostram que o runtime é a versão que mais custa quando diverge, e a que ninguém
  declara.
- **Bloquear o gate na divergência.** Transformaria toda atualização do manifesto num mutirão
  simultâneo nos 28. O ADR-0021 já decidiu que o gate barra o desvio novo, não o acervo.

## Consequências

- ➕ A frota ganha uma referência contra a qual estar certa ou errada.
- ➕ A classe de falha mais cara da sessão de testes — horas de diagnóstico por versão de
  runtime — vira uma mensagem de erro no `yarn install`.
- ➕ `kit versoes` dá, de graça, o retrato de dispersão da frota a qualquer momento.
- ➖ Mais um arquivo para manter atualizado, e um que envelhece calado.
- ⚠️ A regra 5 (canônico = exercitado) vai atrasar o manifesto em relação ao que sai de novo.
  Quando a distância incomodar, a resposta é subir o `template-base`, não afrouxar a regra.
