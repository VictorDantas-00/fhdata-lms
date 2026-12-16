import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ConflictError } from '@/server/http/errors'
import * as usuarios from '@/server/usuarios/usuarios.controller'
import * as service from '@/server/usuarios/usuarios.service'

vi.mock('@/server/db/prisma', () => ({ prisma: {} }))
vi.mock('@/server/usuarios/usuarios.service')

const ADMIN = { id: 'admin-1', papel: 'admin' as const }
const pessoa = { nome: 'Bia', papel: 'colaborador', areaId: '', nivelId: '', gestorId: '' }

function formulario(campos: Record<string, string>): FormData {
  const dados = new FormData()
  for (const [campo, valor] of Object.entries(campos)) dados.set(campo, valor)
  return dados
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('usuarios.controller — cadastro', () => {
  it('deve criar a pessoa e devolver a senha temporária', async () => {
    vi.mocked(service.criarPessoa).mockResolvedValue({
      pessoa: { nome: 'Bia' },
      senhaTemporaria: 'abc',
    } as never)

    const estado = await usuarios.criarPessoa(formulario({ ...pessoa, email: 'BIA@fh.com' }))

    expect(estado).toEqual({ sucesso: 'Conta de Bia criada.', senhaTemporaria: 'abc' })
    expect(service.criarPessoa).toHaveBeenCalledWith({
      nome: 'Bia',
      papel: 'colaborador',
      areaId: null,
      nivelId: null,
      gestorId: null,
      email: 'bia@fh.com',
    })
  })

  it('deve devolver os erros de campo sem chamar o service', async () => {
    const estado = await usuarios.criarPessoa(formulario({ ...pessoa, email: 'x', papel: 'chefe' }))

    expect(estado.campos?.email).toBeDefined()
    expect(estado.campos?.papel).toBeDefined()
    expect(service.criarPessoa).not.toHaveBeenCalled()
  })

  it('deve transformar erro de domínio em mensagem', async () => {
    vi.mocked(service.criarPessoa).mockRejectedValue(new ConflictError('Já existe.'))

    expect(await usuarios.criarPessoa(formulario({ ...pessoa, email: 'b@fh.com' }))).toEqual({
      erro: 'Já existe.',
    })
  })
})

describe('usuarios.controller — manutenção', () => {
  it('deve editar, alterar situação e redefinir senha', async () => {
    vi.mocked(service.redefinirSenha).mockResolvedValue('nova')

    expect(await usuarios.editarPessoa(ADMIN, 'p1', formulario(pessoa))).toEqual({
      sucesso: 'Dados salvos.',
    })
    expect((await usuarios.alterarSituacao(ADMIN, 'p1', 'inativo')).sucesso).toContain('inativada')
    expect((await usuarios.alterarSituacao(ADMIN, 'p1', 'ativo')).sucesso).toBe('Pessoa reativada.')
    expect((await usuarios.redefinirSenha('p1')).senhaTemporaria).toBe('nova')
  })

  it('deve recusar edição inválida', async () => {
    const estado = await usuarios.editarPessoa(ADMIN, 'p1', formulario({ ...pessoa, nome: '' }))

    expect(estado.campos?.nome).toBeDefined()
  })

  it('deve repassar consultas ao service', async () => {
    await usuarios.listarPessoas(ADMIN)
    await usuarios.buscarPessoa(ADMIN, 'p1')
    await usuarios.opcoesDeCadastro()

    expect(service.listarPessoas).toHaveBeenCalledWith(ADMIN)
    expect(service.buscarPessoa).toHaveBeenCalledWith(ADMIN, 'p1')
    expect(service.opcoesDeCadastro).toHaveBeenCalled()
  })
})
