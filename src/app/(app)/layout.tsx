import Link from 'next/link'

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="min-h-full bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <Link href="/" className="text-lg font-bold">
            FH Trilhas
            <small className="block text-xs font-normal text-slate-500">
              Do básico ao tech lead
            </small>
          </Link>
          <nav aria-label="Seções" className="flex gap-1 text-sm">
            <Link href="/" className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100">
              Áreas e trilhas
            </Link>
            <Link
              href="/trilhas/basico"
              className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100"
            >
              Básico
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-16">{children}</main>
    </div>
  )
}
