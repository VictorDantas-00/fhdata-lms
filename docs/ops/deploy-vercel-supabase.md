# Deploy na Vercel com banco no Supabase

Como a plataforma é publicada. A decisão e o porquê estão no
[ADR-0041](../adr/0041-hospedagem-vercel-e-supabase.md).

| Peça | Onde | Observação |
|---|---|---|
| App Next.js | Vercel, região `gru1` (São Paulo) | Build pelo `vercel.json`: `prisma generate && next build` |
| Banco PostgreSQL | Supabase, região `sa-east-1` (São Paulo) | Mesma região da app, para não pagar latência a cada consulta |
| Deploy | Integração Git da Vercel | `main` publica em produção; toda branch com PR ganha um preview |

## 1. Criar o banco no Supabase (uma vez)

1. Em [supabase.com/dashboard](https://supabase.com/dashboard), **New project** na organização da FH.
2. Nome `fhdata-lms`, região **South America (São Paulo)**, senha forte gerada pelo painel.
   Guarde a senha no gerenciador de senhas da empresa, nunca no repositório.
3. Em **Project Settings → Database → Connection string**, copie duas URLs:
   - **Transaction pooler** (porta `6543`): vira o `DATABASE_URL` da app. Acrescente
     `?pgbouncer=true&connection_limit=1` ao final: funções serverless abrem muitas
     conexões curtas e o pooler é quem aguenta isso.
   - **Direct connection** (porta `5432`): usada só para rodar migration da sua máquina.

## 2. Importar o projeto na Vercel (uma vez)

1. Em [vercel.com/new](https://vercel.com/new), **Import Git Repository** e escolha `fhdata-lms`.
   Se o repositório não aparecer, libere-o em **Adjust GitHub App Permissions**.
2. Framework: Next.js (detectado). Não mude os comandos: eles vêm do `vercel.json`.
3. Em **Environment Variables**, cadastre para **Production** e **Preview**:

| Variável | Valor | Por quê |
|---|---|---|
| `DATABASE_URL` | URL do transaction pooler, com `?pgbouncer=true&connection_limit=1` | Conexão da app com o Supabase (tipo **Secret**) |
| `OTEL_SDK_DISABLED` | `true` | Na Vercel não há o coletor do OpenTelemetry da nossa infra |
| `NEXT_PUBLIC_BASE_URL` | URL de produção, ex.: `https://fhdata-lms.vercel.app` | Usada pelo sitemap |

4. **Deploy**. Quando terminar, abra a URL e confira a página inicial e `/trilhas/back`.

## 3. Rodar migrations e seed

Migration nunca roda no build da Vercel: um build de preview não pode alterar o banco
de produção. O caminho padrão é o workflow manual **Banco - migrations e seed**
(`.github/workflows/banco.yml`), que só roda a partir da `main`:

1. Uma vez: em **GitHub → Settings → Secrets and variables → Actions**, crie
   - `DATABASE_URL_MIGRACAO`: a URL do **Session pooler** do Supabase (porta `5432`,
     host `aws-0-sa-east-1.pooler.supabase.com`). A *direct connection* é só IPv6, e os
     runners do GitHub são IPv4.
   - `SEED_ADMIN_SENHA`: senha temporária do primeiro admin (mínimo 10 caracteres). Ela só é
     usada na primeira vez, e a pessoa troca no primeiro acesso.
2. Depois de cada merge que traga migration nova: **Actions → Banco - migrations e seed →
   Run workflow**. O seed é idempotente (upsert por slug) e não sobrescreve senha de quem
   já existe.

Da sua máquina também funciona, apontando para a mesma URL:

```bash
DATABASE_URL="<session pooler, porta 5432>" yarn prisma migrate deploy
DATABASE_URL="<session pooler, porta 5432>" SEED_ADMIN_EMAIL=... SEED_ADMIN_SENHA=... yarn prisma db seed
```

## Segurança

- Nenhuma credencial do Supabase entra no repositório nem em variável `NEXT_PUBLIC_`.
- A app fala com o banco só pelo servidor (Prisma). A chave `anon` e a `service_role` do
  Supabase não são usadas; se um dia forem, a `service_role` nunca vai para o navegador.
- Ative **Deployment Protection** na Vercel (Settings → Deployment Protection) para que os
  previews exijam login da Vercel: a plataforma é interna.

## Conferir depois do deploy

```bash
curl -sI https://<url>/ | grep -iE "content-security|x-frame|x-robots"
curl -s -o /dev/null -w '%{http_code}\n' https://<url>/admin   # deve dar 404
```
