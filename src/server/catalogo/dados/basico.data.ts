import type { Basico } from '@/server/catalogo/catalogo.types'

export const basico: Basico = {
  nome: 'Básico',
  resumo:
    'Todo mundo começa aqui: uma semana de trilha e 30 dias de projeto real com um mentor. O gerente faz a mesma semana em formato de glossário e, nos 30 dias, só observa um projeto.',
  certificados: ['hr-ps-basic', 'ev-lgpd', 'sec-cisco', 'an-fluency'],
  dias: [
    {
      dia: 'Dia 0',
      tema: 'Teste de nivelamento',
      resultado:
        'Mede o que a pessoa já domina. Quem já sabe Git, lógica ou SQL pula esses módulos.',
    },
    {
      dia: 'Dia 1',
      tema: 'Como a empresa funciona: projetos, metodologia ágil, gestão de tarefas, documentação e padrão de commits',
      resultado: 'Quem faz o quê, como se pede e se entrega trabalho.',
    },
    {
      dia: 'Dia 2',
      tema: 'Fluxo de trabalho: terminal básico, Git e GitHub, pull request, code review e o fluxo com Claude Code',
      resultado: 'Abrir e revisar um PR no padrão FH, com branch, commits e Definition of Done.',
    },
    {
      dia: 'Dia 3',
      tema: 'Modelos mentais da web: HTTP, APIs e JSON, cliente × servidor, server actions, build × runtime, local, hml e prod',
      resultado: 'Dizer onde cada trecho de código roda e o que viaja pela rede.',
    },
    {
      dia: 'Dia 4',
      tema: 'O que derruba produção: segredos e variáveis de ambiente (NEXT_PUBLIC_), Docker básico, segurança básica e LGPD',
      resultado: 'Subir um ambiente em Docker e não expor segredo nem dado pessoal.',
    },
    {
      dia: 'Dia 5',
      tema: 'Fundamentos e prova prática: lógica, listas e dicionários, noção de desempenho, SQL básico',
      resultado: 'Resolver um problema pequeno e consultar um banco.',
    },
  ],
  semanas: [
    {
      semana: 'Semana 1: ambiente e fluxo',
      objetivo: 'Abrir o primeiro PR no padrão FH.',
      pede: 'Configurar a máquina (terminal, Git, acessos e Claude Code), ler o README e a wiki do projeto, pegar uma tarefa pequena e levá-la do /iniciar-feature até o PR.',
      ensina:
        'Git, terminal, o padrão FH de branch, commit e PR, o fluxo com Claude Code, como ler o board, o que é code review.',
      verificacoes: [
        'O projeto roda na máquina da pessoa',
        'Primeiro PR aberto, com branch, commits e descrição no padrão FH',
        'Passou pelo /quality-check antes de abrir o PR e explica cada linha que o Claude Code gerou',
        'Explica o que é branch, commit e PR sem consultar',
        'Acha a própria tarefa no board e mantém o status atualizado',
      ],
    },
    {
      semana: 'Semana 2: rodar e entender',
      objetivo: 'Rodar o projeto com Docker e explicar a arquitetura em voz alta.',
      pede: 'Subir o ambiente, desenhar o caminho de uma requisição (cliente, servidor, banco) e entregar uma feature pequena.',
      ensina:
        'Docker, variáveis de ambiente, HTTP, APIs e JSON, cliente × servidor, server actions.',
      verificacoes: [
        'Sobe o projeto do zero com Docker e sabe derrubá-lo',
        'Desenha o caminho de uma requisição, do cliente ao banco',
        'Diz quais variáveis de ambiente são públicas e quais são secretas',
        'Entregou uma feature pequena em PR',
      ],
    },
    {
      semana: 'Semana 3: ambientes e segurança',
      objetivo: 'Levar a feature a hml sem vazar segredo.',
      pede: 'Revisar o próprio PR com o checklist de segurança, fazer o deploy em hml com o mentor, ler o log de um erro provocado.',
      ensina:
        'Local, hml e prod, segredos e NEXT_PUBLIC_, autenticação e permissões, migrations, LGPD.',
      verificacoes: [
        'Revisou o próprio PR com o checklist de segurança do seu ramo',
        'Fez deploy em hml com o mentor e explica a ordem dos passos',
        'Leu o log de um erro provocado de propósito e achou a causa',
        'Explica por que nada vai direto para produção',
      ],
    },
    {
      semana: 'Semana 4: autonomia e fechamento',
      objetivo: 'Entregar uma tarefa de ponta a ponta e revisar o PR de outra pessoa.',
      pede: 'Pegar a tarefa sozinho, fazer code review cruzado e apresentar onde usou o que aprendeu.',
      ensina:
        'Lógica, listas e dicionários e SQL básico dentro de tarefas reais; como pedir ajuda cedo.',
      verificacoes: [
        'Pegou uma tarefa sozinho e entregou de ponta a ponta',
        'Revisou o PR de um colega com comentários que explicam o porquê',
        'Pediu ajuda cedo em pelo menos uma situação',
        'Apresentou onde usou o que aprendeu',
      ],
    },
  ],
  saida: [
    'Passou nas quatro verificações semanais',
    'Tem ao menos um PR em produção, revisado por outra pessoa',
    'Nenhum segredo ou dado pessoal em PR ou em log',
    'Sabe explicar cada gatilho que apareceu no projeto',
    'Escolheu o ramo, com o mentor e com o tech lead',
    'Listou o que ainda não sabe e o que quer aprender nos próximos 90 dias',
  ],
}
