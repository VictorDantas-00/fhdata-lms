# ADR 0019 — Adoção retroativa em três verbos: o kit mede antes de mover

**Status:** Aceito · 2026-12-15

## Contexto

A revisão de 2026-12 ([`docs/frota/revisao-2026-12.md`](../frota/revisao-2026-12.md)) mediu os 27
repositórios da FH: **3** seguem `src/server/<domínio>/` + Atomic Design, 9 de 15 aplicações
estão sem security headers, há Next em quatro majors, Prisma em três e dois ORMs.

O kit nasceu olhando para projeto novo — `/criar-projeto` semeia a estrutura inteira porque não
existe nada ali. Mas 27 projetos já existem. Um kit que só serve a projeto novo padroniza o
futuro e abandona o acervo, e o acervo é exatamente onde está o custo de manutenção de hoje.

A tentação óbvia é um comando que "arruma" o repositório: move `src/` para `server/<domínio>/`,
reescreve os imports, encaixa o Atomic Design. É a forma mais rápida de o kit ser desinstalado.
O diff tem centenas de arquivos, ninguém revisa, conflita com todas as branches abertas, e a
ferramenta conhece o projeto muito menos que o dev que está nele.

O instalador hoje tem um verbo só — `instalar` — e ele escreve. Em pasta vazia isso é tudo o que
se quer. Em repositório com gente trabalhando, é o comportamento errado por padrão.

## Decisão

Três verbos separados, com permissão de escrita diferente, e nomes que dizem o que vai acontecer
antes de rodar.

| Verbo | Comando | Escreve | Alvo |
|---|---|---|---|
| **semear** | `kit criar`, via `/criar-projeto` | tudo | pasta vazia |
| **medir** | `kit raio-x`, via `/raio-x` | **nada** | qualquer repositório |
| **aproximar** | `kit adotar` e a skill `/aproximar` | só ferramental | repositório existente |

- **`kit raio-x`** é read-only por construção e roda por `npx` sem instalar nada. Serve inclusive
  para olhar repositório de outro time antes de propor qualquer coisa.
- **`kit adotar`** instala ferramental: `.claude/`, `scripts/kit.mjs`, o fragmento de ESLint, o
  workflow de PR, os hooks de git. Grava `.fhkit.json` (nível alvo) e `.fhkit-baseline.json`
  (ADR-0021). **Não toca em `src/`, `prisma/` nem em qualquer arquivo de código.** A regra de
  SEMENTES que já existe — não sobrescrever arquivo presente — continua valendo.
- **Reorganizar pastas é skill explícita** (`/mover-para-camadas`), nunca parte do `adotar`.
  Pré-condição: árvore limpa e testes verdes. Entrega **dois commits**: um de `git mv` puro, sem
  nenhuma mudança de conteúdo, e outro de ajuste de import. Quem revisa consegue ler cada um.
- Regra nova entra como `warn` na adoção e só vira `error` depois do baseline gravado.

## Alternativas rejeitadas

- **Um `kit instalar` só, que detecta se a pasta está vazia.** O mesmo comando com dois
  comportamentos opostos: o dev não sabe o que vai acontecer antes de rodar, que é precisamente o
  que faz um instalador dar medo.
- **Codemod de arquitetura dentro do `adotar`.** Diff grande demais para revisar, conflito
  garantido com branch aberta, e irreversível na prática.
- **Só semear — kit apenas para projeto novo.** Deixa 24 repositórios de fora, que é onde o
  problema foi medido.
- **Medição só como relatório de CI.** O dev descobre o desvio depois de abrir o PR, não antes de
  começar. O raio-x precisa caber antes da primeira linha de código.
- **`adotar` que abre PR sozinho.** Escrever é uma coisa, publicar é outra; a segunda é decisão de
  quem é dono do repositório.

## Consequências

- ➕ `raio-x` roda em repositório de qualquer time sem pedir licença, porque não escreve nada.
- ➕ A adoção fica barata o bastante para caber numa tarde. A reorganização, que é cara, fica
  isolada e opcional.
- ➕ Os dois commits separados na movimentação tornam o review possível, em vez de teatral.
- ➖ Três comandos para ensinar em vez de um.
- ➖ Repositório adotado que nunca chama `/mover-para-camadas` fica indefinidamente em nível 1 ou
  2. É o comportamento desejado, mas vai parecer "adoção incompleta" em qualquer relatório.
- ⚠️ `kit adotar` quer escrever `.github/workflows/pr.yml` num repositório que pode já ter CI
  próprio. Hoje a regra de SEMENTES pula o arquivo que existe — e pular, aqui, significa ficar sem
  o gate. O comportamento dessa colisão **não está decidido** e precisa estar antes do primeiro
  `adotar` real.
