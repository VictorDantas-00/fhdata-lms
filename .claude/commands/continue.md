Antes de qualquer outra coisa, leia nesta ordem:

1. `CLAUDE.md` (e o `AGENTS.md` que ele importa) — padrões e convenções do projeto.
2. `docs/PROGRESS.md` — o estado real do andamento: o que já foi feito, a fila de próximas
   tarefas, pendências/bloqueios em aberto e decisões recentes ainda não formalizadas em ADR.

Não leia o código da feature nem o histórico de commits antes disso. `docs/PROGRESS.md` é a
fonte da verdade sobre onde a feature parou — reler tudo do zero é caro em token e arrisca
rederivar uma decisão diferente da que já foi fechada (ou desfazer algo que a sessão
anterior corrigiu).

Se `docs/PROGRESS.md` não existir ou estiver vazio, avise o usuário e pergunte como
preenchê-lo antes de continuar — nunca invente estado.

## Resumo e aprovação

Depois de ler os dois arquivos, apresente um resumo curto (poucas linhas, não um
relatório):

- Em que branch/feature estamos e o que já foi feito (seção `## Feito`).
- Qual é a **próxima** tarefa da fila em `## Próximo` — só a primeira, não a fila inteira.
- Pendências, bloqueios ou decisões em aberto relevantes para essa tarefa.

Pergunte explicitamente se pode prosseguir com essa tarefa. **Nunca comece a trabalhar
antes desse resumo ser aprovado.** Se o usuário quiser atacar outra tarefa da fila, ou algo
fora dela, ajuste antes de seguir.

## Ao final da sessão

Antes de encerrar (ou ao concluir uma tarefa), atualize `docs/PROGRESS.md`:

- Mova a tarefa concluída de `## Próximo` para `## Feito`.
- Ajuste a fila em `## Próximo` se a prioridade mudou.
- Registre qualquer bloqueio novo em `## Pendências e bloqueios`.
- Registre decisões novas em `## Decisões recentes` — se já estiverem maduras e forem de
  arquitetura, proponha formalizar como ADR (`docs/adr/`) em vez de deixar só aqui.
