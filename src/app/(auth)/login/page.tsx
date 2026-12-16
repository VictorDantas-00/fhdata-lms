import type { Metadata } from 'next'
import Link from 'next/link'

import { entrarAcao } from '@/app/(auth)/acoes'
import { CampoDeFormulario } from '@/shared/components/atoms/CampoDeFormulario'
import { FormularioComEstado } from '@/shared/components/molecules/FormularioComEstado'

export const metadata: Metadata = { title: 'Entrar · FH Trilhas' }

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Entrar</h1>
      <p className="text-sm text-slate-600">
        Use o e-mail da FH e a senha que o admin passou para você.
      </p>
      <FormularioComEstado acao={entrarAcao} rotuloDoBotao="Entrar">
        <CampoDeFormulario
          rotulo="E-mail"
          nome="email"
          tipo="email"
          autoComplete="username"
          obrigatorio
        />
        <CampoDeFormulario
          rotulo="Senha"
          nome="senha"
          tipo="password"
          autoComplete="current-password"
          obrigatorio
        />
      </FormularioComEstado>
      <Link href="/forgot-password" className="text-sm text-blue-700 hover:underline">
        Esqueci a senha
      </Link>
    </>
  )
}
