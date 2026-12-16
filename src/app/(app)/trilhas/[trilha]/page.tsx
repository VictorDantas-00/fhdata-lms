import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { buscarTrilha, listarIdsDeTrilhas } from '@/server/catalogo/catalogo.controller'
import { BlocoNivel } from '@/shared/components/organisms/BlocoNivel'
import { FichaDaTrilha } from '@/shared/components/organisms/FichaDaTrilha'
import { estiloDaArea } from '@/shared/lib/cores-da-area'

interface PaginaTrilhaProps {
  params: Promise<{ trilha: string }>
}

// Só as trilhas do catálogo existem: qualquer outro segmento vira 404 sem renderizar.
export const dynamicParams = false

export async function generateStaticParams(): Promise<{ trilha: string }[]> {
  const ids = await listarIdsDeTrilhas()
  return ids.map((trilha) => ({ trilha }))
}

export async function generateMetadata({ params }: PaginaTrilhaProps): Promise<Metadata> {
  const trilha = await buscarTrilha((await params).trilha)
  return { title: trilha ? `${trilha.nome} · FH Trilhas` : 'Trilha não encontrada' }
}

export default async function PaginaTrilha({ params }: PaginaTrilhaProps) {
  const trilha = await buscarTrilha((await params).trilha)
  if (!trilha) notFound()
  const estilo = estiloDaArea(trilha.area.cor)
  return (
    <>
      <Link href="/" className="text-sm text-slate-500 hover:underline">
        ← Áreas e trilhas
      </Link>
      <p className={`mt-4 font-mono text-xs uppercase tracking-wide ${estilo.texto}`}>
        {trilha.area.nome}
      </p>
      <h1 className="text-3xl font-bold">{trilha.nome}</h1>
      <FichaDaTrilha trilha={trilha} />
      <div className="mt-8 space-y-6">
        {trilha.niveis.map((nivel, indice) => (
          <BlocoNivel key={nivel.id} nivel={nivel} ordem={indice + 1} cor={trilha.area.cor} />
        ))}
      </div>
      <p className="mt-8 text-sm text-slate-500">{trilha.regraDePromocao}</p>
    </>
  )
}
