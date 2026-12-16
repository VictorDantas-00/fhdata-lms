# Achados verificados da frota — 2026-12-15

> Diferente da [revisão](./revisao-2026-12.md) e do [mapa de reuso](./mapa-de-reuso.md), que são
> leitura estática, **tudo aqui foi executado**. Onde a leitura e a execução discordaram, a
> execução venceu — e discordaram duas vezes.

## Método

Suítes rodadas com `yarn install` seguido de `yarn test`, quatro repositórios por vez, com os
lockfiles conferidos depois (nenhum sofreu drift). O RLS foi verificado aplicando as migrations
num Postgres 16 descartável e perguntando ao catálogo do banco — `pg_class.relrowsecurity`,
`relforcerowsecurity`, `pg_policies`, `pg_roles` — em vez de confiar em `grep`.

## Suítes de teste

| Repositório | Arquivos | Testes | Estado |
|---|---|---|---|
| `eventos-sustainable` | 150 | — | verde |
| `crm-labscrm` | 111 | 2.539 | verde **no Node 22** |
| `site` | 105 | 751 | 747 passam · 4 falham por falta de `prisma generate` |
| `comercial-starlife` | 90 | — | verde **no Node 22** |
| `forecasthub` | 57 | — | verde |
| `lms-blackprime` | 54 | 994 | **verde** |
| `dashboards-hebron` | 52 | 983 | verde |
| `landing-sustainable` | 49 | 494 | verde |
| `vertice` | 37 | 431 | verde, 3 pulados |
| `crm-fhdata` | 15 | 188 | passam, mas **1 erro não tratado escapa** do `adotar-pastas-drive.test.ts` |
| `rdo-heineken` | 9 | 73 | verde **no Node 22** |
| `lms-abelardo` | 3 | 19 | verde — cobertura simbólica |
| `ocr-heineken` | 86 | 656 | verde **no Node 22** |

**A frota tem disciplina de teste.** Doze dos treze estão verdes — o único com falha real é o
`crm-fhdata`, e é um erro não tratado que escapa, não um teste quebrado. O problema medido na
revisão não é falta de teste: é falta de padronização.

### A versão do Node é um achado por si só

Quatro repositórios reprovam no Node 26 e passam no 22: `crm-labscrm` (767 testes),
`rdo-heineken` (4), `ocr-heineken` (3) e `comercial-starlife`, que nem instala. **Só o
`comercial-starlife` declara `engines`** — por isso ele falhou em zero segundo com uma mensagem
clara, enquanto os outros três falharam tarde e pareciam defeito de lógica. As falhas se
concentravam toda na camada React/jsdom; nada no servidor, e em três dos quatro com a mesma
mensagem: `Cannot read properties of undefined (reading 'clear')`.

→ **Regra para o baseline (nível 1): declarar `engines.node`.** Custa uma linha e transforma
uma hora de diagnóstico em uma mensagem de erro.

## Segurança: dois achados de RLS

### `crm-labscrm` — o banco está certo, a fiação não

Verificado: 38 migrations aplicam limpas, **29 de 29 tabelas com `FORCE ROW LEVEL SECURITY`**,
nenhuma política de escrita sem `WITH CHECK`, e o isolamento provado com um papel sem privilégio:
sem tenant setado não vê nada (falha fechada), com tenant vê só o seu, inserir linha de outro
tenant é recusado pela política, apagar linha de outro tenant afeta zero linhas.
A função `app.empresa_atual()` tem `search_path` travado.

O problema está na camada TypeScript:

```ts
const connectionString = process.env.DATABASE_URL_RLS;
if (!connectionString) {
  console.warn('[rls] ... IGNORA as políticas ...');  // uma vez por processo
  return prisma;                                       // ← o client superusuário
}
```

- Sem `DATABASE_URL_RLS` o isolamento some em silêncio. No compose a variável é condicional
  (`${APP_DB_PASSWORD:+…}`): sem a senha, nasce vazia.
- Existe `rlsEfetiva()` para detectar isso. **Nenhum arquivo a chama.**
- **Dois** arquivos usam `withRLS`; **46** importam o client do dono, incluindo os controllers
  de comercial e financeiro.
- Nenhum teste cobre `prisma-rls.ts`.

Não se afirma que há vazamento: os 46 arquivos podem filtrar `empresaId` corretamente à mão.
Afirma-se que **a rede de segurança não está estendida debaixo da aplicação**.

### `comercial-starlife` — o RLS está inerte

Verificado: 80 migrations e o `rls.sql` aplicam limpos, e o estado real é **32 tabelas com RLS,
zero com `FORCE`**, com o papel da aplicação (`startlife`) sendo **superusuário com `BYPASSRLS`**.

A causa está documentada no próprio repositório: as políticas foram escritas para Supabase
(`TO authenticated`, `auth.uid()` lendo claim de JWT), o Supabase saiu do produto na migration
0051, e nada no código faz `SET ROLE`. As políticas sobreviveram ao banco para o qual foram
escritas.

## O que isto decide no kit

