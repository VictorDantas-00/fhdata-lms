import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import PaginaTrilha, {
  generateMetadata,
  generateStaticParams,
} from '@/app/(app)/trilhas/[trilha]/page'

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND')
  },
}))

function paramsDe(trilha: string) {
  return { params: Promise.resolve({ trilha }) }
}

describe('Página da trilha', () => {
  it('mostra os cinco níveis da trilha de back-end', async () => {
    render(await PaginaTrilha(paramsDe('back')))
    expect(screen.getByRole('heading', { level: 1, name: 'Back-end' })).toBeInTheDocument()
    const niveis = screen.getAllByRole('heading', { level: 3 }).map((titulo) => titulo.textContent)
    expect(niveis).toEqual(['Estagiário', 'Júnior', 'Pleno', 'Sênior', 'Tech lead'])
  })

  it('abre os cursos em nova aba sem expor a página de origem', async () => {
    render(await PaginaTrilha(paramsDe('back')))
    const estagiario = screen.getByRole('region', { name: 'Estagiário' })
    const curso = within(estagiario).getByRole('link', { name: /python \(basic\)/i })
    expect(curso).toHaveAttribute(
      'href',
      'https://www.hackerrank.com/skills-verification/python_basic',
    )
    expect(curso).toHaveAttribute('target', '_blank')
    expect(curso).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('avisa quando o nível não tem curso externo', async () => {
    render(await PaginaTrilha(paramsDe('back')))
    const techlead = screen.getByRole('region', { name: 'Tech lead' })
    expect(within(techlead).getByText(/sem curso externo neste nível/i)).toBeInTheDocument()
  })

  it('responde 404 para trilha inexistente', async () => {
    await expect(PaginaTrilha(paramsDe('nao-existe'))).rejects.toThrow('NEXT_NOT_FOUND')
  })

  it('gera uma página estática por trilha', async () => {
    expect(await generateStaticParams()).toHaveLength(12)
  })

  it('usa o nome da trilha no título da aba', async () => {
    expect(await generateMetadata(paramsDe('qa'))).toEqual({ title: 'QA / testes · FH Trilhas' })
  })

  it('dá um título neutro para trilha inexistente', async () => {
    expect(await generateMetadata(paramsDe('nao-existe'))).toEqual({
      title: 'Trilha não encontrada',
    })
  })

  it('diz quando a trilha não conversa com nenhuma outra', async () => {
    render(await PaginaTrilha(paramsDe('mobile')))
    expect(screen.getByText('Trilha independente')).toBeInTheDocument()
  })
})
