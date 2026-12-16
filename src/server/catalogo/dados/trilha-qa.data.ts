import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaQa: Trilha = {
  id: 'qa',
  nome: 'QA / testes',
  grupoId: 'ops',
  stack: 'Manual, E2E (Playwright), API, carga, evals de IA, precisão de OCR',
  preRequisito: 'Básico',
  pontes: ['front', 'back'],
  seguranca: 'Ambiente de teste sem dado real de cliente; evidência de teste sem dado pessoal.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['Teste manual e exploratório', 'Casos de teste', 'Relato claro de bug'],
      exercicio: 'Executar um plano de testes e registrar bugs com passos para reproduzir.',
      verificacao: 'Executa um plano de testes e registra bugs que o dev consegue reproduzir.',
      erros: ['Relatar um bug sem os passos para reproduzir.', 'Testar só o caminho feliz.'],
      certificados: [],
    },
    {
      nivelId: 'junior',
      domina: ['Testes de API com cliente HTTP', 'Automação E2E (Playwright ou Cypress)'],
      exercicio: 'Automatizar um fluxo crítico e rodá-lo no pipeline.',
      verificacao: 'Automatiza um fluxo crítico e o roda no pipeline.',
      erros: ['Escrever teste E2E frágil, com espera fixa.', 'Usar dado real de cliente no teste.'],
      certificados: ['testguild', 'lt-selenium'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Automação E2E sustentável',
        'Testes de carga e desempenho',
        'Dados de teste sem dado real de cliente',
      ],
      exercicio: 'Entregar um conjunto de testes estável e um relatório de desempenho.',
      verificacao: 'Entrega um conjunto de testes estável e um relatório de desempenho.',
      erros: [
        'Manter uma suíte tão lenta que ninguém roda.',
        'Rodar teste de carga em produção sem avisar.',
      ],
      certificados: [],
    },
    {
      nivelId: 'senior',
      domina: [
        'Estratégia de testes por projeto',
        'Avaliação de agentes de IA (evals)',
        'Validação de precisão do OCR',
      ],
      exercicio: 'Definir as métricas de qualidade de um agente e de um OCR e medi-las.',
      verificacao: 'Define as métricas de qualidade de um agente e de um OCR e as mede.',
      erros: [
        'Avaliar um agente com poucos exemplos e concluir que está bom.',
        'Medir a precisão do OCR sem separar por campo.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Política de qualidade',
        'Critérios de aceite e de liberação',
        'Qualidade como parte do pipeline',
      ],
      exercicio: 'Publicar os critérios de liberação e cobrá-los antes de um deploy em produção.',
      verificacao: 'Critérios de liberação em vigor e cobrados antes do deploy em produção.',
      erros: ['Ignorar o critério de liberação na pressa.', 'Deixar a qualidade fora do pipeline.'],
      certificados: [],
    },
  ],
}
