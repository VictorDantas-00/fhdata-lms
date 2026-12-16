import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaMobile: Trilha = {
  id: 'mobile',
  nome: 'Mobile (Flutter)',
  grupoId: 'dev',
  stack: 'Flutter e Dart, com Riverpod',
  preRequisito: 'Básico',
  pontes: [],
  seguranca:
    'Nenhum segredo dentro do app; token em armazenamento seguro; app funciona com permissões negadas.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['Dart básico', 'Widgets simples', 'Layout', 'Rodar no emulador e no aparelho'],
      exercicio:
        'Construir uma tela de lista que consome uma API de teste e explicar a árvore de widgets.',
      verificacao:
        'Constrói uma tela de lista que consome uma API de teste e explica a árvore de widgets.',
      erros: [
        'Aninhar widgets sem entender a árvore e reconstruir a tela inteira a cada tecla.',
        'Testar só no emulador.',
      ],
      certificados: ['gdev-flutter'],
    },
    {
      nivelId: 'junior',
      domina: [
        'Estado local',
        'Navegação',
        'Consumo de API e JSON',
        'Formulários',
        'Tratamento de erro',
      ],
      exercicio:
        'Entregar um fluxo de duas telas com carregando, erro e vazio, e um teste de widget.',
      verificacao:
        'Entrega um fluxo de duas telas com estados de carregando, erro e vazio, com teste de widget.',
      erros: [
        'Esquecer os estados de carregando, erro e vazio.',
        'Chamar a API sem tratar a falta de rede.',
      ],
      certificados: ['gskills-flutter'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'Riverpod',
        'Arquitetura em camadas',
        'Armazenamento local',
        'Autenticação',
        'Offline com sincronização',
      ],
      exercicio: 'Entregar uma feature de ponta a ponta, incluindo o cenário sem rede.',
      verificacao: 'Entrega uma feature de ponta a ponta, incluindo o cenário sem rede.',
      erros: [
        'Guardar o token em armazenamento comum.',
        'Usar um gerenciador de estado diferente do padrão da empresa.',
      ],
      certificados: [],
    },
    {
      nivelId: 'senior',
      domina: [
        'Desempenho',
        'Segurança no app',
        'Recursos nativos',
        'CI/CD',
        'Publicação nas lojas',
      ],
      exercicio: 'Publicar uma versão nas lojas e documentar as decisões de arquitetura.',
      verificacao: 'Publica uma versão nas lojas e documenta as decisões de arquitetura.',
      erros: [
        'Colocar a chave de uma API dentro do app, que é distribuído ao usuário.',
        'Publicar sem plano de rollback da versão.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Padrões e arquitetura do app',
        'Estratégia de versões e atualização',
        'Nativo ou Flutter',
      ],
      exercicio: 'Documentar o padrão do app e o plano de release e de rollback.',
      verificacao:
        'Padrões documentados e cobrados em revisão de PR, com plano de release e de rollback.',
      erros: [
        'Escolher entre nativo e Flutter sem critério escrito.',
        'Atualizar a versão do Flutter sem estratégia.',
      ],
      certificados: [],
    },
  ],
}
