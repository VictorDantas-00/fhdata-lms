import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaFront: Trilha = {
  id: 'front',
  nome: 'Front-end',
  grupoId: 'dev',
  stack: 'TypeScript, React, Next.js, Tailwind',
  preRequisito: 'Básico',
  pontes: ['back', 'infra'],
  seguranca:
    'Nenhum segredo em NEXT_PUBLIC_ nem no código que vai ao navegador; dado sensível fora de componente de cliente; toda entrada validada.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['HTML e CSS', 'JavaScript básico', 'Componentes React simples', 'Tailwind'],
      exercicio:
        'Montar uma tela a partir de um layout, separando o que é estado e o que é propriedade.',
      verificacao:
        'Monta uma tela a partir de um layout e explica o que é estado e o que é propriedade.',
      erros: [
        'Pôr a chave de uma API em variável NEXT_PUBLIC_ achando que ela fica só no servidor.',
        'Copiar o valor de uma propriedade para um estado e deixar os dois divergirem.',
      ],
      certificados: ['fcc-rwd', 'fcc-js', 'hr-js-basic', 'hr-react-basic'],
    },
    {
      nivelId: 'junior',
      domina: [
        'TypeScript',
        'Hooks',
        'Formulários e validação',
        'Consumo de API',
        'Rotas do Next.js',
      ],
      exercicio: 'Fazer uma tela que lista dados reais, com carregando, erro e vazio.',
      verificacao:
        'Entrega uma tela com dados reais, estados de erro e carregamento, sem segredo exposto.',
      erros: [
        'Chamar a API no cliente sem tratar erro nem carregamento.',
        'Validar a entrada só no navegador.',
      ],
      certificados: ['fcc-front', 'sec-ssdf'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Server components e server actions',
        'Autenticação no front',
        'Desempenho',
        'Acessibilidade',
        'Testes',
      ],
      exercicio:
        'Entregar uma feature de ponta a ponta e escrever por que cada trecho roda no servidor ou no cliente.',
      verificacao:
        'Entrega uma feature de ponta a ponta e justifica o que roda no servidor e no cliente.',
      erros: [
        'Marcar tudo como componente de cliente e levar dado sensível ao navegador.',
        'Criar uma server action sem validação nem checagem de permissão.',
      ],
      certificados: ['hr-js-inter', 'an-code'],
    },
    {
      nivelId: 'senior',
      domina: [
        'Arquitetura do front',
        'Design system',
        'Estratégia de renderização',
        'Métricas de desempenho',
      ],
      exercicio:
        'Propor e documentar um padrão de componentes e acompanhar a adoção em um projeto.',
      verificacao: 'Define um padrão de componentes adotado por outros e documentado.',
      erros: [
        'Criar um componente novo em vez de evoluir o do design system.',
        'Otimizar desempenho sem medir antes.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Padrões e revisão de arquitetura',
        'Critério de bibliotecas',
        'Integração com Design e Back',
      ],
      exercicio:
        'Registrar uma decisão de stack com o motivo e cobrar o padrão numa revisão de PR.',
      verificacao: 'Padrões em vigor e cobrados em revisão de PR; decisões de stack registradas.',
      erros: [
        'Escolher biblioteca por moda e sem registrar o motivo.',
        'Definir um padrão que ninguém cobra em revisão.',
      ],
      certificados: [],
    },
  ],
}
