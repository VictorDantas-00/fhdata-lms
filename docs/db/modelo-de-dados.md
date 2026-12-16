# Modelo de dados

> Este documento é a **referência legível** do modelo de dados: descreve tabelas, colunas e relações em linguagem de domínio.
> A **fonte da verdade executável** é o schema Prisma em [`prisma/schema/`](../../prisma/schema/)
> (modular, um `*.prisma` por domínio); aqui explicamos o *porquê* e as regras que o schema
> sozinho não conta (invariantes, CHECK constraints, decisões de modelagem).

## Convenções (padrão FH)

O baseline de robustez (PK, nomenclatura, nullability, `onDelete`, índices, soft delete etc.)
está decidido em [ADR-0011](../adr/0011-padroes-robustez-schema-prisma.md) — não duplicado
aqui. Ao modelar um domínio novo ou alterar um existente, use a skill
`modelar-schema-prisma`, que aplica esse baseline e entrevista o que varia por domínio.

## Decisões de modelagem em aberto

Decisão tomada para destravar a modelagem, mas que **não** é regra de negócio fechada — é
uma hipótese assumida que pode mudar sem virar incidente. Regra de negócio fechada vai para
`docs/negocio/`, não aqui.

| Tema | Decisão adotada | Como mudar |
|---|---|---|
| Catálogo | Só áreas, trilhas, níveis e certificados vão para o banco (seed por slug a partir de `src/server/catalogo/dados/`); exercício, erros comuns e textos continuam no código | Editor de catálogo pelo admin é feature nova; as tabelas já suportam |
| Certificados do Básico | Não são acompanhados individualmente: o Básico não tem níveis e conta como matrícula concluída ou não | Criar um `TrilhaNivel` único para o Básico e ligar os certificados a ele (só seed) |
| Evidências | Link (URL), sem upload de arquivo | Upload via Supabase Storage + coluna nova |
| Recuperação de senha | O admin redefine (senha temporária); sem e-mail | Tabela nova de tokens de recuperação + serviço de e-mail |
| Login com Google | Fora por enquanto; `credenciais` é separada de `usuarios` para ele entrar depois | Tabela nova de contas externas ao lado de `credenciais` |
| Cargo × nível na trilha | `usuarios.nivel_id` (cargo) é atualizado manualmente pelo admin, separado de `matriculas.nivel_atual_id` | Regra de service, sem migration |

## Enums

Todo enum do schema, consolidado num só lugar — facilita ver o conjunto fechado de valores
sem abrir cada `*.prisma`.

| Enum | Valores |
|---|---|
| `tipos_trilha` | `basico`, `carreira` |
| `cores_area` | `dev`, `ops`, `dados`, `design`, `gestao` |
| `tipos_certificado` | `certificado`, `selo`, `curso`, `declaracao` |
| `papeis_usuario` | `colaborador`, `gestor`, `admin` |
| `situacoes_usuario` | `ativo`, `inativo` |
| `situacoes_matricula` | `ativa`, `concluida`, `cancelada` |
| `tipos_etapa` | `exercicio`, `verificacao` |
| `situacoes_entrega` | `pendente`, `enviada`, `aprovada`, `recusada` |
| `decisoes_avaliacao` | `aprovada`, `recusada` |

## Constraints CHECK (adicionadas via SQL na migration)

O Prisma Schema não declara `CHECK` — toda invariante que depende disso é adicionada à mão na
migration (ver skill `modelar-schema-prisma`) e **listada aqui**, para ficar visível numa
revisão sem precisar abrir o SQL gerado. Estão em
`prisma/migrations/20261216210000_modelo_inicial_lms/` e
`prisma/migrations/20261216213500_historico_de_avaliacoes/`.

