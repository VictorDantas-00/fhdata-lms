import type { ReactNode } from 'react'

interface CampoDeFormularioProps {
  rotulo: string
  nome: string
  tipo?: 'text' | 'email' | 'password' | 'url'
  valorInicial?: string
  obrigatorio?: boolean
  autoComplete?: string
  dica?: ReactNode
}

export function CampoDeFormulario({
  rotulo,
  nome,
  tipo = 'text',
  valorInicial,
  obrigatorio = false,
  autoComplete,
  dica,
}: CampoDeFormularioProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-700">{rotulo}</span>
      <input
        name={nome}
        type={tipo}
        defaultValue={valorInicial}
        required={obrigatorio}
        autoComplete={autoComplete}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-black placeholder:text-slate-400 focus:border-slate-500 focus:outline-none"
      />
      {dica && <span className="text-xs text-slate-500">{dica}</span>}
    </label>
  )
}

interface OpcaoDeSelecao {
  id: string
  nome: string
}

interface CampoDeSelecaoProps {
  rotulo: string
  nome: string
  opcoes: OpcaoDeSelecao[]
  valorInicial?: string | null
  rotuloVazio?: string
}

export function CampoDeSelecao({
  rotulo,
  nome,
  opcoes,
  valorInicial,
  rotuloVazio,
}: CampoDeSelecaoProps) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-700">{rotulo}</span>
      <select
        name={nome}
        defaultValue={valorInicial ?? ''}
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-black"
      >
        {rotuloVazio !== undefined && <option value="">{rotuloVazio}</option>}
        {opcoes.map((opcao) => (
          <option key={opcao.id} value={opcao.id}>
            {opcao.nome}
          </option>
        ))}
      </select>
    </label>
  )
}
