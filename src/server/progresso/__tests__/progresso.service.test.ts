import { beforeEach, describe, expect, it, vi } from 'vitest'

import { prisma } from '@/server/db/prisma'
import { NotFoundError, ValidationError } from '@/server/http/errors'
import * as service from '@/server/progresso/progresso.service'

vi.mock('@/server/db/prisma', () => ({
  prisma: {
    matricula: { findFirst: vi.fn() },
    trilhaNivel: { findUniqueOrThrow: vi.fn() },
    etapaNivel: { findMany: vi.fn(), findUnique: vi.fn(), upsert: vi.fn(), updateMany: vi.fn() },
    envioCertificado: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      upsert: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}))

const prismaMock = vi.mocked(prisma, true)
const MATRICULA = 'a0000000-0000-4000-8000-000000000001'
const CERTIFICADO = 'c0000000-0000-4000-8000-000000000001'

const trilhaNivel = {
  id: 'tn1',
  nivel: { nome: 'Júnior' },
  certificados: [
    {
      certificadoId: CERTIFICADO,
      certificado: { id: CERTIFICADO, nome: 'SQL', emissor: 'HackerRank', url: 'https://hr' },
    },
  ],
}

beforeEach(() => {
  vi.clearAllMocks()
  prismaMock.matricula.findFirst.mockResolvedValue({
    situacao: 'ativa',
    trilhaId: 't1',
    nivelAtualId: 'n1',
  } as never)
  prismaMock.trilhaNivel.findUniqueOrThrow.mockResolvedValue(trilhaNivel as never)
})

describe('progressoDoNivelAtual', () => {
  it('deve mostrar pendente o que ainda não foi enviado e a situação do que foi', async () => {
    prismaMock.etapaNivel.findMany.mockResolvedValue([
      {
        tipo: 'exercicio',
        situacao: 'recusada',
        evidenciaUrl: 'https://x',
        comentario: 'Faltou teste',
        avaliacoes: [
          {
            decisao: 'recusada',
            comentario: 'Faltou teste',
            createdAt: new Date('2026-12-16T12:00:00Z'),
            avaliador: { nome: 'Gil' },
          },
        ],
      },
    ] as never)
    prismaMock.envioCertificado.findMany.mockResolvedValue([] as never)

    const progresso = await service.progressoDoNivelAtual(MATRICULA)

    expect(progresso.nivel).toBe('Júnior')
    expect(progresso.etapas).toEqual([
      {
        tipo: 'exercicio',
        situacao: 'recusada',
        link: 'https://x',
        comentario: 'Faltou teste',
        historico: [
          {
            decisao: 'recusada',
            comentario: 'Faltou teste',
            avaliador: 'Gil',
            em: new Date('2026-12-16T12:00:00Z'),
          },
        ],
      },
      { tipo: 'verificacao', situacao: 'pendente', link: null, comentario: null, historico: [] },
    ])
    expect(progresso.certificados[0]).toMatchObject({ nome: 'SQL', situacao: 'pendente' })
  })
})

describe('progressoDoNivelAtual — recusas', () => {
  it('deve recusar matrícula sem nível (Básico)', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({
      situacao: 'ativa',
      trilhaId: 't',
      nivelAtualId: null,
    } as never)

    await expect(service.progressoDoNivelAtual(MATRICULA)).rejects.toThrow(ValidationError)
  })

  it('deve lançar NotFoundError para matrícula inexistente', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue(null)

    await expect(service.progressoDoNivelAtual(MATRICULA)).rejects.toThrow(NotFoundError)
  })
})

describe('enviarEtapa', () => {
  const entrada = {
    matriculaId: MATRICULA,
    tipo: 'exercicio' as const,
    evidenciaUrl: 'https://repo',
  }

  it('deve enviar só para a própria matrícula, reabrindo a avaliação', async () => {
    prismaMock.etapaNivel.findUnique.mockResolvedValue({ situacao: 'recusada' } as never)

    await service.enviarEtapa('u1', entrada)

    expect(prismaMock.matricula.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: MATRICULA, usuarioId: 'u1' } }),
    )
    const chamada = prismaMock.etapaNivel.upsert.mock.calls[0][0]
    expect(chamada.update).toMatchObject({
      situacao: 'enviada',
      avaliadorId: null,
      avaliadaEm: null,
      comentario: null,
      evidenciaUrl: 'https://repo',
    })
    expect(chamada.create).toMatchObject({
      trilhaId: 't1',
      trilhaNivelId: 'tn1',
      tipo: 'exercicio',
    })
  })

  it('deve recusar reenvio do que já foi aprovado', async () => {
    prismaMock.etapaNivel.findUnique.mockResolvedValue({ situacao: 'aprovada' } as never)

    await expect(service.enviarEtapa('u1', entrada)).rejects.toThrow(ValidationError)
    expect(prismaMock.etapaNivel.upsert).not.toHaveBeenCalled()
  })

  it('deve recusar envio em matrícula encerrada', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({
      situacao: 'concluida',
      trilhaId: 't',
      nivelAtualId: 'n1',
    } as never)

    await expect(service.enviarEtapa('u1', entrada)).rejects.toThrow(ValidationError)
  })
})

describe('enviarCertificado', () => {
  const entrada = { matriculaId: MATRICULA, certificadoId: CERTIFICADO, url: 'https://cert' }

  it('deve enviar o certificado pedido pelo nível', async () => {
    prismaMock.envioCertificado.findUnique.mockResolvedValue(null)

    await service.enviarCertificado('u1', entrada)

    expect(prismaMock.envioCertificado.upsert.mock.calls[0][0].create).toMatchObject({
      certificadoId: CERTIFICADO,
      url: 'https://cert',
      situacao: 'enviada',
    })
  })

  it('deve recusar certificado que o nível não pede', async () => {
    await expect(
      service.enviarCertificado('u1', { ...entrada, certificadoId: 'outro' }),
    ).rejects.toThrow('não é pedido')
  })

  it('deve recusar em matrícula encerrada', async () => {
    prismaMock.matricula.findFirst.mockResolvedValue({
      situacao: 'cancelada',
      trilhaId: 't',
      nivelAtualId: 'n1',
    } as never)

    await expect(service.enviarCertificado('u1', entrada)).rejects.toThrow(ValidationError)
  })
})
