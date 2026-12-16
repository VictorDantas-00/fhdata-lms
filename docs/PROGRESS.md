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
- Deploy na Vercel (time Nero, Hobby) + Supabase (org FH, Free, sa-east-1) — ADR-0041 e `docs/ops/deploy-vercel-supabase.md`.
- Banco: 15 tabelas (catálogo, usuários, matrículas, progresso, histórico de avaliações) — `docs/db/modelo-de-dados.md`; migrations aplicadas pelo workflow *Banco - migrations e seed*.
- Login por e-mail e senha com sessão no banco (ADR-0042); Minha trilha; área de admin/gestão (pessoas, matrículas, promoção, avaliações com histórico) — specs `ui/0002` e `dados/0001`, `dados/0002`.
- Primeiro admin criado: `victor.dantas@fhdataanalysis.com` (senha temporária no secret `SEED_ADMIN_SENHA`).

## Próximo

<!-- Fila ORDENADA de tarefas. Uma tarefa por sessão, não um backlog genérico — a sessão -->
<!-- que ler este arquivo deve atacar apenas o primeiro item da fila. -->

1. Relatórios do gestor (domínio `relatorios`): consumo por área, por pessoa e por nível.
2. Recuperação de senha por e-mail (hoje o admin redefine).
3. Acompanhar dias e semanas do Básico no sistema.

## Pendências e bloqueios

<!-- O que está travado, esperando decisão externa, ou foi adiado de propósito. -->

- O ambiente de nuvem do Claude não baixa os motores do Prisma (`binaries.prisma.sh` bloqueado): `prisma generate`
  local funciona com motores falsos só para os tipos, e o SQL de migration sai do schema engine em WebAssembly
  (ver `docs/divida.md`). Migration e seed rodam pelo GitHub Actions.
- O `next build` local falha nesse ambiente por não alcançar o Google Fonts; o build de verdade é o da Vercel.
- Plano Hobby da Vercel não permite uso comercial — rever se a plataforma crescer.

## Decisões recentes

<!-- Decisões tomadas nesta feature que ainda não viraram ADR formal (docs/adr/). -->
<!-- Se a decisão for de arquitetura e já estiver estável, promova para um ADR e remova daqui. -->

- ...
