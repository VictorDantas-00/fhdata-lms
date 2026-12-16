import { describe, expect, it, vi } from 'vitest'

import type { Trilha } from '@/server/catalogo/catalogo.types'

// Catálogo propositalmente quebrado: cada trilha erra numa referência diferente.
function trilhaQueCita(
  id: string,
  ajuste: Partial<Trilha>,
  nivelId = 'estagiario',
  certificado = 'ok',
): Trilha {
  return {
    id,
    nome: id,
    grupoId: 'area',
    stack: '',
    preRequisito: '',
    pontes: [],
    seguranca: '',
    niveis: [
      {
        nivelId,
        domina: [],
        exercicio: '',
        verificacao: '',
        erros: [],
        certificados: [certificado],
      },
    ],
    ...ajuste,
  }
}

vi.mock('@/server/catalogo/dados', () => ({
  ATUALIZADO_EM: '01/01/2026',
  regraDePromocao: '',
  niveisTecnicos: [
    {
      id: 'estagiario',
      nome: 'Estagiário',
      autonomia: '',
      escopo: '',
      cobra: '',
      criterioPromocao: null,
    },
  ],
  niveisGestao: [],
  areas: [{ id: 'area', nome: 'Área', cor: 'dev', trilhaIds: ['valida', 'fantasma'] }],
  certificados: {
    ok: { nome: 'Ok', emissor: '', tipo: 'curso', url: 'https://ok.test', nota: '' },
  },
  basico: { nome: '', resumo: '', certificados: ['sumido'], dias: [], semanas: [], saida: [] },
  trilhas: [
    trilhaQueCita('valida', { pontes: ['inexistente'] }),
    trilhaQueCita('sem-area', { grupoId: 'area-que-nao-existe' }),
    trilhaQueCita('nivel-errado', {}, 'nivel-que-nao-existe'),
    trilhaQueCita('certificado-errado', {}, 'estagiario', 'certificado-que-nao-existe'),
  ],
}))

const { buscarBasico, buscarTrilha, listarCatalogo } =
  await import('@/server/catalogo/catalogo.service')

describe('catalogo.service diante de catálogo inconsistente', () => {
  it('ignora trilha listada na área que não existe no catálogo', async () => {
    const catalogo = await listarCatalogo()
    expect(catalogo.areas[0]?.trilhas.map((trilha) => trilha.id)).toEqual(['valida'])
  })

  it('ignora ponte para trilha que não existe', async () => {
    expect((await buscarTrilha('valida'))?.pontes).toEqual([])
  })

  it('falha alto quando a trilha aponta para área inexistente', async () => {
    await expect(buscarTrilha('sem-area')).rejects.toThrow('Área "area-que-nao-existe"')
  })

  it('falha alto quando o nível não existe', async () => {
    await expect(buscarTrilha('nivel-errado')).rejects.toThrow('Nível "nivel-que-nao-existe"')
  })

  it('falha alto quando o certificado não existe', async () => {
    await expect(buscarTrilha('certificado-errado')).rejects.toThrow(
      'Certificado "certificado-que-nao-existe"',
    )
    await expect(buscarBasico()).rejects.toThrow('Certificado "sumido"')
  })
})
