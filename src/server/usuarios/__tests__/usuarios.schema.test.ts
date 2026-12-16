import { describe, expect, it } from 'vitest'

import { criarPessoaSchema, dadosDaPessoaSchema } from '@/server/usuarios/usuarios.schema'

const AREA = 'a0000000-0000-4000-8000-000000000001'
const base = { nome: ' Bia ', papel: 'gestor', areaId: AREA, nivelId: '', gestorId: '' }

describe('dadosDaPessoaSchema', () => {
  it('deve manter ids válidos e transformar seleção vazia em null', () => {
    expect(dadosDaPessoaSchema.parse(base)).toEqual({
      nome: 'Bia',
      papel: 'gestor',
      areaId: AREA,
      nivelId: null,
      gestorId: null,
    })
  })

  it('deve recusar id que não é uuid e papel desconhecido', () => {
    const resultado = dadosDaPessoaSchema.safeParse({ ...base, areaId: 'dev', papel: 'chefe' })

    expect(resultado.success).toBe(false)
  })

  it('deve normalizar o e-mail no cadastro', () => {
    expect(criarPessoaSchema.parse({ ...base, email: ' BIA@FH.COM ' }).email).toBe('bia@fh.com')
  })
})
