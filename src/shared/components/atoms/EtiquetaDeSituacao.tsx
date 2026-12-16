export type Situacao = 'pendente' | 'enviada' | 'aprovada' | 'recusada'

const ROTULO: Record<Situacao, string> = {
  pendente: 'Pendente',
  enviada: 'Em avaliação',
  aprovada: 'Aprovado',
  recusada: 'Recusado',
}

const ESTILO: Record<Situacao, string> = {
  pendente: 'bg-slate-100 text-slate-700',
  enviada: 'bg-amber-100 text-amber-900',
  aprovada: 'bg-emerald-100 text-emerald-900',
  recusada: 'bg-red-100 text-red-800',
}

export function EtiquetaDeSituacao({ situacao }: { situacao: Situacao }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTILO[situacao]}`}>
      {ROTULO[situacao]}
    </span>
  )
}
