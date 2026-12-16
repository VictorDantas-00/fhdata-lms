# Modelo de dados do LMS

**Status:** entregue
**Responsabilidade:** dados
**Branch:** feature/db-DB01/modelo-lms
**Autor:** Victor Dantas · **Data:** 2026-12-16

> Esta spec é também o **estado** da feature. O que o git sabe (commits, arquivos,
> camadas tocadas) é calculado pelo hook e não se escreve aqui. O que mora aqui é o
> que nenhum commit guarda: intenção, próximo passo e dívida.

## Estado

<!-- kit:camadas -->
- [x] teste — `senha.test.ts`; migration testada num Postgres (PGlite) com as 14 invariantes
- [x] doc — `docs/db/modelo-de-dados.md` + PDF, guia de deploy (workflow do banco)
- [x] prisma — quatro domínios, migration inicial com CHECKs, seed do catálogo e do admin
- [x] service — não se aplica: esta branch só cria o banco; os services vêm com o login e o admin
- [x] controller — não se aplica, idem
- [x] route — não se aplica, idem
- [x] ui — não se aplica, idem
<!-- /kit:camadas -->

**Próximo passo:** aplicar no Supabase pelo workflow *Banco - migrations e seed* e seguir para o login por e-mail e senha.

## Problema / motivação

O LMS precisa de controle: quem está matriculado em qual trilha, o progresso de cada pessoa
por nível e a visão do gestor. Até aqui o catálogo era só dado estático e não havia banco.

## Escopo

**Entra:**
- Schema dos domínios `catalogo`, `usuarios`, `matriculas` e `progresso` (14 tabelas).
- Migration inicial com CHECKs, índice único parcial e FKs compostas.
- Seed do catálogo e do primeiro admin; workflow manual para aplicar no Supabase.

**Não entra (fora de escopo):**
- Login, telas de admin e regras de negócio dos services (próximas branches).
- Upload de arquivos, e-mail de recuperação de senha, login com Google.

## Comportamento / fluxos

Sem comportamento visível ao usuário nesta branch: cria a estrutura que o login e o admin vão usar.

## Impacto técnico

- **Banco:** ver [`db/modelo-de-dados.md`](../../db/modelo-de-dados.md).
- **API:** nenhuma.
- **UI:** nenhuma.

## Regras de negócio relacionadas

As regras de matrícula, avaliação e promoção serão registradas em `docs/negocio/` junto com
os services que as aplicam.

## Critérios de aceite

<!-- kit:criterios -->
- [x] Schema válido e sem violações do ADR-0011 (`yarn db:lint-schema`)
- [x] Migration aplica num Postgres limpo e barra os estados inválidos
- [x] Seed idempotente do catálogo e do primeiro admin, sem credencial no repositório
<!-- /kit:criterios -->

## Dívida / não exercitado

- O seed não rodou contra um banco real nesta sessão (o ambiente não baixa os motores do
  Prisma); roda pela primeira vez no workflow do GitHub.
- O SQL da migration foi gerado pelo schema engine em WebAssembly, não pelo `prisma migrate dev`.
