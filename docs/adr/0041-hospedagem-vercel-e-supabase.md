# ADR 0041 — Hospedagem na Vercel com banco no Supabase

**Status:** Aceito · 2026-12-16

## Contexto

O padrão de infraestrutura da FH é VPS com K3s, provisionada por Ansible, com métricas no
hub de observabilidade e backup externo ensaiado. O LMS é uma ferramenta interna, ainda
sem banco em uso, e foi pedido publicado na Vercel com banco no Supabase.

## Decisão

- A app roda na Vercel, região `gru1`, com deploy pela integração Git: `main` publica em
  produção e cada PR ganha um preview.
- O banco é PostgreSQL gerenciado no Supabase, região `sa-east-1`, acessado só pelo
  Prisma no servidor, via transaction pooler.
- O build roda `prisma generate && next build` (`vercel.json`). Migration não roda no build.
- O Prisma gera também o motor `rhel-openssl-3.0.x`, runtime das funções da Vercel.
- O OpenTelemetry fica desligado na Vercel (`OTEL_SDK_DISABLED=true`).
- O workflow `deploy.yml` (Docker Hub + VPS) deixa de rodar a cada push na `main` e passa
  a ser só manual (`workflow_dispatch`).
- Passo a passo em [`docs/ops/deploy-vercel-supabase.md`](../ops/deploy-vercel-supabase.md).

## Consequências

- ➕ Publicação sem servidor para manter, com preview por PR e HTTPS automático.
- ➕ Backup diário e ponto de restauração do Supabase, conforme o plano contratado.
- ➖ Sai do padrão FH de infra: sem métricas no hub, sem os alertas da baseline e sem o
  ensaio de restauração do `scripts/ensaio-restauracao.sh`.
- ➖ O Dockerfile e o `output: 'standalone'` continuam no projeto, mas a Vercel não os usa.
- ⚠️ Revisitar se o LMS passar a ter dado sensível em volume, ou se a FH quiser a
  plataforma na infra própria: o caminho de volta é o Dockerfile que já existe.
