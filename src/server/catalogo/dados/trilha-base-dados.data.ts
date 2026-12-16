import type { Trilha } from '@/server/catalogo/catalogo.types'

export const SEGURANCA_DADOS =
  'Nenhum dado pessoal em notebook, planilha ou dashboard compartilhado; acesso por perfil; LGPD aplicada.'

export const trilhaBaseDados: Trilha = {
  id: 'base',
  nome: 'Base comum de dados',
  grupoId: 'dados',
  stack: 'SQL avançado, Python e Pandas, noções de modelagem',
  preRequisito: 'Básico',
  pontes: ['eng', 'bi', 'ciencia'],
  seguranca: SEGURANCA_DADOS,
  niveis: [
    {
      nivelId: 'estagiario',
      domina: ['SQL avançado', 'Python e Pandas', 'Noções de modelagem'],
      exercicio:
        'Responder perguntas de negócio com SQL e Pandas sobre um conjunto real da empresa.',
      verificacao: 'Responde perguntas de negócio e explica cada junção.',
      erros: [
        'Fazer uma junção que duplica linhas e infla o total.',
        'Carregar um arquivo gigante inteiro em memória com Pandas.',
      ],
      certificados: ['kaggle-py'],
    },
  ],
}