```sql
-- usuarios: e-mail sempre em minúsculas
ALTER TABLE usuarios ADD CONSTRAINT usuarios_email_minusculo
  CHECK (email = lower(email));
-- usuarios: ninguém é gestor de si mesmo
ALTER TABLE usuarios ADD CONSTRAINT usuarios_gestor_diferente
  CHECK (gestor_id IS NULL OR gestor_id <> id);
-- trilhas: só a trilha básica não tem área
ALTER TABLE trilhas ADD CONSTRAINT trilhas_area_conforme_tipo
  CHECK ((tipo = 'basico') = (area_id IS NULL));
-- credenciais: contador de tentativas nunca negativo
ALTER TABLE credenciais ADD CONSTRAINT credenciais_tentativas_nao_negativas
  CHECK (tentativas_falhas >= 0);
-- matriculas: data de conclusão/cancelamento existe exatamente no estado correspondente
ALTER TABLE matriculas ADD CONSTRAINT matriculas_conclusao_coerente
  CHECK ((situacao = 'concluida') = (concluida_em IS NOT NULL));
ALTER TABLE matriculas ADD CONSTRAINT matriculas_cancelamento_coerente
  CHECK ((situacao = 'cancelada') = (cancelada_em IS NOT NULL));
-- matriculas: uma matrícula ativa por pessoa e trilha (índice único parcial)
CREATE UNIQUE INDEX matriculas_uma_ativa_por_trilha ON matriculas (usuario_id, trilha_id)
  WHERE situacao = 'ativa';
-- etapas_nivel e envios_certificado: envio tem data (e link, no certificado); avaliação tem
-- avaliador e data,
-- só em aprovada/recusada; recusa tem comentário
ALTER TABLE etapas_nivel ADD CONSTRAINT etapas_envio_coerente
  CHECK (situacao = 'pendente' OR enviada_em IS NOT NULL);
ALTER TABLE etapas_nivel ADD CONSTRAINT etapas_avaliacao_coerente
  CHECK (((situacao IN ('aprovada','recusada')) = (avaliada_em IS NOT NULL)) AND
    ((avaliada_em IS NULL) = (avaliador_id IS NULL)));
ALTER TABLE etapas_nivel ADD CONSTRAINT etapas_recusa_com_comentario
  CHECK (situacao <> 'recusada' OR length(btrim(coalesce(comentario, ''))) > 0);
ALTER TABLE envios_certificado ADD CONSTRAINT envios_envio_coerente
  CHECK (situacao = 'pendente' OR (enviado_em IS NOT NULL AND url IS NOT NULL));
ALTER TABLE envios_certificado ADD CONSTRAINT envios_avaliacao_coerente
  CHECK (((situacao IN ('aprovada','recusada')) = (avaliado_em IS NOT NULL)) AND
    ((avaliado_em IS NULL) = (avaliador_id IS NULL)));
ALTER TABLE envios_certificado ADD CONSTRAINT envios_recusa_com_comentario
  CHECK (situacao <> 'recusada' OR length(btrim(coalesce(comentario, ''))) > 0);
-- avaliacoes: exatamente uma origem (etapa ou envio); recusa com comentário
ALTER TABLE avaliacoes ADD CONSTRAINT avaliacoes_uma_origem
  CHECK (num_nonnulls(etapa_id, envio_id) = 1);
ALTER TABLE avaliacoes ADD CONSTRAINT avaliacoes_recusa_com_comentario
  CHECK (decisao <> 'recusada' OR length(btrim(coalesce(comentario, ''))) > 0);
-- promocoes: promoção muda de nível
ALTER TABLE promocoes ADD CONSTRAINT promocoes_niveis_distintos
  CHECK (de_nivel_id <> para_nivel_id);
```

> O Prisma 6 não conhece índice parcial: a próxima `prisma migrate dev` vai propor um
> `DROP INDEX "matriculas_uma_ativa_por_trilha"`. Apague essa linha da migration gerada.

## Exceções ao ADR-0011

- **Retenção de pessoas (no lugar do hard delete).** Quem sai da empresa vira
  `usuarios.situacao = 'inativo'` e não é apagado; as FKs para `usuarios` são `Restrict`, então
  o banco recusa apagar quem tem histórico. Motivo: o histórico de formação é registro do time
  e alimenta os relatórios do gestor. Feito com status, sem coluna `deleted_at`.
