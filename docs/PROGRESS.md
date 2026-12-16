# Progress — estado do projeto

> Este arquivo é o **estado real do andamento** do projeto — não é documentação de produto
> (isso vive em [`contexto.md`](./contexto.md), [`features/`](./features/),
> [`negocio/`](./negocio/)). É o que permite que uma sessão nova do Claude Code (iniciada
> depois de um `/clear`) retome o trabalho sem reler a base de código inteira nem o
> histórico da conversa anterior.
>
> Ciclo de uso: `/clear` → `/continue` → aprovar o resumo apresentado → trabalhar → ao
> final da sessão (ou de cada tarefa), atualize este arquivo antes de encerrar.
>
> Mantenha curto. Isso não é changelog nem backlog completo — é só o suficiente para a
> próxima sessão saber onde parou.

## Feito

<!-- O que já foi entregue nesta feature/branch, em ordem cronológica. Uma linha por item. -->

- Catálogo do Roadmap Tech (5 áreas, 12 trilhas, básico) no domínio `catalogo`, como dado estático.
- Telas: `/` (áreas), `/trilhas/[trilha]` e `/trilhas/basico` — spec em `docs/features/ui/0001`.
- Segurança: CSP ligada, `/admin` fechado, fora de buscador, Next 16.5.2 — ADR-0040.

## Próximo

<!-- Fila ORDENADA de tarefas. Uma tarefa por sessão, não um backlog genérico — a sessão -->
<!-- que ler este arquivo deve atacar apenas o primeiro item da fila. -->

1. Modelar o banco (skill `modelar-schema-prisma`): pessoas, catálogo, matrículas e progresso.
2. Autenticação e papéis (colaborador, gestor, admin) — substitui o bloqueio do `/admin` no proxy.
3. Matrícula e marcação de progresso por nível.

## Pendências e bloqueios

<!-- O que está travado, esperando decisão externa, ou foi adiado de propósito. -->

- `npx prisma generate` não roda no ambiente de nuvem do Claude (binaries.prisma.sh bloqueado):
  os 12 testes de `src/server/http/__tests__/errors.test.ts` só passam com o client gerado.
- Repositório na conta pessoal (VictorDantas-00) até o acesso do app do Claude à organização.

## Decisões recentes

<!-- Decisões tomadas nesta feature que ainda não viraram ADR formal (docs/adr/). -->
<!-- Se a decisão for de arquitetura e já estiver estável, promova para um ADR e remova daqui. -->

- ...
