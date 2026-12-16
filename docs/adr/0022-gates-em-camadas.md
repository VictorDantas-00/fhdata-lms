# ADR 0022 — Gates em camadas, e o que cada camada de fato impede

**Status:** Aceito · 2026-12-15

## Contexto

O pedido concreto foi: impedir que um dev suba um `.env`. O pedido geral por trás dele é maior —
impedir classes de erro, não avisar sobre elas depois.

O kit hoje tem instrução (`CLAUDE.md`), skills, hooks de sessão, husky e CI. É fácil confundir os
quatro, e a confusão é cara: **uma skill não impede nada**, porque o dev pode simplesmente não
chamá-la. O ADR-0014 já fez essa crítica num eixo e o ADR-0016 a aplicou noutro — mecanismo
estrutural vale mais que frase em `.md`.

Há um agravante próprio de segredo. Desvio de arquitetura descoberto no PR ainda dá para
consertar. **Segredo que chegou ao remoto está queimado**: alguém já clonou, o host já indexou, a
credencial já vazou. Limpar o histórico depois não desfaz nada.

## Decisão

Gates são declarados no `baseline.json` (ADR-0020) com um campo `onde`, e vale uma regra geral:
**o que não pode acontecer não depende de skill.**

As camadas disponíveis, com honestidade sobre o alcance de cada uma:

| Camada | Vincula | Burla |
|---|---|---|
| `.gitignore` | ninguém — evita distração | `git add -f`, arquivo já rastreado antes |
| hook `PreToolUse` do Claude | **só o agente** | o humano, no terminal dele |
| husky `pre-commit` | o humano | `--no-verify`, e quem nunca rodou `yarn install` |
| husky `pre-push` | o humano | `--no-verify` |
| **CI obrigatório no PR** | todo mundo | só com branch protection ligada |
| push protection do host | todo mundo, **antes** de entrar no remoto | exige plano que ofereça o recurso |
| não existir `.env` | — | — |

### O que o kit liga

- **Piso obrigatório do nível 1:** `.gitignore` + husky `pre-commit` + job de segredo no `pr.yml`
  + **branch protection exigindo esse job**. Sem a branch protection o CI não é gate: é relatório.
- O hook `PreToolUse` entra porque a máquina já existe (`higiene.mjs`), mas este ADR registra que
  ele **vincula apenas o agente**. Ele não é a defesa; é a cortesia de impedir que o Claude cause
  o problema.
- **Toda mensagem de gate segue um formato:** o que foi barrado, qual ADR explica por quê, e o
  comando que conserta. Mensagem sem conserto ensina `--no-verify`. `error: .env staged` é o
  exemplo do que não fazer.
- **Gate novo nasce com baseline** (ADR-0021) e com um ensaio: `/adotar-gate` roda em seco sobre
  os últimos commits e mostra o que *teria* barrado. "Mais uma regra chata" vira "teria pego estes
  três".
- **Segredo vazado tem runbook, nesta ordem: rotacionar a credencial primeiro, limpar o histórico
  depois.** O kit não oferece limpeza de histórico sem a rotação na frente, porque limpeza sozinha
  produz a sensação de que o problema acabou.

## Alternativas rejeitadas

- **Só husky.** Burlável com uma flag e ausente em quem não instalou. É a ilusão de gate mais
  comum do mercado.
- **Só CI.** O dev descobre no PR, com o segredo já empurrado. Suficiente para desvio de
  arquitetura, tarde demais para credencial.
- **Só instrução no `CLAUDE.md`.** Instrução não impede — a crítica já está no ADR-0014.
- **Scanner de segredo sobre o repositório inteiro a cada commit.** Lento. O `pre-commit` precisa
  custar pouco ou vira `--no-verify`. Staged no commit, range completo no CI.
- **Proibir `--no-verify` com alias ou wrapper.** Contornável em trinta segundos e trata o dev
  como adversário. O gate que vale é o que não roda na máquina dele.
- **Bloquear direto no `PreToolUse` e considerar o caso resolvido.** Cobre só o que o agente faz.
  O dev no terminal continua passando.

## Consequências

- ➕ Fica escrito qual camada impede e qual apenas avisa. Ninguém confunde skill com gate.
- ➕ O caso do `.env` ganha resposta completa, do `.gitignore` ao runbook de rotação.
- ➕ O ensaio seco do `/adotar-gate` muda a conversa na adoção.
- ➖ Depende de configuração **fora** do repositório (branch protection, push protection). O kit não
  consegue garantir, só verificar e reclamar — e verificar exige token com permissão de ler a
  configuração do repositório, que é mais uma peça de infraestrutura.
- ➖ Mais latência no commit, em todo commit.
- ⚠️ O caminho estrutural — **não existir `.env`**, com a env vindo do vault e validada num ponto
  só (`shared/lib/env.ts`) — é o único que elimina a classe inteira, e depende do `infra-fh`, que
  ainda não existe. Até lá estamos defendendo com quatro camadas um arquivo que não deveria estar
  na máquina do dev.