- **`avaliacoes` sem `updated_at`.** Cada linha é um registro que nunca muda depois de gravado.

## Domínios

### 1. Catálogo

#### `areas`

**Motivação:** os grupos do Roadmap Tech (Dev, DevOps e QA, Dados, Design, Gestão).
**Dependências:** nenhuma.

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `slug` | text (unique) | Id estável vindo de `niveis.data.ts` (`dev`, `ops`…). |
| `nome` | text | Nome exibido. |
| `cor` | `cores_area` | Cor da área na interface. |
| `ordem` | int (unique) | Ordem de exibição. |

#### `trilhas`

**Motivação:** as trilhas de carreira e o Básico. **Dependências:** `area_id` -> `areas`
(`Restrict`: área com trilha não some).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `slug` | text (unique) | Id estável (`back`, `front`, `basico`…). |
| `nome` | text | Nome exibido. |
| `tipo` | `tipos_trilha` | `basico` (comum a todos, sem níveis) ou `carreira`. |
| `area_id` | uuid, nullable | Área da trilha; nula só no Básico (CHECK). |
| `ordem` | int | Ordem de exibição. |

#### `niveis`

**Motivação:** a escada de carreira (estagiário a tech lead; coordenador a gerente sênior).
**Dependências:** nenhuma.

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `slug` | text (unique) | Id estável (`estagiario`, `junior`…). |
| `nome` | text | Nome exibido. |
| `ordem` | int (unique) | Posição na escada. |

#### `trilhas_niveis`

