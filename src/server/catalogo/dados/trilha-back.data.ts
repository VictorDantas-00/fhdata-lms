import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaBack: Trilha = {
  id: 'back',
  nome: 'Back-end',
  grupoId: 'dev',
  stack: 'Node.js, Python (Django, FastAPI, Flask), PostgreSQL',
  preRequisito: 'Básico',
  pontes: ['eng', 'ia', 'infra'],
  seguranca:
    'Rota nova protegida e testada com dois perfis; consultas parametrizadas; CORS restrito; migration testada em hml.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['Lógica', 'HTTP e JSON', 'Uma linguagem (Node.js ou Python)', 'SQL básico'],
      exercicio: 'Criar um endpoint simples que consulta o banco com SQL.',
      verificacao: 'Cria um endpoint simples e consulta o banco com SQL.',
      erros: [
        'Montar SQL concatenando texto e abrir espaço para SQL injection.',
        'Não distinguir erro 4xx de erro 5xx na resposta.',
      ],
      certificados: ['hr-python-basic', 'hr-node-basic'],
    },
    {
      nivelId: 'junior',
      domina: [
        'Framework (Express ou FastAPI)',
        'Modelagem de tabelas',
        'Migrations',
        'Validação de entrada',
        'Autenticação básica',
      ],
      exercicio: 'Entregar uma API com rota protegida, validação e migration testada em hml.',
      verificacao: 'Entrega uma API com rota protegida, validação e migration testada em hml.',
      erros: [
        'Rodar migration direto em produção sem testar em hml.',
        'Criar uma rota nova sem proteção.',
      ],
      certificados: ['fcc-back', 'sec-ssdf'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Permissões por perfil',
        'Filas e workers',
        'Integrações e webhooks',
        'Testes',
        'Desempenho de consultas',
      ],
      exercicio: 'Fazer uma integração completa e simular a falha dela.',
      verificacao: 'Entrega uma integração completa e explica o que acontece quando ela falha.',
      erros: [
        'Processar o mesmo webhook duas vezes por não ter idempotência.',
        'Escrever uma consulta sem índice que trava com volume real.',
      ],
      certificados: ['hr-sql-inter', 'hr-node-inter', 'hr-rest-inter', 'an-code'],
    },
    {
      nivelId: 'senior',
      domina: [
        'Arquitetura do back',
        'Multi-tenant',
        'Observabilidade',
        'Estratégia de dados e de migração',
      ],
      exercicio:
        'Resolver um problema ambíguo e escrever a decisão com o custo de cada alternativa.',
      verificacao: 'Resolve um problema ambíguo com decisão documentada e custo explícito.',
      erros: [
        'Deixar um cliente ver dado de outro cliente por isolamento mal feito.',
        'Decidir arquitetura sem registrar o custo.',
      ],
      certificados: ['hr-sql-adv', 'gcp-dev'],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Padrões de API, segurança e dados',
        'Quando dividir um serviço',
        'Gestão de dívida técnica',
      ],
      exercicio: 'Priorizar a dívida técnica junto com os projetos e publicar o padrão de API.',
      verificacao: 'Padrões adotados e dívida técnica priorizada com os projetos.',
      erros: [
        'Dividir um serviço cedo demais.',
        'Deixar a dívida técnica fora da prioridade dos projetos.',
      ],
      certificados: [],
    },
  ],
}
