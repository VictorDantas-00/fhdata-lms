// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/api/health/route'
import { duracaoOperacaoSegundos, requisicoesTotal } from '@/shared/lib/metrics'

vi.mock('@/shared/lib/metrics', () => ({
  requisicoesTotal: { add: vi.fn() },
  duracaoOperacaoSegundos: { record: vi.fn() },
}))

const contador = vi.mocked(requisicoesTotal)
const histograma = vi.mocked(duracaoOperacaoSegundos)

describe('GET /api/health', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('quando é chamada', () => {
    it('deve responder 200 com o status ok', async () => {
      const resposta = await GET()

      expect(resposta.status).toBe(200)
      await expect(resposta.json()).resolves.toEqual({ status: 'ok' })
    })

    it('deve contar uma requisição rotulada com a rota', async () => {
      await GET()

      expect(contador.add).toHaveBeenCalledWith(1, { rota: 'health' })
    })

    it('deve registrar a duração rotulada com a rota', async () => {
      await GET()

      expect(histograma.record).toHaveBeenCalledWith(expect.any(Number), { rota: 'health' })
    })

    it('deve registrar a duração em segundos, nunca negativa', async () => {
      await GET()

      const [duracao] = histograma.record.mock.calls[0]
      expect(duracao).toBeGreaterThanOrEqual(0)
      expect(duracao).toBeLessThan(1)
    })

    it('deve instrumentar uma vez por chamada', async () => {
      await GET()
      await GET()

      expect(contador.add).toHaveBeenCalledTimes(2)
      expect(histograma.record).toHaveBeenCalledTimes(2)
    })
  })
})
