import { Prisma, type SituacaoMatricula, type TipoTrilha } from '@prisma/client'

import { prisma } from '@/server/db/prisma'
import { ConflictError, NotFoundError, ValidationError } from '@/server/http/errors'
import { type Ator, filtroDeVisibilidade } from '@/server/usuarios/usuarios.service'

// Regras em docs/negocio/matriculas-matricula-e-promocao.md.

export interface TrilhaOpcaoDTO {
  id: string
  nome: string
  tipo: TipoTrilha
}

export interface MatriculaDTO {
  id: string
  trilhaId: string
  trilha: string
  tipoTrilha: TipoTrilha
  situacao: SituacaoMatricula
  nivelAtual: string | null
  iniciadaEm: Date
}

const INCLUIR_MATRICULA = {
  trilha: { select: { nome: true, tipo: true } },
  nivelAtual: { select: { nome: true } },
} as const

type MatriculaComRelacoes = Prisma.MatriculaGetPayload<{ include: typeof INCLUIR_MATRICULA }>

function paraDTO(matricula: MatriculaComRelacoes): MatriculaDTO {
  return {
    id: matricula.id,
    trilhaId: matricula.trilhaId,
    trilha: matricula.trilha.nome,
    tipoTrilha: matricula.trilha.tipo,
    situacao: matricula.situacao,
    nivelAtual: matricula.nivelAtual?.nome ?? null,
    iniciadaEm: matricula.iniciadaEm,
  }
}

export async function listarTrilhas(): Promise<TrilhaOpcaoDTO[]> {
  return prisma.trilha.findMany({
    select: { id: true, nome: true, tipo: true },
    orderBy: { ordem: 'asc' },
  })
}

export async function matriculasDaPessoa(usuarioId: string): Promise<MatriculaDTO[]> {
  const matriculas = await prisma.matricula.findMany({
    where: { usuarioId },
    include: INCLUIR_MATRICULA,
    orderBy: [{ situacao: 'asc' }, { iniciadaEm: 'desc' }],
  })
  return matriculas.map(paraDTO)
}

async function pessoaVisivelEAtiva(
  ator: Ator,
  usuarioId: string,
): Promise<{ nivelId: string | null }> {
  const pessoa = await prisma.usuario.findFirst({
    where: { id: usuarioId, ...filtroDeVisibilidade(ator) },
    select: { situacao: true, nivelId: true },
  })
  if (!pessoa) throw new NotFoundError('Pessoa não encontrada.')
  if (pessoa.situacao !== 'ativo')
    throw new ValidationError('Pessoa inativa não pode ser matriculada.')
  return pessoa
}

async function exigirBasicoConcluido(usuarioId: string): Promise<void> {
  const concluiu = await prisma.matricula.count({
    where: { usuarioId, situacao: 'concluida', trilha: { tipo: 'basico' } },
  })
  if (concluiu === 0) {
    throw new ValidationError(
      'A pessoa precisa concluir o Básico antes de entrar numa trilha de carreira.',
    )
  }
}

// Quem matricula escolhe o nível; sem escolha, vale o cargo atual da pessoa quando a trilha
// tem esse nível, senão o primeiro nível da trilha.
async function nivelInicial(
  trilhaId: string,
  cargoId: string | null,
  nivelEscolhido: string | null,
): Promise<string> {
  const niveis = await prisma.trilhaNivel.findMany({
    where: { trilhaId },
    select: { nivelId: true },
    orderBy: { nivel: { ordem: 'asc' } },
  })
  if (niveis.length === 0) throw new ValidationError('A trilha não tem níveis cadastrados.')
  const existe = (id: string | null) => niveis.find(({ nivelId }) => nivelId === id)?.nivelId
  if (nivelEscolhido && !existe(nivelEscolhido)) {
    throw new ValidationError('O nível escolhido não faz parte desta trilha.')
  }
  return existe(nivelEscolhido) ?? existe(cargoId) ?? niveis[0].nivelId
}

