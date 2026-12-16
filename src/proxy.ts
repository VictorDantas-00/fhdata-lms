import { NextRequest, NextResponse } from 'next/server'

// Fechado por padrão (padrão de segurança FH: toda rota nova nasce protegida). Enquanto
// a autenticação não existe, o /admin não abre para ninguém; quando ela chegar, este
// bloqueio vira authenticate + authorize por papel.
const PREFIXOS_FECHADOS_SEM_AUTENTICACAO = ['/admin']

function estaFechado(caminho: string): boolean {
  return PREFIXOS_FECHADOS_SEM_AUTENTICACAO.some(
    (prefixo) => caminho === prefixo || caminho.startsWith(`${prefixo}/`),
  )
}

export async function proxy(req: NextRequest) {
  // Os security headers estáticos moram em `next.config.ts` (headers()).
  // Este ponto fica reservado para o que precisa ser por request.

  // await rateLimit(req)

  // 404 em vez de 401: não confirma que a área administrativa existe.
  if (estaFechado(req.nextUrl.pathname)) return new NextResponse(null, { status: 404 })

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}
