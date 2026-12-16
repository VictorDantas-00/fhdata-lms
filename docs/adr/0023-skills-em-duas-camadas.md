# ADR 0023 — Skills em duas camadas: orquestradora e ação

**Status:** Aceito · 2026-12-15

## Contexto

O kit tem hoje nove skills e nove comandos, e a fronteira entre eles é intuitiva, nunca declarada.
Uma delas já é explicitamente primitiva: a `grilling` se descreve como *"primitivo reutilizável —
chamado pelo comando `/grill-me` e pela skill `grill-regra-negocio`, nunca invocado diretamente
pelo nome em conversa"*. O padrão funcionou e não está escrito em lugar nenhum.

Com as seis skills novas da adoção retroativa (`/raio-x`, `/aproximar`, `/mover-para-camadas`,
`/onde-errei`, `/adotar-gate`, `/versoes`), o conjunto passa de quinze. Sem regra de composição,
dois caminhos ruins se abrem, e os dois já são visíveis em germe:

- as mesmas etapas — entrevistar, abrir branch, rodar o gate, escrever a doc, montar a mensagem de
  PR — reescritas em cada skill, em versões que divergem devagar;
- ou uma skill gigante cheia de condicional, que ninguém consegue alterar sem medo.

O projeto já resolveu esse problema no outro eixo. `controller` orquestra, `service` executa, e o
ADR-0007 trava o fluxo com lint. A mesma forma serve aqui, com uma diferença que precisa ficar
registrada: **não há lint para prompt**.

## Decisão

Toda skill do kit declara uma `camada` no frontmatter, e existem apenas duas.

- **`orquestradora`** — conduz um fluxo do começo ao fim. Decide a ordem, decide o que pular,
  conversa com o dev. **Não executa etapa por conta própria**: cada etapa é uma skill de ação, um
  comando determinístico do `kit`, ou um subagente.
- **`acao`** — faz uma coisa delimitada, com entrada e saída declaradas, e serve a mais de um
  fluxo. Não entrevista o dev — exceto a `grilling`, que *é* a entrevista.

### Regras de composição

1. Orquestradora chama ação. **Ação não chama orquestradora.**
2. Ação pode chamar ação, no máximo um nível. Mais que isso, o fluxo pertence a uma orquestradora.
3. **Escrita em volume é comando do `kit`, não prompt de skill** — criar estrutura, mover arquivo,
   gerar configuração. Mesmo motivo do `/criar-projeto`: o que escreve precisa ser testável sem LLM.
4. Subagente é ação de leitura, sem ferramenta de escrita (ADR-0016).
5. Orquestradora declara as etapas previstas e, ao terminar, relata o que rodou, o que pulou e por quê.

### Mapa inicial

| Orquestradora | Etapas, nesta ordem |
|---|---|
| `/criar-projeto` | `grilling` → `kit criar` → relato |
| `/feature` | estado (hook) → abrir spec → skill de camada → `grill-regra-negocio` se tocar service |
| `/fechar` | `revisao-codigo` → `quality-check` → contrato → commits atômicos → mensagem de PR |
| `/adotar` | `raio-x` → `kit adotar` → gravar baseline → `adotar-gate` por gate → relato |
| `/aproximar` | `raio-x` → escolhe **um** desvio → abrir branch → ação específica → `criar-testes` → `quality-check` → mensagem de PR |
| `/mover-para-camadas` | inventário → `kit mover` → `kit reescrever-imports` → `quality-check` |

| Ação | Usada por |
|---|---|
| `grilling` | `/criar-projeto`, `/feature`, `grill-regra-negocio` |
| `raio-x` | `/adotar`, `/aproximar`, `/onde-errei` |
| `criar-testes` | `/feature`, `/aproximar`, `/fechar` |
| `quality-check` | `/fechar`, `/aproximar`, `/mover-para-camadas` |
| `revisao-codigo` | `/fechar`, `/onde-errei` |
| `camada-ui` · `camada-db` · `next16` | `/feature`, `/aproximar` |
| `documentar-regra-negocio` | `/feature`, `/fechar` |
| abrir branch · mensagem de PR | `/feature`, `/fechar`, `/aproximar` |

O `kit doctor` passa a montar o grafo de chamadas a partir do frontmatter e reclamar de
inconsistência declarada: ação órfã, ciclo, orquestradora que não declara etapa nenhuma.

## Alternativas rejeitadas

- **Deixar como está, sem camada declarada.** Funciona com nove skills, não com vinte. O sintoma
  chega como duplicação: "abrir branch" escrito em três lugares, divergindo a cada edição.
- **Três camadas** (orquestradora · fluxo · ação). A camada do meio não tem critério claro de
  entrada, então tudo que estiver em dúvida cai nela.
- **Uma skill por fluxo, sem reuso.** Cada uma cresce até virar sua própria versão do padrão. É
  exatamente o que produziu 27 repositórios divergentes — o mesmo erro, na escala do processo em
  vez da escala do código.
- **Travar a composição por lint, como o ADR-0007 faz com o código.** Não há como: skill é prompt,
  não import. Fica como campo declarado e verificação no `doctor`.
- **Resolver com subagentes em vez de skills de ação.** Subagente isola contexto, e isso é ótimo
  para leitura (ADR-0016). Para etapa que escreve, seria o modo de falha que aquele ADR já rejeitou.

## Consequências

- ➕ Fluxo novo passa a ser uma orquestradora curta sobre ações que já existem.
- ➕ Corrigir uma ação corrige todos os fluxos que a usam.
- ➕ O dev aprende cerca de seis comandos de entrada, não vinte skills.
- ➖ Mais arquivos, e a indireção custa na leitura: entender `/fechar` passa a exigir abrir as
  ações que ele chama.
- ➖ "Isto é ação ou parte da orquestradora?" vai dar discussão. O critério é o reuso: usada por um
  fluxo só e improvável de ser reaproveitada, fica inline.
- ⚠️ A regra 1 **não tem como ser imposta** — só declarada e checada no `doctor`. Um modelo pode
  decidir chamar o que quiser no meio de um prompt. É um mecanismo mais fraco que o do ADR-0016,
  que é estrutural, e isso está assumido aqui de olhos abertos.
