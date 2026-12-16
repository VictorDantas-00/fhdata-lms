// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { opcoesRecebidas } = vi.hoisted(() => ({ opcoesRecebidas: [] as unknown[] }))

vi.mock('@prisma/client', () => ({
  PrismaClient: class PrismaClientFalso {
    constructor(opcoes: unknown) {
      opcoesRecebidas.push(opcoes)
    }
  },
}))

const globalComPrisma = globalThis as { prisma?: unknown }

async function importarCom(nodeEnv: string): Promise<{ prisma: unknown }> {
  vi.resetModules()
  vi.stubEnv('NODE_ENV', nodeEnv)
  return await import('@/server/db/prisma')
}

describe('Singleton do Prisma', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    delete globalComPrisma.prisma
    opcoesRecebidas.length = 0
  })

  describe('quando o ambiente não é produção', () => {
    it('deve guardar a instância no globalThis para sobreviver ao hot-reload', async () => {
      const { prisma } = await importarCom('development')

      expect(globalComPrisma.prisma).toBe(prisma)
    })

    it('deve reusar a instância já guardada em vez de abrir outra conexão', async () => {
      const primeira = await importarCom('development')
      const segunda = await importarCom('development')

      expect(segunda.prisma).toBe(primeira.prisma)
      expect(opcoesRecebidas).toHaveLength(1)
    })

    it('deve logar warn e error em desenvolvimento', async () => {
      await importarCom('development')

      expect(opcoesRecebidas[0]).toEqual({ log: ['warn', 'error'] })
    })

    it('deve logar apenas error fora de desenvolvimento', async () => {
      await importarCom('test')

      expect(opcoesRecebidas[0]).toEqual({ log: ['error'] })
    })
  })

  describe('quando o ambiente é produção', () => {
    it('nunca deve pendurar a instância no globalThis', async () => {
      await importarCom('production')

      expect(globalComPrisma.prisma).toBeUndefined()
    })

    it('deve logar apenas error', async () => {
      await importarCom('production')

      expect(opcoesRecebidas[0]).toEqual({ log: ['error'] })
    })
  })
})
