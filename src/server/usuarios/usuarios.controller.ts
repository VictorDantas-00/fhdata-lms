import type { SituacaoUsuario } from '@prisma/client'

import {
  comErroDeDominio,
  errosDosCampos,
  type EstadoDoFormulario,
  lerCampos,
} from '@/server/http/formulario'
import { criarPessoaSchema, dadosDaPessoaSchema } from '@/server/usuarios/usuarios.schema'
import * as service from '@/server/usuarios/usuarios.service'

export type {
  Ator,
  OpcaoDTO,
  OpcoesDeCadastroDTO,
  PessoaDetalheDTO,
  PessoaResumoDTO,
} from '@/server/usuarios/usuarios.service'

const CAMPOS_DA_PESSOA = ['nome', 'papel', 'areaId', 'nivelId', 'gestorId'] as const

export function listarPessoas(ator: service.Ator): Promise<service.PessoaResumoDTO[]> {
  return service.listarPessoas(ator)
}

export function buscarPessoa(ator: service.Ator, id: string): Promise<service.PessoaDetalheDTO> {
  return service.buscarPessoa(ator, id)
}

export function opcoesDeCadastro(): Promise<service.OpcoesDeCadastroDTO> {
  return service.opcoesDeCadastro()
}

export function criarPessoa(formData: FormData): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const dados = criarPessoaSchema.safeParse(lerCampos(formData, [...CAMPOS_DA_PESSOA, 'email']))
    if (!dados.success) return errosDosCampos(dados.error)
    const { pessoa, senhaTemporaria } = await service.criarPessoa(dados.data)
    return { sucesso: `Conta de ${pessoa.nome} criada.`, senhaTemporaria }
  })
}

export function editarPessoa(
  ator: service.Ator,
  id: string,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const dados = dadosDaPessoaSchema.safeParse(lerCampos(formData, CAMPOS_DA_PESSOA))
    if (!dados.success) return errosDosCampos(dados.error)
    await service.editarPessoa(ator, id, dados.data)
    return { sucesso: 'Dados salvos.' }
  })
}

export function alterarSituacao(
  ator: service.Ator,
  id: string,
  situacao: SituacaoUsuario,
): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    await service.alterarSituacao(ator, id, situacao)
    return {
      sucesso: situacao === 'ativo' ? 'Pessoa reativada.' : 'Pessoa inativada e desconectada.',
    }
  })
}

export function redefinirSenha(id: string): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const senhaTemporaria = await service.redefinirSenha(id)
    return { sucesso: 'Senha redefinida. As sessões abertas foram encerradas.', senhaTemporaria }
  })
}
