# Envio e avaliação de entregas

**Status:** vigente
**Domínio:** progresso

## Enunciado

- Em cada nível, a pessoa envia o **exercício**, a **verificação** e cada **certificado** pedido
  pelo nível. Cada item tem uma situação única: pendente → enviado (em avaliação) → aprovado ou
  recusado.
- Só a própria pessoa envia, e só na matrícula ativa, para o nível atual. O certificado precisa
  ser um dos pedidos pelo nível, com link.
- **Avalia** o gestor direto da pessoa ou o admin. **Ninguém avalia a própria entrega.** Só se
  avalia o que está em avaliação.
- **Recusa exige comentário** explicando o motivo.
- Depois de recusado, o item pode ser reenviado quantas vezes for preciso; enquanto está em
  avaliação, o link pode ser trocado. Item aprovado não é reenviado.
- **Toda avaliação fica no histórico** (decisão, comentário, quem avaliou, quando e o link que
  foi avaliado), mesmo depois de um reenvio. A pessoa vê o histórico de cada item, e o gestor ou
  admin vê as avaliações recentes do que acompanha.

## Racional

Status único (e não vários booleanos) evita estados impossíveis. O histórico preserva o
contexto da recusa para o gestor e para a pessoa depois do reenvio.

## Casos de borda

- Gestor avaliando alguém fora do seu time: o item não é encontrado.
- Duas pessoas avaliando o mesmo item ao mesmo tempo: só a primeira vale; a segunda recebe
  "já avaliado".

## Onde é aplicada

[`src/server/progresso/progresso.service.ts`](../../src/server/progresso/progresso.service.ts) (envio) e
[`src/server/progresso/avaliacoes.service.ts`](../../src/server/progresso/avaliacoes.service.ts) (avaliação e histórico).

## Decisões em aberto

Nenhuma.
