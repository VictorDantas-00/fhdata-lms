// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { carregouOSdk } = vi.hoisted(() => ({ carregouOSdk: vi.fn() }))

vi.mock('../instrumentation.node', () => {
  carregouOSdk()
  return {}
})

async function registrarCom(runtime: string | undefined): Promise<void> {
  vi.resetModules()
  vi.stubEnv('NEXT_RUNTIME', runtime)
  const { register } = await import('@/instrumentation')
  await register()
}

describe('Registro da instrumentação', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllEnvs()
  })

  describe('quando o runtime é Node', () => {
    it('deve carregar o SDK do OpenTelemetry', async () => {
      await registrarCom('nodejs')

      expect(carregouOSdk).toHaveBeenCalledTimes(1)
    })
  })

  describe('quando o runtime não é Node', () => {
    it('nunca deve carregar o SDK no Edge: o NodeSDK não roda lá', async () => {
      await registrarCom('edge')

      expect(carregouOSdk).not.toHaveBeenCalled()
    })

    it('nunca deve carregar o SDK quando o runtime não está definido', async () => {
      await registrarCom(undefined)

      expect(carregouOSdk).not.toHaveBeenCalled()
    })
  })
})
