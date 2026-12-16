import { describe, expect, it } from 'vitest'

import {
  buscarBasico,
  buscarTrilha,
  listarCatalogo,
  listarIdsDeTrilhas,
} from '@/server/catalogo/catalogo.service'
import { areas, certificados, trilhas } from '@/server/catalogo/dados'

describe('integridade do catálogo', () => {
  it('todo certificado citado numa trilha existe na lista de certificados', () => {
    const citados = trilhas.flatMap((trilha) =>
      trilha.niveis.flatMap((nivel) => nivel.certificados),
    )
    const ausentes = citados.filter((id) => !(id in certificados))
    expect(ausentes).toEqual([])
  })

  it('toda trilha pertence a exatamente uma área', () => {
    const idsNasAreas = areas.flatMap((area) => area.trilhaIds)
    expect([...idsNasAreas].sort()).toEqual(trilhas.map((trilha) => trilha.id).sort())
  })

  it('não repete id de trilha', () => {
    const ids = trilhas.map((trilha) => trilha.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('todo certificado tem link https', () => {
    const semHttps = Object.entries(certificados).filter(
      ([, cert]) => !cert.url.startsWith('https://'),
    )
    expect(semHttps).toEqual([])
  })
})

describe('listarCatalogo', () => {
  it('devolve as cinco áreas na ordem do roadmap', async () => {
    const catalogo = await listarCatalogo()
    expect(catalogo.areas.map((area) => area.nome)).toEqual([
      'Dev',
      'DevOps e QA',
      'Dados',
      'Design',
      'Gestão',
    ])
  })

  it('resume cada trilha com níveis e certificados distintos', async () => {
    const catalogo = await listarCatalogo()
    const front = catalogo.areas[0]?.trilhas.find((trilha) => trilha.id === 'front')
    expect(front).toMatchObject({
      nome: 'Front-end',
      quantidadeNiveis: 5,
      quantidadeCertificados: 8,
    })
  })

  it('informa a data de atualização da fonte', async () => {
    const catalogo = await listarCatalogo()
    expect(catalogo.atualizadoEm).toBe('09/12/2026')
  })
})

describe('buscarTrilha', () => {
  it('devolve null para trilha inexistente', async () => {
    expect(await buscarTrilha('cobol')).toBeNull()
  })

  it('resolve os certificados de cada nível com link', async () => {
    const trilha = await buscarTrilha('back')
    const estagiario = trilha?.niveis[0]
    expect(estagiario?.nome).toBe('Estagiário')
    expect(estagiario?.certificados.map((cert) => cert.id)).toEqual([
      'hr-python-basic',
      'hr-node-basic',
    ])
    expect(estagiario?.certificados[0]?.url).toMatch(/^https:\/\/www\.hackerrank\.com\//)
  })

  it('resolve as pontes para nome legível', async () => {
    const trilha = await buscarTrilha('front')
    expect(trilha?.pontes).toEqual([
      { id: 'back', nome: 'Back-end' },
      { id: 'infra', nome: 'Infra / DevOps' },
    ])
  })

  it('usa os níveis de gestão na trilha de gerente', async () => {
    const trilha = await buscarTrilha('gestao')
    expect(trilha?.niveis.map((nivel) => nivel.nome)).toEqual([
      'Coordenador',
      'Gerente',
      'Gerente sênior',
    ])
    expect(trilha?.area).toEqual({ id: 'gestao', nome: 'Gestão', cor: 'gestao' })
  })

  it('o último nível não tem critério de promoção', async () => {
    const trilha = await buscarTrilha('ia')
    expect(trilha?.niveis.at(-1)?.criterioPromocao).toBeNull()
  })
})

describe('listarIdsDeTrilhas', () => {
  it('lista as doze trilhas', async () => {
    expect(await listarIdsDeTrilhas()).toHaveLength(12)
  })
})

describe('buscarBasico', () => {
  it('traz os seis dias, as quatro semanas e os certificados com link', async () => {
    const resultado = await buscarBasico()
    expect(resultado.dias).toHaveLength(6)
    expect(resultado.semanas).toHaveLength(4)
    expect(resultado.certificados.map((cert) => cert.emissor)).toEqual([
      'HackerRank',
      'Escola Virtual.Gov',
      'Cisco Networking Academy',
      'Anthropic Academy',
    ])
  })
})
