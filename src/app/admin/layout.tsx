import Link from 'next/link'

import { sairAcao } from '@/app/(auth)/acoes'
import { exigirPapel } from '@/server/auth/auth.controller'

const ESTILO_DO_LINK = 'rounded-md px-3 py-1.5 text-slate-200 hover:bg-slate-700'

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const usuario = await exigirPapel(['admin', 'gestor'])

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="text-lg font-bold">
            FH Trilhas · {usuario.papel === 'admin' ? 'Admin' : 'Gestão'}
          </Link>
          <nav aria-label="Administração" className="flex flex-wrap gap-1 text-sm">
            <Link href="/admin" className={ESTILO_DO_LINK}>
              Painel
            </Link>
            <Link href="/admin/pessoas" className={ESTILO_DO_LINK}>
              Pessoas
            </Link>
            <Link href="/admin/avaliacoes" className={ESTILO_DO_LINK}>
              Avaliações
            </Link>
            <Link href="/" className={ESTILO_DO_LINK}>
              Ver trilhas
            </Link>
          </nav>
          <form action={sairAcao} className="ml-auto text-sm">
            <span className="mr-3 text-slate-300">{usuario.nome}</span>
            <button type="submit" className={ESTILO_DO_LINK}>
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-16">{children}</main>
    </div>
  )
}
