import { beforeEach, describe, expect, it, vi } from 'vitest'

import { prisma } from '@/server/db/prisma'
import { NotFoundError } from '@/server/http/errors'
import * as service from '@/server/progresso/avaliacoes.service'

vi.mock('@/server/db/prisma', () => {
  const cliente = {
    etapaNivel: { findFirst: vi.fn(), updateMany: vi.fn(), findMany: vi.fn() },
    envioCertificado: { findFirst: vi.fn(), updateMany: vi.fn(), findMany: vi.fn() },
    avaliacao: { create: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(),
  }
  return { prisma: cliente }
})

const prismaMock = vi.mocked(prisma, true)
const ADMIN = { id: 'admin-1', papel: 'admin' as const }
const GESTOR = { id: 'gestor-1', papel: 'gestor' as const }

beforeEach(() => {
  vi.clearAllMocks()
  prismaMock.$transaction.mockImplementation((async (acao: (tx: typeof prisma) => unknown) =>
    acao(prisma)) as never)
  prismaMock.etapaNivel.updateMany.mockResolvedValue({ count: 1 })
  prismaMock.envioCertificado.updateMany.mockResolvedValue({ count: 1 })
})

describe('avaliar', () => {
  it('deve buscar só o que o ator pode avaliar e nunca a própria entrega', async () => {
    prismaMock.etapaNivel.findFirst.mockResolvedValue({ evidenciaUrl: 'https://repo' } as never)

    await service.avaliar(GESTOR, {
      alvo: 'etapa',
      id: 'e1',
      decisao: 'aprovada',
      comentario: null,
    })

    expect(prismaMock.etapaNivel.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'e1',
        situacao: 'enviada',
        matricula: { usuario: { gestorId: 'gestor-1', NOT: { id: 'gestor-1' } } },
      },
      select: { evidenciaUrl: true },
    })
  })

  it('deve mudar a situação e gravar o histórico com o link avaliado, na mesma transação', async () => {
    prismaMock.etapaNivel.findFirst.mockResolvedValue({ evidenciaUrl: 'https://repo' } as never)

    await service.avaliar(ADMIN, {
      alvo: 'etapa',
      id: 'e1',
      decisao: 'recusada',
      comentario: 'Faltou teste',
    })

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1)
    expect(prismaMock.etapaNivel.updateMany.mock.calls[0][0]).toMatchObject({
      where: { id: 'e1', situacao: 'enviada' },
      data: { situacao: 'recusada', comentario: 'Faltou teste', avaliadorId: 'admin-1' },
    })
    expect(prismaMock.avaliacao.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        etapaId: 'e1',
        decisao: 'recusada',
        comentario: 'Faltou teste',
        linkAvaliado: 'https://repo',
        avaliadorId: 'admin-1',
      }),
    })
  })
})

describe('avaliar certificado', () => {
  it('deve registrar a avaliação de certificado pela origem envio', async () => {
    prismaMock.envioCertificado.findFirst.mockResolvedValue({ url: 'https://cert' } as never)

    await service.avaliar(ADMIN, {
      alvo: 'certificado',
      id: 'c1',
      decisao: 'aprovada',
      comentario: null,
    })

    expect(prismaMock.envioCertificado.updateMany.mock.calls[0][0].data).toMatchObject({
      avaliadoEm: expect.any(Date),
    })
    expect(prismaMock.avaliacao.create.mock.calls[0][0].data).toMatchObject({
      envioId: 'c1',
      linkAvaliado: 'https://cert',
    })
  })
})

