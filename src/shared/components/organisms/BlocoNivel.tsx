import type { NivelDaTrilhaDTO } from '@/server/catalogo/catalogo.controller'
import { CartaoCertificado } from '@/shared/components/molecules/CartaoCertificado'
import { type CorDaAreaVisual, estiloDaArea } from '@/shared/lib/cores-da-area'

interface BlocoNivelProps {
  nivel: NivelDaTrilhaDTO
  ordem: number
  cor: CorDaAreaVisual
}

function ListaSimples({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-800">{titulo}</h4>
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-700">
        {itens.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function Certificados({ nivel }: { nivel: NivelDaTrilhaDTO }) {
  if (nivel.certificados.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-500">
        Sem curso externo neste nível: a evidência é a verificação no projeto.
      </p>
    )
  }
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {nivel.certificados.map((certificado) => (
        <CartaoCertificado key={certificado.id} certificado={certificado} />
      ))}
    </div>
  )
}

export function BlocoNivel({ nivel, ordem, cor }: BlocoNivelProps) {
  const estilo = estiloDaArea(cor)
  return (
    <section
      aria-labelledby={`nivel-${nivel.id}`}
      className={`rounded-xl border-l-8 bg-white p-5 shadow-sm ${estilo.borda}`}
    >
      <p className={`font-mono text-xs uppercase tracking-wide ${estilo.texto}`}>Nível {ordem}</p>
      <h3 id={`nivel-${nivel.id}`} className="text-xl font-bold text-slate-900">
        {nivel.nome}
      </h3>
      <p className="mt-1 text-sm text-slate-600">{nivel.autonomia}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <ListaSimples titulo="O que domina" itens={nivel.domina} />
        <ListaSimples titulo="Erros comuns" itens={nivel.erros} />
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div>
          <dt className="font-semibold text-slate-800">Exercício</dt>
          <dd className="text-slate-700">{nivel.exercicio}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800">Verificação</dt>
          <dd className="text-slate-700">{nivel.verificacao}</dd>
        </div>
        {nivel.criterioPromocao && (
          <div>
            <dt className="font-semibold text-slate-800">Para subir de nível</dt>
            <dd className="text-slate-700">{nivel.criterioPromocao}</dd>
          </div>
        )}
      </dl>
      <h4 className="mt-5 mb-2 text-sm font-semibold text-slate-800">Cursos e certificados</h4>
      <Certificados nivel={nivel} />
    </section>
  )
}
