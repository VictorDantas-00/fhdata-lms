import type { Trilha } from '@/server/catalogo/catalogo.types'
import { SEGURANCA_DADOS } from '@/server/catalogo/dados/trilha-base-dados.data'

export const trilhaEngenharia: Trilha = {
  id: 'eng',
  nome: 'Engenharia de dados',
  grupoId: 'dados',
  stack: 'SQL, Python, Airflow, dbt, Spark, BigQuery',
  preRequisito: 'Base comum',
  pontes: ['ia', 'ciencia'],
  seguranca: SEGURANCA_DADOS,
  niveis: [
    {
      nivelId: 'estagiario',
      domina: [
        'SQL avançado: junções sem duplicar linha, CTE, funções de janela, agregações e subconsultas',
        'Python e Pandas: ler e gravar CSV e Parquet, limpar, agrupar e juntar tabelas',
        'Tabela, chave e granularidade',
        'Primeiros passos com dbt: dbt run, dbt test, source e ref',
      ],
      exercicio:
        'Responder três perguntas de negócio com SQL, explicar cada junção e rodar um projeto dbt existente explicando de onde vem cada tabela.',
      verificacao:
        'Responde três perguntas de negócio com SQL, explica cada junção e mostra de onde vem cada tabela de um projeto dbt.',
      erros: [
        'Fazer um JOIN sem entender a chave e duplicar linhas.',
        'Confiar no número sem conferir contra a fonte.',
        'Usar função de janela sem definir a ordenação.',
      ],
      certificados: ['kaggle-py', 'kaggle-adv'],
    },
    {
      nivelId: 'junior',
      domina: [
        'dbt: models, testes, documentação, materializações e camadas staging e marts',
        'Modelagem dimensional básica: fato, dimensão, granularidade e chave substituta',
        'Pipeline simples no Airflow: DAG, agendamento, retry e idempotência',
        'BigQuery básico: dataset, partição por data, views e custo por bytes lidos',
        'Qualidade no básico: contagem, nulos e duplicidade antes de publicar',
      ],
      exercicio:
        'Montar um pipeline diário no Airflow que carrega dados no BigQuery, transforma com dbt e valida o resultado.',
      verificacao:
        'Entrega um pipeline diário que carrega, transforma com dbt e valida, e reprocessa um dia sem duplicar dado.',
      erros: [
        'Escrever um pipeline que não é idempotente e duplica dado ao reprocessar.',
        'Carregar dado sem validar a qualidade.',
        'Rodar SELECT * em tabela grande do BigQuery sem filtrar a partição.',
        'Publicar um modelo dbt sem teste de chave única.',
      ],
      certificados: ['dbt', 'airflow'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Orquestração com dependências, backfill e alerta de falha e de atraso',
        'Carga incremental: merge ou upsert e dado que chega atrasado',
        'dbt avançado: incrementais, snapshots, macros e dbt no CI',
        'Qualidade de dados: volume, frescor, valores aceitos e contrato com quem produz',
        'BigQuery intermediário: particionamento, clusterização e estimativa de custo',
        'Spark quando o volume pede',
      ],
      exercicio:
        'Entregar uma camada de dados modelada, testada e documentada, com carga incremental e reprocessamento.',
      verificacao:
        'Entrega uma camada de dados modelada, testada e documentada, e reprocessa um período sem duplicar nem perder linha.',
      erros: [
        'Publicar um modelo dbt sem teste nem documentação.',
        'Usar Spark para um volume que cabe em SQL.',
        'Fazer carga incremental sem tratar o dado que chega atrasado.',
        'Deixar o teste de qualidade só avisar, sem nunca bloquear a publicação.',
      ],
      certificados: ['gcp-dados'],
    },
    {
      nivelId: 'senior',
      domina: [
        'Arquitetura de dados: camadas, lote versus streaming e contratos de dados',
        'Custo e desempenho: bytes lidos, slots, plano de execução e alerta de gasto',
        'BigQuery avançado: tabelas externas, acesso por linha e coluna e INFORMATION_SCHEMA',
        'Dados para agentes de IA: dado limpo, índice vetorial e acesso só de leitura',
        'Governança e LGPD: classificação, mascaramento, retenção e pedido de titular',
      ],
      exercicio: 'Redesenhar um pipeline e medir o ganho de custo ou de tempo.',
      verificacao: 'Redesenha um pipeline com ganho medido de custo ou de tempo.',
      erros: [
        'Rodar consulta cara no BigQuery sem medir o custo.',
        'Deixar dado pessoal em tabela aberta.',
        'Montar a base de um agente de IA sem classificar o dado pessoal.',
        'Criar camadas demais para um volume que não pede.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Padrões de modelagem e de qualidade',
        'Critério de ferramenta: BigQuery, Spark ou Databricks, registrado em ADR',
        'Plano de dados dos projetos: fontes, volumes, custo, responsáveis e risco de LGPD',
        'Catálogo e linhagem',
      ],
      exercicio: 'Publicar o padrão de modelagem e atualizar o catálogo de dados.',
      verificacao: 'Padrões adotados e catálogo de dados atualizado.',
      erros: [
        'Deixar o catálogo de dados desatualizado.',
        'Adotar uma ferramenta nova sem critério.',
      ],
      certificados: [],
    },
  ],
}
