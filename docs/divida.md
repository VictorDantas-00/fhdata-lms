# Dívida

O que nenhum commit registra: o que ficou duplicado, o que **não foi exercitado** contra o
sistema real, o que foi decidido na hora sem estar na spec. Não é backlog de produto (isso é
o `ROADMAP.md`) nem bug reportado — é o que a própria sessão sabe que deixou mal resolvido.

> Por que existe um arquivo só para isso: o histórico narrativo de sessão duplica o
> `git log` e envelhece. Dívida, não. Dívida que fica só na cabeça de quem escreveu — ou na
> spec de uma feature já fechada — some de vista.

Formato: uma linha por item, mais novo embaixo. Ao resolver, **apague a linha** e deixe o
commit contar a história.

Duas seções, porque são coisas diferentes: **Dívida** é o que ficou incompleto; **Becos sem
saída** é o que foi tentado e não funcionou. Decisão que constrange o código futuro não é nem
uma nem outra — é ADR.

| Data | Feature / spec | Dívida | Como se resolve |
|---|---|---|---|
| 2026-12-16 | [docs/features/processo/0004-compressao-de-imagem-no-upload.md](./features/processo/0004-compressao-de-imagem-no-upload.md) | **A skill `implementar-upload-imagem` nunca rodou contra um upload real.** Foi escrita a partir do padrão, não extraída de uma implementação que funcionou — o primeiro projeto que a usar é quem descobre o que falta nela | Implementar um upload de imagem num projeto da frota e corrigir a skill com o que aparecer |
| 2026-12-16 | [docs/features/processo/0004-compressao-de-imagem-no-upload.md](./features/processo/0004-compressao-de-imagem-no-upload.md) | **A skill talvez deva morar no `fh-kit`, não no template.** Skill de camada é do kit desde a extração, e esta é de camada; ficou aqui porque mover é decisão própria, não consequência do resgate da branch | Decidir e, se for o caso, movê-la para `packages/kit-next` com bump de versão |
| 2026-10-08 | kit de estado | `.github/workflows/pr.yml` **não exercitado** — nunca rodou num PR real; ADR-0035 está `Proposto` por isso | Abrir o primeiro PR e conferir; aceitar o ADR |
| 2026-10-08 | kit de estado | A lista das sete camadas vive em **dois lugares**: `docs/features/TEMPLATE.md` e `estado.mjs` (const `CAMADAS`). Projeto que mude a arquitetura precisa lembrar dos dois | Decidido no ADR-0030: o mapa de camadas vira dado e o checklist do template deriva dele. Fonte única, em vez de dois lugares para lembrar |
| 2026-10-08 | kit de estado | O checkpoint (`Stop`/`PreCompact`) lê a última mensagem do assistente da transcrição. Formato interno do Claude Code — pode mudar sem aviso | O código já degrada em silêncio; se parar de funcionar, o relatório dirá "sem resumo da transcrição" |
| 2026-10-08 | kit de estado | `pr.yml` não foi validado por parser de YAML (pyyaml ausente na máquina) | O GitHub valida no primeiro push; ou `yamllint` local |
| 2026-12-15 | kit como lib | **`crm-labscrm`: o RLS do banco está provado correto e a fiação não.** Sem `DATABASE_URL_RLS` o `withRLS` cai em silêncio para o client superusuário; 2 arquivos o usam contra 46 que importam o client do dono; `rlsEfetiva()` não é chamada por ninguém. Sistema de cliente em produção — ver [`docs/frota/achados-2026-12.md`](./frota/achados-2026-12.md) | Decisão do time do produto: falhar no boot quando a URL faltar, e medir quantos dos 46 filtram `empresaId` à mão |
| 2026-12-15 | kit como lib | **`comercial-starlife`: o RLS está inerte.** 32 tabelas com RLS, zero com `FORCE`, e o papel da aplicação é superusuário com `BYPASSRLS`; as políticas foram escritas para Supabase, que saiu na migration 0051 | Decisão do time do produto: ligar `FORCE` e criar papel restrito, ou remover as políticas para não sugerirem proteção que não existe |
| 2026-12-15 | kit como lib | As macros dbt dos três projetos estão no nível `lido` da ficha de reuso — **nunca executadas**. O ADR-0029 as empacota | `dbt test` com credencial de warehouse, antes de o `fh-dbt-utils` sair |
| 2026-12-15 | template-base | **O `CLAUDE.md` manda usar um logger que não existe.** A regra diz "use o logger/OpenTelemetry já configurado (`shared/lib/metrics.ts`, `instrumentation.ts`)" — `metrics.ts` expõe só `Counter` e `Histogram`, e o `NodeSDK` registra apenas `metricReader`, sem `LoggerProvider`. O `console.error` de `src/server/http/errors.ts` ficou com `eslint-disable` comentado. **Nenhum dos 28 repositórios da frota declara `pino`, `winston`, `bunyan` ou `loglevel`**, e "logger" não aparece em `docs/frota/` — é categoria que as três passadas do mapa de reuso não perguntaram | Escolher o logger é ADR: atinge os 8 templates. Ou a implementação chega, ou a regra do `CLAUDE.md` muda |
| 2026-12-16 | [docs/features/dados/0001-modelo-de-dados-do-lms.md](./features/dados/0001-modelo-de-dados-do-lms.md) | **Seed nunca rodou contra banco real, e o SQL da migration veio do schema engine em WebAssembly.** O ambiente de nuvem do Claude não baixa os motores do Prisma (`binaries.prisma.sh` bloqueado); a migration foi testada em PGlite, não no Supabase | Primeira execução do workflow *Banco - migrations e seed*; depois, um `prisma migrate diff` numa máquina com os motores deve vir vazio |
| 2026-12-16 | [docs/features/ui/0002-login-e-area-admin.md](./features/ui/0002-login-e-area-admin.md) | **Histórico de avaliações decidido e não implementado.** Um reenvio apaga o comentário da recusa anterior; o modelo (`avaliacoes` com `etapa_id`/`envio_id` e CHECK de uma origem) foi proposto e adiado | Aprovar o modelo na skill `modelar-schema-prisma`, migration e gravar na mesma transação da avaliação |


