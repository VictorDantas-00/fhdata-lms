# Matrícula e promoção de nível

**Status:** vigente
**Domínio:** matriculas

## Enunciado

- Toda pessoa começa pelo **Básico**. Só depois de concluí-lo pode ser matriculada numa trilha
  de carreira.
- Uma pessoa pode estar em várias trilhas, mas tem **no máximo uma matrícula ativa por trilha**.
  Depois de concluir ou cancelar, pode ser matriculada de novo.
- **Nível inicial:** quem matricula escolhe o nível de entrada; o formulário já sugere o cargo
  atual da pessoa quando a trilha tem esse nível, senão o primeiro nível da trilha.
- **Promoção:** a pessoa sobe para o próximo nível da trilha quando o **exercício e a verificação
  do nível atual estão aprovados**. Certificados não contam para a promoção — "o certificado
  ajuda como evidência, mas o que decide é a verificação" (Roadmap Tech). Toda promoção fica
  registrada com quem aprovou e quando.
- Promover na trilha **não muda o cargo** da pessoa.
- No último nível da trilha não há promoção: a matrícula é concluída.
- O **Básico é concluído** pelo gestor ou pelo admin ao fim dos 30 dias, num clique.

## Racional

O Básico nivela todo mundo antes da trilha. A promoção segue a regra do próprio Roadmap Tech.
Cargo envolve RH e salário; a trilha registra a evidência técnica, não a decisão de carreira.

## Casos de borda

- Pessoa já ativa na trilha: a nova matrícula é recusada.
- Matrícula concluída ou cancelada não pode ser encerrada de novo nem promovida.
- Nível escolhido que não pertence à trilha: a matrícula é recusada.

## Onde é aplicada

[`src/server/matriculas/matriculas.service.ts`](../../src/server/matriculas/matriculas.service.ts).

## Decisões em aberto

- Acompanhar os dias e as semanas do Básico no sistema é uma feature futura.
