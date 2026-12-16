import { z } from 'zod'

const idOpcional = z
  .string()
  .trim()
  .transform((valor) => (valor === '' ? null : valor))
  .pipe(z.uuid('Seleção inválida.').nullable())

export const dadosDaPessoaSchema = z.object({
  nome: z.string().trim().min(2, 'Informe o nome.').max(120, 'Nome longo demais.'),
  papel: z.enum(['colaborador', 'gestor', 'admin'], 'Papel inválido.'),
  areaId: idOpcional,
  nivelId: idOpcional,
  gestorId: idOpcional,
})

export const criarPessoaSchema = dadosDaPessoaSchema.extend({
  email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail válido.')),
})

export type DadosDaPessoaInput = z.infer<typeof dadosDaPessoaSchema>
export type CriarPessoaInput = z.infer<typeof criarPessoaSchema>
