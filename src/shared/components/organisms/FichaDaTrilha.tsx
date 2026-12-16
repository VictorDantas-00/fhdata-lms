import Link from 'next/link'
import type { ReactNode } from 'react'

import type { TrilhaDetalheDTO } from '@/server/catalogo/catalogo.controller'
import { estiloDaArea } from '@/shared/lib/cores-da-area'

function Campo({
  titulo,
  classes,
  children,
}: {
  titulo: string
  classes: string
  children: ReactNode
}) {
  return (
    <div className={`rounded-lg border p-3 ${classes}`}>
      <dt className="font-semibold">{titulo}</dt>
      <dd className="flex flex-wrap gap-2 text-slate-700">{children}</dd>
    </div>
  )
}

export function FichaDaTrilha({ trilha }: { trilha: TrilhaDetalheDTO }) {
  const estilo = estiloDaArea(trilha.area.cor)
  const classes = `${estilo.borda} ${estilo.fundo}`
  return (
    <>
      <dl className="mt-4 grid gap-3 text-sm md:grid-cols-3">
        <Campo titulo="Stack" classes={classes}>
          {trilha.stack}
        </Campo>
        <Campo titulo="Pré-requisito" classes={classes}>
          {trilha.preRequisito}
        </Campo>
        <Campo titulo="Conversa com" classes={classes}>
          {trilha.pontes.length === 0 && (
            <span className="text-slate-500">Trilha independente</span>
          )}
          {trilha.pontes.map((ponte) => (
            <Link
              key={ponte.id}
              href={`/trilhas/${ponte.id}`}
              className="text-blue-700 hover:underline"
            >
              {ponte.nome}
            </Link>
          ))}
        </Campo>
      </dl>
      <p className="mt-4 rounded-lg border-2 border-dashed border-orange-400 bg-orange-50 p-3 text-sm">
        <strong>Segurança nesta trilha:</strong> {trilha.seguranca}
      </p>
    </>
  )
}
