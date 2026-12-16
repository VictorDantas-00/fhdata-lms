import { CampoDeFormulario, CampoDeSelecao } from '@/shared/components/atoms/CampoDeFormulario'

interface Opcao {
  id: string
  nome: string
}

export interface OpcoesDaPessoa {
  areas: Opcao[]
  niveis: Opcao[]
  gestores: Opcao[]
}

export interface ValoresDaPessoa {
  nome: string
  papel: string
  areaId: string | null
  nivelId: string | null
  gestorId: string | null
}

const PAPEIS: Opcao[] = [
  { id: 'colaborador', nome: 'Colaborador' },
  { id: 'gestor', nome: 'Gestor' },
  { id: 'admin', nome: 'Admin' },
]

interface CamposDaPessoaProps {
  opcoes: OpcoesDaPessoa
  valores?: ValoresDaPessoa
  comEmail?: boolean
}

export function CamposDaPessoa({ opcoes, valores, comEmail = false }: CamposDaPessoaProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <CampoDeFormulario rotulo="Nome" nome="nome" valorInicial={valores?.nome} obrigatorio />
      {comEmail && <CampoDeFormulario rotulo="E-mail" nome="email" tipo="email" obrigatorio />}
      <CampoDeSelecao
        rotulo="Papel"
        nome="papel"
        opcoes={PAPEIS}
        valorInicial={valores?.papel ?? 'colaborador'}
      />
      <CampoDeSelecao
        rotulo="Área"
        nome="areaId"
        opcoes={opcoes.areas}
        valorInicial={valores?.areaId}
        rotuloVazio="Sem área"
      />
      <CampoDeSelecao
        rotulo="Cargo"
        nome="nivelId"
        opcoes={opcoes.niveis}
        valorInicial={valores?.nivelId}
        rotuloVazio="Fora da escada"
      />
      <CampoDeSelecao
        rotulo="Gestor"
        nome="gestorId"
        opcoes={opcoes.gestores}
        valorInicial={valores?.gestorId}
        rotuloVazio="Sem gestor"
      />
    </div>
  )
}
