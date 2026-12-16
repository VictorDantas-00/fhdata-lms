import { NextRequest, NextResponse } from 'next/server'

export async function proxy(_req: NextRequest) {
  // Os security headers estáticos moram em `next.config.ts` (headers()).
  // Este ponto fica reservado para o que precisa ser por request — ex.: CSP
  // com nonce dinâmico. Ver o guia de CSP em node_modules/next/dist/docs/.

  // await rateLimit(req)

  // await authenticate(req)

  // await authorize(req)

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}