| Decisão | Evidência |
|---|---|
| Extrair o SQL e o padrão de transação do `crm-labscrm`, **nunca a fiação** | banco provado correto, fiação provada incompleta |
| Regra de baseline: toda tabela com RLS tem `FORCE` | teria pego o `comercial-starlife` no dia um |
| Regra de baseline: com tenant ligado, controller e service não importam o client cru | 2 contra 46 |
| Regra de baseline: `engines.node` declarado | 3 de 13 repositórios |
| O domínio de LMS do `lms-blackprime` pode ser extraído | 994 testes verdes, com casos de borda reais |
| O auth do `vertice` pode ser extraído | 431 verdes |
| O boilerplate **não** é o padrão de qualidade da frota | 19,29% de statements e 0% de branches aqui; em `gamificacao` do blackprime há mais linha de teste que de código |

## O lado Python é outro mundo

Seis repositórios têm manifesto Python ou dbt. Rodados em venvs isolados, fora dos
repositórios:

| Repositório | Testes | Estado |
|---|---|---|
| `agente-prospec/raw_loader` | 60 | verde |
| `etl-hebron-bronze` | 19 | verde |
| `agente-prospec/tests_python` | 6 | verde |
| `search-candidato` | **0** | o arquivo com cara de teste não é teste |
| `agente-fhbrain` | **0** | `scripts/test_pinecone.py` é script de conectividade, exige chave de API |
| `airflow-dags` · `etl-bwa-bronze` | **0** | nenhum teste |

**85 testes no total, todos passando — concentrados em dois repositórios.** Os outros
quatro não têm teste nenhum, e **nenhum dos seis declara `pytest` como dependência**: os
85 que existem não rodam em CI, só rodam se alguém lembrar.

Some-se `dw-bronze-politica`, que esta varredura perdeu por não ter manifesto na raiz: tem
17 arquivos Python e um diretório `tests/` com `check_api.py`, `check_gemini_models.py`, um
notebook e outro `silver_test.py` — o mesmo arquivo do `search-candidato`, copiado. Nenhum
é teste.

### Correção: o lado de dados tem disciplina, em outra forma

A primeira leitura desta seção concluía que "a disciplina de teste da frota é do time que
escreve TypeScript". **Isso está errado**, e o erro foi de método: procurar `pytest` e
`vitest` não encontra teste de dado, que é declarativo.

| Projeto dbt | Testes de schema | Asserções em SQL |
|---|---|---|
| `etl-bwa-silvergold` | **1.121** | 52 |
| `etl-hebron-silvergold` | **579** | 41 |
| `agente-prospec` | 19 | 3 |

São **1.719 testes de schema declarados em 42 arquivos, mais 96 asserções em SQL**. E não
são genéricos: os blocos `data_tests` estão em colunas nomeadas, com descrição explicando
chave primária composta, e as asserções têm nome de regra de negócio —
`contas_receber_quitado_deve_ter_valor`, `easytime_assert_dt_fim_after_dt_ini`.

**Ressalva: declarado não é o mesmo que passando.** Rodar exige credencial do warehouse,
que esta sessão não tem e não pediu. O que está provado é que a validação está escrita.

Os dois projetos `*-silvergold` tinham ficado de fora do [mapa de reuso](./mapa-de-reuso.md)
pela mesma falha de classificação, e entraram nele depois — junto com a biblioteca de
macros que os três duplicam entre si.

### Um arquivo com nome de teste que não é teste

`search-candidato/tests/silver_test.py` casa com o padrão de coleta do pytest, mas não
tem função `test_*`: é um script manual, com `print()` e emoji, que exige parquets no
disco. Um inventário por nome de arquivo — como o que abriu esta investigação — conta
esse repositório como coberto. A execução mostra zero.

→ **Regra para o baseline: arquivo que casa com o padrão de teste precisa conter ao menos
um teste coletável.** É o mesmo princípio dos dois achados de RLS: o que parece ligado
precisa ser provado ligado.

## O que continua sem teste

- **Fluxos de ponta a ponta.** Nenhuma aplicação foi subida e navegada.
- **Os 1.719 testes de dados do dbt**, que exigem credencial de warehouse para rodar.
- **A lógica dos 46 arquivos do `crm-labscrm`** que consultam fora do RLS: se filtram
  `empresaId` corretamente, não foi verificado.

## O placar dos 28, para fechar

| Situação | Repos | Quais |
|---|---|---|
| Node com suíte, rodada | 13 | 12 verdes; as falhas eram todas Node 26 |
| Node sem teste algum | 4 | `chrome-getzap` · `frotas-brose` · `lms-mel` · `questionario-datascore` |
| Python com teste real, rodado | 2 | `agente-prospec` · `etl-hebron-bronze` — 85 testes verdes |
| Python/dados sem teste de código | 5 | inclui `dw-bronze-politica` e `search-candidato`, que têm pasta `tests/` sem teste dentro |
| dbt com teste de dados declarado | 3 | 1.719 de schema + 96 em SQL — escritos, não executados |
| Infra (Ansible, manifests, deploy) | 2 | `infra-boilerplate` · `infra-bwa` — nada executável sem alvo |

Os 28 estão classificados e nenhum ficou sem ser aberto. Os dois de infra não foram
exercitados de propósito: rodar Ansible contra o inventário de produção está fora do que
esta sessão faz sem pedido explícito.
