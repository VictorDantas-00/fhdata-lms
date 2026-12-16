import type { CertificadoDTO } from '@/server/catalogo/catalogo.controller'
import { EtiquetaCredencial } from '@/shared/components/atoms/EtiquetaCredencial'
import { LinkExterno } from '@/shared/components/atoms/LinkExterno'

export function CartaoCertificado({ certificado }: { certificado: CertificadoDTO }) {
  const linksExtras = certificado.links ?? []
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaCredencial tipo={certificado.tipo} />
        <span className="text-xs text-slate-500">{certificado.emissor}</span>
      </div>
      <h4 className="mt-1 font-semibold text-slate-900">
        <LinkExterno href={certificado.url}>{certificado.nome}</LinkExterno>
      </h4>
      <p className="mt-1 text-sm text-slate-600">{certificado.nota}</p>
      {linksExtras.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label={`Links de ${certificado.nome}`}>
          {linksExtras.map((link) => (
            <li key={link.url}>
              <LinkExterno
                href={link.url}
                className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs"
              >
                {link.titulo}
              </LinkExterno>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
