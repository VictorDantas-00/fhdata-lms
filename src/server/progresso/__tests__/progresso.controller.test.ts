import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as progresso from '@/server/progresso/progresso.controller'
import * as service from '@/server/progresso/progresso.service'

vi.mock('@/server/db/prisma', () => ({ prisma: {} }))
vi.mock('@/server/progresso/progresso.service')
vi.mock('@/server/progresso/avaliacoes.service')

const ADMIN = { id: 'admin-1', papel: 'admin' as const }
const UUID = 'a0000000-0000-4000-8000-000000000001'

function formulario(campos: Record<string, string>): FormData {
  const dados = new FormData()
  for (const [campo, valor] of Object.entries(campos)) dados.set(campo, valor)
  return dados
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('progresso.controller — envio', () => {
  it('deve enviar etapa com link opcional vazio', async () => {
    const estado = await progresso.enviarEtapa(
      'u1',
      formulario({ matriculaId: UUID, tipo: 'exercicio', evidenciaUrl: '' }),
    )

    expect(estado.sucesso).toBe('Enviado para avaliação.')
    expect(service.enviarEtapa).toHaveBeenCalledWith('u1', {
      matriculaId: UUID,
      tipo: 'exercicio',
      evidenciaUrl: null,
    })
  })

  it('deve validar a etapa enviada', async () => {
    const estado = await progresso.enviarEtapa(
      'u1',
      formulario({ matriculaId: 'x', tipo: 'outro' }),
    )

    expect(estado.campos).toBeDefined()
    expect(service.enviarEtapa).not.toHaveBeenCalled()
  })

  it('deve recusar link que não é http', async () => {
    const estado = await progresso.enviarCertificado(
      'u1',
      formulario({ matriculaId: UUID, certificadoId: UUID, url: 'javascript:alert(1)' }),
    )

    expect(estado.campos?.url).toBeDefined()
    expect(service.enviarCertificado).not.toHaveBeenCalled()
  })

  it('deve enviar certificado com link válido', async () => {
    const estado = await progresso.enviarCertificado(
      'u1',
      formulario({ matriculaId: UUID, certificadoId: UUID, url: 'https://cert.example/1' }),
    )

    expect(estado.sucesso).toContain('Certificado enviado')
  })
})

describe('progresso.controller — avaliação', () => {
  it('deve exigir comentário na recusa', async () => {
    const estado = await progresso.avaliar(
      ADMIN,
      formulario({ alvo: 'etapa', id: UUID, decisao: 'recusada', comentario: ' ' }),
    )

    expect(estado.campos?.comentario).toEqual(['Explique o motivo da recusa.'])
  })

  it('deve aprovar sem comentário', async () => {
    const estado = await progresso.avaliar(
      ADMIN,
      formulario({ alvo: 'certificado', id: UUID, decisao: 'aprovada', comentario: '' }),
    )

    expect(estado).toEqual({ sucesso: 'Aprovado.' })
  })

  it('deve recusar com comentário e repassar consultas', async () => {
    const estado = await progresso.avaliar(
      ADMIN,
      formulario({ alvo: 'etapa', id: UUID, decisao: 'recusada', comentario: 'Faltou teste' }),
    )
    await progresso.listarPendentes(ADMIN)
    await progresso.listarAvaliacoesRecentes(ADMIN)
    await progresso.progressoDoNivelAtual('m1')

    expect(estado).toEqual({ sucesso: 'Recusado.' })
    expect(service.progressoDoNivelAtual).toHaveBeenCalledWith('m1')
  })
})
