import type { Metadata } from 'next'
import Link from 'next/link'

import { exigirPapel } from '@/server/auth/auth.controller'
import { listarPendentes } from '@/server/progresso/progresso.controller'
import { listarPessoas } from '@/server/usuarios/usuarios.controller'

export const metadata: Metadata = { title: 'Painel · Admin · FH Trilhas' }

export default async function PainelAdminPage() {
  const ator = await exigirPapel(['admin', 'gestor'])
  const [pessoas, pendentes] = await Promise.all([listarPessoas(ator), listarPendentes(ator)])
  const ativas = pessoas.filter((pessoa) => pessoa.situacao === 'ativo').length
  const indicadores = [
    { rotulo: 'Pessoas ativas', valor: ativas, href: '/admin/pessoas' },
    { rotulo: 'Aguardando avaliação', valor: pendentes.length, href: '/admin/avaliacoes' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">
        {pendentes.length > 0
          ? `${pendentes.length} entrega(s) esperando a sua avaliação`
          : 'Nenhuma entrega esperando avaliação'}
      </h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {indicadores.map((indicador) => (
          <li key={indicador.rotulo}>
            <Link
              href={indicador.href}
              className="block rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-400"
            >
              <span className="block text-4xl font-bold">{indicador.valor}</span>
              <span className="text-slate-600">{indicador.rotulo}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
