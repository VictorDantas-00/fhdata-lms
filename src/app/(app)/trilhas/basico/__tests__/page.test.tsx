import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import PaginaBasico from '@/app/(app)/trilhas/basico/page'

describe('Página do básico', () => {
  it('mostra a semana de trilha, os 30 dias e os certificados', async () => {
    render(await PaginaBasico())
    expect(screen.getByRole('heading', { level: 1, name: 'Básico' })).toBeInTheDocument()
    expect(screen.getByText('Dia 0')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Semana 4: autonomia e fechamento' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /fundamentos da lgpd/i })).toHaveAttribute(
      'href',
      'https://www.escolavirtual.gov.br/curso/153',
    )
  })
})
