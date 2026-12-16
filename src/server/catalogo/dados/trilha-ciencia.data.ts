import type { Trilha } from '@/server/catalogo/catalogo.types'
import { SEGURANCA_DADOS } from '@/server/catalogo/dados/trilha-base-dados.data'

export const trilhaCiencia: Trilha = {
  id: 'ciencia',
  nome: 'Ciência de dados',
  grupoId: 'dados',
  stack: 'Estatística, modelos preditivos, séries temporais, segmentação, MLOps leve',
  preRequisito: 'Base comum',
  pontes: ['ia'],
  seguranca: SEGURANCA_DADOS,
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['Python e Pandas', 'Estatística descritiva', 'Gráficos e análise exploratória'],
      exercicio:
        'Fazer uma análise exploratória de um conjunto real da empresa e escrever três achados.',
      verificacao:
        'Faz uma análise exploratória de um conjunto real da empresa e escreve três achados.',
      erros: ['Tirar conclusão de uma amostra pequena.', 'Modelar sem olhar os dados antes.'],
      certificados: ['kaggle-ml'],
    },
    {
      nivelId: 'junior',
      domina: [
        'Regressão e classificação simples',
        'Divisão treino e teste',
        'Métricas',
        'scikit-learn',
      ],
      exercicio: 'Entregar um modelo base reproduzível, com a métrica explicada.',
      verificacao:
        'Entrega um modelo base reproduzível, com métrica explicada e sem vazamento de dados.',
      erros: [
        'Deixar o modelo ver o conjunto de teste no treino (vazamento).',
        'Escolher uma métrica que não representa o negócio.',
      ],
      certificados: ['kaggle-ml2', 'fcc-data'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Engenharia de atributos',
        'Validação cruzada',
        'Boosting',
        'Séries temporais',
        'Clusterização',
      ],
      exercicio: 'Resolver um problema real de negócio e comparar com uma linha de base simples.',
      verificacao: 'Resolve um problema real de negócio e compara com uma linha de base simples.',
      erros: [
        'Entregar um modelo complexo sem comparar com uma linha de base simples.',
        'Embaralhar uma série temporal na validação cruzada.',
      ],
      certificados: ['fcc-ml'],
    },
    {
      nivelId: 'senior',
      domina: [
        'Inferência e experimentos',
        'Explicabilidade',
        'Monitoramento de deriva',
        'Modelo em produção por API',
      ],
      exercicio: 'Colocar um modelo em produção com monitoramento e plano de retreino.',
      verificacao: 'Tem um modelo em produção com monitoramento e plano de retreino.',
      erros: [
        'Colocar um modelo em produção sem monitorar a deriva.',
        'Não ter plano de retreino.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Regra simples, modelo clássico ou LLM',
        'Padrão de avaliação',
        'Governança (LGPD, viés)',
      ],
      exercicio: 'Documentar o critério de decisão e aplicá-lo em um projeto.',
      verificacao: 'Critério de decisão documentado e aplicado em um projeto.',
      erros: [
        'Usar LLM onde uma regra simples resolveria.',
        'Entregar um modelo sem explicação ao cliente nem checagem de viés.',
      ],
      certificados: [],
    },
  ],
}
