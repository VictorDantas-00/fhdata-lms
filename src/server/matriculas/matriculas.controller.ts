import { z } from 'zod'

import {
  comErroDeDominio,
  errosDosCampos,
  type EstadoDoFormulario,
  lerCampos,
} from '@/server/http/formulario'
import * as service from '@/server/matriculas/matriculas.service'
import type { Ator } from '@/server/usuarios/usuarios.service'

export type { MatriculaDTO, TrilhaOpcaoDTO } from '@/server/matriculas/matriculas.service'

const novaMatriculaSchema = z.object({
  trilhaId: z.uuid('Escolha uma trilha.'),
  nivelId: z
    .string()
    .transform((valor) => (valor === '' ? null : valor))
    .pipe(z.uuid('Nível inválido.').nullable()),
})

export function listarTrilhas(): Promise<service.TrilhaOpcaoDTO[]> {
  return service.listarTrilhas()
}

export function matriculasDaPessoa(usuarioId: string): Promise<service.MatriculaDTO[]> {
  return service.matriculasDaPessoa(usuarioId)
}

export function matricular(
  ator: Ator,
  usuarioId: string,
  formData: FormData,
): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    const dados = novaMatriculaSchema.safeParse(lerCampos(formData, ['trilhaId', 'nivelId']))
    if (!dados.success) return errosDosCampos(dados.error)
    const matricula = await service.matricular(ator, usuarioId, dados.data)
    return { sucesso: `Matrícula em ${matricula.trilha} criada.` }
  })
}

export function encerrarMatricula(
  ator: Ator,
  matriculaId: string,
  situacao: 'concluida' | 'cancelada',
): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    await service.encerrarMatricula(ator, matriculaId, situacao)
    return { sucesso: situacao === 'concluida' ? 'Matrícula concluída.' : 'Matrícula cancelada.' }
  })
}

export function promover(ator: Ator, matriculaId: string): Promise<EstadoDoFormulario> {
  return comErroDeDominio(async () => {
    await service.promover(ator, matriculaId)
    return { sucesso: 'Promoção registrada.' }
  })
}
