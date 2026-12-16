// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const start = vi.fn()
  return {
    start,
    NodeSDK: vi.fn(function () {
      return { start }
    }),
    resourceFromAttributes: vi.fn((atributos: unknown) => ({ atributos })),
    PeriodicExportingMetricReader: vi.fn(function (opcoes: unknown) {
      return { opcoes }
    }),
    OTLPMetricExporter: vi.fn(function () {
      return { exportador: true }
    }),
  }
})

vi.mock('@opentelemetry/sdk-node', () => ({ NodeSDK: mocks.NodeSDK }))
vi.mock('@opentelemetry/resources', () => ({
  resourceFromAttributes: mocks.resourceFromAttributes,
}))
vi.mock('@opentelemetry/sdk-metrics', () => ({
  PeriodicExportingMetricReader: mocks.PeriodicExportingMetricReader,
}))
vi.mock('@opentelemetry/exporter-metrics-otlp-http', () => ({
  OTLPMetricExporter: mocks.OTLPMetricExporter,
}))
vi.mock('@opentelemetry/semantic-conventions', () => ({ ATTR_SERVICE_NAME: 'service.name' }))

async function importarModulo(): Promise<void> {
  vi.resetModules()
  await import('@/instrumentation.node')
}

describe('Inicialização do OpenTelemetry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllEnvs()
  })

  describe('quando o módulo é carregado', () => {
    it('deve iniciar o SDK, senão nada é exportado', async () => {
      await importarModulo()

      expect(mocks.start).toHaveBeenCalledTimes(1)
    })

    it('deve nomear o serviço com o que o ambiente informa', async () => {
      vi.stubEnv('OTEL_SERVICE_NAME', 'fh-learn')

      await importarModulo()

      expect(mocks.resourceFromAttributes).toHaveBeenCalledWith({ 'service.name': 'fh-learn' })
    })

    it('deve cair em "app" quando o ambiente não nomeia o serviço', async () => {
      vi.stubEnv('OTEL_SERVICE_NAME', undefined)

      await importarModulo()

      expect(mocks.resourceFromAttributes).toHaveBeenCalledWith({ 'service.name': 'app' })
    })

    it('deve exportar métricas a cada 15 segundos', async () => {
      await importarModulo()

      expect(mocks.PeriodicExportingMetricReader).toHaveBeenCalledWith(
        expect.objectContaining({ exportIntervalMillis: 15000 }),
      )
    })

    it('nunca deve fixar o endereço do collector no código', async () => {
      await importarModulo()

      expect(mocks.OTLPMetricExporter).toHaveBeenCalledWith()
    })
  })
})
