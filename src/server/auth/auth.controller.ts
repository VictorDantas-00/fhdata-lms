import type { PapelUsuario } from '@prisma/client'
import { cookies } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'

import { entrarSchema, trocarSenhaSchema } from '@/server/auth/auth.schema'
import * as service from '@/server/auth/auth.service'
import { NOME_DO_COOKIE_DE_SESSAO } from '@/server/auth/token'
import { AppError } from '@/server/http/errors'
import { errosDosCampos, type EstadoDoFormulario, textoDoCampo } from '@/server/http/formulario'

export type { UsuarioDaSessao } from '@/server/auth/auth.service'
export type { EstadoDoFormulario } from '@/server/http/formulario'

const ROTA_DE_TROCA_DE_SENHA = '/trocar-senha'

function mensagemDeBloqueio(bloqueadaAte: Date): string {
  const hora = bloqueadaAte.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Recife',
  })
  return `Muitas tentativas erradas. O acesso fica bloqueado até ${hora}.`
}

async function tokenDoCookie(): Promise<string | undefined> {
  return (await cookies()).get(NOME_DO_COOKIE_DE_SESSAO)?.value
}

export const usuarioLogado = cache(async (): Promise<service.UsuarioDaSessao | null> => {
  const token = await tokenDoCookie()
  if (!token) return null
  return service.buscarUsuarioDaSessao(token)
})

export async function exigirLogin(): Promise<service.UsuarioDaSessao> {
  const usuario = await usuarioLogado()
  if (!usuario) redirect('/login')
  if (usuario.trocaObrigatoria) redirect(ROTA_DE_TROCA_DE_SENHA)
  return usuario
}

// 404 e não 403: quem não tem o papel não fica sabendo que a área existe (ADR-0040).
export async function exigirPapel(papeis: PapelUsuario[]): Promise<service.UsuarioDaSessao> {
  const usuario = await exigirLogin()
  if (!papeis.includes(usuario.papel)) notFound()
  return usuario
}

export async function entrar(formData: FormData): Promise<EstadoDoFormulario> {
  const dados = entrarSchema.safeParse({
    email: textoDoCampo(formData, 'email'),
    senha: textoDoCampo(formData, 'senha'),
  })
  if (!dados.success) return errosDosCampos(dados.error)

  const resultado = await service.autenticar(dados.data)
  if (!resultado.ok && resultado.motivo === 'bloqueada') {
    return { erro: mensagemDeBloqueio(resultado.bloqueadaAte) }
  }
  if (!resultado.ok) return { erro: 'E-mail ou senha incorretos.' }

  ;(await cookies()).set(NOME_DO_COOKIE_DE_SESSAO, resultado.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: resultado.expiraEm,
  })
  redirect(resultado.trocaObrigatoria ? ROTA_DE_TROCA_DE_SENHA : '/minha-trilha')
}

export async function sair(): Promise<void> {
  const token = await tokenDoCookie()
  if (token) await service.encerrarSessao(token)
  ;(await cookies()).delete(NOME_DO_COOKIE_DE_SESSAO)
  redirect('/login')
}

export async function trocarSenha(formData: FormData): Promise<EstadoDoFormulario> {
  const usuario = await usuarioLogado()
  const token = await tokenDoCookie()
  if (!usuario || !token) redirect('/login')

  const dados = trocarSenhaSchema.safeParse({
    senhaAtual: textoDoCampo(formData, 'senhaAtual'),
    novaSenha: textoDoCampo(formData, 'novaSenha'),
    confirmacao: textoDoCampo(formData, 'confirmacao'),
  })
  if (!dados.success) return errosDosCampos(dados.error)

  try {
    await service.trocarSenha(usuario.id, dados.data, token)
  } catch (erro) {
    if (erro instanceof AppError) return { erro: erro.message }
    throw erro
  }
  redirect('/minha-trilha')
}
