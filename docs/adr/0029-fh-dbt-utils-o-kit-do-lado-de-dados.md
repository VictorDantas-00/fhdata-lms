# ADR 0029 — `fh-dbt-utils`: o lado de dados ganha pacote, e ele vem primeiro

**Status:** Aceito · 2026-12-15

## Contexto

O kit foi desenhado para o mundo Node. O mapeamento de 2026-12-15 mostrou que o outro mundo
não só existe como já resolveu o problema que o kit está resolvendo — por cópia.

As três projetos dbt (`etl-bwa-silvergold`, `etl-hebron-silvergold`, `agente-prospec`)
carregam uma biblioteca de macros comum, duplicada em cada repositório:

| Macro | bwa | hebron | prospec |
|---|:--:|:--:|:--:|
| `no_future_dates` | ✓ | ✓ | ✓ |
| `not_negative` | ✓ | ✓ | ✓ |
| gerador de nome de schema | `generate_schema_name` | `generate_name_schema` | `generate_schema_name` |
| `max_null_rate` | ✓ | — | ✓ |
| `range_between` | ✓ | ✓ | — |

O gerador de nome de schema é a prova: **`generate_schema_name` em dois repositórios,
`generate_name_schema` no terceiro.** É a mesma macro, copiada, cujo nome derivou. Cópia com
deriva é exatamente o diagnóstico que abriu esta feature para o lado Node.

Há mais do que macro. Os dois `*-silvergold` somam 16 arquivos de `sources.yml`, 93 modelos
incrementais e 6 snapshots de histórico SCD2 — e **1.719 testes de schema declarados mais 96
asserções em SQL**, com nome de regra de negócio (`contas_receber_quitado_deve_ter_valor`).

E o caminho é mais curto que o do Node em todos os passos: dbt já tem gerenciador de pacotes
(`packages.yml` apontando para um repositório git), **não exige publicar em registry**, não
precisa de escopo npm criado por ação humana, e as cinco macros comuns já estão escritas e em
produção.

## Decisão

`fh-dbt-utils` entra na topologia como décimo repositório (ADR-0024), e **sai antes dos oito
templates**.

1. Repositório próprio, consumido por `packages.yml` via git. Sem npm, sem registry, sem
   escopo a criar.
2. Conteúdo do primeiro corte: as cinco macros comuns, com **um** nome canônico para o
   gerador de schema, mais `valid_cpf_cnpj` do `etl-hebron-silvergold`, que ninguém mais tem
   e todo projeto brasileiro quer.
3. As macros exclusivas de cada projeto **ficam onde estão**. Sobem para o pacote quando
   aparecerem num segundo repositório — a regra de três do ADR-0019 vale aqui: generaliza-se
   o que já se repetiu, não o que talvez se repita.
4. **Antes de empacotar, as macros sobem de `lido` para `executado`** na ficha do mapa de
   reuso. Hoje são o item de menor evidência da tabela, e empacotar código não exercitado
   espalharia defeito em vez de padrão.
5. O `@fhdata/kit` agnóstico (ADR-0025) instala nos repositórios dbt normalmente: processo,
   estado e gate de PR não dependem de linguagem.

## Alternativas rejeitadas

- **Deixar para depois dos oito templates.** Inverte a ordem de custo e benefício: é o
  artefato mais barato de todos (sem registry, sem escopo, sem build) sobre o acervo de teste
  mais denso da frota. Adiá-lo é escolher começar pelo caro.
- **Pacote dbt dentro do `fh-kit`.** `packages.yml` do dbt aponta para repositório git com
  `dbt_project.yml` na raiz. Enfiá-lo num monorepo npm exige subdiretório e complica os dois
  lados sem ganho.
- **`@fhdata/kit-py` cobrindo dbt junto.** São públicos diferentes: dbt é SQL com Jinja e tem
  gerenciador próprio; Python de ETL é `requirements.txt`. Juntar os dois repete o erro que o
  ADR-0025 acabou de desfazer.
- **Não fazer nada, porque o lado de dados não pediu.** A duplicação já foi medida e o nome
  já derivou. O custo de esperar é mais cópias para reconciliar depois.

## Consequências

- ➕ O artefato mais barato da topologia entrega primeiro, e vira prova do mecanismo antes de
  o npm estar envolvido.
- ➕ Encerra a deriva do nome antes que vire três nomes.
- ➕ `valid_cpf_cnpj` deixa de ser ativo de um repositório só.
- ➖ Mais um repositório para manter, com um público que não é o do kit e não lê os mesmos
  ADRs.
- ⚠️ Nenhuma das macros foi executada nesta análise — rodar exige credencial de warehouse. A
  regra 4 existe para isso, e ela é condição de entrega, não recomendação.
- ⚠️ A escolha do nome canônico (`generate_schema_name`, maioria simples de 2 a 1) obriga o
  `etl-hebron-silvergold` a renomear. É migração num repositório em produção, e precisa de
  plano próprio antes do primeiro `packages.yml` apontar para cá.
