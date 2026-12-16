import type {
  Area,
  Basico,
  Certificado,
  CorDaArea,
  Nivel,
  NivelDaTrilha,
  Trilha,
} from '@/server/catalogo/catalogo.types'
import {
  areas,
  ATUALIZADO_EM,
  basico,
  certificados,
  niveisGestao,
  niveisTecnicos,
  regraDePromocao,
  trilhas,
} from '@/server/catalogo/dados'

export interface CertificadoDTO extends Certificado {
  id: string
}

export interface TrilhaResumoDTO {
  id: string
  nome: string
  stack: string
  preRequisito: string
  quantidadeNiveis: number
  quantidadeCertificados: number
}

export interface AreaDTO {
  id: string
  nome: string
  cor: CorDaArea
  trilhas: TrilhaResumoDTO[]
}

export interface CatalogoDTO {
  atualizadoEm: string
  areas: AreaDTO[]
}

export interface NivelDaTrilhaDTO extends Omit<NivelDaTrilha, 'nivelId' | 'certificados'> {
  id: string
  nome: string
  autonomia: string
  escopo: string
  criterioPromocao: string | null
  certificados: CertificadoDTO[]
}

export interface TrilhaDetalheDTO {
  id: string
  nome: string
  area: { id: string; nome: string; cor: CorDaArea }
  stack: string
  preRequisito: string
  seguranca: string
  pontes: { id: string; nome: string }[]
  niveis: NivelDaTrilhaDTO[]
  regraDePromocao: string
}

export interface BasicoDTO extends Omit<Basico, 'certificados'> {
  certificados: CertificadoDTO[]
}

const todosOsNiveis: Nivel[] = [...niveisTecnicos, ...niveisGestao]

function buscarCertificado(id: string): CertificadoDTO {
  const certificado = certificados[id]
  if (!certificado) throw new Error(`Certificado "${id}" citado no catálogo e ausente da lista.`)
  return { id, ...certificado }
}

function buscarNivel(id: string): Nivel {
  const nivel = todosOsNiveis.find((candidato) => candidato.id === id)
  if (!nivel) throw new Error(`Nível "${id}" citado numa trilha e ausente da lista de níveis.`)
  return nivel
}

function buscarArea(id: string): Area {
  const area = areas.find((candidata) => candidata.id === id)
  if (!area) throw new Error(`Área "${id}" citada numa trilha e ausente da lista de áreas.`)
  return area
}

function contarCertificadosDistintos(trilha: Trilha): number {
  return new Set(trilha.niveis.flatMap((nivel) => nivel.certificados)).size
}

function resumirTrilha(trilha: Trilha): TrilhaResumoDTO {
  return {
    id: trilha.id,
    nome: trilha.nome,
    stack: trilha.stack,
    preRequisito: trilha.preRequisito,
    quantidadeNiveis: trilha.niveis.length,
    quantidadeCertificados: contarCertificadosDistintos(trilha),
  }
}

function detalharNivel(nivelDaTrilha: NivelDaTrilha): NivelDaTrilhaDTO {
  const nivel = buscarNivel(nivelDaTrilha.nivelId)
  return {
    id: nivel.id,
    nome: nivel.nome,
    autonomia: nivel.autonomia,
    escopo: nivel.escopo,
    criterioPromocao: nivel.criterioPromocao,
    domina: nivelDaTrilha.domina,
    exercicio: nivelDaTrilha.exercicio,
    verificacao: nivelDaTrilha.verificacao,
    erros: nivelDaTrilha.erros,
    certificados: nivelDaTrilha.certificados.map(buscarCertificado),
  }
}

function nomeDaTrilha(id: string): { id: string; nome: string } | null {
  const trilha = trilhas.find((candidata) => candidata.id === id)
  if (!trilha) return null
  return { id: trilha.id, nome: trilha.nome }
}

export async function listarCatalogo(): Promise<CatalogoDTO> {
  return {
    atualizadoEm: ATUALIZADO_EM,
    areas: areas.map((area) => ({
      id: area.id,
      nome: area.nome,
      cor: area.cor,
      trilhas: area.trilhaIds.flatMap((id) => {
        const trilha = trilhas.find((candidata) => candidata.id === id)
        return trilha ? [resumirTrilha(trilha)] : []
      }),
    })),
  }
}

export async function listarIdsDeTrilhas(): Promise<string[]> {
  return trilhas.map((trilha) => trilha.id)
}

export async function buscarTrilha(id: string): Promise<TrilhaDetalheDTO | null> {
  const trilha = trilhas.find((candidata) => candidata.id === id)
  if (!trilha) return null
  const area = buscarArea(trilha.grupoId)
  return {
    id: trilha.id,
    nome: trilha.nome,
    area: { id: area.id, nome: area.nome, cor: area.cor },
    stack: trilha.stack,
    preRequisito: trilha.preRequisito,
    seguranca: trilha.seguranca,
    pontes: trilha.pontes.flatMap((ponte) => {
      const destino = nomeDaTrilha(ponte)
      return destino ? [destino] : []
    }),
    niveis: trilha.niveis.map(detalharNivel),
    regraDePromocao,
  }
}

export async function buscarBasico(): Promise<BasicoDTO> {
  return { ...basico, certificados: basico.certificados.map(buscarCertificado) }
}