describe('avaliar — casos de borda', () => {
  it('deve guardar link nulo quando a verificação foi ao vivo', async () => {
    prismaMock.etapaNivel.findFirst.mockResolvedValue({ evidenciaUrl: null } as never)

    await service.avaliar(ADMIN, { alvo: 'etapa', id: 'e1', decisao: 'aprovada', comentario: null })

    expect(prismaMock.avaliacao.create.mock.calls[0][0].data.linkAvaliado).toBeNull()
  })

  it('deve lançar NotFoundError e não gravar nada quando o item não está disponível', async () => {
    prismaMock.etapaNivel.findFirst.mockResolvedValue(null)

    await expect(
      service.avaliar(ADMIN, { alvo: 'etapa', id: 'e1', decisao: 'aprovada', comentario: null }),
    ).rejects.toThrow(NotFoundError)
    expect(prismaMock.avaliacao.create).not.toHaveBeenCalled()
  })

  it('deve lançar NotFoundError quando outra pessoa avaliou no meio do caminho', async () => {
    prismaMock.envioCertificado.findFirst.mockResolvedValue({ url: 'https://cert' } as never)
    prismaMock.envioCertificado.updateMany.mockResolvedValue({ count: 0 })

    await expect(
      service.avaliar(ADMIN, {
        alvo: 'certificado',
        id: 'c1',
        decisao: 'aprovada',
        comentario: null,
      }),
    ).rejects.toThrow(NotFoundError)
    expect(prismaMock.avaliacao.create).not.toHaveBeenCalled()
  })
})

describe('listarPendentes', () => {
  it('deve juntar etapas e certificados com o contexto de quem enviou', async () => {
    const contexto = {
      matricula: { usuario: { nome: 'Bia' }, trilha: { nome: 'Back-end' } },
      trilhaNivel: { nivel: { nome: 'Júnior' } },
    }
    prismaMock.etapaNivel.findMany.mockResolvedValue([
      { id: 'e1', tipo: 'verificacao', evidenciaUrl: null, enviadaEm: new Date(), ...contexto },
    ] as never)
    prismaMock.envioCertificado.findMany.mockResolvedValue([
      {
        id: 'c1',
        url: 'https://c',
        enviadoEm: new Date(),
        requisito: { certificado: { nome: 'SQL' } },
        ...contexto,
      },
    ] as never)

    const pendentes = await service.listarPendentes(ADMIN)

    expect(pendentes.map(({ alvo, item, pessoa }) => ({ alvo, item, pessoa }))).toEqual([
      { alvo: 'etapa', item: 'Verificação', pessoa: 'Bia' },
      { alvo: 'certificado', item: 'SQL', pessoa: 'Bia' },
    ])
  })
})

describe('listarAvaliacoesRecentes', () => {
  const comum = { avaliador: { nome: 'Gil' }, comentario: null, createdAt: new Date() }

  it('deve mostrar as últimas avaliações do que o ator enxerga', async () => {
    prismaMock.avaliacao.findMany.mockResolvedValue([
      {
        id: 'a1',
        decisao: 'aprovada',
        ...comum,
        etapa: { tipo: 'exercicio', matricula: { usuario: { nome: 'Bia' } } },
        envio: null,
      },
      {
        id: 'a2',
        decisao: 'recusada',
        ...comum,
        etapa: null,
        envio: {
          matricula: { usuario: { nome: 'Caio' } },
          requisito: { certificado: { nome: 'SQL' } },
        },
      },
      { id: 'a3', decisao: 'aprovada', ...comum, etapa: null, envio: null },
    ] as never)

    const recentes = await service.listarAvaliacoesRecentes(GESTOR)

    expect(recentes.map(({ pessoa, item, avaliador }) => ({ pessoa, item, avaliador }))).toEqual([
      { pessoa: 'Bia', item: 'Exercício', avaliador: 'Gil' },
      { pessoa: 'Caio', item: 'SQL', avaliador: 'Gil' },
      { pessoa: '—', item: '—', avaliador: 'Gil' },
    ])
    expect(prismaMock.avaliacao.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [
            { etapa: { matricula: { usuario: { gestorId: 'gestor-1' } } } },
            { envio: { matricula: { usuario: { gestorId: 'gestor-1' } } } },
          ],
        },
        take: 20,
      }),
    )
  })
})
