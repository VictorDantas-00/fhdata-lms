# ADR 0037 — Next.js `output: standalone` para imagem Docker enxuta

**Status:** Aceito · 2026-12-14

## Contexto

O `Dockerfile` do boilerplate já era multi-stage (`base` → `development` → `builder` →
`runner`), mas o estágio final (`runner`) copiava `node_modules` inteiro do `builder`:

```dockerfile
COPY --from=builder /app/node_modules ./node_modules
```

O `builder` roda `yarn install --frozen-lockfile` **sem** `--production` — instala todas as
`devDependencies` (TypeScript, ESLint, Vitest, Prettier, Husky, Sonar, etc.), porque o build
do Next (`yarn build`) precisa delas. O `runner` herdava esse `node_modules` completo, então a
imagem de produção carregava ferramentas de desenvolvimento que nunca rodam em runtime — peso
morto em toda imagem publicada no Docker Hub e implantada no cluster.

## Decisão

1. `next.config.ts` ganha `output: 'standalone'` — o Next.js passa a gerar `.next/standalone`:
   um `server.js` próprio com o *file tracing* automático de só os módulos realmente
   importados em runtime (não apenas "produção vs dev", mas o que de fato é usado).
2. O estágio `runner` do `Dockerfile` copia `.next/standalone` (já traz o `node_modules`
   traçado + `server.js`), mais `.next/static` e `public` (ficam fora do standalone por
   padrão do Next). Não copia mais `node_modules` nem `package.json` inteiros.
3. `CMD` muda de `["yarn", "start"]` para `["node", "server.js"]` — o entrypoint gerado pelo
   output standalone não depende de `yarn`/scripts do `package.json`.
4. CI (`deploy.yml`) passa `target: runner` explícito no `docker/build-push-action`, em vez de
   depender da convenção "última stage do Dockerfile".

## Alternativas rejeitadas

- **`yarn install --production` manual num estágio final separado:** mais simples à primeira
  vista, mas só filtra por `dependencies` vs `devDependencies` — ainda copiaria pacotes de
  produção nunca de fato importados em runtime. O *file tracing* do `standalone` é mais
  preciso (traça import real, não a lista do `package.json`) e é mantido pelo próprio Next.js,
  não uma heurística própria do boilerplate.
- **Base image distroless** (ex. `gcr.io/distroless/nodejs`) no lugar do Alpine: reduziria
  ainda mais a imagem, mas tira o shell/`apk` já usado para o `openssl` do Prisma e muda como
  se faz debug ad-hoc no container. Fica como otimização possível, não necessária agora — o
  ganho do `standalone` já resolve o gap real medido (dev deps na imagem final).
- **Estágio de build dedicado só a produção**, reinstalando dependências depois do build: o
  `yarn build` do Next precisa de `devDependencies` (TypeScript, plugins de ESLint às vezes
  entram no build), então teria que reinstalar depois — redundante com o que o `standalone` já
  resolve sem esse segundo install.

## Consequências

- ➕ **Medido** (build local, 2026-12-14): o `node_modules` completo do estágio `builder`
  (com `devDependencies`) sozinho pesa **1.1GB** — mais que a imagem `runner` inteira depois
  da mudança, **282MB** (base Alpine + `.next/standalone` traçado + `.next/static` + `public`).
  Validado também em runtime: container sobe com `node server.js`, `/` e `/api/health`
  respondem `200`.
- ➕ Imagem de produção sem `devDependencies` nem ferramentas de build — só o que o `server.js`
  realmente importa em runtime.
- ➕ Padrão oficial e documentado do próprio Next.js para Docker, não invenção do boilerplate —
  menos superfície pra manter/explicar.
- ➖ Debug ad-hoc dentro do container de produção fica mais limitado (sem `yarn`/`node_modules`
  completo pra rodar comando solto) — o estágio `builder`/`development` continua disponível
  localmente pra isso; `runner` é só produção.
- ⚠️ **Dependência nativa** (ex. `sharp`, adotado como baseline de compressão de imagem no
  ADR-0014): o *file tracing* do Next.js precisa localizar o binário nativo corretamente.
  Projeto que usar `sharp` deve conferir, após o build, que o binário aparece dentro de
  `.next/standalone/node_modules/sharp` — se não aparecer, usar `outputFileTracingIncludes` no
  `next.config.ts` para forçar a inclusão.
- ⚠️ Revisitar se o projeto precisar de shell/ferramentas no container de produção em si (não
  só em dev) — nesse caso, considerar uma imagem de debug separada em vez de reverter este
  padrão.
