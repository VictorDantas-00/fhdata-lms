import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import AvaliacoesPage from '@/app/admin/avaliacoes/page'
import PainelAdminPage from '@/app/admin/page'
import PessoaPage from '@/app/admin/pessoas/[id]/page'
import PessoasPage from '@/app/admin/pessoas/page'
import { exigirPapel } from '@/server/auth/auth.controller'
import { NotFoundError } from '@/server/http/errors'
import { listarTrilhas, matriculasDaPessoa } from '@/server/matriculas/matriculas.controller'
import {
  listarAvaliacoesRecentes,
  listarPendentes,
  progressoDoNivelAtual,
} from '@/server/progresso/progresso.controller'
import {
  buscarPessoa,
  listarPessoas,
  opcoesDeCadastro,
} from '@/server/usuarios/usuarios.controller'

vi.mock('@/app/admin/acoes')
vi.mock('@/server/db/prisma', () => ({ prisma: {} }))
vi.mock('@/server/auth/auth.controller')
vi.mock('@/server/usuarios/usuarios.controller')
vi.mock('@/server/matriculas/matriculas.controller')
vi.mock('@/server/progresso/progresso.controller')
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND')
  },
}))

const ADMIN = {
  id: 'admin-1',
  nome: 'Ana',
  email: 'a@fh.com',
  papel: 'admin' as const,
  trocaObrigatoria: false,
}
const GESTOR = { ...ADMIN, id: 'g1', papel: 'gestor' as const }
const PESSOA = {
  id: 'p1',
  nome: 'Bia',
  email: 'bia@fh.com',
  papel: 'colaborador' as const,
  situacao: 'ativo' as const,
  area: 'Dev',
  cargo: 'Júnior',
  gestor: 'Gil',
  areaId: 'a1',
  nivelId: 'n1',
  gestorId: 'g1',
}
const OPCOES = { areas: [], niveis: [{ id: 'n1', nome: 'Júnior' }], gestores: [] }
const PENDENCIA = {
  alvo: 'etapa' as const,
  id: 'e1',
  pessoa: 'Bia',
  trilha: 'Back-end',
  nivel: 'Júnior',
  item: 'Exercício',
  link: 'https://repo',
  enviadaEm: new Date('2026-12-16T12:00:00Z'),
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(exigirPapel).mockResolvedValue(ADMIN)
  vi.mocked(listarPessoas).mockResolvedValue([
    PESSOA,
    { ...PESSOA, id: 'p2', nome: 'Caio', situacao: 'inativo', area: null },
  ])
  vi.mocked(listarPendentes).mockResolvedValue([PENDENCIA])
  vi.mocked(listarAvaliacoesRecentes).mockResolvedValue([
    {
      id: 'a1',
      decisao: 'recusada',
      comentario: 'Faltou teste',
      avaliador: 'Gil',
      pessoa: 'Caio',
      item: 'SQL',
      em: new Date('2026-12-16T12:00:00Z'),
    },
  ])
  vi.mocked(opcoesDeCadastro).mockResolvedValue(OPCOES)
  vi.mocked(buscarPessoa).mockResolvedValue(PESSOA)
  vi.mocked(listarTrilhas).mockResolvedValue([{ id: 't1', nome: 'Back-end', tipo: 'carreira' }])
  vi.mocked(matriculasDaPessoa).mockResolvedValue([])
})

describe('Painel do admin', () => {
  it('deve destacar quantas entregas esperam avaliação', async () => {
    render(await PainelAdminPage())

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('1 entrega(s) esperando')
    expect(screen.getByRole('link', { name: /pessoas ativas/i })).toHaveTextContent('1')
  })

  it('deve dizer quando não há nada para avaliar', async () => {
    vi.mocked(listarPendentes).mockResolvedValue([])

    render(await PainelAdminPage())

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nenhuma entrega')
  })
})

describe('Pessoas', () => {
  it('deve listar as pessoas e oferecer o cadastro ao admin', async () => {
    render(await PessoasPage())

    expect(screen.getByRole('link', { name: 'Bia' })).toHaveAttribute('href', '/admin/pessoas/p1')
    expect(screen.getByText(/inativa/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeInTheDocument()
  })

  it('deve mostrar ao gestor só o time, sem cadastro', async () => {
    vi.mocked(exigirPapel).mockResolvedValue(GESTOR)
    vi.mocked(listarPessoas).mockResolvedValue([])

    render(await PessoasPage())

    expect(screen.getByRole('heading', { level: 1, name: 'Meu time' })).toBeInTheDocument()
    expect(screen.getByText('Ninguém por aqui ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cadastrar' })).not.toBeInTheDocument()
  })
})

describe('Página da pessoa', () => {
  const params = Promise.resolve({ id: 'p1' })

  it('deve mostrar matrículas, o formulário de matrícula e a área do admin', async () => {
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
    ])
    vi.mocked(progressoDoNivelAtual).mockResolvedValue({
      matriculaId: 'm1',
      nivel: 'Júnior',
      etapas: [],
      certificados: [],
    })

    render(await PessoaPage({ params }))

    expect(screen.getByRole('heading', { level: 1, name: 'Bia' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Promover ao próximo nível' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nível de entrada (trilhas de carreira)')).toHaveValue('n1')
    expect(screen.getByRole('button', { name: 'Inativar pessoa' })).toBeInTheDocument()
  })

  it('deve esconder a área do admin do gestor e oferecer reativar pessoa inativa ao admin', async () => {
    vi.mocked(exigirPapel).mockResolvedValue(GESTOR)

    render(await PessoaPage({ params }))

    expect(screen.getByText('Nenhuma matrícula ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Redefinir senha' })).not.toBeInTheDocument()
  })

  it('deve oferecer reativar e esconder a matrícula para pessoa inativa', async () => {
    vi.mocked(buscarPessoa).mockResolvedValue({ ...PESSOA, situacao: 'inativo' })

    render(await PessoaPage({ params }))

    expect(screen.getByRole('button', { name: 'Reativar pessoa' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Matricular' })).not.toBeInTheDocument()
  })

  it('deve responder 404 para pessoa fora da visão', async () => {
    vi.mocked(buscarPessoa).mockRejectedValue(new NotFoundError())

    await expect(PessoaPage({ params })).rejects.toThrow('NOT_FOUND')
  })

  it('deve repassar outros erros', async () => {
    vi.mocked(buscarPessoa).mockRejectedValue(new Error('banco fora'))

    await expect(PessoaPage({ params })).rejects.toThrow('banco fora')
  })
})

describe('Avaliações', () => {
  it('deve listar as pendências com o formulário de decisão', async () => {
    render(await AvaliacoesPage())

    expect(screen.getByText('Bia')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /abrir entrega/i })).toHaveAttribute(
      'href',
      'https://repo',
    )
    expect(screen.getByRole('radio', { name: 'Aprovar' })).toBeChecked()
    expect(screen.getByText(/recusado por Gil/)).toBeInTheDocument()
    expect(screen.getByText('Faltou teste')).toBeInTheDocument()
  })

  it('deve dizer quando não há nada para avaliar', async () => {
    vi.mocked(listarPendentes).mockResolvedValue([])
    vi.mocked(listarAvaliacoesRecentes).mockResolvedValue([])

    render(await AvaliacoesPage())

    expect(screen.getByText('Nada esperando avaliação.')).toBeInTheDocument()
    expect(screen.getByText('Nenhuma avaliação registrada ainda.')).toBeInTheDocument()
  })
})