## Becos sem saída

O caminho que se tentou e não deu certo, com o motivo. Não é dívida (não ficou nada pela
metade) nem ADR (nada foi decidido) — e é o que mais se repete quando não está escrito: o
`git log` só guarda o que entrou, nunca o que foi tentado e descartado. Sem isto, a próxima
sessão refaz o mesmo caminho até bater no mesmo muro.

Ao contrário da dívida, **não se apaga ao resolver**: um beco continua sendo beco. Apaga-se
quando deixa de ser verdade — e aí o motivo vira ADR.

| Data | O que se tentou | Por que não funcionou | O que mudaria isso |
|---|---|---|---|
| 2026-10-08 | Prever o tamanho da saída de um comando `Bash` no `PreToolUse` para exigir corte (`\| tail`) | Não é previsível antes de rodar: `yarn test` pode devolver 20 linhas ou 20 mil, e recusar por heurística erraria contra comando legítimo com frequência alta demais | Um modo "dry-run" que devolvesse o tamanho esperado, ou um `PostToolUse` que truncasse a saída antes de ela entrar no contexto |
| Nada verifica que todo caminho do kit está no `.prettierignore` e no `globalIgnores` | O `.prettierignore` enumera os caminhos do kit um a um, então **todo arquivo novo que o kit passar a entregar vaza por padrão** — foi o que aconteceu com `.claude/kit/camadas/` na 1.11.0, e antes com os hooks. O `kit.manifesto.json` já declara `doKit`: um `kit:doctor` podia cruzar as duas listas e acusar o que falta, no espírito do ADR-0018. Hoje só se descobre quando o `format:check` reprova. | aberta |
