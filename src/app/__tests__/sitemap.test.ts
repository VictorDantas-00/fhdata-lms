// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import sitemap from '@/app/sitemap'

describe('sitemap.xml', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('quando a URL base vem do ambiente', () => {
    it('deve indexar o domínio configurado', () => {
      vi.stubEnv('NEXT_PUBLIC_BASE_URL', 'https://fhlearn.com.br')

      expect(sitemap()[0].url).toBe('https://fhlearn.com.br')
    })
  })

  describe('quando a URL base não está configurada', () => {
    it('deve cair no domínio de exemplo', () => {
      vi.stubEnv('NEXT_PUBLIC_BASE_URL', undefined)

      expect(sitemap()[0].url).toBe('https://your-domain.com')
    })
  })

  describe('quando descreve a entrada', () => {
    it('deve datar a entrada com o momento da geração', () => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date('2026-12-15T12:00:00.000Z'))

      expect(sitemap()[0].lastModified).toEqual(new Date('2026-12-15T12:00:00.000Z'))
    })

    it('deve marcar a raiz com prioridade máxima', () => {
      expect(sitemap()[0]).toMatchObject({ changeFrequency: 'yearly', priority: 1 })
    })

    it('deve trazer exatamente uma entrada no esqueleto', () => {
      expect(sitemap()).toHaveLength(1)
    })
  })
})
