# Histórico de avaliações

**Status:** entregue
**Responsabilidade:** dados
**Branch:** feature/db-DB02/historico-de-avaliacoes
**Autor:** Victor Dantas · **Data:** 2026-12-16

> Esta spec é também o **estado** da feature. O que o git sabe (commits, arquivos,
> camadas tocadas) é calculado pelo hook e não se escreve aqui. O que mora aqui é o
> que nenhum commit guarda: intenção, próximo passo e dívida.

## Estado

<!-- kit:camadas -->
- [x] teste — avaliacoes.service, progresso.service, painel, página de avaliações; migration testada em PGlite
- [x] doc — modelo de dados + PDF, regra de envio e avaliação, esta spec
- [x] prisma — tabela `avaliacoes`, enum `decisoes_avaliacao`, CHECKs de origem única e recusa com comentário
- [x] service — `avaliacoes.service.ts` (avaliação com histórico na mesma transação, avaliadas recentemente)
- [x] controller — `progresso.controller.ts`
- [x] route — não se aplica: Server Actions, sem route handler
- [x] ui — histórico em cada item do painel; "Avaliadas recentemente" na aba de avaliações; texto dos campos em preto
<!-- /kit:camadas -->

**Próximo passo:** aplicar a migration pelo workflow *Banco - migrations e seed* depois do merge.

## Problema / motivação

Um reenvio apagava o comentário da recusa anterior: o gestor perdia o contexto e a pessoa não
via o histórico do que já tinha sido pedido (P15).

## Escopo

**Entra:**
- Tabela `avaliacoes`, gravada junto com cada avaliação.
- Histórico por item no painel do nível (pessoa e admin) e lista de avaliadas recentemente.

**Não entra (fora de escopo):**
- Histórico das avaliações feitas antes da migration (ainda não havia nenhuma).

## Comportamento / fluxos

Ao aprovar ou recusar, a situação da entrega muda e um registro novo entra no histórico, na
mesma transação. Cada item do painel mostra "Histórico de avaliações (n)"; a aba de avaliações
lista as 20 últimas avaliações do que o gestor/admin acompanha.

## Impacto técnico

- **Banco:** ver [`db/modelo-de-dados.md`](../../db/modelo-de-dados.md) (`avaliacoes`).
- **API:** `avaliar`, `listarPendentes` e `listarAvaliacoesRecentes` em `avaliacoes.service.ts`.
- **UI:** `PainelDoNivel`, `/admin/avaliacoes`.

## Regras de negócio relacionadas

- [Envio e avaliação](../../negocio/progresso-envio-e-avaliacao.md)

## Critérios de aceite

<!-- kit:criterios -->
- [x] Cada avaliação gera um registro com decisão, comentário, avaliador, data e link avaliado
- [x] O banco recusa registro sem origem ou recusa sem comentário
- [x] O histórico aparece no item e na aba de avaliações
<!-- /kit:criterios -->

## Dívida / não exercitado

Nenhuma.
