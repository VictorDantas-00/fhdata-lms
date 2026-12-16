import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { trocarSenhaAcao } from '@/app/(auth)/acoes'
import { usuarioLogado } from '@/server/auth/auth.controller'
import { CampoDeFormulario } from '@/shared/components/atoms/CampoDeFormulario'
import { FormularioComEstado } from '@/shared/components/molecules/FormularioComEstado'

export const metadata: Metadata = { title: 'Trocar senha · FH Trilhas' }

export default async function TrocarSenhaPage() {
  const usuario = await usuarioLogado()
  if (!usuario) redirect('/login')

  return (
    <>
      <h1 className="text-2xl font-bold">Trocar senha</h1>
      {usuario.trocaObrigatoria && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          Você entrou com uma senha temporária. Escolha a sua senha para continuar.
        </p>
      )}
      <FormularioComEstado acao={trocarSenhaAcao} rotuloDoBotao="Salvar nova senha">
        <CampoDeFormulario
          rotulo="Senha atual"
          nome="senhaAtual"
          tipo="password"
          autoComplete="current-password"
          obrigatorio
        />
        <CampoDeFormulario
          rotulo="Nova senha"
          nome="novaSenha"
          tipo="password"
          autoComplete="new-password"
          obrigatorio
          dica="Ao menos 10 caracteres."
        />
        <CampoDeFormulario
          rotulo="Confirme a nova senha"
          nome="confirmacao"
          tipo="password"
          autoComplete="new-password"
          obrigatorio
        />
      </FormularioComEstado>
    </>
  )
}
