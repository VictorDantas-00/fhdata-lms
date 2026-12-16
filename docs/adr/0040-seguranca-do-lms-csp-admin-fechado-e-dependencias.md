# ADR 0040 — Segurança do LMS: CSP ligada, /admin fechado e dependências sem falha alta

**Status:** Aceito · 2026-12-16

## Contexto

O template entrega o baseline de headers do ADR-0001 com a CSP desligada, um `/admin`
aberto sem autenticação e o Next.js 16.2.4. O LMS vai guardar dado de colaboradores
(quem faz qual curso, em que nível está), e o `yarn audit` das dependências de produção
apontou 5 falhas críticas e 22 altas — as críticas, de execução remota de código no
Next.js, e várias altas de contorno do proxy.

## Decisão

- **CSP ligada** em `next.config.ts`, na forma sem nonce do guia do Next 16:
  `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `'unsafe-eval'` só
  em desenvolvimento e `upgrade-insecure-requests` só fora dele. Mantém as páginas estáticas.
- **`X-Frame-Options: DENY`**: o LMS nunca é embutido em iframe.
- **Fora de buscadores**: `robots.txt` com `Disallow: /` e header `X-Robots-Tag: noindex, nofollow`.
- **`/admin` fechado no proxy** (404) enquanto não houver autenticação. Quando houver, o
  bloqueio vira authenticate + authorize por papel.
- **Next.js 16.5.2** e `resolutions` para `@grpc/grpc-js`, `nanoid` e `source-map-js`.
  Critério: nenhuma falha alta ou crítica em `yarn audit --groups dependencies`.

## Consequências

- ➕ As dependências de produção saem de 27 falhas altas ou críticas para nenhuma.
- ➕ Rota administrativa não fica exposta antes do login existir.
- ➖ `'unsafe-inline'` em `script-src` enfraquece a CSP contra XSS.
- ⚠️ Trocar por nonce no proxy quando a app passar a exibir conteúdo enviado por usuário.
- ⚠️ As `resolutions` precisam ser revistas a cada atualização do Next e do OpenTelemetry;
  remova cada uma quando a dependência direta já trouxer a versão corrigida.
- ⚠️ O `template-base` ainda fixa o Next.js 16.2.4: os próximos projetos nascem com as
  mesmas falhas até o template ser atualizado.
