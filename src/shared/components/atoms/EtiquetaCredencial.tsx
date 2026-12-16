import type { TipoCredencial } from '@/server/catalogo/catalogo.types'

const rotulos: Record<TipoCredencial, { texto: string; classes: string }> = {
  certificado: { texto: 'Certificado', classes: 'border-emerald-600 text-emerald-700' },
  selo: { texto: 'Selo', classes: 'border-blue-600 text-blue-700' },
  curso: { texto: 'Só curso', classes: 'border-amber-600 text-amber-700' },
  declaracao: { texto: 'Declaração', classes: 'border-amber-600 text-amber-700' },
}

export function EtiquetaCredencial({ tipo }: { tipo: TipoCredencial }) {
  const rotulo = rotulos[tipo]
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide ${rotulo.classes}`}
    >
      {rotulo.texto}
    </span>
  )
}
