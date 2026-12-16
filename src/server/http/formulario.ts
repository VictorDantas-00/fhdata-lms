import { z } from 'zod'

import { AppError } from '@/server/http/errors'

// Estado que toda Server Action de formulário devolve para o `useActionState` da tela.
export interface EstadoDoFormulario {
  erro?: string
  sucesso?: string
  senhaTemporaria?: string
  campos?: Record<string, string[] | undefined>
}

export function textoDoCampo(formData: FormData, campo: string): string {
  const valor = formData.get(campo)
  return typeof valor === 'string' ? valor : ''
}

export function errosDosCampos(erro: z.ZodError): EstadoDoFormulario {
  return { campos: z.flattenError(erro).fieldErrors as Record<string, string[] | undefined> }
}

// Erro de domínio vira mensagem no formulário; qualquer outro erro sobe (vira 500 e log).
export async function comErroDeDominio(
  acao: () => Promise<EstadoDoFormulario>,
): Promise<EstadoDoFormulario> {
  try {
    return await acao()
  } catch (erro) {
    if (erro instanceof AppError) return { erro: erro.message }
    throw erro
  }
}

export function lerCampos(formData: FormData, campos: readonly string[]): Record<string, string> {
  return Object.fromEntries(campos.map((campo) => [campo, textoDoCampo(formData, campo)]))
}
