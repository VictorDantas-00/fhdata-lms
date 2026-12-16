import type { Area, Nivel } from '@/server/catalogo/catalogo.types'

export const niveisTecnicos: Nivel[] = [
  {
    id: 'estagiario',
    nome: 'Estagiário',
    autonomia: 'Faz com o mentor ao lado e segue a receita.',
    escopo: 'Tarefas pequenas e fechadas: ajuste, bug simples, documentação.',
    cobra: 'Prazo da própria tarefa; evolução nas verificações; pedir ajuda cedo.',
    criterioPromocao:
      'Verificações do ramo aprovadas, PRs aprovados sem retrabalho de padrão e explica de volta os gatilhos que viu.',
  },
  {
    id: 'junior',
    nome: 'Júnior',
    autonomia: 'Faz sozinho o que já viu e pede ajuda cedo.',
    escopo: 'Feature pequena dentro de um módulo, com revisão.',
    cobra:
      'Produzir sozinho o que já viu, com prazo próprio; falar com o cliente quando necessário.',
    criterioPromocao:
      'Feature de ponta a ponta sem acompanhamento, passa sozinho pelo checklist de segurança, orienta um estagiário em um gatilho e comprova 2 módulos fora do núcleo do ramo.',
  },
  {
    id: 'pleno',
    nome: 'Pleno',
    autonomia: 'Entrega feature completa sem acompanhamento e escolhe a solução dentro do padrão.',
    escopo:
      'Feature de ponta a ponta no seu ramo; orienta estagiário e júnior em tarefas complexas.',
    cobra:
      'Produzir e ensinar o júnior; passar sozinho pelo checklist de segurança; ser responsável técnico.',
    criterioPromocao:
      'Resolve um problema ambíguo com decisão e custos documentados, revisa arquitetura e mentora.',
  },
  {
    id: 'senior',
    nome: 'Sênior',
    autonomia: 'Resolve problema ambíguo e documenta as decisões e seus custos.',
    escopo:
      'Módulo ou sistema inteiro, inclusive entre ramos; mentora júnior e pleno e revisa arquitetura.',
    cobra:
      'Domar um projeto inteiro; responder por arquitetura, mentoria, incidentes e custo técnico.',
    criterioPromocao:
      'Padrões adotados pelo time, responde por risco e prazo com o cliente e forma mentores.',
  },
  {
    id: 'techlead',
    nome: 'Tech lead',
    autonomia: 'Define padrões, arquitetura e prioridade técnica do time.',
    escopo:
      'Portfólio de projetos, com risco, prazo e qualidade; forma os mentores e mantém o playbook.',
    cobra: 'Comunicar-se com a equipe e com o C-level; responder pelo conjunto técnico.',
    criterioPromocao: null,
  },
]

export const niveisGestao: Nivel[] = [
  {
    id: 'coordenador',
    nome: 'Coordenador',
    autonomia: 'Acompanha um projeto, com apoio de um gerente.',
    escopo: 'Um projeto, sem decidir sozinho prazo e escopo.',
    cobra: 'Básico em glossário e 30 dias de observação aprovados.',
    criterioPromocao: 'Entregou um projeto no prazo e no escopo acordados.',
  },
  {
    id: 'gerente',
    nome: 'Gerente',
    autonomia:
      'Responde sozinho pelos seus projetos: prazo, escopo e prioridade, e fala com o cliente.',
    escopo: 'Vários projetos próprios, com o tech lead decidindo o técnico.',
    cobra: 'Entregou um projeto no prazo e no escopo acordados.',
    criterioPromocao: 'Priorizou entre projetos e conduziu um incidente.',
  },
  {
    id: 'gerentesenior',
    nome: 'Gerente sênior',
    autonomia: 'Vários projetos ao mesmo tempo, risco do conjunto e orientação dos coordenadores.',
    escopo: 'Portfólio; fala com o C-level sobre prazo e escopo.',
    cobra: 'Priorizou entre projetos e conduziu um incidente.',
    criterioPromocao: null,
  },
]

export const areas: Area[] = [
  { id: 'dev', nome: 'Dev', cor: 'dev', trilhaIds: ['front', 'back', 'mobile'] },
  { id: 'ops', nome: 'DevOps e QA', cor: 'ops', trilhaIds: ['infra', 'qa'] },
  { id: 'dados', nome: 'Dados', cor: 'dados', trilhaIds: ['base', 'eng', 'bi', 'ciencia', 'ia'] },
  { id: 'design', nome: 'Design', cor: 'design', trilhaIds: ['design'] },
  { id: 'gestao', nome: 'Gestão', cor: 'gestao', trilhaIds: ['gestao'] },
]

export const regraDePromocao =
  'A promoção é aprovada pela gerência. O certificado ajuda como evidência, mas o que decide é a verificação do nível.'
