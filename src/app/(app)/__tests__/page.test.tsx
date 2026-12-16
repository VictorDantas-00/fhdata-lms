import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import PaginaInicial from '@/app/(app)/page'

describe('Página inicial (áreas e trilhas)', () => {
  it('renderiza o título e o atalho para o básico', async () => {
    render(await PaginaInicial())
    expect(screen.getByRole('heading', { level: 1, name: /áreas e trilhas/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /comece aqui/i })).toHaveAttribute(
      'href',
      '/trilhas/basico',
    )
  })

  it('mostra as cinco áreas', async () => {
    render(await PaginaInicial())
    const titulos = screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent)
    expect(titulos).toEqual(['Dev', 'DevOps e QA', 'Dados', 'Design', 'Gestão'])
  })

  it('cada trilha da área leva à sua página', async () => {
    render(await PaginaInicial())
    const dados = screen.getByRole('region', { name: 'Dados' })
    const links = within(dados).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/trilhas/base',
      '/trilhas/eng',
      '/trilhas/bi',
      '/trilhas/ciencia',
      '/trilhas/ia',
    ])
  })
})
