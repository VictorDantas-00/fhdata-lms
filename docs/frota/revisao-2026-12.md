# Revisão da frota — 2026-12-15

Medição dos 27 repositórios da FH Data antes de planejar os 8 templates. Feita sobre clone
raso de cada repositório (`dlr-plataforma-heineken` na branch `dev`, as demais na default).

> **Retrato datado.** Os números abaixo valem para 2026-12-15 e envelhecem. O que não
> envelhece — a categoria de cada projeto — está em [`README.md`](./README.md).

## Resumo

| Dimensão | Veredito |
|---|---|
| Segredos versionados | **limpo** — nenhum |
| Injeção SQL | **limpo** — nenhuma |
| Security headers | **9 de 15 aplicações sem** |
| `onDelete` nas FKs | de 0% a 68% faltando, conforme o projeto |
| Lint completo (boundaries + sonarjs) | **3 de 15** |
| Cobertura do boilerplate | **19,29% statements · 0% branches** |
| Versões de bibliotecas | Next em 4 majors, Prisma em 3, dois ORMs |

## Segurança

Nenhum segredo versionado na frota. O único `.env` rastreado (`hub-politica/dw-bronze`) tem
0 bytes; o `trivy-secret.yaml` do monorepo Heineken é allow-list de scanner, não segredo.

Nenhuma injeção SQL. Os `$queryRaw` com interpolação `${}` são templates tagueados, que o
Prisma parametriza. Dos quatro usos de `Unsafe`, três são script de teste ou limpeza; o
único em caminho de produção (`eventos-sustainable/src/lib/rate-limit.server.ts`) passa os
valores como parâmetros posicionais `$1`/`$2`. O `sql.raw` de `comercial-starlife` é
blindado com `Number.isFinite` + `Math.trunc` e o porquê está comentado no código.

O que falta é propagação: **9 das 15 aplicações Next não definem security headers** — entre
elas o site institucional da própria FH, que ainda usa `dangerouslySetInnerHTML` em dois
pontos. O boilerplate entrega o baseline correto (HSTS, `nosniff`, `X-Frame-Options`,
`Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false`, e CSP como molde
comentado com a justificativa de por que não vem ligada). Ele só não chegou nos projetos.

`server-only` é usado de verdade em três projetos (`crm-labscrm` 79 arquivos, `vertice` 58,
`eventos-sustainable` 30) e em nenhum outro — inclusive o boilerplate não o usa.

## Bancos

Medido só no lado da relação que carrega a chave estrangeira, que é o único onde `onDelete`
se aplica:

| Projeto | FKs | sem `onDelete` | campos `Json` | arquivos `.prisma` |
|---|---|---|---|---|
| `vertice` | 99 | 0% | 13 | 1 |
| `dlr-plataforma-heineken` | 35 | 0% | 0 | 7 |
| `fhdata-data-score` | 2 | 0% | 1 | 1 |
| `Plataforma-Blackprime-academy` | 79 | 1% | 1 | 1 |
| `plataforma-sustainable` | 57 | 22% | 9 | 1 |
| `landing-page-sustainable` | 45 | 26% | 6 | 1 |
| `Plataforma-Forecasthub` | 34 | 29% | 6 | 1 |
| `hebron_dataviewer` | 13 | 61% | 3 | 1 |
| `labscrm-plataforma` | 70 | **68%** | 2 | 1 |

O ADR-0011 pede schema modular (um `.prisma` por domínio) e barra `Json` sem exceção.
**Só `dlr-plataforma-heineken` cumpre os dois** — 7 arquivos, zero `Json`, zero FK sem
`onDelete`. Todos os outros usam `schema.prisma` monolítico.

## Lint

| | ESLint | linhas | boundaries | sonarjs | import-sort |
|---|---|---|---|---|---|
| boilerplate | `eslint.config.mjs` | 125 | sim | sim | sim |
| `rdo-plataforma-heineken` | `eslint.config.mjs` | 125 | sim | sim | sim |
| `dlr-plataforma-heineken` | `eslint.config.mjs` | 125 | sim | sim | sim |
| `plataforma-sustainable` | `eslint.config.mjs` | 165 | — | — | — |
| `vertice` | `eslint.config.mjs` | 67 | — | — | — |
| `hebron_dataviewer` | `eslint.config.mjs` | 63 | — | — | — |
| `labscrm-plataforma` | `eslint.config.mjs` | 52 | — | — | — |
| `Blackprime-academy` | `.eslintrc.json` | 33 | — | — | — |
| `modulo-comercial-starlife` | `.eslintrc.json` | 34 | — | — | — |
| `mel` | `eslint.config.js` | 29 | — | — | — |
| `fhdata-site` · `brose_fleetmanagement` | `eslint.config.mjs` | 18 | — | — | — |
| `fhdata_crm` · `Forecasthub` · `data-score` | `.eslintrc.json` | 3 | — | — | — |
| `landing-page-sustainable` | **nenhum** | 0 | — | — | — |

As regras dos ADR-0007 (fluxo `app → controller → service` travado por lint) e ADR-0008
(50 linhas por função, 300 por arquivo, duplicação sob controle) existem em três repositórios.

## Testes

Gate do boilerplate, rodado com `node_modules` instalado pela primeira vez:

```
format:check   falha — 11 arquivos (4 hooks + 7 do fh-kit-estado aninhado)
typecheck      passa
lint           passa — 0 erro, 8 avisos
test:cov       passa — 1 arquivo, 3 testes
```

Cobertura: **19,29% statements · 0% branches · 37,5% functions · 19,64% lines**. O piso do
ratchet (ADR-0006) está cravado exatamente nesses valores com `autoUpdate: true`, então ele
nunca reprova. `src/server/http/errors.ts` — a camada de erro HTTP que todo projeto importa —
está em 0%, linhas 10 a 82 sem nenhum teste.

Na frota: `brose_fleetmanagement`, `fhdata-data-score` e `mel` têm **zero** testes.
`strict: true` falta em `Blackprime-academy`, `fhdata-data-score` e `mel`.

**Dois defeitos reais que o lint encontrou na primeira execução**, ambos nos hooks do kit:
`execFileSync` importado e nunca usado em `contrato.mjs:15`, e `parteCacheLeitura` atribuído
e nunca usado em `custo.mjs:163`.

## Versões

| Biblioteca | Versões distintas em uso |
|---|---|
| `next` | **12** — de 14.2.5 a 16.4.6 (4 majors) |
| `lucide-react` | **11** |
| `@prisma/client` | 8 — majors 5, 6 e 7 |
| `tailwindcss` | 8 — majors 3 e 4 |
| `react` | 6 — 18.3.1 e 19.x |
| `typescript` | 6 |
| `eslint` | 6 — majors 8, 9 e 10 |
| `vitest` | 6 — majors 2, 3, 4 e 5 |
| `zod` | 5 — majors 3 e 4 |
| `jose` | 5 |

Além de três caminhos de acesso a dados convivendo: Prisma (maioria), Drizzle
(`fhdata_crm`, `modulo-comercial-starlife`) e cliente Supabase puro (`mel`).

É esse número que o manifesto de versões do `@fhdata/kit-next` existe para colapsar: uma
decisão tomada num lugar, em vez de doze independentes.
