import type { PapelUsuario } from '@prisma/client'

import type { EntrarInput, TrocarSenhaInput } from '@/server/auth/auth.schema'
import { gerarHashDeSenha, senhaConfere } from '@/server/auth/senha'
import { DURACAO_DA_SESSAO_MS, gerarTokenDeSessao, hashDoToken } from '@/server/auth/token'
import { prisma } from '@/server/db/prisma'
import { NotFoundError, ValidationError } from '@/server/http/errors'

// Regras em docs/negocio/auth-login-e-bloqueio.md.
export const MAXIMO_DE_TENTATIVAS = 5
export const DURACAO_DO_BLOQUEIO_MS = 15 * 60 * 1000

export type ResultadoDoLogin =
  | { ok: true; token: string; expiraEm: Date; trocaObrigatoria: boolean }
  | { ok: false; motivo: 'credenciais_invalidas' }
  | { ok: false; motivo: 'bloqueada'; bloqueadaAte: Date }

export interface UsuarioDaSessao {
  id: string
  nome: string
  email: string
  papel: PapelUsuario
  trocaObrigatoria: boolean
}

const CREDENCIAIS_INVALIDAS = { ok: false, motivo: 'credenciais_invalidas' } as const

const hashParaIgualarTempo: { valor?: Promise<string> } = {}

// Sem isso, "e-mail inexistente" responde mais rápido que "senha errada" e o tempo de
// resposta revela quais e-mails têm conta.
async function compararComHashFalso(senha: string): Promise<void> {
  hashParaIgualarTempo.valor ??= gerarHashDeSenha('senha-que-nunca-confere')
  await senhaConfere(await hashParaIgualarTempo.valor, senha)
}

async function registrarFalha(
  credencial: { id: string; tentativasFalhas: number },
  agora: Date,
): Promise<void> {
  const tentativas = credencial.tentativasFalhas + 1
  const bloqueia = tentativas >= MAXIMO_DE_TENTATIVAS
  await prisma.credencial.update({
    where: { id: credencial.id },
    data: bloqueia
      ? { tentativasFalhas: 0, bloqueadaAte: new Date(agora.getTime() + DURACAO_DO_BLOQUEIO_MS) }
      : { tentativasFalhas: tentativas },
  })
}

async function abrirSessao(
  usuarioId: string,
  agora: Date,
): Promise<{ token: string; expiraEm: Date }> {
  const token = gerarTokenDeSessao()
  const expiraEm = new Date(agora.getTime() + DURACAO_DA_SESSAO_MS)
  await prisma.sessao.create({ data: { usuarioId, tokenHash: hashDoToken(token), expiraEm } })
  return { token, expiraEm }
}

export async function autenticar(
  input: EntrarInput,
  agora = new Date(),
): Promise<ResultadoDoLogin> {
  const usuario = await prisma.usuario.findUnique({
    where: { email: input.email },
    include: { credencial: true },
  })
  const credencial = usuario?.situacao === 'ativo' ? usuario.credencial : null

  if (!usuario || !credencial) {
    await compararComHashFalso(input.senha)
    return CREDENCIAIS_INVALIDAS
  }
  if (credencial.bloqueadaAte && credencial.bloqueadaAte > agora) {
    return { ok: false, motivo: 'bloqueada', bloqueadaAte: credencial.bloqueadaAte }
  }
  if (!(await senhaConfere(credencial.senhaHash, input.senha))) {
    await registrarFalha(credencial, agora)
    return CREDENCIAIS_INVALIDAS
  }

  await prisma.credencial.update({
    where: { id: credencial.id },
    data: { tentativasFalhas: 0, bloqueadaAte: null },
  })
  const sessao = await abrirSessao(usuario.id, agora)
  return { ok: true, ...sessao, trocaObrigatoria: credencial.trocaObrigatoria }
}

export async function buscarUsuarioDaSessao(
  token: string,
  agora = new Date(),
): Promise<UsuarioDaSessao | null> {
  const sessao = await prisma.sessao.findUnique({
    where: { tokenHash: hashDoToken(token) },
    include: { usuario: { include: { credencial: { select: { trocaObrigatoria: true } } } } },
  })
  if (!sessao || sessao.expiraEm <= agora) return null
  const { usuario } = sessao
  if (usuario.situacao !== 'ativo' || !usuario.credencial) return null

  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    papel: usuario.papel,
    trocaObrigatoria: usuario.credencial.trocaObrigatoria,
  }
}

export async function encerrarSessao(token: string): Promise<void> {
  await prisma.sessao.deleteMany({ where: { tokenHash: hashDoToken(token) } })
}

export async function trocarSenha(
  usuarioId: string,
  input: TrocarSenhaInput,
  tokenAtual: string,
  agora = new Date(),
): Promise<void> {
  const credencial = await prisma.credencial.findUnique({ where: { usuarioId } })
  if (!credencial) throw new NotFoundError('Credencial não encontrada.')
  if (!(await senhaConfere(credencial.senhaHash, input.senhaAtual))) {
    throw new ValidationError('A senha atual não confere.')
  }

  await prisma.credencial.update({
    where: { id: credencial.id },
    data: {
      senhaHash: await gerarHashDeSenha(input.novaSenha),
      trocaObrigatoria: false,
      senhaAlteradaEm: agora,
      tentativasFalhas: 0,
      bloqueadaAte: null,
    },
  })
  // Trocar a senha derruba as outras sessões; a atual continua para não deslogar quem trocou.
  await prisma.sessao.deleteMany({
    where: { usuarioId, NOT: { tokenHash: hashDoToken(tokenAtual) } },
  })
}
