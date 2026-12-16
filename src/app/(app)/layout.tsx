import Link from 'next/link'

import { sairAcao } from '@/app/(auth)/acoes'
import { usuarioLogado } from '@/server/auth/auth.controller'

const ESTILO_DO_LINK = 'rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100'

function MenuDoUsuario({ nome }: { nome: string | null }) {
  return (
    <div className="ml-auto flex items-center gap-3 text-sm">
      {nome ? (
        <>
          <span className="text-slate-600">{nome}</span>
          <form action={sairAcao}>
            <button type="submit" className={ESTILO_DO_LINK}>
              Sair
            </button>
          </form>
        </>
      ) : (
        <Link href="/login" className="rounded-md bg-slate-900 px-3 py-1.5 text-white">
          Entrar
        </Link>
      )}
    </div>
  )
}

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const usuario = await usuarioLogado()
  const veAdmin = usuario?.papel === 'admin' || usuario?.papel === 'gestor'

  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/" className="text-lg font-bold">
            FH Trilhas
            <small className="block text-xs font-normal text-slate-500">
              Do básico ao tech lead
            </small>
          </Link>
          <nav aria-label="Seções" className="flex flex-wrap gap-1 text-sm">
            <Link href="/" className={ESTILO_DO_LINK}>
              Áreas e trilhas
            </Link>
            <Link href="/trilhas/basico" className={ESTILO_DO_LINK}>
              Básico
            </Link>
            {usuario && (
              <Link href="/minha-trilha" className={ESTILO_DO_LINK}>
                Minha trilha
              </Link>
            )}
            {veAdmin && (
              <Link href="/admin" className={ESTILO_DO_LINK}>
                Admin
              </Link>
            )}
          </nav>
          <MenuDoUsuario nome={usuario?.nome ?? null} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-16">{children}</main>
    </div>
  )
}
