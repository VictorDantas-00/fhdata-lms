// @vitest-environment node
import { Prisma } from '@prisma/client'
import { NextResponse } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  AppError,
  ConflictError,
  handleRoute,
  NotFoundError,
  toErrorResponse,
  ValidationError,
} from '@/server/http/errors'

function erroDoPrisma(code: string): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('falha do driver', {
    code,
    clientVersion: '6.19.2',
  })
}

describe('Erros de domínio', () => {
  describe('quando construídos', () => {
    it('deve guardar mensagem, status, código e detalhes no AppError', () => {
      const erro = new AppError('qualquer coisa', 418, 'BULE', { campo: 'x' })

      expect(erro.message).toBe('qualquer coisa')
      expect(erro.status).toBe(418)
      expect(erro.codigo).toBe('BULE')
      expect(erro.detalhes).toEqual({ campo: 'x' })
    })

    it('deve nomear a instância com o nome da subclasse, não com "Error"', () => {
      expect(new ValidationError().name).toBe('ValidationError')
      expect(new NotFoundError().name).toBe('NotFoundError')
      expect(new ConflictError().name).toBe('ConflictError')
      expect(new AppError('x', 500, 'Y').name).toBe('AppError')
    })

    it('deve manter a cadeia de instanceof até Error', () => {
      const erro = new NotFoundError()

      expect(erro).toBeInstanceOf(NotFoundError)
      expect(erro).toBeInstanceOf(AppError)
      expect(erro).toBeInstanceOf(Error)
    })

    it('deve aplicar status e código padrão de cada subclasse', () => {
      expect(new ValidationError()).toMatchObject({ status: 422, codigo: 'VALIDACAO' })
      expect(new NotFoundError()).toMatchObject({ status: 404, codigo: 'NAO_ENCONTRADO' })
      expect(new ConflictError()).toMatchObject({ status: 409, codigo: 'CONFLITO' })
    })

    it('deve usar a mensagem padrão quando nenhuma é passada', () => {
      expect(new ValidationError().message).toBe('Dados inválidos.')
      expect(new NotFoundError().message).toBe('Recurso não encontrado.')
      expect(new ConflictError().message).toBe('Conflito com um registro existente.')
    })

    it('deve preferir a mensagem informada à padrão', () => {
      expect(new NotFoundError('Usuário não existe.').message).toBe('Usuário não existe.')
    })

    it('deve aceitar mensagem vazia sem cair na padrão', () => {
      expect(new ValidationError('').message).toBe('')
    })
  })
})

const erroDeConsole = vi.spyOn(console, 'error').mockImplementation(() => {})

beforeEach(() => {
  vi.clearAllMocks()
})

describe('toErrorResponse diante de erro de domínio', () => {
  describe('quando o erro carrega o próprio status', () => {
    it('deve responder com o status do próprio erro', async () => {
      const resposta = toErrorResponse(new ConflictError('E-mail já cadastrado.'))

      expect(resposta.status).toBe(409)
      await expect(resposta.json()).resolves.toEqual({
        erro: 'E-mail já cadastrado.',
        codigo: 'CONFLITO',
      })
    })

    it('deve repassar os detalhes quando existirem', async () => {
      const resposta = toErrorResponse(new ValidationError('Dados inválidos.', { email: 'faltou' }))

      expect(resposta.status).toBe(422)
      await expect(resposta.json()).resolves.toEqual({
        erro: 'Dados inválidos.',
        codigo: 'VALIDACAO',
        detalhes: { email: 'faltou' },
      })
    })

    it('deve omitir a chave detalhes do corpo quando não houver detalhes', async () => {
      const resposta = toErrorResponse(new NotFoundError())

      await expect(resposta.json()).resolves.not.toHaveProperty('detalhes')
    })

    it('não deve registrar no console: erro de domínio é esperado', () => {
      toErrorResponse(new NotFoundError())

      expect(erroDeConsole).not.toHaveBeenCalled()
    })
  })
})

describe('toErrorResponse diante de erro do Prisma', () => {
  describe('quando o código está mapeado', () => {
    it('deve traduzir P2002 (único duplicado) para 409', async () => {
      const resposta = toErrorResponse(erroDoPrisma('P2002'))

      expect(resposta.status).toBe(409)
      await expect(resposta.json()).resolves.toEqual({
        codigo: 'CONFLITO',
        erro: 'Já existe um registro com esse valor único.',
      })
    })

    it('deve traduzir P2025 (registro ausente) para 404', async () => {
      const resposta = toErrorResponse(erroDoPrisma('P2025'))

      expect(resposta.status).toBe(404)
      await expect(resposta.json()).resolves.toEqual({
        codigo: 'NAO_ENCONTRADO',
        erro: 'Registro não encontrado.',
      })
    })

    it('nunca deve vazar a chave status dentro do corpo da resposta', async () => {
      const corpo = await toErrorResponse(erroDoPrisma('P2002')).json()

      expect(corpo).not.toHaveProperty('status')
    })
  })

  describe('quando o código não está mapeado', () => {
    it('deve cair no erro interno', async () => {
      const resposta = toErrorResponse(erroDoPrisma('P2003'))

      expect(resposta.status).toBe(500)
      await expect(resposta.json()).resolves.toEqual({ erro: 'Erro interno.', codigo: 'INTERNO' })
    })
  })
})

describe('toErrorResponse diante de erro desconhecido', () => {
  describe('quando o erro não é de domínio nem do Prisma', () => {
    it.each([
      ['um Error comum', new Error('estourou')],
      ['uma string', 'estourou'],
      ['null', null],
      ['undefined', undefined],
      ['um objeto solto', { qualquer: 'coisa' }],
    ])('deve responder 500 genérico para %s', async (_descricao, lancado) => {
      const resposta = toErrorResponse(lancado)

      expect(resposta.status).toBe(500)
      await expect(resposta.json()).resolves.toEqual({ erro: 'Erro interno.', codigo: 'INTERNO' })
    })

    it('nunca deve vazar a mensagem original do erro para o cliente', async () => {
      const resposta = toErrorResponse(
        new Error('conexão falhou em postgres://admin:senha-secreta@db:5432'),
      )

      expect(JSON.stringify(await resposta.json())).not.toContain('senha-secreta')
    })

    it('deve registrar o erro não tratado para quem opera', () => {
      const lancado = new Error('estourou')

      toErrorResponse(lancado)

      expect(erroDeConsole).toHaveBeenCalledWith('[api] erro não tratado:', lancado)
    })
  })
})

describe('handleRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('quando o handler conclui', () => {
    it('deve devolver a resposta do handler intacta', async () => {
      const esperada = NextResponse.json({ ok: true })

      const resposta = await handleRoute(async () => esperada)

      expect(resposta).toBe(esperada)
    })
  })

  describe('quando o handler falha', () => {
    it('deve converter o erro de domínio na resposta correspondente', async () => {
      const resposta = await handleRoute(async () => {
        throw new NotFoundError('Pedido não existe.')
      })

      expect(resposta.status).toBe(404)
      await expect(resposta.json()).resolves.toEqual({
        erro: 'Pedido não existe.',
        codigo: 'NAO_ENCONTRADO',
      })
    })

    it('deve converter também o erro lançado antes do primeiro await', async () => {
      const resposta = await handleRoute(() => {
        throw new ValidationError()
      })

      expect(resposta.status).toBe(422)
    })

    it('deve converter a promessa rejeitada sem deixar vazar', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})

      const resposta = await handleRoute(() => Promise.reject(new Error('rede caiu')))

      expect(resposta.status).toBe(500)
    })
  })
})
