import { Prisma } from '@prisma/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { prisma } from '@/server/db/prisma'
import { ConflictError, NotFoundError, ValidationError } from '@/server/http/errors'
import * as service from '@/server/matriculas/matriculas.service'

vi.mock('@/server/db/prisma', () => ({
  prisma: {
    usuario: { findFirst: vi.fn() },
    trilha: { findUnique: vi.fn(), findMany: vi.fn() },
    trilhaNivel: { findMany: vi.fn() },
    matricula: {
      count: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn(),
    },
    etapaNivel: { count: vi.fn() },
    promocao: { create: vi.fn() },
    $transaction: vi.fn(),
  },
}))

const prismaMock = vi.mocked(prisma, true)
const ADMIN = { id: 'admin-1', papel: 'admin' as const }
const SEM_ESCOLHA = { trilhaId: 't-back', nivelId: null }
const NIVEIS = [{ nivelId: 'estagiario' }, { nivelId: 'junior' }, { nivelId: 'pleno' }]
const MATRICULA_CRIADA = {
  id: 'm1',
  trilhaId: 't-back',
  situacao: 'ativa',
  iniciadaEm: new Date(),
  trilha: { nome: 'Back-end', tipo: 'carreira' },
  nivelAtual: { nome: 'Júnior' },
}

beforeEach(() => {
  vi.clearAllMocks()
  prismaMock.usuario.findFirst.mockResolvedValue({ situacao: 'ativo', nivelId: 'junior' } as never)
  prismaMock.trilha.findUnique.mockResolvedValue({ tipo: 'carreira' } as never)
  prismaMock.trilhaNivel.findMany.mockResolvedValue(NIVEIS as never)
  prismaMock.matricula.count.mockResolvedValue(1)
  prismaMock.matricula.create.mockResolvedValue(MATRICULA_CRIADA as never)
})

describe('matricular', () => {
  it('deve começar no cargo atual quando a trilha tem esse nível', async () => {
    const matricula = await service.matricular(ADMIN, 'p1', SEM_ESCOLHA)

    expect(prismaMock.matricula.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { usuarioId: 'p1', trilhaId: 't-back', nivelAtualId: 'junior' },
      }),
    )
    expect(matricula).toMatchObject({ trilha: 'Back-end', nivelAtual: 'Júnior' })
  })

  it('deve começar no primeiro nível quando o cargo não está na trilha', async () => {
    prismaMock.usuario.findFirst.mockResolvedValue({ situacao: 'ativo', nivelId: null } as never)

    await service.matricular(ADMIN, 'p1', SEM_ESCOLHA)

    expect(prismaMock.matricula.create.mock.calls[0][0].data.nivelAtualId).toBe('estagiario')
  })

  it('deve matricular no Básico sem nível e sem exigir conclusão prévia', async () => {
    prismaMock.trilha.findUnique.mockResolvedValue({ tipo: 'basico' } as never)

    await service.matricular(ADMIN, 'p1', { trilhaId: 't-basico', nivelId: null })

    expect(prismaMock.matricula.count).not.toHaveBeenCalled()
    expect(prismaMock.matricula.create.mock.calls[0][0].data.nivelAtualId).toBeNull()
  })

  it('deve respeitar o nível escolhido por quem matricula', async () => {
    await service.matricular(ADMIN, 'p1', { trilhaId: 't-back', nivelId: 'pleno' })

    expect(prismaMock.matricula.create.mock.calls[0][0].data.nivelAtualId).toBe('pleno')
  })

  it('deve recusar nível escolhido que não é da trilha', async () => {
    await expect(
      service.matricular(ADMIN, 'p1', { trilhaId: 't-back', nivelId: 'gerente' }),
    ).rejects.toThrow('não faz parte')
  })
})

