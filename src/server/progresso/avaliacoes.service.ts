import type { DecisaoAvaliacao, Prisma, TipoEtapa } from '@prisma/client'

import { prisma } from '@/server/db/prisma'
import { NotFoundError } from '@/server/http/errors'
import type { AvaliarInput } from '@/server/progresso/progresso.schema'
import { type Ator, filtroDeVisibilidade } from '@/server/usuarios/usuarios.service'

// Regras em docs/negocio/progresso-envio-e-avaliacao.md.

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

export interface AvaliacaoRecenteDTO {
  id: string
  decisao: DecisaoAvaliacao
  comentario: string | null
  avaliador: string
  pessoa: string
  item: string
  em: Date
}

const ROTULO_DA_ETAPA: Record<TipoEtapa, string> = {
  exercicio: 'Exercício',
  verificacao: 'Verificação',
}

// Ninguém avalia a própria entrega; gestor só avalia quem lidera.
function filtroDeQuemAvalia(ator: Ator) {
  return { matricula: { usuario: { ...filtroDeVisibilidade(ator), NOT: { id: ator.id } } } }
}

// A mudança de situação e o registro no histórico acontecem juntos: nunca existe um sem o outro.
export async function avaliar(ator: Ator, input: AvaliarInput): Promise<void> {
  const where = { id: input.id, situacao: 'enviada' as const, ...filtroDeQuemAvalia(ator) }
  const decisao = { situacao: input.decisao, comentario: input.comentario, avaliadorId: ator.id }
  const agora = new Date()

  await prisma.$transaction(async (tx) => {
    const linkAvaliado =
      input.alvo === 'etapa'
        ? (await tx.etapaNivel.findFirst({ where, select: { evidenciaUrl: true } }))?.evidenciaUrl
        : (await tx.envioCertificado.findFirst({ where, select: { url: true } }))?.url
    if (linkAvaliado === undefined) throw new NotFoundError('Item não encontrado ou já avaliado.')

    const ainda = { id: input.id, situacao: 'enviada' as const }
    const atualizado =
      input.alvo === 'etapa'
        ? await tx.etapaNivel.updateMany({ where: ainda, data: { ...decisao, avaliadaEm: agora } })
        : await tx.envioCertificado.updateMany({
            where: ainda,
            data: { ...decisao, avaliadoEm: agora },
          })
    if (atualizado.count === 0) throw new NotFoundError('Item não encontrado ou já avaliado.')

    await tx.avaliacao.create({
      data: {
        ...(input.alvo === 'etapa' ? { etapaId: input.id } : { envioId: input.id }),
        decisao: input.decisao,
        comentario: input.comentario,
        linkAvaliado,
        avaliadorId: ator.id,
        createdAt: agora,
      },
    })
  })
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

const INCLUIR_RECENTE = {
  avaliador: { select: { nome: true } },
  etapa: { select: { tipo: true, matricula: { select: { usuario: { select: { nome: true } } } } } },
  envio: {
    select: {
      matricula: { select: { usuario: { select: { nome: true } } } },
      requisito: { select: { certificado: { select: { nome: true } } } },
    },
  },
} satisfies Prisma.AvaliacaoInclude

export async function listarAvaliacoesRecentes(
  ator: Ator,
  limite = 20,
): Promise<AvaliacaoRecenteDTO[]> {
  const visivel = { matricula: { usuario: filtroDeVisibilidade(ator) } }
  const registros = await prisma.avaliacao.findMany({
    where: { OR: [{ etapa: visivel }, { envio: visivel }] },
    include: INCLUIR_RECENTE,
    orderBy: { createdAt: 'desc' },
    take: limite,
  })
  return registros.map((registro) => ({
    id: registro.id,
    decisao: registro.decisao,
    comentario: registro.comentario,
    avaliador: registro.avaliador.nome,
    pessoa: (registro.etapa ?? registro.envio)?.matricula.usuario.nome ?? '—',
    item: registro.etapa
      ? ROTULO_DA_ETAPA[registro.etapa.tipo]
      : (registro.envio?.requisito.certificado.nome ?? '—'),
    em: registro.createdAt,
  }))
}
