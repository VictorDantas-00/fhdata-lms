import Link from 'next/link'

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-full flex-1 items-start justify-center bg-slate-50 px-5 pt-20 text-slate-900">
      <main className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <Link href="/" className="text-lg font-bold text-slate-900">
          FH Trilhas
        </Link>
        {children}
      </main>
    </div>
  )
}
