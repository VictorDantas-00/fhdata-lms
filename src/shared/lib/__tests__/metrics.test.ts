// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getMeter, meterFalso } = vi.hoisted(() => {
  const meterFalso = {
    createCounter: vi.fn(() => ({ add: vi.fn() })),
    createHistogram: vi.fn(() => ({ record: vi.fn() })),
  }
  return { getMeter: vi.fn(() => meterFalso), meterFalso }
})

vi.mock('@opentelemetry/api', () => ({ metrics: { getMeter } }))

async function importarModulo(): Promise<unknown> {
  vi.resetModules()
  return await import('@/shared/lib/metrics')
}

describe('Instrumentos de métrica compartilhados', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllEnvs()
  })

  describe('quando identifica o meter', () => {
    it('deve usar o nome do serviço informado pelo ambiente', async () => {
      vi.stubEnv('OTEL_SERVICE_NAME', 'fh-learn')

      await importarModulo()

      expect(getMeter).toHaveBeenCalledWith('fh-learn')
    })

    it('deve cair em "app" quando o ambiente não informa o nome', async () => {
      vi.stubEnv('OTEL_SERVICE_NAME', undefined)

      await importarModulo()

      expect(getMeter).toHaveBeenCalledWith('app')
    })
  })

  describe('quando cria os instrumentos', () => {
    it('deve criar o contador de requisições com o sufixo _total', async () => {
      await importarModulo()

      expect(meterFalso.createCounter).toHaveBeenCalledWith('requisicoes_total', {
        description: 'Total de requisições atendidas',
      })
    })

    it('deve criar o histograma de duração declarando a unidade em segundos', async () => {
      await importarModulo()

      expect(meterFalso.createHistogram).toHaveBeenCalledWith('operacao_duracao_segundos', {
        description: 'Duração de uma operação de negócio',
        unit: 's',
      })
    })

    it('deve criar cada instrumento uma única vez por módulo', async () => {
      await importarModulo()

      expect(meterFalso.createCounter).toHaveBeenCalledTimes(1)
      expect(meterFalso.createHistogram).toHaveBeenCalledTimes(1)
    })
  })
})
