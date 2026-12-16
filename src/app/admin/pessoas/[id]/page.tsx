import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import {
  cancelarMatriculaAcao,
  concluirMatriculaAcao,
  editarPessoaAcao,
  inativarPessoaAcao,
  matricularAcao,
  promoverAcao,
  reativarPessoaAcao,
  redefinirSenhaAcao,
} from '@/app/admin/acoes'
import { exigirPapel } from '@/server/auth/auth.controller'
import { NotFoundError } from '@/server/http/errors'
import {
  listarTrilhas,
  type MatriculaDTO,
  matriculasDaPessoa,
  type TrilhaOpcaoDTO,
} from '@/server/matriculas/matriculas.controller'
import {
  progressoDoNivelAtual,
  type ProgressoDoNivelDTO,
} from '@/server/progresso/progresso.controller'
import {
  buscarPessoa,
  type OpcaoDTO,
  opcoesDeCadastro,
  type OpcoesDeCadastroDTO,
  type PessoaDetalheDTO,
} from '@/server/usuarios/usuarios.controller'
import { CampoDeSelecao } from '@/shared/components/atoms/CampoDeFormulario'
import { FormularioComEstado } from '@/shared/components/molecules/FormularioComEstado'
import { CamposDaPessoa } from '@/shared/components/organisms/CamposDaPessoa'
import { CartaoDeMatricula } from '@/shared/components/organisms/CartaoDeMatricula'

export const metadata: Metadata = { title: 'Pessoa · Admin · FH Trilhas' }

function SecaoDoAdmin({
  pessoa,
  opcoes,
}: {
  pessoa: PessoaDetalheDTO
  opcoes: OpcoesDeCadastroDTO
}) {
  const ativa = pessoa.situacao === 'ativo'
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-xl font-bold">Dados e acesso</h2>
      <FormularioComEstado
        acao={editarPessoaAcao.bind(null, pessoa.id)}
        rotuloDoBotao="Salvar dados"
      >
        <CamposDaPessoa opcoes={opcoes} valores={pessoa} />
      </FormularioComEstado>
      <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
        <FormularioComEstado
          acao={redefinirSenhaAcao.bind(null, pessoa.id)}
          rotuloDoBotao="Redefinir senha"
          variante="discreto"
        />
        {ativa ? (
          <FormularioComEstado
            acao={inativarPessoaAcao.bind(null, pessoa.id)}
            rotuloDoBotao="Inativar pessoa"
            variante="perigo"
          />
        ) : (
          <FormularioComEstado
            acao={reativarPessoaAcao.bind(null, pessoa.id)}
            rotuloDoBotao="Reativar pessoa"
            variante="discreto"
          />
        )}
      </div>
    </section>
  )
}

interface SecaoDeMatriculasProps {
  pessoa: PessoaDetalheDTO
  matriculas: MatriculaDTO[]
  progressos: ProgressoDoNivelDTO[]
  trilhas: TrilhaOpcaoDTO[]
  niveis: OpcaoDTO[]
}

function SecaoDeMatriculas({
  pessoa,
  matriculas,
  progressos,
  trilhas,
  niveis,
}: SecaoDeMatriculasProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">Matrículas</h2>
      {matriculas.length === 0 && <p className="text-slate-600">Nenhuma matrícula ainda.</p>}
      {matriculas.map((matricula) => (
        <CartaoDeMatricula
          key={matricula.id}
          matricula={matricula}
          progresso={progressos.find((item) => item.matriculaId === matricula.id)}
          acoes={{
            promover: promoverAcao.bind(null, matricula.id),
            concluir: concluirMatriculaAcao.bind(null, matricula.id),
            cancelar: cancelarMatriculaAcao.bind(null, matricula.id),
          }}
        />
      ))}
      {pessoa.situacao === 'ativo' && (
        <FormularioComEstado
          acao={matricularAcao.bind(null, pessoa.id)}
          rotuloDoBotao="Matricular"
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <CampoDeSelecao
            rotulo="Nova matrícula"
            nome="trilhaId"
            opcoes={trilhas}
            rotuloVazio="Escolha a trilha"
          />
          <CampoDeSelecao
            rotulo="Nível de entrada (trilhas de carreira)"
            nome="nivelId"
            opcoes={niveis}
            valorInicial={pessoa.nivelId}
            rotuloVazio="Primeiro nível da trilha"
          />
        </FormularioComEstado>
      )}
    </section>
  )
}

export default async function PessoaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ator = await exigirPapel(['admin', 'gestor'])
  const pessoa = await buscarPessoa(ator, id).catch((erro: unknown) => {
    if (erro instanceof NotFoundError) notFound()
    throw erro
  })
  const [matriculas, trilhas, opcoes] = await Promise.all([
    matriculasDaPessoa(pessoa.id),
    listarTrilhas(),
    opcoesDeCadastro(),
  ])
  const progressos = await Promise.all(
    matriculas
      .filter((matricula) => matricula.situacao === 'ativa' && matricula.tipoTrilha === 'carreira')
      .map((matricula) => progressoDoNivelAtual(matricula.id)),
  )

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold">{pessoa.nome}</h1>
        <p className="text-slate-600">
          {pessoa.email} · {pessoa.cargo ?? 'fora da escada'} · {pessoa.area ?? 'sem área'}
          {pessoa.situacao === 'inativo' && ' · inativa'}
        </p>
      </header>
      <SecaoDeMatriculas
        pessoa={pessoa}
        matriculas={matriculas}
        progressos={progressos}
        trilhas={trilhas}
        niveis={opcoes.niveis}
      />
      {ator.papel === 'admin' && <SecaoDoAdmin pessoa={pessoa} opcoes={opcoes} />}
    </div>
  )
}
