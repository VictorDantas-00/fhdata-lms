import type { BasicoDTO, CatalogoDTO, TrilhaDetalheDTO } from '@/server/catalogo/catalogo.service'
import * as service from '@/server/catalogo/catalogo.service'

// A UI não importa o service (ADR-0007), nem para tipos: os DTOs saem por aqui.
export type {
  AreaDTO,
  BasicoDTO,
  CatalogoDTO,
  CertificadoDTO,
  NivelDaTrilhaDTO,
  TrilhaDetalheDTO,
  TrilhaResumoDTO,
} from '@/server/catalogo/catalogo.service'

export function listarCatalogo(): Promise<CatalogoDTO> {
  return service.listarCatalogo()
}

export function listarIdsDeTrilhas(): Promise<string[]> {
  return service.listarIdsDeTrilhas()
}

export function buscarTrilha(id: string): Promise<TrilhaDetalheDTO | null> {
  return service.buscarTrilha(id.trim().toLowerCase())
}

export function buscarBasico(): Promise<BasicoDTO> {
  return service.buscarBasico()
}
