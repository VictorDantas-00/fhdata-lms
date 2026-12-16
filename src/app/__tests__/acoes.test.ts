import { revalidatePath } from 'next/cache'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as acoesDaTrilha from '@/app/(app)/minha-trilha/acoes'
import * as acoesDeAcesso from '@/app/(auth)/acoes'
import * as acoesDoAdmin from '@/app/admin/acoes'
import * as auth from '@/server/auth/auth.controller'
import * as matriculas from '@/server/matriculas/matriculas.controller'
import * as progresso from '@/server/progresso/progresso.controller'
import * as usuarios from '@/server/usuarios/usuarios.controller'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/server/db/prisma', () => ({ prisma: {} }))
vi.mock('@/server/auth/auth.controller')
vi.mock('@/server/usuarios/usuarios.controller')
vi.mock('@/server/matriculas/matriculas.controller')
vi.mock('@/server/progresso/progresso.controller')

const ADMIN = {
  id: 'admin-1',
  nome: 'Ana',
  email: 'a@fh.com',
  papel: 'admin' as const,
  trocaObrigatoria: false,
}
const OK = { sucesso: 'ok' }
const dados = new FormData()

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(auth.exigirPapel).mockResolvedValue(ADMIN)
  vi.mocked(auth.exigirLogin).mockResolvedValue(ADMIN)
})

describe('ações de acesso', () => {
  it('deve repassar login, troca de senha e saída ao controller', async () => {
    vi.mocked(auth.entrar).mockResolvedValue({ erro: 'x' })
    vi.mocked(auth.trocarSenha).mockResolvedValue({ erro: 'y' })

    expect(await acoesDeAcesso.entrarAcao({}, dados)).toEqual({ erro: 'x' })
    expect(await acoesDeAcesso.trocarSenhaAcao({}, dados)).toEqual({ erro: 'y' })
    await acoesDeAcesso.sairAcao()
    expect(auth.sair).toHaveBeenCalled()
  })
})

describe('ações da minha trilha', () => {
  it('deve enviar em nome de quem está logado e atualizar a página', async () => {
    vi.mocked(progresso.enviarEtapa).mockResolvedValue(OK)
    vi.mocked(progresso.enviarCertificado).mockResolvedValue(OK)

    await acoesDaTrilha.enviarEtapaAcao({}, dados)
    await acoesDaTrilha.enviarCertificadoAcao({}, dados)

    expect(progresso.enviarEtapa).toHaveBeenCalledWith('admin-1', dados)
    expect(progresso.enviarCertificado).toHaveBeenCalledWith('admin-1', dados)
    expect(revalidatePath).toHaveBeenCalledWith('/minha-trilha')
  })
})

describe('ações do admin', () => {
  it('deve exigir admin para mexer em contas', async () => {
    vi.mocked(usuarios.criarPessoa).mockResolvedValue(OK)

    await acoesDoAdmin.criarPessoaAcao({}, dados)
    await acoesDoAdmin.editarPessoaAcao('p1', {}, dados)
    await acoesDoAdmin.inativarPessoaAcao('p1')
    await acoesDoAdmin.reativarPessoaAcao('p1')
    await acoesDoAdmin.redefinirSenhaAcao('p1')

    expect(
      vi.mocked(auth.exigirPapel).mock.calls.every(([papeis]) => papeis.join() === 'admin'),
    ).toBe(true)
    expect(usuarios.alterarSituacao).toHaveBeenCalledWith(ADMIN, 'p1', 'inativo')
    expect(usuarios.alterarSituacao).toHaveBeenCalledWith(ADMIN, 'p1', 'ativo')
    expect(revalidatePath).toHaveBeenCalledWith('/admin', 'layout')
  })

  it('deve liberar ao gestor matrícula, promoção e avaliação', async () => {
    await acoesDoAdmin.matricularAcao('p1', {}, dados)
    await acoesDoAdmin.concluirMatriculaAcao('m1')
    await acoesDoAdmin.cancelarMatriculaAcao('m1')
    await acoesDoAdmin.promoverAcao('m1')
    await acoesDoAdmin.avaliarAcao({}, dados)

    expect(
      vi.mocked(auth.exigirPapel).mock.calls.every(([papeis]) => papeis.includes('gestor')),
    ).toBe(true)
    expect(matriculas.encerrarMatricula).toHaveBeenCalledWith(ADMIN, 'm1', 'cancelada')
    expect(progresso.avaliar).toHaveBeenCalledWith(ADMIN, dados)
  })
})
