import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as service from '@/server/auth/auth.service'
import { gerarHashDeSenha } from '@/server/auth/senha'
import { hashDoToken } from '@/server/auth/token'
import { prisma } from '@/server/db/prisma'
import { NotFoundError, ValidationError } from '@/server/http/errors'

vi.mock('@/server/db/prisma', () => ({
  prisma: {
    usuario: { findUnique: vi.fn() },
    credencial: { update: vi.fn(), findUnique: vi.fn() },
    sessao: { create: vi.fn(), findUnique: vi.fn(), deleteMany: vi.fn() },
  },
}))

const prismaMock = vi.mocked(prisma, true)
const AGORA = new Date('2026-12-16T20:00:00Z')
const SENHA = 'senha-correta-123'

async function usuarioComCredencial(extra: Record<string, unknown> = {}) {
  return {
    id: 'u1',
    nome: 'Ana',
    email: 'ana@fh.com',
    papel: 'colaborador',
    situacao: 'ativo',
    credencial: {
      id: 'c1',
      senhaHash: await gerarHashDeSenha(SENHA),
      trocaObrigatoria: false,
      tentativasFalhas: 0,
      bloqueadaAte: null,
      ...extra,
    },
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('autenticar', () => {
  it('deve abrir sessão guardando só o hash do token quando a senha confere', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue((await usuarioComCredencial()) as never)

    const resultado = await service.autenticar({ email: 'ana@fh.com', senha: SENHA }, AGORA)

    if (!resultado.ok) throw new Error('esperava sucesso')
    expect(resultado.expiraEm).toEqual(new Date('2026-12-17T08:00:00Z'))
    expect(prismaMock.sessao.create).toHaveBeenCalledWith({
      data: {
        usuarioId: 'u1',
        tokenHash: hashDoToken(resultado.token),
        expiraEm: resultado.expiraEm,
      },
    })
    expect(prismaMock.credencial.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { tentativasFalhas: 0, bloqueadaAte: null },
    })
  })

  it('deve recusar com mensagem genérica quando o e-mail não existe', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(null)

    const resultado = await service.autenticar({ email: 'x@fh.com', senha: SENHA }, AGORA)

    expect(resultado).toEqual({ ok: false, motivo: 'credenciais_invalidas' })
    expect(prismaMock.sessao.create).not.toHaveBeenCalled()
  })

  it('deve recusar pessoa inativa mesmo com a senha certa', async () => {
    const usuario = { ...(await usuarioComCredencial()), situacao: 'inativo' }
    prismaMock.usuario.findUnique.mockResolvedValue(usuario as never)

    const resultado = await service.autenticar({ email: 'ana@fh.com', senha: SENHA }, AGORA)

    expect(resultado).toEqual({ ok: false, motivo: 'credenciais_invalidas' })
  })
})

describe('autenticar com tentativas erradas', () => {
  it('deve contar a tentativa errada sem bloquear antes da quinta', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(
      (await usuarioComCredencial({ tentativasFalhas: 3 })) as never,
    )

    await service.autenticar({ email: 'ana@fh.com', senha: 'errada' }, AGORA)

    expect(prismaMock.credencial.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { tentativasFalhas: 4 },
    })
  })

  it('deve bloquear por 15 minutos na quinta tentativa errada', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(
      (await usuarioComCredencial({ tentativasFalhas: 4 })) as never,
    )

    await service.autenticar({ email: 'ana@fh.com', senha: 'errada' }, AGORA)

    expect(prismaMock.credencial.update).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: { tentativasFalhas: 0, bloqueadaAte: new Date('2026-12-16T20:15:00Z') },
    })
  })

  it('deve recusar conta bloqueada sem nem conferir a senha', async () => {
    const bloqueadaAte = new Date('2026-12-16T20:10:00Z')
    prismaMock.usuario.findUnique.mockResolvedValue(
      (await usuarioComCredencial({ bloqueadaAte })) as never,
    )

    const resultado = await service.autenticar({ email: 'ana@fh.com', senha: SENHA }, AGORA)

    expect(resultado).toEqual({ ok: false, motivo: 'bloqueada', bloqueadaAte })
    expect(prismaMock.sessao.create).not.toHaveBeenCalled()
  })

  it('deve aceitar de novo depois que o bloqueio venceu', async () => {
    prismaMock.usuario.findUnique.mockResolvedValue(
      (await usuarioComCredencial({ bloqueadaAte: new Date('2026-12-16T19:59:00Z') })) as never,
    )

    const resultado = await service.autenticar({ email: 'ana@fh.com', senha: SENHA }, AGORA)

    expect(resultado.ok).toBe(true)
  })
})

