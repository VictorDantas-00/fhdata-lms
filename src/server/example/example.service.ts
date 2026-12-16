// ┌──────────────────────────────────────────────────────────────────────────┐
// │ ARQUIVO DE EXEMPLO — a camada de SERVICE de um domínio                      │
// │                                                                            │
// │ O service é a REGRA DE NEGÓCIO isolada: não conhece HTTP nem UI. Fala com   │
// │ o banco (via `@/server/db/prisma`), aplica as regras e devolve dados        │
// │ (DTOs). É a camada mais testável do projeto.                                │
// │                                                                            │
// │ Copie a pasta `example/` com o nome do SEU domínio (ex.: `usuarios/`),      │
// │ renomeie os arquivos (`usuarios.service.ts`, `.controller.ts`, `.schema.ts`)│
// │ e apague este exemplo. Um diretório por contexto de negócio.                │
// │                                                                            │
// │ Está tudo comentado de propósito: o boilerplate NÃO envia lógica pronta.    │
// └──────────────────────────────────────────────────────────────────────────┘

// import { prisma } from '@/server/db/prisma'
// import { NotFoundError } from '@/server/http/errors'

// O que a API expõe (DTO) — desacople do model do Prisma: exponha só o necessário.
// export interface ExampleDTO {
//   id: string
//   nome: string
// }

// export async function listarExamples(): Promise<ExampleDTO[]> {
//   const registros = await prisma.example.findMany({ orderBy: { nome: 'asc' } })
//   return registros.map((r) => ({ id: r.id, nome: r.name }))
// }

// export async function buscarExample(id: string): Promise<ExampleDTO> {
//   const registro = await prisma.example.findUnique({ where: { id } })
//   if (!registro) throw new NotFoundError('Example não encontrado.')
//   return { id: registro.id, nome: registro.name }
// }
