'use client'

import { type ReactNode, useActionState } from 'react'

export interface EstadoDaAcao {
  erro?: string
  sucesso?: string
  senhaTemporaria?: string
  campos?: Record<string, string[] | undefined>
}

interface FormularioComEstadoProps {
  acao: (estado: EstadoDaAcao, formData: FormData) => Promise<EstadoDaAcao>
  rotuloDoBotao: string
  children?: ReactNode
  className?: string
  variante?: 'principal' | 'discreto' | 'perigo'
}

const ESTILO_DO_BOTAO = {
  principal: 'bg-slate-900 text-white hover:bg-slate-700',
  discreto: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
  perigo: 'border border-red-300 bg-white text-red-700 hover:bg-red-50',
} as const

export function FormularioComEstado({
  acao,
  rotuloDoBotao,
  children,
  className = '',
  variante = 'principal',
}: FormularioComEstadoProps) {
  const [estado, executar, enviando] = useActionState(acao, {})
  const errosDosCampos = Object.values(estado.campos ?? {})
    .flat()
    .filter(Boolean)

  return (
    <form action={executar} className={`flex flex-col gap-3 ${className}`}>
      {children}
      <button
        type="submit"
        disabled={enviando}
        className={`self-start rounded-md px-4 py-2 text-sm font-medium disabled:opacity-60 ${ESTILO_DO_BOTAO[variante]}`}
      >
        {enviando ? 'Enviando…' : rotuloDoBotao}
      </button>
      <div aria-live="polite" className="text-sm">
        {estado.erro && <p className="text-red-700">{estado.erro}</p>}
        {errosDosCampos.map((mensagem) => (
          <p key={mensagem} className="text-red-700">
            {mensagem}
          </p>
        ))}
        {estado.sucesso && <p className="text-emerald-700">{estado.sucesso}</p>}
        {estado.senhaTemporaria && (
          <p className="mt-1 rounded-md bg-amber-50 p-2 text-amber-900">
            Senha temporária (aparece só agora, passe para a pessoa):{' '}
            <code className="font-mono font-semibold">{estado.senhaTemporaria}</code>
          </p>
        )}
      </div>
    </form>
  )
}
