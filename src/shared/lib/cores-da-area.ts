export type CorDaAreaVisual = 'dev' | 'ops' | 'dados' | 'design' | 'gestao'

export interface EstiloDaArea {
  texto: string
  borda: string
  fundo: string
  faixa: string
}

// Classes escritas por extenso: o Tailwind só gera o que encontra literal no código.
const estilos: Record<CorDaAreaVisual, EstiloDaArea> = {
  dev: {
    texto: 'text-blue-700',
    borda: 'border-blue-300',
    fundo: 'bg-blue-50',
    faixa: 'bg-blue-600',
  },
  ops: {
    texto: 'text-orange-700',
    borda: 'border-orange-300',
    fundo: 'bg-orange-50',
    faixa: 'bg-orange-600',
  },
  dados: {
    texto: 'text-teal-700',
    borda: 'border-teal-300',
    fundo: 'bg-teal-50',
    faixa: 'bg-teal-600',
  },
  design: {
    texto: 'text-pink-700',
    borda: 'border-pink-300',
    fundo: 'bg-pink-50',
    faixa: 'bg-pink-600',
  },
  gestao: {
    texto: 'text-amber-700',
    borda: 'border-amber-300',
    fundo: 'bg-amber-50',
    faixa: 'bg-amber-600',
  },
}

export function estiloDaArea(cor: CorDaAreaVisual): EstiloDaArea {
  return estilos[cor]
}
