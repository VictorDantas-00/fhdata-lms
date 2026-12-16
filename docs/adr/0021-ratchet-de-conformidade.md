# ADR 0021 — Ratchet de conformidade: o gate barra o desvio novo, nunca o acervo

**Status:** Aceito · 2026-12-15

## Contexto

O ADR-0006 já resolveu esse problema uma vez, para cobertura: um piso que sobe sozinho e nunca
desce. Funcionou por um motivo específico — não exigiu que ninguém parasse de trabalhar para
escrever os testes que faltavam antes de o gate entrar.

O mesmo problema reaparece em escala maior na adoção retroativa (ADR-0019). Um repositório com
quarenta desvios conhecidos não tem como ligar gate bloqueante no primeiro dia. Restam dois
caminhos, e os dois são ruins: o time para uma semana para consertar tudo — não vai parar —, ou o
gate entra como aviso. Aviso em cima de quarenta ocorrências vira ruído, e ruído vira `--no-verify`.

O modo de falha é concreto e já foi medido neste trabalho: ligar `boundaries` num projeto Next
padrão cospe centenas de erros de uma vez. O dev desinstala o kit em cinco minutos, com razão.

## Decisão

Um arquivo **commitado**, `.fhkit-baseline.json`, gravado no `kit adotar`: a lista dos desvios que
já existem, por `id` de regra e por arquivo.

O gate falha quando aparece um desvio **fora** do baseline. O acervo não é cobrado.

Regras:

1. **O baseline só encolhe.** PR que o aumenta é recusado, com a lista do que entrou.
2. **Arquivo novo nunca entra no baseline.** Desvio em arquivo criado no PR reprova, mesmo que o
   mesmo desvio exista em quarenta arquivos antigos. É isto que impede o acervo de crescer.
3. Consertou um desvio? A entrada sai do baseline **no mesmo PR**, e não volta.
4. Cada entrada aceita um `motivo` opcional, para o desvio que é decisão consciente e não dívida —
   assim os dois não ficam indistinguíveis dentro do mesmo arquivo.
5. `kit raio-x --ratchet` mostra quanto o baseline encolheu desde a adoção. É a métrica de
   progresso do repositório, e ela existe sem ninguém preencher planilha.

## Alternativas rejeitadas

- **Gate bloqueante sem baseline.** Só funciona em repositório novo. Exclui 24 dos 27.
- **Tudo como aviso.** Vira ruído. O ADR-0013 aceita aviso onde bloquear custa caro, mas lá o
  aviso é sobre uma coisa só — aqui seriam quatrocentas.
- **Prazo: "vira erro em 90 dias".** A data chega, ninguém consertou, alguém estende o prazo.
  O prazo não cria capacidade de trabalho; o ratchet não precisa dela.
- **Baseline gerado no CI, não commitado.** Some a conversa: commitado, o crescimento do baseline
  aparece no diff e alguém pergunta por quê.
- **Baseline por contagem, não por arquivo.** Permite trocar um desvio por outro sem o número se
  mexer.
- **Um baseline por regra, em arquivos separados.** Menos conflito de merge, mais arquivos para
  manter e nenhuma visão do todo.

## Consequências

- ➕ Todo repositório da frota consegue ligar o gate no dia da adoção, mesmo em nível 1.
- ➕ A direção fica garantida sem mutirão: o acervo pode demorar anos, mas não cresce.
- ➕ Progresso medido sem ninguém reportar progresso.
- ➖ Mais um arquivo que conflita em merge quando dois PRs consertam coisas diferentes. Precisa de
  ordenação estável e, se doer, de um merge driver próprio.
- ➖ Um repositório pode passar anos com baseline enorme e tecnicamente "verde". Verde aqui
  significa *não piorou*, não *está bom*. O `raio-x` precisa mostrar os dois números lado a lado,
  ou alguém vai confundir — provavelmente num slide.
- ⚠️ A regra 2 depende de saber o que é arquivo novo. Em rename o git informa; numa movimentação em
  massa (`/mover-para-camadas`) o repositório inteiro parece novo de uma vez. Essa interação **não
  está resolvida**: provavelmente o `mover-para-camadas` precisa reescrever os caminhos do baseline
  dentro do mesmo commit do `git mv`.
