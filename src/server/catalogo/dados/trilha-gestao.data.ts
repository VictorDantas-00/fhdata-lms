import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaGestao: Trilha = {
  id: 'gestao',
  nome: 'Gerente de projetos',
  grupoId: 'gestao',
  stack:
    'Planejamento e estimativa, risco, comunicação com o cliente, incidentes e crises, priorização',
  preRequisito: 'Básico em glossário',
  pontes: [],
  seguranca:
    'Entende o que cada checklist de segurança protege e cobra a comunicação correta em caso de incidente com dado pessoal.',
  niveis: [
    {
      nivelId: 'coordenador',
      domina: [
        'Glossário técnico (17 termos)',
        'Planejamento e estimativa básica',
        'Acompanhar daily, board, PR e deploy em hml',
        'Registrar riscos',
      ],
      exercicio:
        'Fazer, junto com o tech lead, um plano de estimativa e risco para o projeto observado.',
      verificacao:
        'Glossário respondido por completo, projeto observado e um plano de estimativa e risco feito junto com o tech lead.',
      erros: [
        'Aceitar está quase pronto sem pedir evidência.',
        'Prometer prazo ao cliente sem falar com o técnico.',
      ],
      certificados: ['openlearn-pm', 'ibm-agile'],
    },
    {
      nivelId: 'gerente',
      domina: [
        'Prazo, escopo e prioridade',
        'Comunicação com o cliente',
        'Gestão de risco',
        'Estimativa com o time técnico',
      ],
      exercicio:
        'Entregar um projeto no prazo e no escopo acordados, com registro de cada mudança.',
      verificacao: 'Entregou um projeto no prazo e no escopo acordados.',
      erros: [
        'Mudar prazo e escopo sem registro.',
        'Tratar incidente como busca de culpado em vez de causa.',
      ],
      certificados: ['evg-gestao'],
    },
    {
      nivelId: 'gerentesenior',
      domina: [
        'Priorização entre projetos',
        'Risco do conjunto',
        'Gestão de incidentes e crises',
        'Orientação de coordenadores',
        'Conversa com o C-level sobre prazo e escopo',
      ],
      exercicio:
        'Priorizar entre projetos concorrentes e conduzir um incidente do aviso à análise.',
      verificacao: 'Priorizou entre projetos e conduziu um incidente.',
      erros: [
        'Priorizar pelo cliente que cobra mais alto.',
        'Subestimar o risco do conjunto de projetos.',
      ],
      certificados: [],
    },
  ],
}
