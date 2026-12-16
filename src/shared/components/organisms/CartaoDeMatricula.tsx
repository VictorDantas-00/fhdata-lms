import {
  type EstadoDaAcao,
  FormularioComEstado,
} from '@/shared/components/molecules/FormularioComEstado'
import { PainelDoNivel, type ProgressoDoNivel } from '@/shared/components/organisms/PainelDoNivel'

type Acao = (estado: EstadoDaAcao, formData: FormData) => Promise<EstadoDaAcao>

export interface MatriculaDoCartao {
  id: string
  trilha: string
  tipoTrilha: 'basico' | 'carreira'
  situacao: 'ativa' | 'concluida' | 'cancelada'
  nivelAtual: string | null
}

interface CartaoDeMatriculaProps {
  matricula: MatriculaDoCartao
  progresso?: ProgressoDoNivel
  acoes: { promover: Acao; concluir: Acao; cancelar: Acao }
}

const SITUACAO = { ativa: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada' } as const

export function CartaoDeMatricula({ matricula, progresso, acoes }: CartaoDeMatriculaProps) {
  const ativa = matricula.situacao === 'ativa'
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold">
          {matricula.trilha}
          {matricula.nivelAtual && (
            <span className="font-normal text-slate-600"> · {matricula.nivelAtual}</span>
          )}
        </h3>
        <span className="text-sm text-slate-600">{SITUACAO[matricula.situacao]}</span>
      </header>
      {ativa && progresso && <PainelDoNivel progresso={progresso} />}
      {ativa && (
        <div className="flex flex-wrap gap-3">
          {matricula.tipoTrilha === 'carreira' && (
            <FormularioComEstado acao={acoes.promover} rotuloDoBotao="Promover ao próximo nível" />
          )}
          <FormularioComEstado
            acao={acoes.concluir}
            rotuloDoBotao="Concluir matrícula"
            variante="discreto"
          />
          <FormularioComEstado
            acao={acoes.cancelar}
            rotuloDoBotao="Cancelar matrícula"
            variante="perigo"
          />
        </div>
      )}
    </article>
  )
}
