// ┌──────────────────────────────────────────────────────────────────────────┐
// │ ARQUIVO DE EXEMPLO — a camada de SCHEMA (validação de entrada) de um domínio│
// │                                                                            │
// │ O schema é o CONTRATO da entrada: valida e normaliza o dado cru que chega   │
// │ da rota ANTES de virar regra de negócio. O controller chama `.parse()`; um  │
// │ dado inválido lança e o `toErrorResponse` (em `@/server/http/errors`) o     │
// │ traduz para HTTP 422.                                                        │
// │                                                                            │
// │ O padrão da FH usa `zod`. Ele NÃO vem instalado no boilerplate (é escolha   │
// │ do projeto). Ao adotar, rode `yarn add zod`, faça `yarn dev:reset` e         │
// │ descomente o ramo de `ZodError` em `@/server/http/errors`.                   │
// │                                                                            │
// │ Copie a pasta `example/` com o nome do SEU domínio e apague este exemplo.   │
// └──────────────────────────────────────────────────────────────────────────┘

// import { z } from 'zod'

// export const criarExampleSchema = z.object({
//   nome: z.string().trim().min(2, 'O nome deve ter ao menos 2 caracteres.').max(60),
// })

// Na edição todos os campos são opcionais, mas ao menos um deve vir.
// export const atualizarExampleSchema = criarExampleSchema
//   .partial()
//   .refine((d) => Object.keys(d).length > 0, {
//     message: 'Informe ao menos um campo para atualizar.',
//   })

// export type CriarExampleInput = z.infer<typeof criarExampleSchema>
// export type AtualizarExampleInput = z.infer<typeof atualizarExampleSchema>
