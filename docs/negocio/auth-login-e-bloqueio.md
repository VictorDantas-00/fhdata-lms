# Login por e-mail e senha, e bloqueio por tentativas

**Status:** vigente
**Domínio:** auth

## Enunciado

- A pessoa entra com o e-mail (sem diferenciar maiúsculas) e a senha. Só pessoas `ativo` com
  credencial entram.
- Para qualquer falha de identificação (e-mail inexistente, pessoa inativa, senha errada) a
  resposta é a mesma: "E-mail ou senha incorretos."
- **5 senhas erradas seguidas bloqueiam a conta por 15 minutos.** Durante o bloqueio, nem a senha
  certa entra, e a mensagem diz até que horas. Um login certo zera o contador.
- A senha temporária dada pelo admin obriga a trocar de senha antes de usar qualquer área logada.
  A nova senha tem ao menos 10 caracteres, é diferente da atual e precisa ser confirmada.
- Trocar a senha encerra as outras sessões da pessoa; a sessão atual continua.
- A sessão dura 12 horas e fica no banco: inativar a pessoa ou redefinir a senha dela derruba
  o acesso na hora.

## Racional

A plataforma é interna e fica na internet: o bloqueio é o mínimo contra tentativa de senha em
massa, e a mensagem única não revela quais e-mails têm conta. Sessão no banco (e não JWT) é
o que permite cortar o acesso de quem saiu da empresa sem esperar o token expirar.

## Casos de borda

- Bloqueio vencido: a próxima tentativa volta a valer normalmente.
- A quinta tentativa errada bloqueia e zera o contador; depois do bloqueio, mais 5 erros
  bloqueiam de novo.
- E-mail inexistente leva o mesmo tempo de resposta que senha errada (o hash é calculado mesmo
  assim).
- Esqueci a senha: não há e-mail de recuperação; quem redefine é o admin
  ([cadastro e acesso](./usuarios-cadastro-e-acesso.md)).

## Onde é aplicada

[`src/server/auth/auth.service.ts`](../../src/server/auth/auth.service.ts) e
[`src/server/auth/auth.controller.ts`](../../src/server/auth/auth.controller.ts).

## Decisões em aberto

- Login com Google e recuperação de senha por e-mail ficaram para depois.
