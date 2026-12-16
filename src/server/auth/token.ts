import { createHash, randomBytes } from 'node:crypto'

export const NOME_DO_COOKIE_DE_SESSAO = 'fh_sessao'
export const DURACAO_DA_SESSAO_MS = 12 * 60 * 60 * 1000

export function gerarTokenDeSessao(): string {
  return randomBytes(32).toString('base64url')
}

// O banco guarda só o hash: quem ler a tabela `sessoes` não ganha sessões válidas.
export function hashDoToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}
