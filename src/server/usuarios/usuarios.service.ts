import { type PapelUsuario, Prisma, type SituacaoUsuario } from '@prisma/client'

import { gerarHashDeSenha, gerarSenhaTemporaria } from '@/server/auth/senha'
import { prisma } from '@/server/db/prisma'
import { ConflictError, NotFoundError, ValidationError } from '@/server/http/errors'
import type { CriarPessoaInput, DadosDaPessoaInput } from '@/server/usuarios/usuarios.schema'

// Regras em docs/negocio/usuarios-cadastro-e-acesso.md.

export interface Ator {
  id: string
  papel: PapelUsuario
}

export interface PessoaResumoDTO {
  id: string
  nome: string
  email: string
  papel: PapelUsuario
  situacao: SituacaoUsuario
  area: string | null
  cargo: string | null
  gestor: string | null
}

export interface PessoaDetalheDTO extends PessoaResumoDTO {
  areaId: string | null
  nivelId: string | null
  gestorId: string | null
}

export interface OpcaoDTO {
  id: string
  nome: string
}

export interface OpcoesDeCadastroDTO {
  areas: OpcaoDTO[]
  niveis: OpcaoDTO[]
  gestores: OpcaoDTO[]
}

const INCLUIR_RELACOES = {
  area: { select: { nome: true } },
  nivel: { select: { nome: true } },
  gestor: { select: { nome: true } },
} as const

type PessoaComRelacoes = Prisma.UsuarioGetPayload<{ include: typeof INCLUIR_RELACOES }>

function paraDetalhe(pessoa: PessoaComRelacoes): PessoaDetalheDTO {
  return {
    id: pessoa.id,
    nome: pessoa.nome,
    email: pessoa.email,
    papel: pessoa.papel,
    situacao: pessoa.situacao,
    area: pessoa.area?.nome ?? null,
    cargo: pessoa.nivel?.nome ?? null,
    gestor: pessoa.gestor?.nome ?? null,
    areaId: pessoa.areaId,
    nivelId: pessoa.nivelId,
    gestorId: pessoa.gestorId,
  }
}

// Admin vê todo mundo; gestor vê só quem tem ele como gestor direto.
export function filtroDeVisibilidade(ator: Ator): Prisma.UsuarioWhereInput {
  return ator.papel === 'admin' ? {} : { gestorId: ator.id }
}

export async function listarPessoas(ator: Ator): Promise<PessoaResumoDTO[]> {
  const pessoas = await prisma.usuario.findMany({
    where: filtroDeVisibilidade(ator),
    include: INCLUIR_RELACOES,
    orderBy: [{ situacao: 'asc' }, { nome: 'asc' }],
  })
  return pessoas.map(paraDetalhe)
}

export async function buscarPessoa(ator: Ator, id: string): Promise<PessoaDetalheDTO> {
  const pessoa = await prisma.usuario.findFirst({
    where: { id, ...filtroDeVisibilidade(ator) },
    include: INCLUIR_RELACOES,
  })
  if (!pessoa) throw new NotFoundError('Pessoa não encontrada.')
  return paraDetalhe(pessoa)
}

export async function opcoesDeCadastro(): Promise<OpcoesDeCadastroDTO> {
  const [areas, niveis, gestores] = await Promise.all([
    prisma.area.findMany({ select: { id: true, nome: true }, orderBy: { ordem: 'asc' } }),
    prisma.nivel.findMany({ select: { id: true, nome: true }, orderBy: { ordem: 'asc' } }),
    prisma.usuario.findMany({
      where: { situacao: 'ativo', papel: { in: ['gestor', 'admin'] } },
      select: { id: true, nome: true },
      orderBy: { nome: 'asc' },
    }),
  ])
  return { areas, niveis, gestores }
}

function eEmailDuplicado(erro: unknown): boolean {
  return erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === 'P2002'
}

export async function criarPessoa(
  input: CriarPessoaInput,
): Promise<{ pessoa: PessoaDetalheDTO; senhaTemporaria: string }> {
  const senhaTemporaria = gerarSenhaTemporaria()
  const senhaHash = await gerarHashDeSenha(senhaTemporaria)
  try {
    const pessoa = await prisma.usuario.create({
      data: { ...input, credencial: { create: { senhaHash, trocaObrigatoria: true } } },
      include: INCLUIR_RELACOES,
    })
    return { pessoa: paraDetalhe(pessoa), senhaTemporaria }
  } catch (erro) {
    if (eEmailDuplicado(erro)) throw new ConflictError('Já existe uma pessoa com esse e-mail.')
    throw erro
  }
}

export async function editarPessoa(
  ator: Ator,
  id: string,
  input: DadosDaPessoaInput,
): Promise<PessoaDetalheDTO> {
  if (input.gestorId === id) throw new ValidationError('A pessoa não pode ser gestora de si mesma.')
  if (ator.id === id && input.papel !== 'admin') {
    throw new ValidationError('Você não pode tirar o seu próprio acesso de admin.')
  }
  const pessoa = await prisma.usuario.update({
    where: { id },
    data: input,
    include: INCLUIR_RELACOES,
  })
  return paraDetalhe(pessoa)
}

export async function alterarSituacao(
  ator: Ator,
  id: string,
  situacao: SituacaoUsuario,
): Promise<void> {
  if (ator.id === id) throw new ValidationError('Você não pode alterar a sua própria situação.')
  await prisma.$transaction([
    prisma.usuario.update({ where: { id }, data: { situacao } }),
    // Inativar derruba o acesso na hora: a sessão está no banco justamente para isso.
    prisma.sessao.deleteMany({ where: { usuarioId: id } }),
  ])
}

export async function redefinirSenha(id: string): Promise<string> {
  const senhaTemporaria = gerarSenhaTemporaria()
  const senhaHash = await gerarHashDeSenha(senhaTemporaria)
  const dados = {
    senhaHash,
    trocaObrigatoria: true,
    tentativasFalhas: 0,
    bloqueadaAte: null,
    senhaAlteradaEm: new Date(),
  }
  await prisma.$transaction([
    prisma.credencial.upsert({
      where: { usuarioId: id },
      update: dados,
      create: { usuarioId: id, ...dados },
    }),
    prisma.sessao.deleteMany({ where: { usuarioId: id } }),
  ])
  return senhaTemporaria
}