describe('buscarUsuarioDaSessao', () => {
  const sessaoValida = {
    expiraEm: new Date('2026-12-16T21:00:00Z'),
    usuario: {
      id: 'u1',
      nome: 'Ana',
      email: 'ana@fh.com',
      papel: 'admin',
      situacao: 'ativo',
      credencial: { trocaObrigatoria: true },
    },
  }

  it('deve devolver o usuário sem dados de credencial além da troca obrigatória', async () => {
    prismaMock.sessao.findUnique.mockResolvedValue(sessaoValida as never)

    const usuario = await service.buscarUsuarioDaSessao('token', AGORA)

    expect(usuario).toEqual({
      id: 'u1',
      nome: 'Ana',
      email: 'ana@fh.com',
      papel: 'admin',
      trocaObrigatoria: true,
    })
    expect(prismaMock.sessao.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tokenHash: hashDoToken('token') } }),
    )
  })

  it('deve devolver null para sessão expirada', async () => {
    prismaMock.sessao.findUnique.mockResolvedValue({ ...sessaoValida, expiraEm: AGORA } as never)

    expect(await service.buscarUsuarioDaSessao('token', AGORA)).toBeNull()
  })

  it('deve devolver null para pessoa inativada depois do login', async () => {
    prismaMock.sessao.findUnique.mockResolvedValue({
      ...sessaoValida,
      usuario: { ...sessaoValida.usuario, situacao: 'inativo' },
    } as never)

    expect(await service.buscarUsuarioDaSessao('token', AGORA)).toBeNull()
  })

  it('deve devolver null quando o token não existe', async () => {
    prismaMock.sessao.findUnique.mockResolvedValue(null)

    expect(await service.buscarUsuarioDaSessao('token', AGORA)).toBeNull()
  })
})

describe('encerrarSessao', () => {
  it('deve apagar a sessão pelo hash do token', async () => {
    await service.encerrarSessao('token')

    expect(prismaMock.sessao.deleteMany).toHaveBeenCalledWith({
      where: { tokenHash: hashDoToken('token') },
    })
  })
})

describe('trocarSenha', () => {
  const entrada = { senhaAtual: SENHA, novaSenha: 'nova-senha-456', confirmacao: 'nova-senha-456' }

  it('deve gravar o novo hash, liberar a troca obrigatória e derrubar as outras sessões', async () => {
    const { credencial } = await usuarioComCredencial()
    prismaMock.credencial.findUnique.mockResolvedValue(credencial as never)

    await service.trocarSenha('u1', entrada, 'token-atual', AGORA)

    const dados = prismaMock.credencial.update.mock.calls[0][0].data
    expect(dados).toMatchObject({ trocaObrigatoria: false, senhaAlteradaEm: AGORA })
    expect(dados.senhaHash).not.toBe(credencial.senhaHash)
    expect(prismaMock.sessao.deleteMany).toHaveBeenCalledWith({
      where: { usuarioId: 'u1', NOT: { tokenHash: hashDoToken('token-atual') } },
    })
  })

  it('deve lançar ValidationError quando a senha atual não confere', async () => {
    const { credencial } = await usuarioComCredencial()
    prismaMock.credencial.findUnique.mockResolvedValue(credencial as never)

    await expect(
      service.trocarSenha('u1', { ...entrada, senhaAtual: 'errada' }, 't', AGORA),
    ).rejects.toThrow(ValidationError)
    expect(prismaMock.credencial.update).not.toHaveBeenCalled()
  })

  it('deve lançar NotFoundError quando a pessoa não tem credencial', async () => {
    prismaMock.credencial.findUnique.mockResolvedValue(null)

    await expect(service.trocarSenha('u1', entrada, 't', AGORA)).rejects.toThrow(NotFoundError)
  })
})