**Motivação:** quais níveis cada trilha usa. **Dependências:** `trilha_id` -> `trilhas`
(`Cascade`: composição do catálogo), `nivel_id` -> `niveis` (`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `trilha_id` | uuid | Trilha. |
| `nivel_id` | uuid | Nível. |

`Unique (trilha_id, nivel_id)` — um nível aparece uma vez por trilha. `Unique (id, trilha_id)` —
alvo das FKs compostas de progresso.

#### `certificados`

**Motivação:** provas e cursos externos pedidos pelos níveis. **Dependências:** nenhuma.

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `slug` | text (unique) | Id estável (`hr-python-basic`…). |
| `nome` | text | Nome do certificado. |
| `emissor` | text | Quem emite (HackerRank, freeCodeCamp…). |
| `tipo` | `tipos_certificado` | Certificado, selo, curso ou declaração. |
| `url` | text | Onde fazer. |

#### `trilhas_niveis_certificados`

**Motivação:** quais certificados cada nível de cada trilha pede. **Dependências:**
`trilha_nivel_id` -> `trilhas_niveis` (`Cascade`), `certificado_id` -> `certificados` (`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `trilha_nivel_id` | uuid | Nível da trilha. |
| `certificado_id` | uuid | Certificado pedido. |

`Unique (trilha_nivel_id, certificado_id)` — o mesmo certificado não é pedido duas vezes no
nível; também é o alvo da FK de `envios_certificado`.

### 2. Usuários

#### `usuarios`

**Motivação:** as pessoas, seu papel na plataforma e sua posição no time. **Dependências:**
`gestor_id` -> `usuarios` (`SetNull`), `area_id` -> `areas` (`Restrict`), `nivel_id` -> `niveis`
(`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `email` | text (unique) | Login; sempre em minúsculas (CHECK). |
| `nome` | text | Nome exibido. |
| `papel` | `papeis_usuario` | `colaborador`, `gestor` ou `admin`. |
| `situacao` | `situacoes_usuario` | `ativo` ou `inativo` (quem saiu; ver exceção ao ADR-0011). |
| `gestor_id` | uuid, nullable | Gestor direto; nulo no topo da hierarquia. |
| `area_id` | uuid, nullable | Área; nula para quem não pertence a uma (ex.: admin). |
| `nivel_id` | uuid, nullable | Cargo atual; nulo para quem está fora da escada. |

#### `credenciais`

**Motivação:** a senha de cada pessoa, separada de `usuarios` para que outras formas de login
entrem depois. **Dependências:** `usuario_id` -> `usuarios` (`Cascade`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `usuario_id` | uuid (unique) | Dono da credencial (1:1). |
| `senha_hash` | text | Hash argon2id; a senha nunca é gravada. |
| `troca_obrigatoria` | boolean | Verdadeiro enquanto a senha for a temporária dada pelo admin. |
| `tentativas_falhas` | int | Erros seguidos; bloqueia em 5 (CHECK `>= 0`). |
| `bloqueada_ate` | timestamptz, nullable | Fim do bloqueio de 15 min; nulo quando não bloqueada. |
| `senha_alterada_em` | timestamptz | Última troca de senha. |

#### `sessoes`

**Motivação:** sessão de login no banco, para que inativar alguém ou redefinir a senha derrube
o acesso na hora. **Dependências:** `usuario_id` -> `usuarios` (`Cascade`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `usuario_id` | uuid | Dono da sessão. |
| `token_hash` | text (unique) | SHA-256 do token do cookie. |
| `expira_em` | timestamptz | Validade; indexada para limpeza. |

### 3. Matrículas

#### `matriculas`

**Motivação:** a pessoa numa trilha, com o nível em que está. **Dependências:** `usuario_id`
-> `usuarios`, `trilha_id` -> `trilhas`, `nivel_atual_id` -> `niveis` (todas `Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `usuario_id` | uuid | Pessoa. |
| `trilha_id` | uuid | Trilha. |
| `nivel_atual_id` | uuid, nullable | Nível atual na trilha; nulo só no Básico. |
| `situacao` | `situacoes_matricula` | `ativa`, `concluida` ou `cancelada`. |
| `iniciada_em` | timestamptz | Início. |
| `concluida_em` | timestamptz, nullable | Preenchida exatamente quando concluída (CHECK). |
| `cancelada_em` | timestamptz, nullable | Preenchida exatamente quando cancelada (CHECK). |

`Unique parcial (usuario_id, trilha_id) WHERE situacao = 'ativa'` — uma matrícula ativa por
trilha. `Unique (id, trilha_id)` — alvo das FKs compostas de progresso.

### 4. Progresso

#### `etapas_nivel`

**Motivação:** exercício e verificação de cada nível, com status único avaliado por gestor ou
admin. **Dependências:** `(matricula_id, trilha_id)` -> `matriculas (id, trilha_id)`
(`Cascade`), `(trilha_nivel_id, trilha_id)` -> `trilhas_niveis (id, trilha_id)` (`Restrict`) —
as duas FKs compostas garantem que o nível é da trilha da matrícula; `avaliador_id` ->
`usuarios` (`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `matricula_id` | uuid | Matrícula. |
| `trilha_id` | uuid | Trilha da matrícula (parte das FKs compostas). |
| `trilha_nivel_id` | uuid | Nível da trilha. |
| `tipo` | `tipos_etapa` | `exercicio` ou `verificacao`. |
| `situacao` | `situacoes_entrega` | `pendente`, `enviada`, `aprovada` ou `recusada`. |
| `evidencia_url` | text, nullable | Link do que foi entregue; a verificação pode ser ao vivo. |
| `comentario` | text, nullable | Obrigatório na recusa (CHECK). |
| `enviada_em` | timestamptz, nullable | Preenchida a partir do envio (CHECK). |
| `avaliada_em` / `avaliador_id` | timestamptz / uuid, nullable | Juntos, só em aprovada/recusada (CHECK). |

`Unique (matricula_id, trilha_nivel_id, tipo)` — uma etapa de cada tipo por nível.

#### `envios_certificado`

**Motivação:** cada certificado pedido pelo nível, marcado individualmente. **Dependências:**
as mesmas FKs compostas de `etapas_nivel`, mais `(trilha_nivel_id, certificado_id)` ->
`trilhas_niveis_certificados` (`Restrict`: só se envia o que o nível pede) e `avaliador_id` ->
`usuarios` (`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `matricula_id`, `trilha_id`, `trilha_nivel_id`, `certificado_id` | uuid | Matrícula, trilha, nível e certificado. |
| `situacao` | `situacoes_entrega` | Como em `etapas_nivel`. |
| `url` | text, nullable | Link do certificado; obrigatório a partir do envio (CHECK). |
| `comentario` | text, nullable | Obrigatório na recusa (CHECK). |
| `enviado_em` | timestamptz, nullable | Preenchida a partir do envio (CHECK). |
| `avaliado_em` / `avaliador_id` | timestamptz / uuid, nullable | Juntos, só em aprovado/recusado (CHECK). |

`Unique (matricula_id, trilha_nivel_id, certificado_id)` — um envio por certificado do nível.

#### `avaliacoes`

**Motivação:** histórico imutável de cada avaliação; um reenvio muda a situação da entrega mas
não apaga a decisão anterior. **Dependências:** `etapa_id` -> `etapas_nivel` e `envio_id` ->
`envios_certificado` (`Cascade`: o histórico não sobrevive sem o item; exatamente uma das duas
preenchida, CHECK), `avaliador_id` -> `usuarios` (`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `etapa_id` / `envio_id` | uuid, nullable | Origem: exatamente uma preenchida (CHECK). |
| `decisao` | `decisoes_avaliacao` | Aprovada ou recusada. |
| `comentario` | text, nullable | Obrigatório na recusa (CHECK). |
| `link_avaliado` | text, nullable | Cópia do link avaliado; nulo na verificação ao vivo. |
| `avaliador_id` | uuid | Quem avaliou. |
| `created_at` | timestamptz | Quando (o registro não muda). |

#### `promocoes`

**Motivação:** histórico auditável das promoções de nível dentro de uma matrícula.
**Dependências:** `matricula_id` -> `matriculas` (`Cascade`), `de_nivel_id`/`para_nivel_id` ->
`niveis` e `aprovado_por_id` -> `usuarios` (`Restrict`).

| Coluna | Tipo | Objetivo |
|---|---|---|
| `id` | uuid (PK) | Identificador da linha. |
| `matricula_id` | uuid | Matrícula promovida. |
| `de_nivel_id` / `para_nivel_id` | uuid | Nível anterior e novo (CHECK diferentes). |
| `aprovado_por_id` | uuid | Quem aprovou. |
| `aprovada_em` | timestamptz | Quando. |

## Diagrama

```mermaid
erDiagram
  Area ||--o{ Trilha : tem
  Trilha ||--o{ TrilhaNivel : "tem níveis"
  Nivel ||--o{ TrilhaNivel : "aparece em"
  TrilhaNivel ||--o{ TrilhaNivelCertificado : pede
  Certificado ||--o{ TrilhaNivelCertificado : "é pedido em"
  Usuario ||--o| Credencial : senha
  Usuario ||--o{ Sessao : sessões
  Usuario |o--o{ Usuario : "gestor de"
  Area |o--o{ Usuario : lota
  Nivel |o--o{ Usuario : "cargo atual"
  Usuario ||--o{ Matricula : faz
  Trilha ||--o{ Matricula : recebe
  Nivel |o--o{ Matricula : "nível atual"
  Matricula ||--o{ EtapaNivel : tem
  TrilhaNivel ||--o{ EtapaNivel : de
  Matricula ||--o{ EnvioCertificado : tem
  TrilhaNivelCertificado ||--o{ EnvioCertificado : de
  Matricula ||--o{ Promocao : registra
  EtapaNivel ||--o{ Avaliacao : histórico
  EnvioCertificado ||--o{ Avaliacao : histórico
  Usuario ||--o{ Avaliacao : avaliou
```
