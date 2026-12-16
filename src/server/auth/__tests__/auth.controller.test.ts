import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as controller from '@/server/auth/auth.controller'
import * as service from '@/server/auth/auth.service'
import { ValidationError } from '@/server/http/errors'

const cookiesFalsos = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn(), delete: vi.fn() }))

vi.mock('next/headers', () => ({ cookies: async () => cookiesFalsos }))
vi.mock('next/navigation', () => ({
  redirect: vi.fn((destino: string) => {
    throw new Error(`REDIRECT:${destino}`)
  }),
  notFound: vi.fn(() => {
    throw new Error('NOT_FOUND')
  }),
}))
vi.mock('@/server/auth/auth.service')
vi.mock('@/server/db/prisma', () => ({ prisma: {} }))

const serviceMock = vi.mocked(service)
const USUARIO = {
  id: 'u1',
  nome: 'Ana',
  email: 'ana@fh.com',
  papel: 'colaborador' as const,
  trocaObrigatoria: false,
}

function formulario(campos: Record<string, string>): FormData {
  const dados = new FormData()
  for (const [campo, valor] of Object.entries(campos)) dados.set(campo, valor)
  return dados
}

beforeEach(() => {
  vi.clearAllMocks()
  cookiesFalsos.get.mockReturnValue({ value: 'token' })
})

describe('entrar', () => {
  it('deve gravar o cookie httpOnly e ir para a troca de senha quando ela é obrigatória', async () => {
    const expiraEm = new Date('2026-12-17T08:00:00Z')
    serviceMock.autenticar.mockResolvedValue({
      ok: true,
      token: 'tok',
      expiraEm,
      trocaObrigatoria: true,
    })

    await expect(
      controller.entrar(formulario({ email: ' ANA@fh.com ', senha: 'x' })),
    ).rejects.toThrow('REDIRECT:/trocar-senha')
    expect(serviceMock.autenticar).toHaveBeenCalledWith({ email: 'ana@fh.com', senha: 'x' })
    expect(cookiesFalsos.set).toHaveBeenCalledWith(
      'fh_sessao',
      'tok',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', expires: expiraEm }),
    )
  })

  it('deve ir para a minha trilha quando a senha já é definitiva', async () => {
    serviceMock.autenticar.mockResolvedValue({
      ok: true,
      token: 't',
      expiraEm: new Date(),
      trocaObrigatoria: false,
    })

    await expect(
      controller.entrar(formulario({ email: 'ana@fh.com', senha: 'x' })),
    ).rejects.toThrow('REDIRECT:/minha-trilha')
  })
})

describe('entrar sem sucesso', () => {
  it('deve devolver erro genérico para credenciais inválidas', async () => {
    serviceMock.autenticar.mockResolvedValue({ ok: false, motivo: 'credenciais_invalidas' })

    expect(await controller.entrar(formulario({ email: 'ana@fh.com', senha: 'x' }))).toEqual({
      erro: 'E-mail ou senha incorretos.',
    })
  })

  it('deve dizer até quando a conta está bloqueada', async () => {
    serviceMock.autenticar.mockResolvedValue({
      ok: false,
      motivo: 'bloqueada',
      bloqueadaAte: new Date('2026-12-16T20:15:00Z'),
    })

    const estado = await controller.entrar(formulario({ email: 'ana@fh.com', senha: 'x' }))

    expect(estado.erro).toContain('17:15')
  })

  it('deve validar o formulário antes de chamar o service', async () => {
    const estado = await controller.entrar(formulario({ email: 'nao-e-email', senha: '' }))

    expect(estado.campos?.email).toBeDefined()
    expect(estado.campos?.senha).toBeDefined()
    expect(serviceMock.autenticar).not.toHaveBeenCalled()
  })
})

describe('sessão e papéis', () => {
  it('deve mandar para o login quem não tem cookie', async () => {
    cookiesFalsos.get.mockReturnValue(undefined)

    await expect(controller.exigirLogin()).rejects.toThrow('REDIRECT:/login')
  })

  it('deve prender na troca de senha quem ainda está com a temporária', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue({ ...USUARIO, trocaObrigatoria: true })

    await expect(controller.exigirLogin()).rejects.toThrow('REDIRECT:/trocar-senha')
  })

  it('deve responder 404 para quem não tem o papel', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue(USUARIO)

    await expect(controller.exigirPapel(['admin'])).rejects.toThrow('NOT_FOUND')
  })

  it('deve devolver o usuário que tem o papel', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue({ ...USUARIO, papel: 'admin' })

    await expect(controller.exigirPapel(['admin'])).resolves.toMatchObject({ id: 'u1' })
  })

  it('deve encerrar a sessão, apagar o cookie e voltar ao login', async () => {
    await expect(controller.sair()).rejects.toThrow('REDIRECT:/login')

    expect(serviceMock.encerrarSessao).toHaveBeenCalledWith('token')
    expect(cookiesFalsos.delete).toHaveBeenCalledWith('fh_sessao')
  })

  it('deve só apagar o cookie quando não há sessão', async () => {
    cookiesFalsos.get.mockReturnValue(undefined)

    await expect(controller.sair()).rejects.toThrow('REDIRECT:/login')
    expect(serviceMock.encerrarSessao).not.toHaveBeenCalled()
  })
})

describe('trocarSenha', () => {
  const campos = {
    senhaAtual: 'antiga-123',
    novaSenha: 'nova-senha-123',
    confirmacao: 'nova-senha-123',
  }

  it('deve trocar e seguir para a minha trilha', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue(USUARIO)

    await expect(controller.trocarSenha(formulario(campos))).rejects.toThrow(
      'REDIRECT:/minha-trilha',
    )
    expect(serviceMock.trocarSenha).toHaveBeenCalledWith('u1', campos, 'token')
  })

  it('deve devolver a mensagem do erro de domínio', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue(USUARIO)
    serviceMock.trocarSenha.mockRejectedValue(new ValidationError('A senha atual não confere.'))

    expect(await controller.trocarSenha(formulario(campos))).toEqual({
      erro: 'A senha atual não confere.',
    })
  })

  it('deve recusar confirmação diferente', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue(USUARIO)

    const estado = await controller.trocarSenha(
      formulario({ ...campos, confirmacao: 'outra-coisa-1' }),
    )

    expect(estado.campos?.confirmacao).toEqual(['A confirmação não confere com a nova senha.'])
  })

  it('deve mandar para o login sem sessão', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue(null)

    await expect(controller.trocarSenha(formulario(campos))).rejects.toThrow('REDIRECT:/login')
  })

  it('deve repassar erro inesperado', async () => {
    serviceMock.buscarUsuarioDaSessao.mockResolvedValue(USUARIO)
    serviceMock.trocarSenha.mockRejectedValue(new Error('banco fora'))

    await expect(controller.trocarSenha(formulario(campos))).rejects.toThrow('banco fora')
  })
})
