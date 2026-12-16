import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaDesign: Trilha = {
  id: 'design',
  nome: 'Design UI/UX de produto',
  grupoId: 'design',
  stack: 'Design system, pesquisa, prototipação, acessibilidade, UX writing',
  preRequisito: 'Básico',
  pontes: ['front'],
  seguranca: 'Protótipos e capturas de tela sem dado real de cliente.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: [
        'Princípios de UI',
        'Componentes do design system',
        'Prototipação simples',
        'Acessibilidade básica',
      ],
      exercicio:
        'Montar uma tela com os componentes do design system e passar pelo checklist de acessibilidade.',
      verificacao:
        'Monta uma tela com os componentes do design system e passa pelo checklist de acessibilidade.',
      erros: [
        'Criar um componente novo em vez de usar o do design system.',
        'Esquecer contraste e foco do teclado.',
      ],
      certificados: ['fcc-rwd', 'hr-css-basic'],
    },
    {
      nivelId: 'junior',
      domina: [
        'Fluxos de usuário',
        'Protótipo navegável',
        'Teste de usabilidade',
        'Handoff para dev',
      ],
      exercicio: 'Fazer um teste de usabilidade com pessoas reais e entregar o protótipo ao dev.',
      verificacao:
        'Faz um teste de usabilidade com pessoas reais e entrega o protótipo ao dev sem retrabalho.',
      erros: [
        'Entregar um protótipo que ninguém testou com usuário.',
        'Fazer o handoff sem os estados de erro e vazio.',
      ],
      certificados: [],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Pesquisa com usuários',
        'Evolução do design system',
        'UX writing',
        'Acessibilidade aplicada',
      ],
      exercicio:
        'Entregar um fluxo completo, com pesquisa registrada e componentes novos documentados.',
      verificacao:
        'Entrega um fluxo completo, com pesquisa registrada e componentes novos documentados.',
      erros: [
        'Fazer a pesquisa e não registrar.',
        'Escrever texto de interface que só o time entende.',
      ],
      certificados: [],
    },
    {
      nivelId: 'senior',
      domina: [
        'Discovery de produto',
        'Métricas de produto',
        'Decisão com dados (junto ao BI)',
        'Parceria com o front',
      ],
      exercicio:
        'Definir o problema, medir o resultado depois do lançamento e relatar o que mudou.',
      verificacao: 'Define o problema, mede o resultado depois do lançamento e relata o que mudou.',
      erros: ['Lançar sem definir como medir o resultado.', 'Decidir por gosto, sem dado.'],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Estratégia de produto e de design system',
        'Critério de qualidade',
        'Mentoria e priorização',
      ],
      exercicio:
        'Manter o design system em uso nos projetos e cobrar os critérios de qualidade na revisão.',
      verificacao:
        'Design system em uso nos projetos e critérios de qualidade cobrados na revisão.',
      erros: [
        'Deixar o design system sem cobrança na revisão.',
        'Ter padrão de qualidade só no papel.',
      ],
      certificados: [],
    },
  ],
}
