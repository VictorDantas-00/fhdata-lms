import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaInfra: Trilha = {
  id: 'infra',
  nome: 'Infra / DevOps',
  grupoId: 'ops',
  stack: 'VPS, K3s, Ansible, Docker, GitHub Actions',
  preRequisito: 'Básico',
  pontes: [],
  seguranca:
    'Segredos no gerenciador e fora da imagem; acesso mínimo; backup restaurável; nada exposto à internet sem necessidade.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['Terminal', 'Linux básico', 'SSH com chave', 'Docker', 'Ler logs'],
      exercicio: 'Subir e derrubar o ambiente de um projeto e explicar cada serviço.',
      verificacao: 'Sobe e derruba o ambiente de um projeto e explica cada serviço.',
      erros: [
        'Subir um contêiner com a porta ocupada e não ler o log.',
        'Achar que funciona na minha máquina basta.',
        'Validar um playbook apontando para a própria máquina: na v2.1 ele tentou renomear o MacBook de quem testava.',
      ],
      certificados: ['aws-essentials'],
    },
    {
      nivelId: 'junior',
      domina: [
        'Docker Compose',
        'Pipeline de CI/CD no GitHub Actions',
        'Variáveis e segredos',
        'Acesso a servidores (VPS) por chave SSH',
        'Ler e validar o playbook Ansible do projeto',
      ],
      exercicio:
        'Manter um pipeline que roda os testes e faz deploy em hml, e validar uma mudança do playbook com scripts/validar.sh.',
      verificacao: 'Mantém um pipeline que roda testes e faz deploy em hml.',
      erros: [
        'Deixar segredo dentro da imagem Docker.',
        'Montar um pipeline que faz deploy sem rodar teste.',
        'Publicar só em :latest e usar rollout restart achando que troca a versão.',
        'Renomear o VPS no painel depois de provisionado: o k3s registra um nó novo e o banco sai do ar.',
      ],
      certificados: ['gcp-conclusao', 'lf-k8s', 'sec-fortinet'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'K3s: operar um cluster de nó único',
        'Provisionar um servidor do zero com Ansible',
        'Deploys em produção com rollback por tag',
        'Monitoramento e alertas no hub',
        'Backup externo e restauração ensaiada',
      ],
      exercicio:
        'Fazer um deploy em produção com plano de rollback e provar que o monitoramento avisa.',
      verificacao:
        'Faz um deploy em produção com plano de rollback e prova que o monitoramento avisa.',
      erros: [
        'Fazer deploy em produção sem plano de rollback.',
        'Ter um alerta que nunca foi testado.',
        'Ter a métrica no Grafana e nenhuma regra de alerta.',
        'Subir pod sem requests e limits: ele vira BestEffort e é o primeiro a ser despejado.',
        'Rodar o backup com restartPolicy OnFailure: o pod some com a evidência da falha.',
      ],
      certificados: [],
    },
    {
      nivelId: 'senior',
      domina: [
        'Arquitetura de infraestrutura',
        'Custo',
        'Resposta a incidentes',
        'Hardening do servidor',
        'Segurança de rede e de acessos',
      ],
      exercicio: 'Conduzir um incidente e entregar a análise por escrito.',
      verificacao: 'Conduz um incidente e entrega a análise por escrito.',
      erros: [
        'Ter backup que nunca foi restaurado.',
        'Dar acesso amplo demais para resolver rápido.',
        'Achar que três proteções no mesmo disco são três: só o backup externo cobre a perda do servidor.',
        'Editar o sshd_config e não conferir com sshd -T.',
        'Deixar o Suricata ativo sem arquivo de regras.',
      ],
      certificados: [],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Padrão de ambientes',
        'Política de acessos e de segredos',
        'Plano de continuidade',
        'Custo dos servidores e do backup',
      ],
      exercicio: 'Publicar as políticas e fazer um teste de restauração.',
      verificacao: 'Políticas em vigor e teste de restauração feito.',
      erros: [
        'Ter política de acesso só no papel.',
        'Deixar o custo dos servidores sem dono.',
        'Deixar um dist-upgrade rodar como efeito colateral de reaplicar a configuração.',
      ],
      certificados: [],
    },
  ],
}
