// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

import robots from '@/app/robots'

describe('robots.txt', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
  })

  describe('quando a URL base vem do ambiente', () => {
    it('deve apontar o sitemap para o domínio configurado', () => {
      vi.stubEnv('NEXT_PUBLIC_BASE_URL', 'https://fhlearn.com.br')

      expect(robots().sitemap).toBe('https://fhlearn.com.br/sitemap.xml')
    })
  })

  describe('quando a URL base não está configurada', () => {
    it('deve cair no domínio de exemplo em vez de gerar uma URL quebrada', () => {
      vi.stubEnv('NEXT_PUBLIC_BASE_URL', undefined)

      expect(robots().sitemap).toBe('https://your-domain.com/sitemap.xml')
    })
  })

  describe('quando declara as regras', () => {
    it('deve liberar a raiz para qualquer agente', () => {
      const [regra] = robots().rules as Array<{ userAgent: string; allow: string }>

      expect(regra.userAgent).toBe('*')
      expect(regra.allow).toBe('/')
    })

    it('nunca deve liberar admin, api e private à indexação', () => {
      const [regra] = robots().rules as Array<{ disallow: string[] }>

      expect(regra.disallow).toEqual(['/admin', '/api/', '/private/'])
    })
  })
})
