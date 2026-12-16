import type { AreaDTO } from '@/server/catalogo/catalogo.controller'
import { CartaoTrilha } from '@/shared/components/molecules/CartaoTrilha'
import { estiloDaArea } from '@/shared/lib/cores-da-area'

export function SecaoArea({ area }: { area: AreaDTO }) {
  const estilo = estiloDaArea(area.cor)
  return (
    <section aria-labelledby={`area-${area.id}`} className="mt-10">
      <h2
        id={`area-${area.id}`}
        className={`flex items-center gap-2 text-xl font-bold ${estilo.texto}`}
      >
        <span aria-hidden className={`h-3 w-3 rounded-sm ${estilo.faixa}`} />
        {area.nome}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {area.trilhas.map((trilha) => (
          <CartaoTrilha key={trilha.id} trilha={trilha} cor={area.cor} />
        ))}
      </div>
    </section>
  )
}
