# ADR 0020 — O padrão é um arquivo legível por máquina, com níveis

**Status:** Aceito · 2026-12-15

## Contexto

O padrão da FH mora hoje em prosa: `CLAUDE.md`, `AGENTS.md`, dezoito ADRs, o `README`. Prosa é
ótima para carregar o *porquê* — e inútil para comparar. Não dá número, não roda em CI, e dá uma
resposta ligeiramente diferente a cada vez que alguém (ou algum modelo) a interpreta.

A revisão de 2026-12 mediu os 27 repositórios **à mão**. Repetir isso a cada trimestre é
inviável, e duas medições feitas por pessoas diferentes não são comparáveis entre si.

Pior: vários consumidores precisam da mesma lista de regras, e cada um implementa o seu recorte.
O `eslint.kit.mjs` tem quatro regras. O `CLAUDE.md` tem uma dúzia de regras de código. Os ADRs
têm outras. A skill de revisão tem a sua leitura. Eles já divergem, e vão divergir mais.

O `AGENTS.md` deste repositório diz, sobre documentação: *"uma fonte da verdade por fato — se
precisa repetir, linke"*. O padrão em si é o fato que está duplicado.

## Decisão

O padrão vira um arquivo versionado dentro de `@fhdata/kit-next`: **`baseline.json`**. Cada
verificação é um registro.

```json
{
  "id": "camadas/fluxo-api-controller-service",
  "titulo": "A UI não chama service direto",
  "nivel": 2,
  "severidade": "erro",
  "verifica": { "tipo": "eslint", "regra": "boundaries/element-types" },
  "conserta": "skill:mover-para-camadas",
  "porque": "ADR-0007"
}
```

Os tipos de `verifica` são um conjunto **fechado**: `eslint`, `arquivo-existe`, `arquivo-ausente`,
`json-path`, `regex-em`, `comando` (avalia o exit code). Fechado de propósito: verificação
arbitrária transforma o baseline em código, e código precisa de teste, review e versão própria.

### Níveis de conformidade

Um número por repositório, declarado em `.fhkit.json`:

- **Nível 1 — não machuca ninguém.** Sem segredo versionado, security headers, lint rodando,
  `.gitignore` sério.
- **Nível 2 — dá para trabalhar nele.** Camadas respeitadas, testes co-localizados, env validada
  num ponto só, relação de schema com `onDelete`.
- **Nível 3 — é o boilerplate.** Boundaries, cobertura com ratchet, observabilidade, Trivy,
  limites de tamanho e duplicação.

O CI cobra até o nível declarado e nada além. Subir de nível é decisão do time, registrada num
commit que muda uma linha.

O `eslint.kit.mjs` passa a ser **gerado** do baseline, não escrito à mão: lê os registros de tipo
`eslint` até o nível declarado e devolve a configuração.

## Alternativas rejeitadas

- **Manter em prosa e pedir ao Claude que compare.** Não dá número, não roda sem sessão, e varia
  entre execuções. Serve para explicar, não para medir.
- **Reprovação única, sem níveis.** 24 dos 27 repositórios reprovam no primeiro dia. Um gate que
  todo mundo ignora é pior do que gate nenhum, porque ensina a ignorar.
- **Nível por eixo** (segurança 3, testes 1, camadas 2). Mais expressivo e impossível de carregar
  na cabeça. Ninguém saberia dizer em que nível o repositório está.
- **Usar o ESLint como única fonte.** Metade do padrão não é regra de lint: security header,
  workflow de PR, estrutura de pastas, schema Prisma, presença de ADR.
- **Baseline em pacote separado.** Mais um artefato para versionar e sincronizar; ele vive e morre
  junto com o `kit-next`.
- **YAML em vez de JSON.** Nada contra, mas o `kit.mjs` já lê JSON sem dependência e o arquivo é
  gerado e lido mais do que escrito à mão.

## Consequências

- ➕ Uma medição reprodutível, comparável entre repositórios e entre trimestres, sem ninguém abrir
  27 projetos de novo.
- ➕ ESLint, CI, skill de diagnóstico e documentação param de divergir porque leem o mesmo arquivo.
- ➕ Padrão novo entra como **um registro**, não como uma rodada de edição em quatro lugares.
- ➕ A regra carrega o conserto (`conserta`) e o porquê (`porque`), então o erro pode apontar para
  a skill que resolve e para o ADR que explica.
- ➖ Mudar o padrão vira mudança de pacote, com versão e release. É o ponto, mas acaba a
  conveniência de "só escrevo no CLAUDE.md".
- ➖ O que não couber nos tipos fechados vai virar `comando`, que é a porta de fuga. Sem disciplina,
  ela engole tudo.
- ⚠️ O corte em três níveis foi desenhado **a partir** da revisão de 2026-12, não validado rodando
  contra os 27 repositórios. Se a distribuição sair torta — todo mundo em 1, ninguém em 2 — o corte
  muda e este ADR é substituído. Rodar o `raio-x` na frota é o que valida ou derruba esta parte.
