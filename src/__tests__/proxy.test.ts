// @vitest-environment node
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { config, proxy } from '@/proxy'

describe('Proxy de borda', () => {
  describe('quando uma requisição passa', () => {
    it('deve seguir o fluxo sem interromper a requisição', async () => {
      const resposta = await proxy(new NextRequest('https://exemplo.test/admin'))

      expect(resposta.status).toBe(200)
      expect(resposta.headers.get('x-middleware-next')).toBe('1')
    })

    it('nunca deve redirecionar no esqueleto: auth ainda não está fiada', async () => {
      const resposta = await proxy(new NextRequest('https://exemplo.test/api/health'))

      expect(resposta.headers.get('location')).toBeNull()
    })
  })

  describe('quando declara onde roda', () => {
    it('deve interceptar as rotas de admin e de API', () => {
      expect(config.matcher).toEqual(['/admin/:path*', '/api/:path*'])
    })
  })
})
