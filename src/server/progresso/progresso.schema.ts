import { z } from 'zod'

const link = z
  .string()
  .trim()
  .pipe(
    z.url({ protocol: /^https?$/, error: 'Informe um link começando com http:// ou https://.' }),
  )

const linkOpcional = z
  .string()
  .trim()
  .transform((valor) => (valor === '' ? null : valor))
  .pipe(link.nullable())

export const enviarEtapaSchema = z.object({
  matriculaId: z.uuid(),
  tipo: z.enum(['exercicio', 'verificacao']),
  evidenciaUrl: linkOpcional,
})

export const enviarCertificadoSchema = z.object({
  matriculaId: z.uuid(),
  certificadoId: z.uuid(),
  url: link,
})

export const avaliarSchema = z
  .object({
    alvo: z.enum(['etapa', 'certificado']),
    id: z.uuid(),
    decisao: z.enum(['aprovada', 'recusada']),
    comentario: z
      .string()
      .trim()
      .transform((valor) => (valor === '' ? null : valor)),
  })
  .refine((dados) => dados.decisao !== 'recusada' || dados.comentario !== null, {
    message: 'Explique o motivo da recusa.',
    path: ['comentario'],
  })

export type EnviarEtapaInput = z.infer<typeof enviarEtapaSchema>
export type EnviarCertificadoInput = z.infer<typeof enviarCertificadoSchema>
export type AvaliarInput = z.infer<typeof avaliarSchema>
