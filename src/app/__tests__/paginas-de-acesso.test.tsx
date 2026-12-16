import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import MinhaTrilhaPage from '@/app/(app)/minha-trilha/page'
import EsqueciASenhaPage from '@/app/(auth)/forgot-password/page'
import LoginPage from '@/app/(auth)/login/page'
import TrocarSenhaPage from '@/app/(auth)/trocar-senha/page'
import { exigirLogin, usuarioLogado } from '@/server/auth/auth.controller'
import { matriculasDaPessoa } from '@/server/matriculas/matriculas.controller'
import { progressoDoNivelAtual } from '@/server/progresso/progresso.controller'

vi.mock('@/app/(auth)/acoes')
vi.mock('@/app/(app)/minha-trilha/acoes')
vi.mock('@/server/db/prisma', () => ({ prisma: {} }))
vi.mock('@/server/auth/auth.controller')
vi.mock('@/server/matriculas/matriculas.controller')
vi.mock('@/server/progresso/progresso.controller')
vi.mock('next/navigation', () => ({
  redirect: (destino: string) => {
    throw new Error(`REDIRECT:${destino}`)
  },
}))

const USUARIO = {
  id: 'u1',
  nome: 'Bia',
  email: 'bia@fh.com',
  papel: 'colaborador' as const,
  trocaObrigatoria: true,
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Login e senha', () => {
  it('deve pedir e-mail e senha', () => {
    render(<LoginPage />)

    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
    expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toHaveAttribute(
      'href',
      '/forgot-password',
    )
  })

  it('deve orientar a falar com o admin quando esquecer a senha', () => {
    render(<EsqueciASenhaPage />)

    expect(screen.getByText(/fale com o admin/i)).toBeInTheDocument()
  })

  it('deve avisar da troca obrigatória', async () => {
    vi.mocked(usuarioLogado).mockResolvedValue(USUARIO)

    render(await TrocarSenhaPage())

    expect(screen.getByText(/senha temporária/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Nova senha/)).toHaveAttribute('autocomplete', 'new-password')
  })

  it('deve mandar para o login quem não tem sessão', async () => {
    vi.mocked(usuarioLogado).mockResolvedValue(null)

    await expect(TrocarSenhaPage()).rejects.toThrow('REDIRECT:/login')
  })
})

describe('Minha trilha', () => {
  it('deve mostrar o painel do nível nas trilhas de carreira ativas', async () => {
    vi.mocked(exigirLogin).mockResolvedValue({ ...USUARIO, trocaObrigatoria: false })
    vi.mocked(matriculasDaPessoa).mockResolvedValue([
      {
        id: 'm1',
        trilhaId: 't1',
        trilha: 'Back-end',
        tipoTrilha: 'carreira',
        situacao: 'ativa',
        nivelAtual: 'Júnior',
        iniciadaEm: new Date(),
      },
      {
        id: 'm0',
        trilhaId: 't0',
        trilha: 'Básico',
        tipoTrilha: 'basico',
        situacao: 'ativa',
        nivelAtual: null,
        iniciadaEm: new Date(),
      },
    ])
    vi.mocked(progressoDoNivelAtual).mockResolvedValue({
      matriculaId: 'm1',
      nivel: 'Júnior',
      etapas: [
        { tipo: 'exercicio', situacao: 'pendente', link: null, comentario: null, historico: [] },
      ],
      certificados: [],
    })

    render(await MinhaTrilhaPage())

    expect(screen.getByRole('heading', { name: 'Back-end' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Enviar para avaliação' })).toBeInTheDocument()
    expect(screen.getByText(/concluído pelo seu gestor/i)).toBeInTheDocument()
    expect(progressoDoNivelAtual).toHaveBeenCalledTimes(1)
  })

  it('deve orientar quem ainda não tem matrícula', async () => {
    vi.mocked(exigirLogin).mockResolvedValue(USUARIO)
    vi.mocked(matriculasDaPessoa).mockResolvedValue([])

    render(await MinhaTrilhaPage())

    expect(screen.getByText(/ainda não está matriculado/i)).toBeInTheDocument()
  })
})
