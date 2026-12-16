import { Prisma } from '@prisma/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { prisma } from '@/server/db/prisma'
import { ConflictError, NotFoundError, ValidationError } from '@/server/http/errors'
import * as service from '@/server/usuarios/usuarios.service'

vi.mock('@/server/db/prisma', () => ({
  prisma: {
    usuario: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
    area: { findMany: vi.fn() },
    nivel: { findMany: vi.fn() },
    credencial: { upsert: vi.fn() },
    sessao: { deleteMany: vi.fn() },
    $transaction: vi.fn(),
  },
}))

const prismaMock = vi.mocked(prisma, true)
const ADMIN = { id: 'admin-1', papel: 'admin' as const }
const GESTOR = { id: 'gestor-1', papel: 'gestor' as const }

const pessoaDoBanco = {
  id: 'p1',
  nome: 'Bia',
  email: 'bia@fh.com',
  papel: 'colaborador',
  situacao: 'ativo',
  areaId: 'a1',
  nivelId: 'n1',
  gestorId: 'gestor-1',
  area: { nome: 'Dev' },
  nivel: { nome: 'Júnior' },
  gestor: { nome: 'Gil' },
}

const entrada = {
  nome: 'Bia',
  papel: 'colaborador' as const,
  areaId: null,
  nivelId: null,
  gestorId: null,
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('visibilidade', () => {
  it('deve mostrar todo mundo ao admin e só os liderados ao gestor', () => {
    expect(service.filtroDeVisibilidade(ADMIN)).toEqual({})
    expect(service.filtroDeVisibilidade(GESTOR)).toEqual({ gestorId: 'gestor-1' })
  })

  it('deve listar as pessoas com os nomes de área, cargo e gestor', async () => {
    prismaMock.usuario.findMany.mockResolvedValue([pessoaDoBanco] as never)

    const pessoas = await service.listarPessoas(GESTOR)

    expect(pessoas[0]).toMatchObject({ nome: 'Bia', area: 'Dev', cargo: 'Júnior', gestor: 'Gil' })
    expect(prismaMock.usuario.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { gestorId: 'gestor-1' } }),
    )
  })

  it('deve lançar NotFoundError quando a pessoa não está visível', async () => {
    prismaMock.usuario.findFirst.mockResolvedValue(null)

    await expect(service.buscarPessoa(GESTOR, 'p9')).rejects.toThrow(NotFoundError)
  })

  it('deve devolver a pessoa sem relações como nulos', async () => {
    prismaMock.usuario.findFirst.mockResolvedValue({
      ...pessoaDoBanco,
      area: null,
      nivel: null,
      gestor: null,
    } as never)

    const pessoa = await service.buscarPessoa(ADMIN, 'p1')

    expect(pessoa).toMatchObject({ area: null, cargo: null, gestor: null })
  })
})

describe('criarPessoa', () => {
  it('deve criar com senha temporária de troca obrigatória e devolvê-la uma vez', async () => {
    prismaMock.usuario.create.mockResolvedValue(pessoaDoBanco as never)

    const { senhaTemporaria } = await service.criarPessoa({ ...entrada, email: 'bia@fh.com' })

    const dados = prismaMock.usuario.create.mock.calls[0][0].data
    expect(senhaTemporaria).toHaveLength(14)
    expect(dados.credencial).toEqual({
      create: { senhaHash: expect.stringMatching(/^\$argon2id\$/), trocaObrigatoria: true },
    })
  })

  it('deve lançar ConflictError quando o e-mail já existe', async () => {
    prismaMock.usuario.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }),
    )

    await expect(service.criarPessoa({ ...entrada, email: 'bia@fh.com' })).rejects.toThrow(
      ConflictError,
    )
  })

  it('deve repassar erro que não é de e-mail duplicado', async () => {
    prismaMock.usuario.create.mockRejectedValue(new Error('banco fora'))

    await expect(service.criarPessoa({ ...entrada, email: 'bia@fh.com' })).rejects.toThrow(
      'banco fora',
    )
  })
})

describe('editarPessoa', () => {
  it('deve salvar os dados', async () => {
    prismaMock.usuario.update.mockResolvedValue(pessoaDoBanco as never)

    await service.editarPessoa(ADMIN, 'p1', entrada)

    expect(prismaMock.usuario.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'p1' }, data: entrada }),
    )
  })

  it('deve recusar a pessoa como gestora de si mesma', async () => {
    await expect(service.editarPessoa(ADMIN, 'p1', { ...entrada, gestorId: 'p1' })).rejects.toThrow(
      ValidationError,
    )
  })

  it('deve impedir o admin de tirar o próprio papel de admin', async () => {
    await expect(service.editarPessoa(ADMIN, 'admin-1', entrada)).rejects.toThrow(ValidationError)
    expect(prismaMock.usuario.update).not.toHaveBeenCalled()
  })
})

describe('acesso', () => {
  it('deve inativar e derrubar as sessões na mesma transação', async () => {
    await service.alterarSituacao(ADMIN, 'p1', 'inativo')

    expect(prismaMock.usuario.update).toHaveBeenCalledWith({
      where: { id: 'p1' },
      data: { situacao: 'inativo' },
    })
    expect(prismaMock.sessao.deleteMany).toHaveBeenCalledWith({ where: { usuarioId: 'p1' } })
    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1)
  })

  it('deve impedir alterar a própria situação', async () => {
    await expect(service.alterarSituacao(ADMIN, 'admin-1', 'inativo')).rejects.toThrow(
      ValidationError,
    )
  })

  it('deve redefinir a senha zerando bloqueio e derrubando sessões', async () => {
    const senha = await service.redefinirSenha('p1')

    const chamada = prismaMock.credencial.upsert.mock.calls[0][0]
    expect(senha).toHaveLength(14)
    expect(chamada.update).toMatchObject({
      trocaObrigatoria: true,
      tentativasFalhas: 0,
      bloqueadaAte: null,
    })
    expect(prismaMock.sessao.deleteMany).toHaveBeenCalledWith({ where: { usuarioId: 'p1' } })
  })

  it('deve listar as opções de cadastro', async () => {
    prismaMock.area.findMany.mockResolvedValue([{ id: 'a1', nome: 'Dev' }] as never)
    prismaMock.nivel.findMany.mockResolvedValue([] as never)
    prismaMock.usuario.findMany.mockResolvedValue([] as never)

    expect(await service.opcoesDeCadastro()).toEqual({
      areas: [{ id: 'a1', nome: 'Dev' }],
      niveis: [],
      gestores: [],
    })
  })
})
