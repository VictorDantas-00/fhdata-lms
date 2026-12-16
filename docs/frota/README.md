# Frota — catálogo dos projetos da FH

Levantamento dos repositórios que a FH Data construiu, com a categoria de cada um e de qual
template futuro ele é origem. Serve de insumo para
[`features/processo/0002-kit-como-lib-e-templates.md`](../features/processo/0002-kit-como-lib-e-templates.md).

> **Isto é um retrato, não um contrato.** Os números medidos estão em
> [`revisao-2026-12.md`](./revisao-2026-12.md), datados de propósito: eles envelhecem.
>
> Para a pergunta inversa — **"preciso de X, quem já tem?"** — veja
> [`mapa-de-reuso.md`](./mapa-de-reuso.md). A revisão mede se o repositório segue o padrão;
> o mapa mede o que dá para arrancar dele. Nada novo se escreve para o kit sem consultá-lo.
> Este arquivo guarda só a categoria e a origem, que mudam devagar.

## Plataformas Next.js

| Projeto | O que é | Arquitetura | Origem de |
|---|---|---|---|
| `fhdata-site` | Site institucional + CMS próprio (conteúdo no Postgres, publica via `revalidateTag`) | Next padrão | `template-site` |
| `hebron_plataforma_dataviewer` | Dashboards sobre BigQuery, em K3s | Next padrão | `template-dashboards` |
| `Plataforma-Forecasthub` | Hub de previsão + mentoria, com camada de IA | Atomic, sem `server/` | `template-dashboards` |
| `Plataforma-Blackprime-academy` | LMS corporativo gamificado, bilíngue | **Arquitetura FH** | `template-lms` |
| `mel` | LMS (Vite SPA + Supabase) | Fora do padrão | — |
| `fhdataanalysis-projects-labscrm-plataforma` | CRM multi-tenant de corretora de seguros | Next padrão | `template-crm` |
| `transpilacao-vero` | ERP agrícola transpilado de PHP legado — **descontinuado** na Onda 1 de 3 | Next padrão | nenhum: arquivado na tag `arquivo/vero-onda1`, com a ficha do que presta em [`mapa-de-reuso.md`](./mapa-de-reuso.md#arquivo-transpilacao-vero-descontinuado) |
| `modulo-comercial-starlife` | CRM comercial com integração ao ERP GINFOR | Next padrão, Drizzle | `template-crm` |
| `fhdata_crm` | CRM comercial (Supabase + Drizzle) | Next padrão, Drizzle | — |
| `fhdataanalysis-projects-plataforma-sustainable` | Hub/PWA de evento | Next padrão | — |
| `fhdataanalysis-projects-landing-page-sustainable` | Landing de conversão do evento | Next padrão | `template-site` |
| `brose_plataforma_fleetmanagement` | Gestão de frotas | Atomic, sem `server/` | — |
| `fhdata-data-score` | Questionário de maturidade → score → lead | Next padrão | — |
| `vertice_plataform` | Plataforma interna de gestão de projetos | Next padrão | — |
| `dlr-plataforma-heineken` (`apps/web`) | Validação de conformidade em artes, monorepo | **Arquitetura FH** | `template-agente-documento` |
| `rdo-plataforma-heineken` | RDO — clone recente do boilerplate, ainda vazio | **Arquitetura FH** | — |

## Agentes de IA

| Projeto | Arquétipo | Origem de |
|---|---|---|
| `fhbrain` | Conversacional sobre dados: text-to-SQL (`sqlglot` SELECT-only), camada semântica YAML, RAG, harness em 4 camadas, golden set. Já se declara boilerplate e tem padrão de engenharia escrito | `template-agente-dados` |
| `dlr-plataforma-heineken` (`services/agente` + `ml`) | Documento/visão: fila, inferência ONNX, treino, relatório. Sem RAG, sem SQL | `template-agente-documento` |
| `cadidate_search_engine` | Busca semântica de candidatos (spaCy/transformers). **Não é agente** | — |

## Dados e ETL

| Projeto | O que é |
|---|---|
| `fhdata-hebron/bronze` | Oracle (Pirâmide) → CSV.gz no GCS, via Cloud Run Job |
| `fhdata-hebron/silver-gold` | dbt sobre o DW Hebron |
| `fhdata-hebron/airflow-dags` | DAGs do Airflow |
| `fh-bwa/bronze-repo` | Omie ERP + Firebird → BigQuery |
| `fh-bwa/silver-gold` | dbt BWA |
| `hub-politica/dw-bronze` | Extração bronze |
| `fhdata-startlife/agente-prospec-silver-gold` | **Catalogado como agente, mas é dbt** (o README diz `silver-gold`) |

Origem conjunta de `template-etl`.

## Infraestrutura

| Projeto | O que é |
|---|---|
| `boilerplate_provisionamento_infraestrutura_plataformas` | Ansible + K3s, v2. `project.yml` com ~50 variáveis e flags `enable_postgres`/`enable_redis`/`enable_prisma_job`/`enable_backup`. Origem de `infra-fh` |
| `fh-bwa/infra` | Dois arquivos (`deploy_sci.sh`, `workflow_sci.yaml`). **Não é boilerplate** |

## Outros

| Projeto | O que é |
|---|---|
| `fhdataanalysis-projects-getzap-dev` | Extensão Chrome (WXT) que captura lead do WhatsApp Web + API Next, em yarn workspaces |

## Os 8 templates e o custo de cada um

| Template | Origem | Trabalho |
|---|---|---|
| `template-base` | este repositório | extração |
| `template-agente-dados` | `fhbrain` | extração (já é boilerplate) |
| `infra-fh` | boilerplate de infra | generalização |
| `template-lms` | `Plataforma-Blackprime-academy` | extração + limpeza de cliente |
| `template-agente-documento` | `dlr-plataforma-heineken` | extração + limpeza de cliente |
| `template-site` | `fhdata-site` + landing | médio |
| `template-dashboards` | `hebron_dataviewer` + `forecasthub` | reescrita parcial |
| `template-crm` | `labscrm` + `starlife` | **reescrita** (duas arquiteturas, dois ORMs) |
| `template-etl` | os 4 bronze/silver-gold | **construção** (sem estrutura comum) |