describe('matricular com recusa', () => {
  it('deve exigir o Básico concluído antes de uma trilha de carreira', async () => {
    prismaMock.matricula.count.mockResolvedValue(0)

    await expect(service.matricular(ADMIN, 'p1', SEM_ESCOLHA)).rejects.toThrow(ValidationError)
  })

  it('deve recusar pessoa inativa', async () => {
    prismaMock.usuario.findFirst.mockResolvedValue({ situacao: 'inativo', nivelId: null } as never)

    await expect(service.matricular(ADMIN, 'p1', SEM_ESCOLHA)).rejects.toThrow(ValidationError)
  })

  it('deve lançar NotFoundError para pessoa fora da visão do ator', async () => {
    prismaMock.usuario.findFirst.mockResolvedValue(null)

    await expect(service.matricular(ADMIN, 'p1', SEM_ESCOLHA)).rejects.toThrow(NotFoundError)
  })

  it('deve lançar NotFoundError para trilha inexistente', async () => {
    prismaMock.trilha.findUnique.mockResolvedValue(null)

    await expect(service.matricular(ADMIN, 'p1', { trilhaId: 'x', nivelId: null })).rejects.toThrow(
      NotFoundError,
    )
  })

  it('deve recusar trilha sem níveis', async () => {
    prismaMock.trilhaNivel.findMany.mockResolvedValue([] as never)

    await expect(service.matricular(ADMIN, 'p1', SEM_ESCOLHA)).rejects.toThrow(ValidationError)
  })

  it('deve traduzir a matrícula ativa duplicada em ConflictError', async () => {
    prismaMock.matricula.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }),
    )

    await expect(service.matricular(ADMIN, 'p1', SEM_ESCOLHA)).rejects.toThrow(ConflictError)
  })

  it('deve repassar outros erros do banco', async () => {
    prismaMock.matricula.create.mockRejectedValue(new Error('fora'))

    await expect(service.matricular(ADMIN, 'p1', SEM_ESCOLHA)).rejects.toThrow('fora')
  })
})

describe('encerrarMatricula', () => {
  it('deve concluir gravando a data de conclusão', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({ situacao: 'ativa' } as never)

    await service.encerrarMatricula(ADMIN, 'm1', 'concluida')

    expect(prismaMock.matricula.update.mock.calls[0][0].data).toMatchObject({
      situacao: 'concluida',
      concluidaEm: expect.any(Date),
    })
  })

  it('deve cancelar gravando a data de cancelamento', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({ situacao: 'ativa' } as never)

    await service.encerrarMatricula(ADMIN, 'm1', 'cancelada')

    expect(prismaMock.matricula.update.mock.calls[0][0].data).toMatchObject({
      situacao: 'cancelada',
      canceladaEm: expect.any(Date),
    })
  })

  it('deve recusar matrícula já encerrada', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({ situacao: 'concluida' } as never)

    await expect(service.encerrarMatricula(ADMIN, 'm1', 'cancelada')).rejects.toThrow(
      ValidationError,
    )
  })

  it('deve lançar NotFoundError para matrícula fora da visão', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue(null)

    await expect(service.encerrarMatricula(ADMIN, 'm1', 'cancelada')).rejects.toThrow(NotFoundError)
  })
})

describe('promover', () => {
  const ativaEmJunior = { situacao: 'ativa', trilhaId: 't-back', nivelAtualId: 'junior' }

  it('deve registrar a promoção e avançar o nível quando as duas etapas estão aprovadas', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue(ativaEmJunior as never)
    prismaMock.etapaNivel.count.mockResolvedValue(2)

    await service.promover(ADMIN, 'm1')

    expect(prismaMock.promocao.create).toHaveBeenCalledWith({
      data: {
        matriculaId: 'm1',
        deNivelId: 'junior',
        paraNivelId: 'pleno',
        aprovadoPorId: 'admin-1',
      },
    })
    expect(prismaMock.matricula.update).toHaveBeenCalledWith({
      where: { id: 'm1' },
      data: { nivelAtualId: 'pleno' },
    })
  })

  it('deve recusar sem as duas etapas aprovadas', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue(ativaEmJunior as never)
    prismaMock.etapaNivel.count.mockResolvedValue(1)

    await expect(service.promover(ADMIN, 'm1')).rejects.toThrow(ValidationError)
    expect(prismaMock.$transaction).not.toHaveBeenCalled()
  })

  it('deve recusar quando já está no último nível', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({
      ...ativaEmJunior,
      nivelAtualId: 'pleno',
    } as never)
    prismaMock.etapaNivel.count.mockResolvedValue(2)

    await expect(service.promover(ADMIN, 'm1')).rejects.toThrow('último nível')
  })

  it('deve recusar matrícula do Básico ou encerrada', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({
      ...ativaEmJunior,
      nivelAtualId: null,
    } as never)

    await expect(service.promover(ADMIN, 'm1')).rejects.toThrow(ValidationError)
  })
})

describe('consultas', () => {
  it('deve listar trilhas e matrículas da pessoa', async () => {
    prismaMock.trilha.findMany.mockResolvedValue([
      { id: 't', nome: 'Back', tipo: 'carreira' },
    ] as never)
    prismaMock.matricula.findMany.mockResolvedValue([
      { ...MATRICULA_CRIADA, nivelAtual: null },
    ] as never)

    expect(await service.listarTrilhas()).toHaveLength(1)
    expect((await service.matriculasDaPessoa('p1'))[0]).toMatchObject({
      id: 'm1',
      nivelAtual: null,
    })
  })
})
