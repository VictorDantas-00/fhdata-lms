# Cadastro de pessoas, papéis e acesso

**Status:** vigente
**Domínio:** usuarios

## Enunciado

- **Só o admin cria contas.** Não existe cadastro aberto. A conta nasce com uma senha
  temporária gerada pelo sistema, mostrada uma única vez ao admin, e de troca obrigatória.
- Cada pessoa tem **um papel**: `colaborador`, `gestor` ou `admin`.
- **Quem vê quem:** o admin vê todo mundo; o gestor vê só quem o tem como gestor direto.
- **O que cada papel faz com as pessoas:**

  | Ação | Admin | Gestor (com o seu time) |
  |---|---|---|
  | Cadastrar, editar dados e papel | sim | não |
  | Inativar, reativar, redefinir senha | sim | não |
  | Matricular, concluir ou cancelar matrícula | sim | sim |
  | Avaliar entregas e promover de nível | sim | sim |

- Quem sai da empresa é **inativado, nunca apagado**: perde o acesso na hora e o histórico fica.
- Redefinir a senha gera nova senha temporária, zera o bloqueio e encerra as sessões da pessoa.
- O cargo da pessoa (`usuarios.nivel_id`) é atualizado à mão pelo admin; promoção na trilha
  não muda o cargo ([matrícula e promoção](./matriculas-matricula-e-promocao.md)).

## Racional

Plataforma interna: o admin já precisa cadastrar área, cargo e gestor de cada pessoa, então
criar a conta junto evita tela pública de cadastro. Avaliar e promover é trabalho do gestor;
mexer em acesso fica concentrado no admin.

## Casos de borda

- E-mail repetido: o cadastro é recusado ("Já existe uma pessoa com esse e-mail").
- Ninguém é gestor de si mesmo; o admin não pode tirar o próprio papel de admin nem alterar a
  própria situação.
- Pessoa inativa não pode ser matriculada.

## Onde é aplicada

[`src/server/usuarios/usuarios.service.ts`](../../src/server/usuarios/usuarios.service.ts); o
papel exigido por ação está em [`src/app/admin/acoes.ts`](../../src/app/admin/acoes.ts).

## Decisões em aberto

Nenhuma.
