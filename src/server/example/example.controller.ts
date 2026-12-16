// ┌──────────────────────────────────────────────────────────────────────────┐
// │ ARQUIVO DE EXEMPLO — a camada de CONTROLLER de um domínio                   │
// │                                                                            │
// │ O controller ORQUESTRA a requisição: valida a entrada (com o `*.schema.ts`),│
// │ chama o(s) service(s) e monta a resposta. Não contém regra de negócio (fica │
// │ no service) nem detalhes de HTTP como status/headers (ficam no route         │
// │ handler em `app/api/`). É fino de propósito.                                │
// │                                                                            │
// │ Copie a pasta `example/` com o nome do SEU domínio e apague este exemplo.   │
// └──────────────────────────────────────────────────────────────────────────┘

// import * as service from '@/server/example/example.service'
// import { criarExampleSchema } from '@/server/example/example.schema'

// Leitura: hoje passthrough, mas a camada permanece para filtros/paginção futuros
// entrarem AQUI, não na rota.
// export function listarExamples() {
//   return service.listarExamples()
// }

// Escrita: valide a entrada crua antes de chamar o service. O schema lança em caso
// de dado inválido; `toErrorResponse` (em `@/server/http/errors`) traduz para 422.
// export function criarExample(entradaCrua: unknown) {
//   const dados = criarExampleSchema.parse(entradaCrua)
//   return service.criarExample(dados)
// }
