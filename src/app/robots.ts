import type { MetadataRoute } from 'next'

// Plataforma interna: guarda quem faz qual curso, então nada é indexado por buscador.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', disallow: '/' }],
  }
}
