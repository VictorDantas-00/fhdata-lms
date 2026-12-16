import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as matriculas from '@/server/matriculas/matriculas.controller'
import * as service from '@/server/matriculas/matriculas.service'

vi.mock('@/server/db/prisma', () => ({ prisma: {} }))
vi.mock('@/server/matriculas/matriculas.service')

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

describe('matriculas.controller', () => {
  it('deve matricular com o nível sugerido quando nada foi escolhido', async () => {
    vi.mocked(service.matricular).mockResolvedValue({ trilha: 'Back-end' } as never)

    const estado = await matriculas.matricular(
      ADMIN,
      'p1',
      formulario({ trilhaId: UUID, nivelId: '' }),
    )

    expect(estado).toEqual({ sucesso: 'Matrícula em Back-end criada.' })
    expect(service.matricular).toHaveBeenCalledWith(ADMIN, 'p1', { trilhaId: UUID, nivelId: null })
  })

  it('deve pedir a trilha quando ela não foi escolhida', async () => {
    const estado = await matriculas.matricular(
      ADMIN,
      'p1',
      formulario({ trilhaId: '', nivelId: '' }),
    )

    expect(estado.campos?.trilhaId).toEqual(['Escolha uma trilha.'])
    expect(service.matricular).not.toHaveBeenCalled()
  })

  it('deve encerrar e promover', async () => {
    expect((await matriculas.encerrarMatricula(ADMIN, 'm1', 'concluida')).sucesso).toBe(
      'Matrícula concluída.',
    )
    expect((await matriculas.encerrarMatricula(ADMIN, 'm1', 'cancelada')).sucesso).toBe(
      'Matrícula cancelada.',
    )
    expect((await matriculas.promover(ADMIN, 'm1')).sucesso).toBe('Promoção registrada.')
  })

  it('deve repassar consultas ao service', async () => {
    await matriculas.listarTrilhas()
    await matriculas.matriculasDaPessoa('p1')

    expect(service.listarTrilhas).toHaveBeenCalled()
    expect(service.matriculasDaPessoa).toHaveBeenCalledWith('p1')
  })
})
