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
| `DATABASE_URL` | URL do transaction pooler, com `?pgbouncer=true&connection_limit=1` | Conexão da app com o Supabase |
| `OTEL_SDK_DISABLED` | `true` | Na Vercel não há o coletor do OpenTelemetry da nossa infra |
| `NEXT_PUBLIC_BASE_URL` | URL de produção, ex.: `https://fhdata-lms.vercel.app` | Usada pelo sitemap |

4. **Deploy**. Quando terminar, abra a URL e confira a página inicial e `/trilhas/back`.

## 3. Rodar migrations (quando o schema tiver models)

Migration nunca roda no build da Vercel: um build de preview não pode alterar o banco
de produção. Rode da sua máquina, apontando para a conexão direta:

```bash
DATABASE_URL="<direct connection, porta 5432>" yarn prisma migrate deploy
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
