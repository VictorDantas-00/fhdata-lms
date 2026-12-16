import type { Trilha } from '@/server/catalogo/catalogo.types'

export const trilhaIa: Trilha = {
  id: 'ia',
  nome: 'IA agents',
  grupoId: 'dados',
  stack: 'APIs de LLM, LangChain e LangGraph, MCP, RAG, text-to-SQL',
  preRequisito: 'Base comum e noções de back-end',
  pontes: [],
  seguranca:
    'Acesso mínimo do agente (somente leitura quando basta); dado pessoal fora do prompt; defesa contra prompt injection; custo por chamada limitado.',
  niveis: [
    {
      nivelId: 'estagiario',
      domina: [
        'Python',
        'Chamar uma API de LLM',
        'Escrever um prompt claro',
        'Ler o que um agente faz',
      ],
      exercicio: 'Chamar um LLM por API e explicar o que entra e o que sai.',
      verificacao: 'Chama um LLM por API e explica o que entra e o que sai.',
      erros: ['Mandar dado pessoal no prompt.', 'Tratar a resposta do modelo como verdade.'],
      certificados: [],
    },
    {
      nivelId: 'junior',
      domina: [
        'Prompts estruturados',
        'Ferramentas (tool use)',
        'Embeddings',
        'Text-to-SQL com limites',
      ],
      exercicio: 'Entregar um agente simples que consulta o banco em modo somente leitura.',
      verificacao: 'Entrega um agente simples que consulta o banco em modo somente leitura.',
      erros: [
        'Dar ao agente acesso de escrita quando bastava leitura.',
        'Rodar text-to-SQL sem limite de linhas ou de tempo.',
      ],
      certificados: ['hf-agents'],
    },
    {
      nivelId: 'pleno',
      domina: [
        'RAG com busca vetorial (pgvector)',
        'LangChain ou LangGraph',
        'MCP',
        'Tratamento de erro',
        'Custo por chamada',
      ],
      exercicio: 'Entregar um agente com RAG, controle de custo e registro das chamadas.',
      verificacao: 'Entrega um agente com RAG, controle de custo e registro das chamadas.',
      erros: [
        'Deixar o custo por chamada sem limite.',
        'Usar RAG sem conferir se o trecho recuperado responde à pergunta.',
      ],
      certificados: ['an-mcp', 'an-skills'],
    },
    {
      nivelId: 'senior',
      domina: [
        'Avaliação (evals) e guardrails',
        'Prompt injection',
        'Permissões mínimas do agente',
        'Dado pessoal e LGPD',
      ],
      exercicio:
        'Medir a qualidade do agente com um conjunto de evals e provar que ele não acessa o que não deve.',
      verificacao:
        'Mede a qualidade do agente com um conjunto de evals e prova que ele não acessa o que não deve.',
      erros: [
        'Melhorar o prompt sem evals e não perceber que piorou outra coisa.',
        'Aceitar instruções escondidas num documento de entrada (prompt injection).',
      ],
      certificados: ['an-mcp-adv'],
    },
    {
      nivelId: 'techlead',
      domina: [
        'Padrão de agentes da empresa',
        'Agente, regra simples ou modelo clássico',
        'Governança e custo',
      ],
      exercicio: 'Documentar o padrão e aplicá-lo em mais de um projeto.',
      verificacao: 'Padrão documentado e aplicado em mais de um projeto.',
      erros: [
        'Ter um padrão de agente diferente em cada projeto.',
        'Usar agente quando uma regra simples bastava.',
      ],
      certificados: [],
    },
  ],
}
