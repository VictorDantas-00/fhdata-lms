import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { CampoDeFormulario } from '@/shared/components/atoms/CampoDeFormulario'
import { FormularioComEstado } from '@/shared/components/molecules/FormularioComEstado'

describe('FormularioComEstado', () => {
  it('deve enviar os campos para a ação e mostrar o sucesso e a senha temporária', async () => {
    const acao = vi.fn(async (_estado: object, formData: FormData) => ({
      sucesso: `Conta de ${String(formData.get('nome'))} criada.`,
      senhaTemporaria: 'Abc123xyz',
    }))
    render(
      <FormularioComEstado acao={acao} rotuloDoBotao="Cadastrar">
        <CampoDeFormulario rotulo="Nome" nome="nome" />
      </FormularioComEstado>,
    )

    await userEvent.type(screen.getByLabelText('Nome'), 'Bia')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))

    expect(await screen.findByText('Conta de Bia criada.')).toBeInTheDocument()
    expect(screen.getByText('Abc123xyz')).toBeInTheDocument()
  })

  it('deve mostrar o erro geral e os erros de campo', async () => {
    const acao = async () => ({ erro: 'Algo falhou.', campos: { email: ['E-mail inválido.'] } })
    render(<FormularioComEstado acao={acao} rotuloDoBotao="Salvar" variante="perigo" />)

    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(await screen.findByText('Algo falhou.')).toBeInTheDocument()
    expect(screen.getByText('E-mail inválido.')).toBeInTheDocument()
  })
})
