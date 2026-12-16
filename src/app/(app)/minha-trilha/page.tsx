import type { Metadata } from 'next'

import { enviarCertificadoAcao, enviarEtapaAcao } from '@/app/(app)/minha-trilha/acoes'
import { exigirLogin } from '@/server/auth/auth.controller'
import { matriculasDaPessoa } from '@/server/matriculas/matriculas.controller'
import { progressoDoNivelAtual } from '@/server/progresso/progresso.controller'
import { PainelDoNivel } from '@/shared/components/organisms/PainelDoNivel'

export const metadata: Metadata = { title: 'Minha trilha · FH Trilhas' }

const SITUACAO = { ativa: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada' } as const

export default async function MinhaTrilhaPage() {
  const usuario = await exigirLogin()
  const matriculas = await matriculasDaPessoa(usuario.id)
  const emAndamento = matriculas.filter(
    (matricula) => matricula.situacao === 'ativa' && matricula.tipoTrilha === 'carreira',
  )
  const progressos = await Promise.all(
    emAndamento.map((matricula) => progressoDoNivelAtual(matricula.id)),
  )

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-bold">Minha trilha</h1>
      {matriculas.length === 0 && (
        <p className="text-slate-700">
          Você ainda não está matriculado em nenhuma trilha. Fale com o seu gestor ou com o admin.
        </p>
      )}
      {matriculas.map((matricula) => {
        const progresso = progressos.find((item) => item.matriculaId === matricula.id)
        return (
          <article
            key={matricula.id}
            className="flex flex-col gap-4 rounded-xl border border-slate-200 p-5"
          >
            <header className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold">{matricula.trilha}</h2>
              <span className="text-sm text-slate-600">{SITUACAO[matricula.situacao]}</span>
            </header>
            {progresso && (
              <PainelDoNivel
                progresso={progresso}
                acoes={{ enviarEtapa: enviarEtapaAcao, enviarCertificado: enviarCertificadoAcao }}
              />
            )}
            {matricula.tipoTrilha === 'basico' && matricula.situacao === 'ativa' && (
              <p className="text-sm text-slate-600">
                O Básico é concluído pelo seu gestor ou pelo admin ao fim dos 30 dias.
              </p>
            )}
          </article>
        )
      })}
    </div>
  )
}
