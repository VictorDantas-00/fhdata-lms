# Continuidade entre sessões (PROGRESS.md + /continue)

**Status:** entregue
**Responsabilidade:** processo
**Autor:** Guilherme Lira · **Data:** 2026-10-08

## Problema / motivação
Trabalhar com Claude Code em sessões separadas (inevitável em projetos longos, para não
estourar custo/contexto de token com `/clear`) tem um problema real: cada sessão nova nasce
sem nenhuma memória da anterior. Sem um mecanismo de persistência fora da própria conversa,
a sessão nova reconstrói o contexto relendo código e inferindo decisões já tomadas — caro em
token, e arriscado, porque pode rederivar uma decisão diferente da que já foi fechada antes
(ou pior, desfazer silenciosamente algo que a sessão anterior corrigiu). Afeta qualquer time
usando múltiplas sessões/branches de feature em paralelo — o mesmo caso de uso que
`/iniciar-feature`/`/finish-feature` já endereçam parcialmente, mas sem cobrir a
continuidade *dentro* de uma mesma feature ao longo de várias sessões.

## Escopo
**Entra:**
- Template [`docs/PROGRESS.md`](../../PROGRESS.md): estado real do andamento (Feito /
  Próximo — fila ordenada, uma tarefa por sessão / Pendências e bloqueios / Decisões
  recentes).
- Comando [`.claude/commands/continue.md`](../../../.claude/commands/continue.md): lê
  `CLAUDE.md` + `docs/PROGRESS.md` antes de qualquer outra coisa, resume o estado atual e a
  próxima tarefa da fila, e só então pergunta se pode prosseguir.
- Seção obrigatória em `CLAUDE.md` exigindo a leitura do `PROGRESS.md` antes de qualquer
  tarefa e a atualização dele ao final da sessão.
- Parágrafo no `README.md` explicando o ciclo `/clear` → `/continue` para quem for novo no
  boilerplate.

**Não entra (fora de escopo):**
- Atualização automática do `PROGRESS.md` por fora da sessão do Claude Code (ex.: um webhook
  de CI) — é trabalho da sessão, não do pipeline.
- Integração com ferramenta externa de gestão de projeto (Jira, Linear etc.) — o
  `PROGRESS.md` é deliberadamente local ao repositório, não substitui um board de projeto.

## Comportamento / fluxos
Ciclo de uso numa feature que atravessa várias sessões:

1. A sessão atual termina uma tarefa → atualiza `docs/PROGRESS.md` (move o item de
   `## Próximo` para `## Feito`, ajusta a fila, registra bloqueios/decisões novas) antes de
   encerrar.
2. O usuário roda `/clear` para começar uma sessão nova, sem custo de contexto acumulado.
3. O usuário roda `/continue`. A sessão nova lê, nesta ordem, `CLAUDE.md` (+ `AGENTS.md`) e
   `docs/PROGRESS.md` — nunca o código da feature ou o histórico de commits primeiro.
4. A sessão apresenta um resumo curto: branch/feature, o que já foi feito, a próxima tarefa
   da fila (só a primeira, não o backlog inteiro) e pendências relevantes.
5. A sessão pergunta se pode prosseguir com essa tarefa. Só começa a trabalhar após
   aprovação — nunca assume a fila sem confirmação.
6. Ao final da sessão, repete o passo 1.

Se `docs/PROGRESS.md` não existir ou estiver vazio, `/continue` avisa e pergunta como
preenchê-lo em vez de inventar estado.

## Impacto técnico
- **Banco:** nenhum.
- **API:** nenhum — não toca o fluxo `app/api` → `controller` → `service`.
- **UI:** nenhum.
- Arquivos novos: `docs/PROGRESS.md` (template), `.claude/commands/continue.md`,
  `docs/features/processo/` (esta categoria).
- Arquivos alterados: `CLAUDE.md` (nova seção "Continuidade entre sessões"), `README.md`
  (linha na tabela de comandos do Claude Code + parágrafo do ciclo `/clear` → `/continue`),
  `docs/features/README.md` (linha da nova responsabilidade `processo`).

## Regras de negócio relacionadas
Nenhuma — é infraestrutura do processo de desenvolvimento assistido por IA, não lógica de
negócio do produto. Não se aplica a nenhuma regra em [`../../negocio/`](../../negocio/).

## Critérios de aceite
- [x] `docs/PROGRESS.md` existe com as quatro seções (Feito / Próximo / Pendências e
      bloqueios / Decisões recentes) como molde, sem conteúdo de projeto real.
- [x] `/continue` lê `CLAUDE.md` + `docs/PROGRESS.md` antes de qualquer outra ação e nunca
      começa a trabalhar sem apresentar o resumo e obter aprovação.
- [x] `CLAUDE.md` torna explícita a obrigação de ler o `PROGRESS.md` no início e atualizá-lo
      ao final de cada sessão/tarefa.
- [x] `README.md` explica o ciclo `/clear` → `/continue` para quem for novo no boilerplate.

## Decisões em aberto
- Categoria escolhida: `docs/features/processo/` (nova, paralela às sete já existentes). A
  alternativa descartada foi tratar como extensão pura de `CLAUDE.md`/`AGENTS.md` sem spec
  própria — optou-se por uma spec dedicada porque isso torna a feature testável e evolutiva
  como qualquer outra do boilerplate, em vez de regra solta num guia de convenções.
