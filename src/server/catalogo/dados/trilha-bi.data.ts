import type { Trilha } from '@/server/catalogo/catalogo.types'
import { SEGURANCA_DADOS } from '@/server/catalogo/dados/trilha-base-dados.data'

export const trilhaBi: Trilha = {
  id: 'bi',
  nome: 'BI e analytics',
  grupoId: 'dados',
  stack: 'Metabase, Power BI, planilhas, SQL avançado',
  preRequisito: 'Base comum',
  pontes: ['eng', 'ciencia'],
  seguranca: SEGURANCA_DADOS,
  niveis: [
    {
      nivelId: 'estagiario',
      domina: [
        'SQL de consulta',
        'Planilhas',
        'Leitura de gráficos',
        'Dashboard simples no Metabase',
      ],
      exercicio: 'Montar um dashboard simples e conferir os números contra a fonte.',
      verificacao: 'Monta um dashboard simples e confere os números contra a fonte.',
      erros: [
        'Entregar um dashboard bonito com número que não bate com a fonte.',
        'Fazer um gráfico que induz a erro, como eixo cortado.',
      ],
      certificados: ['ibm-datalit', 'kaggle-viz'],
    },
    {
      nivelId: 'junior',
      domina: [
        'SQL avançado',
        'Python leve',
        'Validação de qualidade dos dados',
        'Dashboards por pergunta de negócio',
      ],
      exercicio: 'Validar uma entrega de dados do dev e apontar as inconsistências por escrito.',
      verificacao: 'Valida uma entrega de dados do dev e aponta inconsistências por escrito.',
      erros: [
        'Calcular a mesma métrica de formas diferentes em painéis diferentes.',
        'Aceitar a entrega de dados do dev sem validar.',
      ],
      certificados: ['dbx-analytics'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Definição de KPIs e métricas',
        'Camada semântica e dicionário de dados',
        'Power BI',
        'Narrativa com dados',
      ],
      exercicio: 'Entregar um painel com KPIs definidos junto ao cliente e documentados.',
      verificacao: 'Entrega um painel com KPIs definidos junto ao cliente e documentados.',
      erros: [
        'Publicar um KPI sem definição escrita.',
        'Deixar um painel sem dono e sem data de atualização.',
      ],
      certificados: [],
    },
    {
      nivelId: 'senior',
      domina: [
        'Especificação de requisitos de dados para os devs',
        'Métricas de engenharia do time',
        'Dados para agentes de IA',
      ],
      exercicio: 'Escrever uma especificação que o dev implementa sem refazer perguntas.',
      verificacao: 'Escreve uma especificação que o dev implementa sem refazer perguntas.',
      erros: [
        'Escrever uma especificação ambígua que obriga o dev a perguntar de novo.',
        'Acompanhar métrica de vaidade.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Estratégia de métricas dos projetos e do time',
        'Padrão de dicionário e de qualidade',
        'Comunicação com a gestão',
      ],
      exercicio: 'Manter um painel de gestão em uso e um dicionário de métricas único.',
      verificacao: 'Painel de gestão em uso e dicionário de métricas único para a empresa.',
      erros: [
        'Duplicar o dicionário de métricas entre áreas.',
        'Manter um painel de gestão que ninguém usa.',
      ],
      certificados: [],
    },
  ],
}
