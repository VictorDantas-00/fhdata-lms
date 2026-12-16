import Link from 'next/link'

import type { TrilhaResumoDTO } from '@/server/catalogo/catalogo.controller'
import { type CorDaAreaVisual, estiloDaArea } from '@/shared/lib/cores-da-area'

function plural(quantidade: number, singular: string, varios: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : varios}`
}

interface CartaoTrilhaProps {
  trilha: TrilhaResumoDTO
  cor: CorDaAreaVisual
}

export function CartaoTrilha({ trilha, cor }: CartaoTrilhaProps) {
  const estilo = estiloDaArea(cor)
  return (
    <Link
      href={`/trilhas/${trilha.id}`}
      className={`block rounded-xl border-2 bg-white p-4 transition hover:shadow-md ${estilo.borda}`}
    >
      <h3 className={`text-lg font-bold ${estilo.texto}`}>{trilha.nome}</h3>
      <p className="mt-1 min-h-10 text-sm text-slate-600">{trilha.stack}</p>
      <dl className="mt-3 flex gap-4 text-xs text-slate-500">
        <div>
          <dt className="sr-only">Níveis</dt>
          <dd>{plural(trilha.quantidadeNiveis, 'nível', 'níveis')}</dd>
        </div>
        <div>
          <dt className="sr-only">Cursos e certificados</dt>
          <dd>{plural(trilha.quantidadeCertificados, 'curso', 'cursos')} com link</dd>
        </div>
        <div>
          <dt className="sr-only">Pré-requisito</dt>
          <dd>Pré: {trilha.preRequisito}</dd>
        </div>
      </dl>
    </Link>
  )
}
