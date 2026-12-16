# ADR 0042 — Login por e-mail e senha, com sessão guardada no banco

**Status:** Aceito · 2026-12-16

## Contexto

O LMS precisa saber quem é cada pessoa para controlar matrícula, progresso e a visão do gestor.
O `src/server/auth/` do boilerplate estava vazio e o ADR-0040 mantinha o `/admin` fechado
(404) até existir autenticação. As opções eram: Auth.js com provedor externo (Google), Supabase
Auth, ou login próprio com e-mail e senha. Para a sessão: token assinado sem estado (JWT) ou
sessão guardada no banco.

Decidiu-se começar sem Google: só o admin cria contas, com senha temporária. A plataforma é
interna, mas fica exposta na internet, e quem sai da empresa precisa perder o acesso na hora.

## Decisão

- **Login próprio por e-mail e senha.** A senha vive em `credenciais` (separada de `usuarios`),
  só como hash **argon2id** (`@node-rs/argon2`, parâmetros mínimos da OWASP). Senha temporária
  gerada pelo sistema, com troca obrigatória.
- **Sessão no banco** (`sessoes`): o cookie `fh_sessao` (httpOnly, `SameSite=Lax`, `Secure` em
  produção, 12 h) carrega um token aleatório; o banco guarda só o SHA-256 dele. Inativar a
  pessoa ou redefinir a senha apaga as sessões.
- **Onde se confere:** o `proxy.ts` faz só a checagem otimista (há cookie?) — sem cookie, o
  `/admin` continua respondendo 404 (ADR-0040) e `/minha-trilha` vai para o login. A sessão e o
  papel são conferidos no servidor em cada layout, página e Server Action, por
  `exigirLogin`/`exigirPapel` do `auth.controller`.
- Bloqueio de 15 minutos após 5 senhas erradas seguidas, guardado em `credenciais`.

## Consequências

- ➕ Corte de acesso imediato; vazar a tabela de sessões não entrega sessões válidas.
- ➕ Nenhum serviço externo nem segredo de OAuth para manter agora. `credenciais` separada deixa
  o Google entrar depois como outra forma de login, sem mexer em `usuarios`.
- ➖ Uma consulta ao banco por request autenticado (aceitável no volume de uma plataforma interna).
- ➖ Recuperação de senha depende do admin enquanto não houver envio de e-mail.
- ⚠️ As páginas do grupo `(app)` passaram a ser dinâmicas (o cabeçalho lê a sessão). Se o custo
  aparecer, mover o menu do usuário para um componente com `Suspense`.
- ⚠️ Revisitar quando entrar login com Google ou recuperação por e-mail.
