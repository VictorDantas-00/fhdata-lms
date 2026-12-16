// @vitest-environment node
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { config, proxy } from '@/proxy'

describe('Proxy de borda', () => {
  describe('quando a rota é de admin e ainda não há autenticação', () => {
    it.each(['/admin', '/admin/usuarios', '/admin/'])(
      'deve responder 404 para %s',
      async (caminho) => {
        const resposta = await proxy(new NextRequest(`https://exemplo.test${caminho}`))

        expect(resposta.status).toBe(404)
        expect(resposta.headers.get('x-middleware-next')).toBeNull()
      },
    )

    it('não deve confundir rota parecida com o prefixo fechado', async () => {
      const resposta = await proxy(new NextRequest('https://exemplo.test/administracao'))

      expect(resposta.headers.get('x-middleware-next')).toBe('1')
    })
  })

  describe('quando a rota é de API', () => {
    it('deve seguir o fluxo sem redirecionar', async () => {
      const resposta = await proxy(new NextRequest('https://exemplo.test/api/health'))

      expect(resposta.headers.get('x-middleware-next')).toBe('1')
      expect(resposta.headers.get('location')).toBeNull()
    })
  })

  describe('quando declara onde roda', () => {
    it('deve interceptar as rotas de admin e de API', () => {
      expect(config.matcher).toEqual(['/admin/:path*', '/api/:path*'])
    })
  })
})
