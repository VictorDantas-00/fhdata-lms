import type { Trilha } from '@/server/catalogo/catalogo.types'
import {
  areas,
  basico,
  certificados,
  niveisGestao,
  niveisTecnicos,
  trilhas,
} from '@/server/catalogo/dados'

import { prisma } from '../prisma'

// O catálogo continua sendo escrito nos .ts de src/server/catalogo/dados/; este seeder só
// espelha no banco as entidades que matrícula e progresso referenciam (ADR-0011, upsert
// por slug para rodar quantas vezes for preciso).

const SLUG_DO_BASICO = 'basico'

function areaDaTrilha(trilha: Trilha): string {
  const area = areas.find((candidata) => candidata.trilhaIds.includes(trilha.id))
  if (!area) throw new Error(`Trilha "${trilha.id}" não pertence a nenhuma área`)
  return area.id
}

async function seedAreas(): Promise<Map<string, string>> {
  const idsPorSlug = new Map<string, string>()
  for (const [indice, area] of areas.entries()) {
    const dados = { nome: area.nome, cor: area.cor, ordem: indice + 1 }
    const gravada = await prisma.area.upsert({
      where: { slug: area.id },
      update: dados,
      create: { slug: area.id, ...dados },
    })
    idsPorSlug.set(area.id, gravada.id)
  }
  return idsPorSlug
}

async function seedNiveis(): Promise<Map<string, string>> {
  const idsPorSlug = new Map<string, string>()
  for (const [indice, nivel] of [...niveisTecnicos, ...niveisGestao].entries()) {
    const dados = { nome: nivel.nome, ordem: indice + 1 }
    const gravado = await prisma.nivel.upsert({
      where: { slug: nivel.id },
      update: dados,
      create: { slug: nivel.id, ...dados },
    })
    idsPorSlug.set(nivel.id, gravado.id)
  }
  return idsPorSlug
}

async function seedCertificados(): Promise<Map<string, string>> {
  const idsPorSlug = new Map<string, string>()
  for (const [slug, certificado] of Object.entries(certificados)) {
    const dados = {
      nome: certificado.nome,
      emissor: certificado.emissor,
      tipo: certificado.tipo,
      url: certificado.url,
    }
    const gravado = await prisma.certificado.upsert({
      where: { slug },
      update: dados,
      create: { slug, ...dados },
    })
    idsPorSlug.set(slug, gravado.id)
  }
  return idsPorSlug
}

function idObrigatorio(ids: Map<string, string>, slug: string, contexto: string): string {
  const id = ids.get(slug)
  if (!id) throw new Error(`${contexto}: "${slug}" não existe no catálogo`)
  return id
}

async function seedNiveisDaTrilha(
  trilha: Trilha,
  trilhaId: string,
  nivelIds: Map<string, string>,
  certificadoIds: Map<string, string>,
): Promise<void> {
  for (const nivelDaTrilha of trilha.niveis) {
    const nivelId = idObrigatorio(nivelIds, nivelDaTrilha.nivelId, `Trilha ${trilha.id}`)
    const trilhaNivel = await prisma.trilhaNivel.upsert({
      where: { trilhaId_nivelId: { trilhaId, nivelId } },
      update: {},
      create: { trilhaId, nivelId },
    })
    for (const slug of nivelDaTrilha.certificados) {
      const certificadoId = idObrigatorio(certificadoIds, slug, `Trilha ${trilha.id}`)
      await prisma.trilhaNivelCertificado.upsert({
        where: {
          trilhaNivelId_certificadoId: { trilhaNivelId: trilhaNivel.id, certificadoId },
        },
        update: {},
        create: { trilhaNivelId: trilhaNivel.id, certificadoId },
      })
    }
  }
}

export async function seedCatalogo(): Promise<void> {
  const areaIds = await seedAreas()
  const nivelIds = await seedNiveis()
  const certificadoIds = await seedCertificados()

  await prisma.trilha.upsert({
    where: { slug: SLUG_DO_BASICO },
    update: { nome: basico.nome, tipo: 'basico', areaId: null, ordem: 0 },
    create: { slug: SLUG_DO_BASICO, nome: basico.nome, tipo: 'basico', ordem: 0 },
  })

  for (const [indice, trilha] of trilhas.entries()) {
    const areaId = idObrigatorio(areaIds, areaDaTrilha(trilha), `Trilha ${trilha.id}`)
    const dados = { nome: trilha.nome, tipo: 'carreira' as const, areaId, ordem: indice + 1 }
    const gravada = await prisma.trilha.upsert({
      where: { slug: trilha.id },
      update: dados,
      create: { slug: trilha.id, ...dados },
    })
    await seedNiveisDaTrilha(trilha, gravada.id, nivelIds, certificadoIds)
  }

  console.log(
    `  ↳ catalogo.seeder: ${areas.length} áreas, ${trilhas.length + 1} trilhas, ${nivelIds.size} níveis, ${certificadoIds.size} certificados`,
  )
}
