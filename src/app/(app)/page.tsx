import Link from 'next/link'

import { listarCatalogo } from '@/server/catalogo/catalogo.controller'
import { SecaoArea } from '@/shared/components/organisms/SecaoArea'

export default async function PaginaInicial() {
  const catalogo = await listarCatalogo()
  return (
    <>
      <h1 className="text-3xl font-bold">Áreas e trilhas</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        As trilhas de carreira da FH, do estagiário ao tech lead. Cada trilha mostra o que se domina
        em cada nível, o exercício, a verificação e os cursos gratuitos com link de acesso.
      </p>
      <Link
        href="/trilhas/basico"
        className="mt-6 block max-w-xl rounded-xl border-2 border-amber-400 bg-amber-50 p-4 hover:shadow-md"
      >
        <span className="font-mono text-xs uppercase tracking-wide text-amber-700">
          Comece aqui
        </span>
        <span className="block text-lg font-bold">Básico</span>
        <span className="block text-sm text-slate-600">
          Uma semana de trilha e 30 dias de projeto real com um mentor, para todas as áreas.
        </span>
      </Link>
      {catalogo.areas.map((area) => (
        <SecaoArea key={area.id} area={area} />
      ))}
      <p className="mt-12 text-xs text-slate-500">
        Conteúdo do Roadmap Tech, atualizado em {catalogo.atualizadoEm}.
      </p>
    </>
  )
}
