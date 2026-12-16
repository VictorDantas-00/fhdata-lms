# A página de aprovação do modelo

O que o desenvolvedor recebe no passo 5, antes de qualquer arquivo ser escrito. Ela existe
para ele **reprovar barato** — descobrir uma cardinalidade invertida aqui custa uma pergunta;
descobrir depois custa migration de correção sobre dado que já existe.

## O que ela precisa ter, nesta ordem

### 1. O diagrama — é ele que pega o erro

Entidades e cardinalidades. Nada mais: sem tipo de coluna, sem índice, sem `@map`. O diagrama
responde a uma pergunta só — *as coisas se ligam na direção e na quantidade certas?* — e
qualquer detalhe a mais compete com ela pela atenção.

```
Usuario ||--o{ Matricula  : "faz"
Turma   ||--o{ Matricula  : "recebe"
Turma   }o--|| Curso      : "é oferta de"
```

Use a notação pé-de-galinha (`||` um, `o{` zero-ou-muitos, `|{` um-ou-muitos). É a que torna
`1:N` e `N:N` distinguíveis de relance — o motivo de o diagrama existir.

Marque em destaque **o que é novo nesta mudança**: num domínio que já tem doze tabelas, as
duas que você está acrescentando precisam se separar do fundo, ou ele revisa o que já aprovou.

### 2. As decisões, com o motivo

Uma linha por decisão do passo 2, e a coluna do motivo não é enfeite: é o que permite a ele
discordar com argumento em vez de palpite.

| Decisão | Escolha | Por quê |
|---|---|---|
| `Matricula.turmaId` → `onDelete` | `Restrict` | Turma com matrícula não se apaga; cancela-se |
| `Matricula.canceladaEm` | nullable | Só existe depois do cancelamento |
| `StatusMatricula` | enum fechado | Cinco estados que a aplicação conhece um a um |

### 3. As exceções ao ADR-0011

Cada atalho que a varredura do passo 4 encontrou e que foi **concedido**, com a justificativa.
Se não houve nenhuma, diga isso em uma linha — a ausência é informação, e o silêncio faz
parecer que a varredura não rodou.

### 4. O que fica em aberto

As assunções que você tomou e que ele pode não ter notado — cada uma com **como mudar depois**,
e o preço. É o que distingue "decidimos assim" de "não perguntamos".

## O que ela NÃO deve ter

- **O schema Prisma.** Ele ainda não existe; mostrá-lo faz o portão parecer decorativo, como
  se a decisão já estivesse tomada e faltasse só assinar.
- **Tipos de coluna e índices.** São consequência do baseline do ADR-0011, não decisão dele.
- **SQL de migration.** Vem depois da aprovação, no passo 7.

## Onde ela vive

Artifact quando houver a ferramenta; senão, `.claude/.cache/modelo-proposto.html` — uma
página só, com o CSS embutido, que abre com dois cliques e não depende de rede. O diretório é
gitignorado de propósito: a página é material de decisão, descartável depois do aceite. O que
fica no repositório é o `docs/db/modelo-de-dados.md` e o PDF, gerados **depois** da aprovação.

Em HTML, desenhe o diagrama em SVG inline. Mermaid não renderiza sozinho num arquivo aberto
do disco: precisaria de script da rede, e aí a página para de abrir onde não há internet —
ou pior, abre pela metade e o desenvolvedor aprova um modelo que não viu.

## A pergunta final

Termine pedindo autorização para escrever o schema, em uma frase, separada do resto. E então
**espere**. Uma página que termina em "qualquer coisa me avise" não é portão.
