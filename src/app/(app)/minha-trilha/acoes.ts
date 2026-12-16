'use server'

import { revalidatePath } from 'next/cache'

import { exigirLogin } from '@/server/auth/auth.controller'
import type { EstadoDoFormulario } from '@/server/http/formulario'
import * as progresso from '@/server/progresso/progresso.controller'

export async function enviarEtapaAcao(
  _estado: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  const usuario = await exigirLogin()
  const estado = await progresso.enviarEtapa(usuario.id, formData)
  revalidatePath('/minha-trilha')
  return estado
}

export async function enviarCertificadoAcao(
  _estado: EstadoDoFormulario,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  const usuario = await exigirLogin()
  const estado = await progresso.enviarCertificado(usuario.id, formData)
  revalidatePath('/minha-trilha')
  return estado
}
