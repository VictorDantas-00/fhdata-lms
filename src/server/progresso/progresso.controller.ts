import {
  comErroDeDominio,
  errosDosCampos,
  type EstadoDoFormulario,
  lerCampos,
} from '@/server/http/formulario'
import {
  avaliarSchema,
  enviarCertificadoSchema,
  enviarEtapaSchema,
} from '@/server/progresso/progresso.schema'
import * as service from '@/server/progresso/progresso.service'
import type { Ator } from '@/server/usuarios/usuarios.service'

export type {
  EntregaDTO,
  PendenciaDTO,
  ProgressoDoNivelDTO,
} from '@/server/progresso/progresso.service'

export function progressoDoNivelAtual(matriculaId: string): Promise<service.ProgressoDoNivelDTO> {
  return service.progressoDoNivelAtual(matriculaId)
}

export function listarPendentes(ator: Ator): Promise<service.PendenciaDTO[]> {
  return service.listarPendentes(ator)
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
    await service.avaliar(ator, dados.data)
    return { sucesso: dados.data.decisao === 'aprovada' ? 'Aprovado.' : 'Recusado.' }
  })
}
