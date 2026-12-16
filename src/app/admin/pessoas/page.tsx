import type { Metadata } from 'next'
import Link from 'next/link'

import { criarPessoaAcao } from '@/app/admin/acoes'
import { exigirPapel } from '@/server/auth/auth.controller'
import {
  listarPessoas,
  opcoesDeCadastro,
  type PessoaResumoDTO,
} from '@/server/usuarios/usuarios.controller'
import { FormularioComEstado } from '@/shared/components/molecules/FormularioComEstado'
import { CamposDaPessoa } from '@/shared/components/organisms/CamposDaPessoa'

export const metadata: Metadata = { title: 'Pessoas · Admin · FH Trilhas' }

const PAPEL = { colaborador: 'Colaborador', gestor: 'Gestor', admin: 'Admin' } as const

function TabelaDePessoas({ pessoas }: { pessoas: PessoaResumoDTO[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          <tr>
            <th className="p-3">Nome</th>
            <th className="p-3">Papel</th>
            <th className="p-3">Área</th>
            <th className="p-3">Cargo</th>
            <th className="p-3">Gestor</th>
          </tr>
        </thead>
        <tbody>
          {pessoas.map((pessoa) => (
            <tr
              key={pessoa.id}
              className={`border-b border-slate-100 ${pessoa.situacao === 'inativo' ? 'text-slate-400' : ''}`}
            >
              <td className="p-3">
                <Link
                  href={`/admin/pessoas/${pessoa.id}`}
                  className="font-medium text-blue-700 hover:underline"
                >
                  {pessoa.nome}
                </Link>
                <span className="block text-xs text-slate-500">
                  {pessoa.email}
                  {pessoa.situacao === 'inativo' && ' · inativa'}
                </span>
              </td>
              <td className="p-3">{PAPEL[pessoa.papel]}</td>
              <td className="p-3">{pessoa.area ?? '—'}</td>
              <td className="p-3">{pessoa.cargo ?? '—'}</td>
              <td className="p-3">{pessoa.gestor ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {pessoas.length === 0 && <p className="p-4 text-slate-600">Ninguém por aqui ainda.</p>}
    </div>
  )
}

export default async function PessoasPage() {
  const ator = await exigirPapel(['admin', 'gestor'])
  const pessoas = await listarPessoas(ator)
  const opcoes = ator.papel === 'admin' ? await opcoesDeCadastro() : null

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">{ator.papel === 'admin' ? 'Pessoas' : 'Meu time'}</h1>
      <TabelaDePessoas pessoas={pessoas} />
      {opcoes && (
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-bold">Cadastrar pessoa</h2>
          <p className="text-sm text-slate-600">
            A conta nasce com uma senha temporária, mostrada uma única vez. A pessoa troca no
            primeiro acesso.
          </p>
          <FormularioComEstado acao={criarPessoaAcao} rotuloDoBotao="Cadastrar">
            <CamposDaPessoa opcoes={opcoes} comEmail />
          </FormularioComEstado>
        </section>
      )}
    </div>
  )
}
