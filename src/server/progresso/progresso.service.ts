import type { DecisaoAvaliacao, SituacaoEntrega, TipoEtapa } from '@prisma/client'

import { prisma } from '@/server/db/prisma'
import { NotFoundError, ValidationError } from '@/server/http/errors'
import type { EnviarCertificadoInput, EnviarEtapaInput } from '@/server/progresso/progresso.schema'

// Regras em docs/negocio/progresso-envio-e-avaliacao.md.

export interface RegistroDeAvaliacaoDTO {
  decisao: DecisaoAvaliacao
  comentario: string | null
  avaliador: string
  em: Date
}

export interface EntregaDTO {
  situacao: SituacaoEntrega
  link: string | null
  comentario: string | null
  historico: RegistroDeAvaliacaoDTO[]
}

export interface ProgressoDoNivelDTO {
  matriculaId: string
  nivel: string
  etapas: Array<{ tipo: TipoEtapa } & EntregaDTO>
  certificados: Array<
    { certificadoId: string; nome: string; emissor: string; url: string } & EntregaDTO
  >
}

const PENDENTE: EntregaDTO = { situacao: 'pendente', link: null, comentario: null, historico: [] }

const INCLUIR_HISTORICO = {
  avaliacoes: {
    include: { avaliador: { select: { nome: true } } },
    orderBy: { createdAt: 'desc' as const },
  },
}

interface RegistroDoBanco {
  decisao: DecisaoAvaliacao
  comentario: string | null
  createdAt: Date
  avaliador: { nome: string }
}

function paraHistorico(registros: RegistroDoBanco[]): RegistroDeAvaliacaoDTO[] {
  return registros.map(({ decisao, comentario, createdAt, avaliador }) => ({
    decisao,
    comentario,
    avaliador: avaliador.nome,
    em: createdAt,
  }))
}

async function trilhaNivelAtual(matriculaId: string, usuarioId?: string) {
  const matricula = await prisma.matricula.findFirst({
    where: { id: matriculaId, ...(usuarioId ? { usuarioId } : {}) },
    select: { situacao: true, trilhaId: true, nivelAtualId: true },
  })
  if (!matricula) throw new NotFoundError('Matrícula não encontrada.')
  if (!matricula.nivelAtualId)
    throw new ValidationError('Esta trilha não tem níveis para acompanhar.')
  const trilhaNivel = await prisma.trilhaNivel.findUniqueOrThrow({
    where: { trilhaId_nivelId: { trilhaId: matricula.trilhaId, nivelId: matricula.nivelAtualId } },
    include: {
      nivel: { select: { nome: true } },
      certificados: { include: { certificado: true }, orderBy: { certificado: { nome: 'asc' } } },
    },
  })
  return { matricula, trilhaNivel }
}

export async function progressoDoNivelAtual(matriculaId: string): Promise<ProgressoDoNivelDTO> {
  const { trilhaNivel } = await trilhaNivelAtual(matriculaId)
  const [etapas, envios] = await Promise.all([
    prisma.etapaNivel.findMany({
      where: { matriculaId, trilhaNivelId: trilhaNivel.id },
      include: INCLUIR_HISTORICO,
    }),
    prisma.envioCertificado.findMany({
      where: { matriculaId, trilhaNivelId: trilhaNivel.id },
      include: INCLUIR_HISTORICO,
    }),
  ])
  const tipos: TipoEtapa[] = ['exercicio', 'verificacao']

  return {
    matriculaId,
    nivel: trilhaNivel.nivel.nome,
    etapas: tipos.map((tipo) => {
      const etapa = etapas.find((candidata) => candidata.tipo === tipo)
      return {
        tipo,
        ...(etapa
          ? {
              situacao: etapa.situacao,
              link: etapa.evidenciaUrl,
              comentario: etapa.comentario,
              historico: paraHistorico(etapa.avaliacoes),
            }
          : PENDENTE),
      }
    }),
    certificados: trilhaNivel.certificados.map(({ certificado }) => {
      const envio = envios.find((candidato) => candidato.certificadoId === certificado.id)
      const { id: certificadoId, nome, emissor, url } = certificado
      return {
        certificadoId,
        nome,
        emissor,
        url,
        ...(envio
          ? {
              situacao: envio.situacao,
              link: envio.url,
              comentario: envio.comentario,
              historico: paraHistorico(envio.avaliacoes),
            }
          : PENDENTE),
      }
    }),
  }
}

function exigirReenviavel(situacao: SituacaoEntrega | undefined): void {
  if (situacao === 'aprovada') throw new ValidationError('Este item já foi aprovado.')
}

const REABRIR_AVALIACAO = {
  situacao: 'enviada',
  avaliadaEm: null,
  avaliadorId: null,
  comentario: null,
} as const

export async function enviarEtapa(usuarioId: string, input: EnviarEtapaInput): Promise<void> {
  const { matricula, trilhaNivel } = await trilhaNivelAtual(input.matriculaId, usuarioId)
  if (matricula.situacao !== 'ativa') throw new ValidationError('A matrícula não está ativa.')
  const chave = { matriculaId: input.matriculaId, trilhaNivelId: trilhaNivel.id, tipo: input.tipo }
  const existente = await prisma.etapaNivel.findUnique({
    where: { matriculaId_trilhaNivelId_tipo: chave },
  })
  exigirReenviavel(existente?.situacao)

  const dados = { ...REABRIR_AVALIACAO, evidenciaUrl: input.evidenciaUrl, enviadaEm: new Date() }
  await prisma.etapaNivel.upsert({
    where: { matriculaId_trilhaNivelId_tipo: chave },
    update: dados,
    create: { ...chave, trilhaId: matricula.trilhaId, ...dados },
  })
}

export async function enviarCertificado(
  usuarioId: string,
  input: EnviarCertificadoInput,
): Promise<void> {
  const { matricula, trilhaNivel } = await trilhaNivelAtual(input.matriculaId, usuarioId)
  if (matricula.situacao !== 'ativa') throw new ValidationError('A matrícula não está ativa.')
  if (
    !trilhaNivel.certificados.some(({ certificadoId }) => certificadoId === input.certificadoId)
  ) {
    throw new ValidationError('Este certificado não é pedido no seu nível atual.')
  }
  const chave = {
    matriculaId: input.matriculaId,
    trilhaNivelId: trilhaNivel.id,
    certificadoId: input.certificadoId,
  }
  const existente = await prisma.envioCertificado.findUnique({
    where: { matriculaId_trilhaNivelId_certificadoId: chave },
  })
  exigirReenviavel(existente?.situacao)

  const dados = { ...REABRIR_AVALIACAO, url: input.url, enviadoEm: new Date() }
  await prisma.envioCertificado.upsert({
    where: { matriculaId_trilhaNivelId_certificadoId: chave },
    update: dados,
    create: { ...chave, trilhaId: matricula.trilhaId, ...dados },
  })
}
