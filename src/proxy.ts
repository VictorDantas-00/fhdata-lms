import { NextRequest, NextResponse } from 'next/server'

import { NOME_DO_COOKIE_DE_SESSAO } from '@/server/auth/token'

// Checagem otimista: aqui só se olha se existe cookie de sessão. Quem confere a sessão no
// banco e o papel é o layout de cada área (exigirLogin/exigirPapel), que roda no servidor
// a cada request. Sem cookie, o /admin responde 404 para não confirmar que existe (ADR-0040).
const PREFIXOS_DE_ADMIN = ['/admin']
const PREFIXOS_QUE_EXIGEM_LOGIN = ['/minha-trilha']

function comecaCom(caminho: string, prefixos: string[]): boolean {
  return prefixos.some((prefixo) => caminho === prefixo || caminho.startsWith(`${prefixo}/`))
}

export async function proxy(req: NextRequest) {
  // Os security headers estáticos moram em `next.config.ts` (headers()).
  const temSessao = req.cookies.has(NOME_DO_COOKIE_DE_SESSAO)
  const caminho = req.nextUrl.pathname

  if (!temSessao && comecaCom(caminho, PREFIXOS_DE_ADMIN)) {
    return new NextResponse(null, { status: 404 })
  }
  if (!temSessao && comecaCom(caminho, PREFIXOS_QUE_EXIGEM_LOGIN)) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/minha-trilha/:path*', '/api/:path*'],
}