async function nivelDaNovaMatricula(
  tipo: TipoTrilha,
  usuarioId: string,
  trilhaId: string,
  cargoId: string | null,
  nivelEscolhido: string | null,
): Promise<string | null> {
  if (tipo === 'basico') return null
  await exigirBasicoConcluido(usuarioId)
  return nivelInicial(trilhaId, cargoId, nivelEscolhido)
}

export interface NovaMatriculaInput {
  trilhaId: string
  nivelId: string | null
}

export async function matricular(
  ator: Ator,
  usuarioId: string,
  input: NovaMatriculaInput,
): Promise<MatriculaDTO> {
  const { trilhaId } = input
  const pessoa = await pessoaVisivelEAtiva(ator, usuarioId)
  const trilha = await prisma.trilha.findUnique({ where: { id: trilhaId }, select: { tipo: true } })
  if (!trilha) throw new NotFoundError('Trilha não encontrada.')

  const nivelAtualId = await nivelDaNovaMatricula(
    trilha.tipo,
    usuarioId,
    trilhaId,
    pessoa.nivelId,
    input.nivelId,
  )

  try {
    const matricula = await prisma.matricula.create({
      data: { usuarioId, trilhaId, nivelAtualId },
      include: INCLUIR_MATRICULA,
    })
    return paraDTO(matricula)
  } catch (erro) {
    if (erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2002') {
      throw new ConflictError('A pessoa já tem uma matrícula ativa nessa trilha.')
    }
    throw erro
  }
}

type MatriculaComTipo = Prisma.MatriculaGetPayload<{
  include: { trilha: { select: { tipo: true } } }
}>

export async function buscarMatriculaVisivel(
  ator: Ator,
  matriculaId: string,
): Promise<MatriculaComTipo> {
  const matricula = await prisma.matricula.findFirst({
    where: { id: matriculaId, usuario: filtroDeVisibilidade(ator) },
    include: { trilha: { select: { tipo: true } } },
  })
  if (!matricula) throw new NotFoundError('Matrícula não encontrada.')
  return matricula
}

export async function encerrarMatricula(
  ator: Ator,
  matriculaId: string,
  situacao: 'concluida' | 'cancelada',
): Promise<void> {
  const matricula = await buscarMatriculaVisivel(ator, matriculaId)
  if (matricula.situacao !== 'ativa') throw new ValidationError('A matrícula já está encerrada.')
  const agora = new Date()
  await prisma.matricula.update({
    where: { id: matriculaId },
    data:
      situacao === 'concluida'
        ? { situacao, concluidaEm: agora }
        : { situacao, canceladaEm: agora },
  })
}

async function proximoNivel(trilhaId: string, nivelAtualId: string): Promise<string | null> {
  const niveis = await prisma.trilhaNivel.findMany({
    where: { trilhaId },
    select: { nivelId: true },
    orderBy: { nivel: { ordem: 'asc' } },
  })
  const posicao = niveis.findIndex(({ nivelId }) => nivelId === nivelAtualId)
  return niveis[posicao + 1]?.nivelId ?? null
}

export async function promover(ator: Ator, matriculaId: string): Promise<void> {
  const matricula = await buscarMatriculaVisivel(ator, matriculaId)
  if (matricula.situacao !== 'ativa' || !matricula.nivelAtualId) {
    throw new ValidationError('Só matrícula ativa de trilha de carreira pode ser promovida.')
  }
  const nivelAtualId = matricula.nivelAtualId

  const aprovadas = await prisma.etapaNivel.count({
    where: { matriculaId, situacao: 'aprovada', trilhaNivel: { nivelId: nivelAtualId } },
  })
  if (aprovadas < 2) {
    throw new ValidationError('Exercício e verificação do nível precisam estar aprovados.')
  }
  const paraNivelId = await proximoNivel(matricula.trilhaId, nivelAtualId)
  if (!paraNivelId) {
    throw new ValidationError('A pessoa já está no último nível da trilha: conclua a matrícula.')
  }

  await prisma.$transaction([
    prisma.promocao.create({
      data: { matriculaId, deNivelId: nivelAtualId, paraNivelId, aprovadoPorId: ator.id },
    }),
    prisma.matricula.update({ where: { id: matriculaId }, data: { nivelAtualId: paraNivelId } }),
  ])
}
