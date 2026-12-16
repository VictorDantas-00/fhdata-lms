import { describe, expect, it } from 'vitest'

import { buscarTrilha } from '@/server/catalogo/catalogo.controller'

describe('catalogo.controller', () => {
  it('normaliza o id da trilha vindo da URL', async () => {
    const trilha = await buscarTrilha('  BI ')
    expect(trilha?.nome).toBe('BI e analytics')
  })

  it('repassa null quando a trilha não existe', async () => {
    expect(await buscarTrilha('nao-existe')).toBeNull()
  })
})
