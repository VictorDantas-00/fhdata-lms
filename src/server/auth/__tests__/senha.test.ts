import { describe, expect, it } from 'vitest'

import { gerarHashDeSenha, gerarSenhaTemporaria, senhaConfere } from '@/server/auth/senha'

describe('senha', () => {
  it('gera hash argon2id que confere com a senha original', async () => {
    const senhaHash = await gerarHashDeSenha('senha-bem-longa-123')

    expect(senhaHash).toMatch(/^\$argon2id\$/)
    expect(senhaHash).not.toContain('senha-bem-longa-123')
    await expect(senhaConfere(senhaHash, 'senha-bem-longa-123')).resolves.toBe(true)
  })

  it('recusa senha diferente', async () => {
    const senhaHash = await gerarHashDeSenha('senha-bem-longa-123')

    await expect(senhaConfere(senhaHash, 'outra-senha-qualquer')).resolves.toBe(false)
  })

  it('trata hash corrompido como senha que não confere, sem lançar', async () => {
    await expect(senhaConfere('isto-nao-e-um-hash', 'qualquer')).resolves.toBe(false)
  })

  it('gera senha temporária no tamanho pedido e sem caracteres ambíguos', () => {
    const senha = gerarSenhaTemporaria(20)

    expect(senha).toHaveLength(20)
    expect(senha).not.toMatch(/[0O1lI]/)
  })

  it('gera senhas temporárias diferentes a cada chamada', () => {
    expect(gerarSenhaTemporaria()).not.toBe(gerarSenhaTemporaria())
  })
})
