import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import Home from '@/app/(app)/page'

describe('Página inicial (boas-vindas)', () => {
  it('renderiza o título principal', () => {
    render(<Home />)
    expect(
      screen.getByRole('heading', { level: 1, name: /bem-vindo ao boilerplate/i }),
    ).toBeInTheDocument()
  })

  it('lista as camadas da arquitetura', () => {
    render(<Home />)
    expect(screen.getByText('server/')).toBeInTheDocument()
    expect(screen.getByText('app/api/')).toBeInTheDocument()
    expect(screen.getByText('shared/components/')).toBeInTheDocument()
  })

  it('mostra os comandos do SonarQube', () => {
    render(<Home />)
    expect(screen.getByText('yarn sonar')).toBeInTheDocument()
    expect(screen.getByText('yarn sonar:scan')).toBeInTheDocument()
  })
})
