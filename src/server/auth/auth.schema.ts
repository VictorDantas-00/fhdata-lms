import { z } from 'zod'

import { TAMANHO_MINIMO_SENHA } from '@/server/auth/senha'

export const entrarSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail válido.')),
  senha: z.string().min(1, 'Informe a senha.'),
})

export const trocarSenhaSchema = z
  .object({
    senhaAtual: z.string().min(1, 'Informe a senha atual.'),
    novaSenha: z
      .string()
      .min(
        TAMANHO_MINIMO_SENHA,
        `A nova senha precisa de ao menos ${TAMANHO_MINIMO_SENHA} caracteres.`,
      )
      .max(200, 'A nova senha pode ter no máximo 200 caracteres.'),
    confirmacao: z.string(),
  })
  .refine((dados) => dados.novaSenha === dados.confirmacao, {
    message: 'A confirmação não confere com a nova senha.',
    path: ['confirmacao'],
  })
  .refine((dados) => dados.novaSenha !== dados.senhaAtual, {
    message: 'A nova senha precisa ser diferente da atual.',
    path: ['novaSenha'],
  })

export type EntrarInput = z.infer<typeof entrarSchema>
export type TrocarSenhaInput = z.infer<typeof trocarSenhaSchema>
