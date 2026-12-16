import type { SituacaoEntrega, TipoEtapa } from '@prisma/client'

import { prisma } from '@/server/db/prisma'
import { NotFoundError, ValidationError } from '@/server/http/errors'
import type {
  AvaliarInput,
  EnviarCertificadoInput,
  EnviarEtapaInput,
} from '@/server/progresso/progresso.schema'
import { type Ator, filtroDeVisibilidade } from '@/server/usuarios/usuarios.service'

// Regras em docs/negocio/progresso-envio-e-avaliacao.md.

export interface EntregaDTO {
  situacao: SituacaoEntrega
  link: string | null
  comentario: string | null
}

export interface ProgressoDoNivelDTO {
  matriculaId: string
  nivel: string
  etapas: Array<{ tipo: TipoEtapa } & EntregaDTO>
  certificados: Array<
    { certificadoId: string; nome: string; emissor: string; url: string } & EntregaDTO
  >
}

export interface PendenciaDTO {
  alvo: 'etapa' | 'certificado'
  id: string
  pessoa: string
  trilha: string
  nivel: string
  item: string
  link: string | null
  enviadaEm: Date | null
}

const PENDENTE: EntregaDTO = { situacao: 'pendente', link: null, comentario: null }
const ROTULO_DA_ETAPA: Record<TipoEtapa, string> = {
  exercicio: 'Exercício',
  verificacao: 'Verificação',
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
    prisma.etapaNivel.findMany({ where: { matriculaId, trilhaNivelId: trilhaNivel.id } }),
    prisma.envioCertificado.findMany({ where: { matriculaId, trilhaNivelId: trilhaNivel.id } }),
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
          ? { situacao: etapa.situacao, link: etapa.evidenciaUrl, comentario: etapa.comentario }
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
          ? { situacao: envio.situacao, link: envio.url, comentario: envio.comentario }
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

// Ninguém avalia a própria entrega; gestor só avalia quem lidera.
function filtroDeQuemAvalia(ator: Ator) {
  return { matricula: { usuario: { ...filtroDeVisibilidade(ator), NOT: { id: ator.id } } } }
}

export async function avaliar(ator: Ator, input: AvaliarInput): Promise<void> {
  const where = { id: input.id, situacao: 'enviada' as const, ...filtroDeQuemAvalia(ator) }
  const avaliacao = { situacao: input.decisao, comentario: input.comentario, avaliadorId: ator.id }
  const agora = new Date()
  const resultado =
    input.alvo === 'etapa'
      ? await prisma.etapaNivel.updateMany({ where, data: { ...avaliacao, avaliadaEm: agora } })
      : await prisma.envioCertificado.updateMany({
          where,
          data: { ...avaliacao, avaliadoEm: agora },
        })
  if (resultado.count === 0) throw new NotFoundError('Item não encontrado ou já avaliado.')
}

const INCLUIR_CONTEXTO = {
  matricula: {
    select: { usuario: { select: { nome: true } }, trilha: { select: { nome: true } } },
  },
  trilhaNivel: { select: { nivel: { select: { nome: true } } } },
} as const

export async function listarPendentes(ator: Ator): Promise<PendenciaDTO[]> {
  const where = { situacao: 'enviada' as const, ...filtroDeQuemAvalia(ator) }
  const [etapas, envios] = await Promise.all([
    prisma.etapaNivel.findMany({ where, include: INCLUIR_CONTEXTO, orderBy: { enviadaEm: 'asc' } }),
    prisma.envioCertificado.findMany({
      where,
      include: {
        ...INCLUIR_CONTEXTO,
        requisito: { select: { certificado: { select: { nome: true } } } },
      },
      orderBy: { enviadoEm: 'asc' },
    }),
  ])
  const contexto = (item: (typeof etapas)[number] | (typeof envios)[number]) => ({
    id: item.id,
    pessoa: item.matricula.usuario.nome,
    trilha: item.matricula.trilha.nome,
    nivel: item.trilhaNivel.nivel.nome,
  })
  return [
    ...etapas.map((etapa) => ({
      alvo: 'etapa' as const,
      ...contexto(etapa),
      item: ROTULO_DA_ETAPA[etapa.tipo],
      link: etapa.evidenciaUrl,
      enviadaEm: etapa.enviadaEm,
    })),
    ...envios.map((envio) => ({
      alvo: 'certificado' as const,
      ...contexto(envio),
      item: envio.requisito.certificado.nome,
      link: envio.url,
      enviadaEm: envio.enviadoEm,
    })),
  ]
}
