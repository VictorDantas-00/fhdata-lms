import type { NextConfig } from 'next'

/**
 * Security headers — baseline padrão do boilerplate.
 *
 * Estes headers são genéricos e seguros para qualquer app, então já vêm ativos.
 * São aplicados a TODAS as respostas (páginas, route handlers e assets) porque
 * `headers()` é verificado antes do filesystem. Ref.: `node_modules/next/dist/
 * docs/01-app/03-api-reference/05-config/01-next-config-js/headers.md`.
 *
 * A CSP está ligada na versão sem nonce. Guia oficial: `node_modules/next/dist/docs/
 * 01-app/02-guides/content-security-policy.md`.
 */
const isDev = process.env.NODE_ENV === 'development'

const securityHeaders = [
  // Só HTTPS, incluindo subdomínios, por 2 anos. Só tem efeito sob HTTPS —
  // em dev (http://localhost) o browser ignora, então é seguro deixar ativo.
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  // Impede o browser de "adivinhar" o Content-Type (mitiga alguns XSS).
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // Anti-clickjacking. Fallback do `frame-ancestors 'none'` da CSP para browsers
  // antigos. DENY porque o LMS nunca é embutido em iframe.
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // Quanto do Referer vaza ao navegar para outra origem.
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // Desliga APIs sensíveis do browser por padrão. Libere só o que a app usar.
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },

  // CSP sem nonce (guia "Without Nonces" do Next 16): mantém as páginas estáticas.
  // 'unsafe-inline' em script é o custo de não usar nonce; trocar por nonce no proxy
  // quando a app tiver conteúdo enviado por usuário. Ver ADR-0001.
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' blob: data:",
      "font-src 'self'",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      ...(isDev ? [] : ['upgrade-insecure-requests']),
    ].join('; '),
  },
  // Plataforma interna: fora de buscador mesmo se o robots.txt for ignorado.
  {
    key: 'X-Robots-Tag',
    value: 'noindex, nofollow',
  },
]

const nextConfig: NextConfig = {
  // Remove o header `X-Powered-By: Next.js` — não exponha o framework/versão.
  poweredByHeader: false,

  // Gera `.next/standalone`: um server.js próprio com só os módulos
  // realmente usados em runtime (file tracing), em vez da imagem Docker
  // copiar node_modules inteiro (dev deps incluídas). Ver ADR-0037 e o
  // estágio `runner` do Dockerfile, que depende deste output existir.
  output: 'standalone',

  async headers() {
    return [
      {
        // Aplica o baseline a todas as rotas.
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default nextConfig
