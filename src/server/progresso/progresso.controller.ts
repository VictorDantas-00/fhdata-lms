import {
  comErroDeDominio,
  errosDosCampos,
  type EstadoDoFormulario,
  lerCampos,
} from '@/server/http/formulario'
import * as avaliacoes from '@/server/progresso/avaliacoes.service'
import {
  avaliarSchema,
  enviarCertificadoSchema,
  enviarEtapaSchema,
} from '@/server/progresso/progresso.schema'
import * as service from '@/server/progresso/progresso.service'
import type { Ator } from '@/server/usuarios/usuarios.service'

export type { AvaliacaoRecenteDTO, PendenciaDTO } from '@/server/progresso/avaliacoes.service'
export type {
  EntregaDTO,
  ProgressoDoNivelDTO,
  RegistroDeAvaliacaoDTO,
} from '@/server/progresso/progresso.service'

export function progressoDoNivelAtual(matriculaId: string): Promise<service.ProgressoDoNivelDTO> {
  return service.progressoDoNivelAtual(matriculaId)
}

export function listarPendentes(ator: Ator): Promise<avaliacoes.PendenciaDTO[]> {
  return avaliacoes.listarPendentes(ator)
}

export function listarAvaliacoesRecentes(ator: Ator): Promise<avaliacoes.AvaliacaoRecenteDTO[]> {
  return avaliacoes.listarAvaliacoesRecentes(ator)
}

export function enviarEtapa(usuarioId: string, formData: FormData): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const dados = enviarEtapaSchema.safeParse(
      lerCampos(formData, ['matriculaId', 'tipo', 'evidenciaUrl']),
    )
    if (!dados.success) return errosDosCampos(dados.error)
    await service.enviarEtapa(usuarioId, dados.data)
    return { sucesso: 'Enviado para avaliação.' }
  })
}

export function enviarCertificado(
  usuarioId: string,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const dados = enviarCertificadoSchema.safeParse(
      lerCampos(formData, ['matriculaId', 'certificadoId', 'url']),
    )
    if (!dados.success) return errosDosCampos(dados.error)
    await service.enviarCertificado(usuarioId, dados.data)
    return { sucesso: 'Certificado enviado para avaliação.' }
  })
}

export function avaliar(ator: Ator, formData: FormData): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const dados = avaliarSchema.safeParse(
      lerCampos(formData, ['alvo', 'id', 'decisao', 'comentario']),
    )
    if (!dados.success) return errosDosCampos(dados.error)
    await avaliacoes.avaliar(ator, dados.data)
    return { sucesso: dados.data.decisao === 'aprovada' ? 'Aprovado.' : 'Recusado.' }
  })
}
