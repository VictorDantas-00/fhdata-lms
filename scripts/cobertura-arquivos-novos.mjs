#!/usr/bin/env node
// Gate de cobertura por arquivo tocado (ADR-0028).
//
// O piso global é termômetro: mede o esqueleto e não se transfere entre projetos.
// Quem cobra é este gate, e ele só cobra o que o PR mexeu — mesmo princípio do
// ratchet de conformidade (ADR-0021): o desvio novo reprova, o acervo não.
//
// Uso: node scripts/cobertura-arquivos-novos.mjs [base]
//   base = ref de comparação (default: origin/main, com fallback para main)
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Piso por arquivo tocado (ADR-0028 regra 1): vem do .fhkit.json, nunca cravado aqui.
const { cobertura } = JSON.parse(readFileSync(resolve('.fhkit.json'), 'utf8'))
const PISO = cobertura.pisoPorArquivoTocado

// Converte um glob do .fhkit.json em RegExp. Só os casos que a lista usa:
// `{a,b}` vira alternativa, `**/` atravessa zero ou mais diretórios, `*` não cruza `/`.
export function globParaRegExp(glob) {
  const comSentinelas = glob.replace(
    /\{([^}]+)\}/g,
    (_, corpo) => `\u0000${corpo.split(',').join('\u0001')}\u0002`,
  )
  const escapado = comSentinelas.replace(/[.+^$()|[\]\\]/g, '\\$&')
  const corpoFinal = escapado
    .replace(/\*\*\//g, '\u0003')
    .replace(/\*\*/g, '\u0004')
    .replace(/\*/g, '[^/]*')
    .replace(/\u0003/g, '(?:.*/)?')
    .replace(/\u0004/g, '.*')
    .replace(/\u0000/g, '(')
    .replace(/\u0001/g, '|')
    .replace(/\u0002/g, ')')
  return new RegExp(`^${corpoFinal}$`)
}

// A MESMA lista que o vitest usa em coverage.exclude. Arquivo excluído da cobertura
// nunca aparece no relatório; cobrá-lo seria reprovar por "falta teste" algo que
// ninguém mede de propósito — era o defeito deste gate.
const EXCLUIDOS = cobertura.excluir.map(globParaRegExp)
const RELATORIO = resolve('coverage/coverage-final.json')
const RAIZ = resolve('.')

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trim()
}

function baseDeComparacao(informada) {
  if (informada) return informada
  for (const ref of ['origin/main', 'main']) {
    try {
      git(['rev-parse', '--verify', ref])
      return ref
    } catch {
      continue
    }
  }
  return null
}

// Decide o que o gate cobra, a partir de uma lista de caminhos. Fica separada de
// `arquivosTocados` porque aquela depende do git e esta não — é a regra que se testa.
export function filtrarCobrados(arquivos) {
  return arquivos
    .filter((f) => /^src\/.*\.(ts|tsx)$/.test(f))
    .filter((f) => !EXCLUIDOS.some((padrao) => padrao.test(f)))
}

function arquivosTocados(base) {
  const commitados = git(['diff', '--name-only', '--diff-filter=ACMR', `${base}...HEAD`])
  const naArvore = git(['diff', '--name-only', '--diff-filter=ACMR', 'HEAD'])
  // Arquivo recém-criado e ainda não rastreado não aparece em `git diff`, e é
  // justamente o caso que este gate existe para pegar.
  const naoRastreados = git(['ls-files', '--others', '--exclude-standard'])
  const todos = [
    ...new Set([...commitados.split('\n'), ...naArvore.split('\n'), ...naoRastreados.split('\n')]),
  ].filter(Boolean)
  return filtrarCobrados(todos)
}

function percentual(contagens) {
  const total = Object.keys(contagens).length
  if (total === 0) return 100
  const cobertos = Object.values(contagens).filter((n) => n > 0).length
  return (cobertos / total) * 100
}

function percentualDeBranches(mapa) {
  const todas = Object.values(mapa).flat()
  if (todas.length === 0) return 100
  return (todas.filter((n) => n > 0).length / todas.length) * 100
}

function medir(arquivos) {
  const relatorio = JSON.parse(readFileSync(RELATORIO, 'utf8'))
  const porCaminho = new Map(
    Object.entries(relatorio).map(([absoluto, dados]) => [relative(RAIZ, absoluto), dados]),
  )
  return arquivos.map((arquivo) => {
    const dados = porCaminho.get(arquivo)
    if (!dados) return { arquivo, ausente: true }
    return {
      arquivo,
      statements: percentual(dados.s),
      branches: percentualDeBranches(dados.b),
    }
  })
}

function main() {
  const base = baseDeComparacao(process.argv[2])
  if (!base) {
    console.log('cobertura: sem base de comparação (nem origin/main nem main) — nada a cobrar')
    return
  }
  if (!existsSync(RELATORIO)) {
    console.error('cobertura: coverage/coverage-final.json não existe. Rode `yarn test:cov` antes.')
    process.exit(1)
  }

  const arquivos = arquivosTocados(base)
  if (arquivos.length === 0) {
    console.log(`cobertura: nenhum arquivo de src tocado desde ${base} — nada a cobrar`)
    return
  }

  const medidos = medir(arquivos)
  const reprovados = medidos.filter(
    (m) => m.ausente || m.statements < PISO.statements || m.branches < PISO.branches,
  )

  console.log(
    `cobertura por arquivo tocado (base ${base}, piso ${PISO.statements}/${PISO.branches}):`,
  )
  for (const m of medidos) {
    const marca = reprovados.includes(m) ? '✗' : '✓'
    const valores = m.ausente
      ? 'sem cobertura registrada — falta teste'
      : `${m.statements.toFixed(1)}% stmts · ${m.branches.toFixed(1)}% branches`
    console.log(`  ${marca} ${m.arquivo} — ${valores}`)
  }

  if (reprovados.length === 0) return
  console.error(
    `\ncobertura: ${reprovados.length} arquivo(s) tocado(s) abaixo do piso. ` +
      'O piso global é termômetro; este é o gate (ADR-0028).',
  )
  process.exit(1)
}

// Só roda como CLI. Sem este guard, importar o módulo para testar `globParaRegExp`
// dispararia o gate inteiro — incluindo o `process.exit(1)` quando ele reprova.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
