import { randomBytes } from 'node:crypto'

import { hash, verify } from '@node-rs/argon2'

// argon2id com os parâmetros mínimos recomendados pela OWASP (19 MiB, 2 iterações).
// Funções serverless têm memória curta: subir isso custa tempo de login sem ganho real
// para uma plataforma interna.
const OPCOES_ARGON2 = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const

export const TAMANHO_MINIMO_SENHA = 10

export function gerarHashDeSenha(senha: string): Promise<string> {
  return hash(senha, OPCOES_ARGON2)
}

export async function senhaConfere(senhaHash: string, senha: string): Promise<boolean> {
  try {
    return await verify(senhaHash, senha)
  } catch {
    return false
  }
}

const ALFABETO_SENHA_TEMPORARIA = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'

// Sem caracteres ambíguos (0/O, 1/l/I): o admin dita a senha para a pessoa.
export function gerarSenhaTemporaria(tamanho = 14): string {
  const bytes = randomBytes(tamanho)
  return Array.from(
    bytes,
    (byte) => ALFABETO_SENHA_TEMPORARIA[byte % ALFABETO_SENHA_TEMPORARIA.length],
  ).join('')
}
