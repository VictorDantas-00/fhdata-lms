'use server'

import * as auth from '@/server/auth/auth.controller'

export async function entrarAcao(
  _estado: auth.EstadoDoFormulario,
  formData: FormData,
): Promise<auth.EstadoDoFormulario> {
  return auth.entrar(formData)
}

export async function trocarSenhaAcao(
  _estado: auth.EstadoDoFormulario,
  formData: FormData,
): Promise<auth.EstadoDoFormulario> {
  return auth.trocarSenha(formData)
}

export async function sairAcao(): Promise<void> {
  await auth.sair()
}
