import type { Metadata } from 'next'

import { avaliarAcao } from '@/app/admin/acoes'
import { exigirPapel } from '@/server/auth/auth.controller'
import {
  type AvaliacaoRecenteDTO,
  listarAvaliacoesRecentes,
  listarPendentes,
} from '@/server/progresso/progresso.controller'
import { CampoDeFormulario } from '@/shared/components/atoms/CampoDeFormulario'
import { LinkExterno } from '@/shared/components/atoms/LinkExterno'
import { FormularioComEstado } from '@/shared/components/molecules/FormularioComEstado'

export const metadata: Metadata = { title: 'Avaliações · Admin · FH Trilhas' }

const DATA = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'America/Recife' })

function AvaliadasRecentemente({ recentes }: { recentes: AvaliacaoRecenteDTO[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">Avaliadas recentemente</h2>
      {recentes.length === 0 && (
        <p className="text-slate-600">Nenhuma avaliação registrada ainda.</p>
      )}
      <ul className="flex flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
        {recentes.map((registro) => (
          <li key={registro.id} className="p-4 text-sm">
            <strong>{registro.pessoa}</strong> · {registro.item} ·{' '}
            {registro.decisao === 'aprovada' ? 'aprovado' : 'recusado'} por {registro.avaliador} em{' '}
            {DATA.format(registro.em)}
            {registro.comentario && (
              <span className="block text-slate-600">{registro.comentario}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function AvaliacoesPage() {
  const ator = await exigirPapel(['admin', 'gestor'])
  const [pendentes, recentes] = await Promise.all([
    listarPendentes(ator),
    listarAvaliacoesRecentes(ator),
  ])

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Avaliações</h1>
      {pendentes.length === 0 && <p className="text-slate-600">Nada esperando avaliação.</p>}
      <ul className="flex flex-col gap-4">
        {pendentes.map((pendencia) => (
          <li
            key={`${pendencia.alvo}-${pendencia.id}`}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <strong>{pendencia.pessoa}</strong> · {pendencia.trilha} · {pendencia.nivel}
              <span className="block text-sm text-slate-600">
                {pendencia.item}
                {pendencia.enviadaEm && ` · enviado em ${DATA.format(pendencia.enviadaEm)}`}
              </span>
              {pendencia.link && <LinkExterno href={pendencia.link}>Abrir entrega</LinkExterno>}
            </div>
            <FormularioComEstado acao={avaliarAcao} rotuloDoBotao="Registrar avaliação">
              <input type="hidden" name="alvo" value={pendencia.alvo} />
              <input type="hidden" name="id" value={pendencia.id} />
              <fieldset className="flex gap-4 text-sm">
                <legend className="sr-only">Decisão</legend>
                <label className="flex items-center gap-1">
                  <input type="radio" name="decisao" value="aprovada" defaultChecked /> Aprovar
                </label>
                <label className="flex items-center gap-1">
                  <input type="radio" name="decisao" value="recusada" /> Recusar
                </label>
              </fieldset>
              <CampoDeFormulario rotulo="Comentário (obrigatório na recusa)" nome="comentario" />
            </FormularioComEstado>
          </li>
        ))}
      </ul>
      <AvaliadasRecentemente recentes={recentes} />
    </div>
  )
}
