import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Esqueci a senha · FH Trilhas' }

export default function EsqueciASenhaPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Esqueci a senha</h1>
      <p className="text-slate-700">
        Fale com o admin da plataforma: ele gera uma senha temporária para você, e no primeiro
        acesso você escolhe uma nova.
      </p>
      <Link href="/login" className="text-sm text-blue-700 hover:underline">
        Voltar para o login
      </Link>
    </>
  )
}
