# Login, minha trilha e área de admin

**Status:** em-desenvolvimento
**Responsabilidade:** ui
**Branch:** feature/auth-AUTH01/login-e-area-admin
**Autor:** Victor Dantas · **Data:** 2026-12-16

> Esta spec é também o **estado** da feature. O que o git sabe (commits, arquivos,
> camadas tocadas) é calculado pelo hook e não se escreve aqui. O que mora aqui é o
> que nenhum commit guarda: intenção, próximo passo e dívida.

## Estado

<!-- kit:camadas -->
- [x] teste — services, controllers, schemas, ações, páginas e componentes (gate por arquivo ok)
- [x] doc — regras em docs/negocio/, ADR-0042, esta spec
- [x] prisma — não se aplica nesta entrega: o histórico de avaliações (P15) ficou para a próxima
- [x] service — auth, usuarios, matriculas, progresso
- [x] controller — auth, usuarios, matriculas, progresso
- [x] route — não se aplica: Server Actions em src/app/**/acoes.ts, sem route handler
- [x] ui — login, troca de senha, minha trilha, painel, pessoas, pessoa, avaliações
<!-- /kit:camadas -->

**Próximo passo:** PR para a main, criar o admin pelo workflow do banco e validar o login em produção.

## Problema / motivação

O LMS tinha o catálogo e o banco, mas ninguém entrava: não havia login, o `/admin` respondia
404 para todo mundo e não havia como matricular, enviar entregas ou avaliar.

## Escopo

**Entra:**
- Login por e-mail e senha, troca obrigatória da senha temporária, sair (ADR-0042).
- Minha trilha: o colaborador vê as matrículas e envia exercício, verificação e certificados do nível atual.
- Admin/gestão: painel, pessoas (cadastro com senha temporária, edição, inativação, redefinição
  de senha), página da pessoa (matrículas, promoção, conclusão, cancelamento) e fila de avaliações.

**Não entra (fora de escopo):**
- Login com Google, recuperação de senha por e-mail, upload de arquivos.
- Relatórios do gestor (consumo por área, por nível) — próxima feature.

## Comportamento / fluxos

1. Admin cadastra a pessoa → recebe a senha temporária uma vez → passa para a pessoa.
2. Pessoa entra → troca a senha → cai em Minha trilha.
3. Gestor/admin matricula no Básico; ao concluir, matricula na trilha escolhendo o nível de entrada.
4. Pessoa envia exercício, verificação e certificados → item fica "em avaliação".
5. Gestor/admin aprova ou recusa (com comentário) na fila de avaliações.
6. Com exercício e verificação aprovados, gestor/admin promove ao próximo nível.

## Impacto técnico

- **Banco:** nenhuma mudança; o histórico de avaliações ficou para a próxima feature. Ver [`db/modelo-de-dados.md`](../../db/modelo-de-dados.md).
- **API:** sem route handler novo; Server Actions em `src/app/(auth)/acoes.ts`,
  `src/app/(app)/minha-trilha/acoes.ts` e `src/app/admin/acoes.ts`, sempre conferindo sessão e papel.
- **UI:** `/login`, `/trocar-senha`, `/forgot-password`, `/minha-trilha`, `/admin`, `/admin/pessoas`,
  `/admin/pessoas/[id]`, `/admin/avaliacoes`; `/register` removido.

## Regras de negócio relacionadas

- [Login e bloqueio](../../negocio/auth-login-e-bloqueio.md)
- [Cadastro de pessoas, papéis e acesso](../../negocio/usuarios-cadastro-e-acesso.md)
- [Matrícula e promoção](../../negocio/matriculas-matricula-e-promocao.md)
- [Envio e avaliação](../../negocio/progresso-envio-e-avaliacao.md)

## Critérios de aceite

<!-- kit:criterios -->
- [ ] O admin inicial entra, troca a senha e cadastra uma pessoa
- [ ] A pessoa entra com a senha temporária e é obrigada a trocar
- [ ] 5 senhas erradas bloqueiam por 15 minutos
- [ ] Gestor vê e avalia só o próprio time; ninguém avalia a própria entrega
- [ ] Promoção só com exercício e verificação aprovados
- [ ] Inativar derruba a sessão na hora
- [ ] `/admin` continua 404 para quem não está logado ou não é admin/gestor
<!-- /kit:criterios -->

## Dívida / não exercitado

- Testes de ponta a ponta contra o banco real só no preview da Vercel.
- Histórico de avaliações (P15) decidido e não implementado: um reenvio apaga o comentário da recusa anterior.
