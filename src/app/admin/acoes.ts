'use server'

import type { PapelUsuario } from '@prisma/client'
import { revalidatePath } from 'next/cache'

import { exigirPapel, type UsuarioDaSessao } from '@/server/auth/auth.controller'
import type { EstadoDoFormulario } from '@/server/http/formulario'
import * as matriculas from '@/server/matriculas/matriculas.controller'
import * as progresso from '@/server/progresso/progresso.controller'
import * as usuarios from '@/server/usuarios/usuarios.controller'

type Estado = EstadoDoFormulario

const SO_ADMIN: PapelUsuario[] = ['admin']
const QUEM_ACOMPANHA: PapelUsuario[] = ['admin', 'gestor']

// Toda ação confere a sessão e o papel de novo: Server Action é endpoint público, e o
// layout que esconde o botão não protege a chamada.
async function executar(
  papeis: PapelUsuario[],
  acao: (ator: UsuarioDaSessao) => Promise<Estado>,
): Promise<Estado> {
  const ator = await exigirPapel(papeis)
  const estado = await acao(ator)
  revalidatePath('/admin', 'layout')
  return estado
}

export async function criarPessoaAcao(_estado: Estado, formData: FormData): Promise<Estado> {
  return executar(SO_ADMIN, () => usuarios.criarPessoa(formData))
}

export async function editarPessoaAcao(
  id: string,
  _estado: Estado,
  formData: FormData,
): Promise<Estado> {
  return executar(SO_ADMIN, (ator) => usuarios.editarPessoa(ator, id, formData))
}

export async function inativarPessoaAcao(id: string): Promise<Estado> {
  return executar(SO_ADMIN, (ator) => usuarios.alterarSituacao(ator, id, 'inativo'))
}

export async function reativarPessoaAcao(id: string): Promise<Estado> {
  return executar(SO_ADMIN, (ator) => usuarios.alterarSituacao(ator, id, 'ativo'))
}

export async function redefinirSenhaAcao(id: string): Promise<Estado> {
  return executar(SO_ADMIN, () => usuarios.redefinirSenha(id))
}

export async function matricularAcao(
  usuarioId: string,
  _estado: Estado,
  formData: FormData,
): Promise<Estado> {
  return executar(QUEM_ACOMPANHA, (ator) => matriculas.matricular(ator, usuarioId, formData))
}

export async function concluirMatriculaAcao(matriculaId: string): Promise<Estado> {
  return executar(QUEM_ACOMPANHA, (ator) =>
    matriculas.encerrarMatricula(ator, matriculaId, 'concluida'),
  )
}

export async function cancelarMatriculaAcao(matriculaId: string): Promise<Estado> {
  return executar(QUEM_ACOMPANHA, (ator) =>
    matriculas.encerrarMatricula(ator, matriculaId, 'cancelada'),
  )
}

export async function promoverAcao(matriculaId: string): Promise<Estado> {
  return executar(QUEM_ACOMPANHA, (ator) => matriculas.promover(ator, matriculaId))
}

export async function avaliarAcao(_estado: Estado, formData: FormData): Promise<Estado> {
  return executar(QUEM_ACOMPANHA, (ator) => progresso.avaliar(ator, formData))
}
