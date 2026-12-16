# Changelog

Todas as mudanças notáveis do projeto são registradas aqui.

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/);
versionamento segue [SemVer](https://semver.org/lang/pt-BR/). O que ainda **não** foi
lançado fica em `[Não lançado]`; o que está planejado (mas não feito) vive no
[`ROADMAP.md`](./ROADMAP.md), não aqui.

## [Não lançado]

### Adicionado
- **Suíte do gate de cobertura** (10 casos): cobre o conversor de glob e a regra que decide
  quais arquivos do PR são cobrados. O runner passa a incluir `scripts/**/*.test.mjs`, mas
  não em `coverage.include` — medir a ferramenta junto com o produto distorceria o termômetro.
- **`.fhkit.json`**: configuração do kit no projeto. Fonte única do teto do ratchet, do piso
  por arquivo tocado e da lista de arquivos fora do escopo de cobertura — o `vitest.config.ts`
  e o `scripts/cobertura-arquivos-novos.mjs` leem daqui, nenhum dos dois crava valor (ADR-0028).
- **`.nvmrc`** com a linha 22, para que a troca de versão de Node seja automática em quem usa
  um gerenciador de versão.
- **Gate de cobertura por arquivo tocado** (`yarn test:cov:novos`): cobra 80% de statements e
  70% de branches em cada arquivo que o PR criou ou alterou, e ignora o acervo — mesmo
  princípio do ratchet de conformidade. Ligado no `pr.yml`. Ver ADR-0028.
- `engines.node` declarado no `package.json`, item de nível 1 do baseline (ADR-0026).
- Suíte do esqueleto: 62 casos cobrindo erros de domínio e tradução HTTP, singleton do Prisma,
  instrumentos de métrica, rota de health, `robots`, `sitemap`, proxy de borda e registro do
  OpenTelemetry. Cobertura foi de 19,29% para 92,98% de statements e de 0% para 100% de branches.
- `docs/frota/`: catálogo dos 28 repositórios, mapa de reuso com ficha de evidência por ativo,
  e os achados verificados por execução.
- Estrutura de **documentação viva** (docs-as-code): `docs/` (hub + convenções),
  `docs/contexto.md`, `docs/negocio/`, `docs/features/` (specs por responsabilidade),
  `docs/adr/`, `docs/db/` e `docs/ops/`.
- Governança do repositório: `CONTRIBUTING.md`, `SECURITY.md`, `ROADMAP.md`, `CHANGELOG.md`,
  `.github/CODEOWNERS` e templates de PR/Issue.
- Limites de tamanho de função (50 linhas) e arquivo (300 linhas, 500 em teste) via ESLint,
  e piso de duplicação de código (`eslint-plugin-sonarjs` local + condição
  `duplicated_lines_density` no Quality Gate do Sonar) — ver ADR-0008.
- Skills de processo: `grill-regra-negocio` (entrevista automática antes de alterar regra de
  negócio em `*.service.ts`), `documentar-regra-negocio` (registra a decisão em
  `docs/negocio/`/ADR), `revisao-codigo` (revisão Padrões × Spec em sub-agentes paralelos) e
  o primitivo reutilizável `grilling`/`/grill-me`.
- Continuidade entre sessões do Claude Code: template `docs/PROGRESS.md` (estado real do
  andamento — feito, próxima tarefa, bloqueios, decisões recentes) e comando `/continue`,
  que lê `CLAUDE.md` + `docs/PROGRESS.md` e resume o estado antes de prosseguir. Nova
  categoria `docs/features/processo/` para specs sobre processo de desenvolvimento — ver
  [`docs/features/processo/0001-continuidade-entre-sessoes.md`](./docs/features/processo/0001-continuidade-entre-sessoes.md).

### Corrigido
- **Campo em branco na spec engolia a linha seguinte.** Os campos em negrito (`**Status:**`,
  `**Branch:**`, `**Próximo passo:**`) eram lidos com `\s*`, que atravessa a quebra de linha:
  deixar um deles vazio fazia o hook devolver a próxima linha não vazia como se fosse o valor.
  O efeito prático era a regra do contrato que cobra **Próximo passo:** preenchido nunca
  disparar — justamente no caso que ela existe para pegar.
- **O instalador do kit entregava skill pela metade.** Só o `SKILL.md` era copiado; a
  `modelar-schema-prisma` tem nove arquivos (fontes, timbrado em PDF, gerador em Python e a
  referência de formato) e os invoca por caminho — instalada, falharia na primeira execução.
  A cópia agora é recursiva, e as skills do kit passam a ser nomeadas uma a uma em vez de o
  instalador reivindicar `.claude/skills/` inteira.
- **O instalador falhava aberto.** Rodado a partir de uma cópia já instalada num projeto, ele
  copiava os arquivos do kit, chegava nas sementes — que só existem no repositório do kit — e
  estourava um `ENOENT` cru, deixando o destino pela metade. Agora a origem incompleta é
  detectada antes de qualquer escrita.
- **O gate por arquivo tocado reprovava arquivo que a cobertura exclui de propósito.** Ele
  filtrava os arquivos do PR por `src/**.{ts,tsx}` sem olhar o `coverage.exclude`, então
  qualquer PR que tocasse um `layout.tsx`, um `.d.ts` ou o `middleware.ts` falhava com "falta
  teste" por algo que ninguém mede. As duas listas agora são a mesma, no `.fhkit.json`.
- **As quatro regras do `eslint.kit.mjs` nunca haviam rodado.** O fragmento existia desde
  2026-10-08 e não estava somado ao `eslint.config.mjs`. Ligado e exercitado: corrigiu dois
  imports relativos em `src/`.
- Fluxo de dev: `db:generate` sem o argumento inválido `dev`; `db:*` passam a usar
  `-f docker-compose.dev.yml` (antes resolviam o compose de produção); OpenSSL instalado no
  stage Alpine + `binaryTargets` no generator (Prisma no musl); healthcheck no Postgres com
  `depends_on: condition: service_healthy`.
- Dev: `node_modules` do container liberado para escrita (`chmod a+rwX` no stage
  `development`) — sem isso `prisma generate` falha com permissão, pois o volume é populado
  como root no build e o container roda como o usuário do host.
- Sonar: `start.sh`/`scan.sh` só reconciliavam o Quality Gate quando ele ainda não existia —
  uma condição nova (ex.: duplicação) nunca chegava a quem já tinha rodado `yarn sonar` antes
  dela existir. `setup.sh` agora roda sempre, em todo `yarn sonar`/`sonar:scan`.
- Sonar: detecção de senha do admin em `setup.sh` testava contra `/api/system/status`
  (endpoint público, sempre 200 com qualquer credencial) — sempre "detectava" a senha padrão e
  falhava ao tentar trocá-la de novo. Trocado para `/api/qualitygates/list` (exige auth real).
- Sonar: perfil de qualidade CSS (`Sonar way`) não reconhecia at-rules do Tailwind CSS v4
  (`@theme` e similares, usados pelo setup padrão do Next.js 16) — gerava falso positivo de
  bug e derrubava o `reliability_rating`. Criado o perfil `Boilerplate Way` (cópia do
  `Sonar way` com `ignoreAtRules` estendido) e definido como padrão para CSS.

### Modificado
- **Kit 1.6.0 → 1.8.1.** Semente de ADR deixa de chegar com número cravado: o pacote a guarda
  sem número e o instalador numera a partir do maior já existente em `docs/adr/`, casando
  semente já instalada pelo slug para nunca renumerar. E o `kit sync` passa a cobrir as
  sementes — antes as declarava intocáveis em bloco, então melhoria no `CLAUDE.md` ou num ADR
  do kit nunca chegava a quem já havia instalado. Agora mostra o diff e pergunta uma a uma;
  `--nenhum` lista sem escrever nada.
- **`engines.node` passa a ter teto**: `^22.13.0 || ^24` no lugar de `>=22.13.0`. O intervalo
  aberto deixava entrar o Node 26, que quebra quatro repositórios da frota na camada
  React/jsdom. A declaração expôs de imediato que o `Dockerfile` rodava `node:20-alpine`
  enquanto o `Dockerfile.prisma` já estava em 22 — o Dockerfile sobe para `node:22-alpine`.
- O índice de ADR do `docs/adr/README.md` deixa de ser tabela manual (parada no 0013, com o
  diretório no 0029) e passa a ser derivado dos arquivos pelo hook de estado (ADR-0015).

---

<!--
Ao lançar uma versão, mova os itens de [Não lançado] para uma seção datada, ex.:

## [0.1.0] — AAAA-MM-DD
### Adicionado
- ...
-->
