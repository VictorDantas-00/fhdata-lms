export type TipoCredencial = 'certificado' | 'selo' | 'curso' | 'declaracao'

export interface LinkExterno {
  titulo: string
  url: string
}

export interface Certificado {
  nome: string
  emissor: string
  tipo: TipoCredencial
  url: string
  nota: string
  links?: LinkExterno[]
}

export interface Nivel {
  id: string
  nome: string
  autonomia: string
  escopo: string
  cobra: string
  criterioPromocao: string | null
}

export interface NivelDaTrilha {
  nivelId: string
  domina: string[]
  exercicio: string
  verificacao: string
  erros: string[]
  certificados: string[]
}

export interface Trilha {
  id: string
  nome: string
  grupoId: string
  stack: string
  preRequisito: string
  pontes: string[]
  seguranca: string
  niveis: NivelDaTrilha[]
}

export type CorDaArea = 'dev' | 'ops' | 'dados' | 'design' | 'gestao'

export interface Area {
  id: string
  nome: string
  cor: CorDaArea
  trilhaIds: string[]
}

export interface DiaDoBasico {
  dia: string
  tema: string
  resultado: string
}

export interface SemanaDoBasico {
  semana: string
  objetivo: string
  pede: string
  ensina: string
  verificacoes: string[]
}

export interface Basico {
  nome: string
  resumo: string
  certificados: string[]
  dias: DiaDoBasico[]
  semanas: SemanaDoBasico[]
  saida: string[]
}
