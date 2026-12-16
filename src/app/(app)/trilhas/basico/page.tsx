import type { Metadata } from 'next'
import Link from 'next/link'

import type { BasicoDTO } from '@/server/catalogo/catalogo.controller'
import { buscarBasico } from '@/server/catalogo/catalogo.controller'
import { CartaoCertificado } from '@/shared/components/molecules/CartaoCertificado'

export const metadata: Metadata = { title: 'Básico · FH Trilhas' }

function SemanaDeTrilha({ dias }: { dias: BasicoDTO['dias'] }) {
  return (
    <ol className="mt-3 space-y-2">
      {dias.map((dia) => (
        <li key={dia.dia} className="rounded-lg border border-slate-200 bg-white p-3">
          <span className="font-mono text-xs uppercase text-amber-700">{dia.dia}</span>
          <p className="font-semibold">{dia.tema}</p>
          <p className="text-sm text-slate-600">Sai sabendo: {dia.resultado}</p>
        </li>
      ))}
    </ol>
  )
}

function TrintaDias({ semanas }: { semanas: BasicoDTO['semanas'] }) {
  return (
    <div className="mt-3 grid gap-4 md:grid-cols-2">
      {semanas.map((semana) => (
        <article
          key={semana.semana}
          className="rounded-xl border-l-8 border-amber-400 bg-white p-4 shadow-sm"
        >
          <h3 className="font-bold">{semana.semana}</h3>
          <p className="mt-1 text-sm">
            <strong>Objetivo:</strong> {semana.objetivo}
          </p>
          <p className="mt-1 text-sm text-slate-700">
            <strong>O mentor pede:</strong> {semana.pede}
          </p>
          <p className="mt-1 text-sm text-slate-700">
            <strong>Ensina:</strong> {semana.ensina}
          </p>
          <h4 className="mt-3 text-sm font-semibold">Verificação da semana</h4>
          <ul className="list-disc pl-5 text-sm text-slate-700">
            {semana.verificacoes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

export default async function PaginaBasico() {
  const basico = await buscarBasico()
  return (
    <>
      <Link href="/" className="text-sm text-slate-500 hover:underline">
        ← Áreas e trilhas
      </Link>
      <h1 className="mt-4 text-3xl font-bold">{basico.nome}</h1>
      <p className="mt-2 max-w-3xl text-slate-600">{basico.resumo}</p>
      <h2 className="mt-8 text-xl font-bold">Semana de trilha</h2>
      <SemanaDeTrilha dias={basico.dias} />
      <h2 className="mt-8 text-xl font-bold">30 dias de projeto real</h2>
      <TrintaDias semanas={basico.semanas} />
      <h2 className="mt-8 text-xl font-bold">Para sair do básico</h2>
      <ul className="mt-2 list-disc pl-5 text-slate-700">
        {basico.saida.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h2 className="mt-8 text-xl font-bold">Cursos e certificados do básico</h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {basico.certificados.map((certificado) => (
          <CartaoCertificado key={certificado.id} certificado={certificado} />
        ))}
      </div>
    </>
  )
}
