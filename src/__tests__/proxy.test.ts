// @vitest-environment node
import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { config, proxy } from '@/proxy'

function requisicao(caminho: string, comSessao = false): NextRequest {
  const headers = comSessao ? { cookie: 'fh_sessao=qualquer' } : undefined
  return new NextRequest(`https://exemplo.test${caminho}`, { headers })
}

describe('Proxy de borda', () => {
  describe('quando a rota é de admin e não há cookie de sessão', () => {
    it.each(['/admin', '/admin/pessoas', '/admin/'])(
      'deve responder 404 para %s',
      async (caminho) => {
        const resposta = await proxy(requisicao(caminho))

        expect(resposta.status).toBe(404)
        expect(resposta.headers.get('x-middleware-next')).toBeNull()
      },
    )

    it('não deve confundir rota parecida com o prefixo fechado', async () => {
      const resposta = await proxy(requisicao('/administracao'))

      expect(resposta.headers.get('x-middleware-next')).toBe('1')
    })
  })

  describe('quando há cookie de sessão', () => {
    it('deve deixar o layout conferir a sessão e o papel', async () => {
      const resposta = await proxy(requisicao('/admin', true))

      expect(resposta.headers.get('x-middleware-next')).toBe('1')
    })
  })

  describe('quando a rota exige login e não há sessão', () => {
    it('deve redirecionar para o login', async () => {
      const resposta = await proxy(requisicao('/minha-trilha'))

      expect(resposta.status).toBe(307)
      expect(resposta.headers.get('location')).toBe('https://exemplo.test/login')
    })
  })

  describe('quando a rota é de API', () => {
    it('deve seguir o fluxo sem redirecionar', async () => {
      const resposta = await proxy(requisicao('/api/health'))

      expect(resposta.headers.get('x-middleware-next')).toBe('1')
      expect(resposta.headers.get('location')).toBeNull()
    })
  })

  describe('quando declara onde roda', () => {
    it('deve interceptar admin, área logada e API', () => {
      expect(config.matcher).toEqual(['/admin/:path*', '/minha-trilha/:path*', '/api/:path*'])
    })
  })
})
