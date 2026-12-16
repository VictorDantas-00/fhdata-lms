# ADR 0028 — Cobertura: piso por arquivo novo, teto no ratchet global

**Status:** Aceito · 2026-12-15

## Contexto

O ADR-0006 escolheu o ratchet de cobertura — piso que sobe sozinho e nunca desce — e
rejeitou explicitamente um alvo fixo alto:

> travar um alvo fixo alto (ex.: 80%) — quebraria o CI de todo projeto recém-clonado do
> boilerplate, porque o esqueleto começa em ~10%

A premissa caiu em 2026-12-15. A cobertura deste repositório foi de 19,29% para **92,98% de
statements e de 0% para 100% de branches**, e o `autoUpdate: true` gravou esses números como
piso.

O resultado é o oposto do que o ADR-0006 quis: **o piso herdado hoje é mais severo que o alvo
que foi recusado por ser severo demais.** Um projeto novo que escreva um domínio de verdade e
cubra 75% dele derruba a média global e reprova no dia 1. Com branches em 100%, basta um
`else` sem teste.

A causa é de método, não de número: **medir um esqueleto de sete arquivos triviais produz uma
estatística que não se transfere.** Os sete arquivos do `template-base` são erro HTTP,
singleton de Prisma, métricas, health, robots, sitemap e proxy — cobrir tudo é fácil e diz
pouco sobre a cobertura que um produto real vai ter.

O ADR-0021 já resolveu exatamente esta forma de problema para conformidade: **o gate barra o
desvio novo, nunca o acervo.** Falta aplicar o mesmo princípio à cobertura.

## Decisão

Dois mecanismos, com papéis distintos.

1. **Piso por arquivo novo — é o gate.** Arquivo criado ou alterado no PR precisa atingir a
   cobertura mínima por arquivo. Default: **80% de statements e 70% de branches**. Arquivo
   que o PR não tocou não é cobrado.
2. **Ratchet global com teto — é o termômetro.** O piso global continua subindo sozinho, mas
   **para de subir em 80%**. Acima disso ele não vira gate, porque acima disso a estatística
   global passa a medir o tamanho do esqueleto, não a qualidade.
3. O teto é configurável em `.fhkit.json`, e o `template-base` nasce com 80.
4. `kit criar` **não** zera nada. O número do template é o número do template; o que impede
   ele de virar armadilha é o teto, não o reset.
5. A lista de arquivos do PR sai do git (`git diff --name-only` contra a base), não de
   heurística sobre data de modificação.

## Alternativas rejeitadas

- **Só teto no ratchet global.** Resolve a armadilha e não cobra nada de código novo: um PR
  pode adicionar mil linhas sem teste e passar, desde que a média global fique acima de 80.
  Resolve metade.
- **Só piso por arquivo novo.** Deixa a cobertura global regredir sem ninguém notar, que é
  exatamente o que o ADR-0006 existia para impedir.
- **Reset do piso na criação do projeto.** Foi a primeira ideia e está errada: o problema não
  é onde o projeto começa, é o que acontece quando código novo entra. Um projeto que começa em
  zero e cresce sem cobrir chega ao mesmo lugar.
- **Baixar o piso global à mão quando incomodar.** É o `--no-verify` com mais passos, e apaga
  o histórico do que já foi conquistado.

## Consequências

- ➕ Código novo passa a ser cobrado onde a cobrança é justa: no arquivo que a pessoa acabou
  de escrever.
- ➕ A armadilha de herança some: o `template-base` pode ter 93% sem impor 93% a quem o usa.
- ➕ O princípio do ADR-0021 passa a valer em dois eixos — conformidade e cobertura — o que
  torna o kit mais fácil de explicar: **o gate cobra o que você mexeu**.
- ➖ Dois números para entender em vez de um, e a pergunta "por que reprovou" passa a ter duas
  respostas possíveis. A mensagem de erro precisa dizer qual dos dois disparou.
- ⚠️ 80/70 é um palpite calibrado, não uma medida. Os módulos do `lms-blackprime` ficam bem
  acima (gamificação tem mais linha de teste que de código), e nada na frota foi medido
  arquivo a arquivo contra esse número. Revisitar depois do primeiro template real, com dado.
- ⚠️ Arquivo novo que é puro `export` de configuração vai reprovar por 80% sem que isso
  signifique nada. Vai precisar de lista de exclusão, e lista de exclusão apodrece.
