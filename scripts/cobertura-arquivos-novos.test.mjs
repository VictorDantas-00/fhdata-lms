// Testa o conversor de glob do gate de cobertura (ADR-0028).
//
// Este é o pedaço do gate que decide quais arquivos tocados pelo PR são cobrados.
// Errar para um lado reprova PR por arquivo que ninguém mede — foi o defeito que
// derrubou o fechamento de 2026-12-15, com `src/app/layout.tsx`. Errar para o outro
// é pior e silencioso: deixa de cobrar arquivo novo sem teste, que é a única coisa
// que este gate existe para pegar.
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { filtrarCobrados, globParaRegExp } from './cobertura-arquivos-novos.mjs'

const { cobertura } = JSON.parse(readFileSync('.fhkit.json', 'utf8'))
const padroesReais = cobertura.excluir.map(globParaRegExp)
const excluido = (arquivo) => padroesReais.some((padrao) => padrao.test(arquivo))

describe('globParaRegExp', () => {
  it('trata * como segmento único, sem cruzar barra', () => {
    const padrao = globParaRegExp('src/*.ts')
    expect(padrao.test('src/proxy.ts')).toBe(true)
    expect(padrao.test('src/server/db.ts')).toBe(false)
  })

  it('trata **/ como zero ou mais diretórios', () => {
    const padrao = globParaRegExp('src/**/*.d.ts')
    expect(padrao.test('src/global.d.ts')).toBe(true)
    expect(padrao.test('src/tipos/global.d.ts')).toBe(true)
    expect(padrao.test('src/a/b/c/global.d.ts')).toBe(true)
  })

  it('expande {a,b} em alternativa', () => {
    const padrao = globParaRegExp('src/**/*.{test,spec}.{ts,tsx}')
    expect(padrao.test('src/a.test.ts')).toBe(true)
    expect(padrao.test('src/a.spec.tsx')).toBe(true)
    expect(padrao.test('src/a.testes.ts')).toBe(false)
  })

  it('escapa caractere especial de RegExp no caminho', () => {
    // Route group do Next é `(app)` — parênteses são grupo de captura em RegExp.
    const padrao = globParaRegExp('src/app/**/layout.tsx')
    expect(padrao.test('src/app/(app)/layout.tsx')).toBe(true)
    // E o ponto não pode virar coringa, senão `srcXapp` casaria.
    expect(globParaRegExp('src/middleware.ts').test('src/middlewareXts')).toBe(false)
  })

  it('ancora nas duas pontas', () => {
    const padrao = globParaRegExp('src/middleware.ts')
    expect(padrao.test('src/middleware.ts')).toBe(true)
    expect(padrao.test('outro/src/middleware.ts')).toBe(false)
    expect(padrao.test('src/middleware.ts.bak')).toBe(false)
  })
})

describe('a lista real do .fhkit.json', () => {
  it('exclui o que a cobertura não mede', () => {
    // Cada um destes já causou, ou causaria, um falso vermelho no gate.
    for (const arquivo of [
      'src/app/layout.tsx',
      'src/app/(app)/layout.tsx',
      'src/middleware.ts',
      'src/tipos/global.d.ts',
      'src/app/(app)/__tests__/page.test.tsx',
      'src/server/http/errors.test.ts',
    ]) {
      expect(excluido(arquivo), `${arquivo} deveria ser ignorado pelo gate`).toBe(true)
    }
  })

  it('não exclui código de produto — o gate tem de continuar cobrando', () => {
    for (const arquivo of [
      'src/server/http/errors.ts',
      'src/server/example/example.service.ts',
      'src/app/(app)/page.tsx',
      'src/shared/lib/metrics.ts',
      'src/proxy.ts',
    ]) {
      expect(excluido(arquivo), `${arquivo} precisa ser cobrado`).toBe(false)
    }
  })

  it('é a mesma lista que o vitest usa em coverage.exclude', () => {
    // Se as duas voltarem a divergir, o defeito de 2026-12-15 volta junto.
    const config = readFileSync('vitest.config.ts', 'utf8')
    expect(config).toMatch(/exclude:\s*cobertura\.excluir/)
  })
})

describe('filtrarCobrados — a regra que o gate aplica de verdade', () => {
  it('cobra código de produto e ignora o que a cobertura exclui', () => {
    const tocados = [
      'src/server/http/errors.ts',
      'src/app/layout.tsx',
      'src/app/(app)/layout.tsx',
      'src/middleware.ts',
      'src/global.d.ts',
      'src/app/(app)/__tests__/page.test.tsx',
      'src/app/(app)/page.tsx',
    ]
    expect(filtrarCobrados(tocados)).toEqual([
      'src/server/http/errors.ts',
      'src/app/(app)/page.tsx',
    ])
  })

  it('ignora o que não é código de src', () => {
    expect(
      filtrarCobrados([
        'README.md',
        'scripts/kit.mjs',
        'prisma/schema/example.prisma',
        '.fhkit.json',
      ]),
    ).toEqual([])
  })
})
