import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EtiquetaDeSituacao } from '@/shared/components/atoms/EtiquetaDeSituacao'
import { CamposDaPessoa } from '@/shared/components/organisms/CamposDaPessoa'
import { CartaoDeMatricula } from '@/shared/components/organisms/CartaoDeMatricula'
import { PainelDoNivel, type ProgressoDoNivel } from '@/shared/components/organisms/PainelDoNivel'

const progresso: ProgressoDoNivel = {
  matriculaId: 'm1',
  nivel: 'Júnior',
  etapas: [
    {
      tipo: 'exercicio',
      situacao: 'aprovada',
      link: 'https://repo',
      comentario: null,
      historico: [
        {
          decisao: 'recusada',
          comentario: 'Faltou teste',
          avaliador: 'Gil',
          em: new Date('2026-12-15T12:00:00Z'),
        },
        {
          decisao: 'aprovada',
          comentario: null,
          avaliador: 'Gil',
          em: new Date('2026-12-16T12:00:00Z'),
        },
      ],
    },
    {
      tipo: 'verificacao',
      situacao: 'recusada',
      link: null,
      comentario: 'Faltou explicar o índice',
      historico: [],
    },
  ],
  certificados: [
    {
      certificadoId: 'c1',
      nome: 'SQL (Intermediate)',
      emissor: 'HackerRank',
      url: 'https://hr',
      situacao: 'pendente',
      link: null,
      comentario: null,
      historico: [],
    },
  ],
}

const acao = vi.fn(async () => ({}))

describe('PainelDoNivel', () => {
  it('deve mostrar a situação de cada item e o motivo da recusa', () => {
    render(<PainelDoNivel progresso={progresso} />)

    expect(screen.getByRole('heading', { name: 'Nível atual: Júnior' })).toBeInTheDocument()
    expect(screen.getByText('Aprovado')).toBeInTheDocument()
    expect(screen.getByText('Motivo: Faltou explicar o índice')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('deve mostrar o histórico de avaliações do item, com o motivo da recusa', () => {
    render(<PainelDoNivel progresso={progresso} />)

    expect(screen.getByText('Histórico de avaliações (2)')).toBeInTheDocument()
    expect(screen.getByText(/Recusado por Gil em 15\/12\/2026/)).toBeInTheDocument()
    expect(screen.getByText(/Faltou teste/)).toBeInTheDocument()
  })

  it('deve oferecer envio só para o que não foi aprovado', () => {
    render(
      <PainelDoNivel
        progresso={progresso}
        acoes={{ enviarEtapa: acao, enviarCertificado: acao }}
      />,
    )

    expect(screen.getAllByRole('button', { name: 'Enviar para avaliação' })).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Enviar certificado' })).toBeInTheDocument()
  })

  it('deve avisar quando o nível não pede certificados', () => {
    render(<PainelDoNivel progresso={{ ...progresso, certificados: [] }} />)

    expect(screen.getByText('Este nível não pede certificados.')).toBeInTheDocument()
  })
})

describe('CartaoDeMatricula', () => {
  const acoes = { promover: acao, concluir: acao, cancelar: acao }
  const matricula = {
    id: 'm1',
    trilha: 'Back-end',
    tipoTrilha: 'carreira' as const,
    situacao: 'ativa' as const,
    nivelAtual: 'Júnior',
  }

  it('deve oferecer promover, concluir e cancelar numa matrícula ativa de carreira', () => {
    render(<CartaoDeMatricula matricula={matricula} progresso={progresso} acoes={acoes} />)

    expect(screen.getByRole('button', { name: 'Promover ao próximo nível' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar matrícula' })).toBeInTheDocument()
  })

  it('não deve oferecer promoção no Básico nem ações em matrícula encerrada', () => {
    const { rerender } = render(
      <CartaoDeMatricula
        matricula={{ ...matricula, tipoTrilha: 'basico', nivelAtual: null }}
        acoes={acoes}
      />,
    )
    expect(screen.queryByRole('button', { name: /promover/i })).not.toBeInTheDocument()

    rerender(
      <CartaoDeMatricula matricula={{ ...matricula, situacao: 'concluida' }} acoes={acoes} />,
    )
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('Concluída')).toBeInTheDocument()
  })
})

describe('CamposDaPessoa', () => {
  const opcoes = {
    areas: [{ id: 'a1', nome: 'Dev' }],
    niveis: [{ id: 'n1', nome: 'Júnior' }],
    gestores: [{ id: 'g1', nome: 'Gil' }],
  }

  it('deve preencher os valores atuais e esconder o e-mail na edição', () => {
    render(
      <CamposDaPessoa
        opcoes={opcoes}
        valores={{ nome: 'Bia', papel: 'gestor', areaId: 'a1', nivelId: null, gestorId: 'g1' }}
      />,
    )

    expect(screen.getByLabelText('Nome')).toHaveValue('Bia')
    expect(screen.getByLabelText('Papel')).toHaveValue('gestor')
    expect(screen.getByLabelText('Cargo')).toHaveValue('')
    expect(screen.queryByLabelText('E-mail')).not.toBeInTheDocument()
  })

  it('deve pedir o e-mail no cadastro', () => {
    render(<CamposDaPessoa opcoes={opcoes} comEmail />)

    expect(screen.getByLabelText('E-mail')).toBeRequired()
    expect(
      within(screen.getByLabelText('Gestor')).getByRole('option', { name: 'Gil' }),
    ).toBeInTheDocument()
  })
})

describe('EtiquetaDeSituacao', () => {
  it.each([
    ['pendente', 'Pendente'],
    ['enviada', 'Em avaliação'],
    ['aprovada', 'Aprovado'],
    ['recusada', 'Recusado'],
  ] as const)('deve rotular %s como %s', (situacao, rotulo) => {
    render(<EtiquetaDeSituacao situacao={situacao} />)

    expect(screen.getByText(rotulo)).toBeInTheDocument()
  })
})
