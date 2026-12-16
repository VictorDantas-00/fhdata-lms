-- CreateEnum
CREATE TYPE "tipos_trilha" AS ENUM ('basico', 'carreira');

-- CreateEnum
CREATE TYPE "cores_area" AS ENUM ('dev', 'ops', 'dados', 'design', 'gestao');

-- CreateEnum
CREATE TYPE "tipos_certificado" AS ENUM ('certificado', 'selo', 'curso', 'declaracao');

-- CreateEnum
CREATE TYPE "situacoes_matricula" AS ENUM ('ativa', 'concluida', 'cancelada');

-- CreateEnum
CREATE TYPE "tipos_etapa" AS ENUM ('exercicio', 'verificacao');

-- CreateEnum
CREATE TYPE "situacoes_entrega" AS ENUM ('pendente', 'enviada', 'aprovada', 'recusada');

-- CreateEnum
CREATE TYPE "papeis_usuario" AS ENUM ('colaborador', 'gestor', 'admin');

-- CreateEnum
CREATE TYPE "situacoes_usuario" AS ENUM ('ativo', 'inativo');

-- CreateTable
CREATE TABLE "areas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cor" "cores_area" NOT NULL,
    "ordem" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trilhas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" "tipos_trilha" NOT NULL,
    "area_id" UUID,
    "ordem" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "trilhas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "niveis" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "niveis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trilhas_niveis" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trilha_id" UUID NOT NULL,
    "nivel_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "trilhas_niveis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificados" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "emissor" TEXT NOT NULL,
    "tipo" "tipos_certificado" NOT NULL,
    "url" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "certificados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trilhas_niveis_certificados" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "trilha_nivel_id" UUID NOT NULL,
    "certificado_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "trilhas_niveis_certificados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "matriculas" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "usuario_id" UUID NOT NULL,
    "trilha_id" UUID NOT NULL,
    "nivel_atual_id" UUID,
    "situacao" "situacoes_matricula" NOT NULL DEFAULT 'ativa',
    "iniciada_em" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "concluida_em" TIMESTAMPTZ,
    "cancelada_em" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "matriculas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "etapas_nivel" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "matricula_id" UUID NOT NULL,
    "trilha_id" UUID NOT NULL,
    "trilha_nivel_id" UUID NOT NULL,
    "tipo" "tipos_etapa" NOT NULL,
    "situacao" "situacoes_entrega" NOT NULL DEFAULT 'pendente',
    "evidencia_url" TEXT,
    "comentario" TEXT,
    "enviada_em" TIMESTAMPTZ,
    "avaliada_em" TIMESTAMPTZ,
    "avaliador_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "etapas_nivel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "envios_certificado" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "matricula_id" UUID NOT NULL,
    "trilha_id" UUID NOT NULL,
    "trilha_nivel_id" UUID NOT NULL,
    "certificado_id" UUID NOT NULL,
    "situacao" "situacoes_entrega" NOT NULL DEFAULT 'pendente',
    "url" TEXT,
    "comentario" TEXT,
    "enviado_em" TIMESTAMPTZ,
    "avaliado_em" TIMESTAMPTZ,
    "avaliador_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "envios_certificado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "promocoes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "matricula_id" UUID NOT NULL,
    "de_nivel_id" UUID NOT NULL,
    "para_nivel_id" UUID NOT NULL,
    "aprovado_por_id" UUID NOT NULL,
    "aprovada_em" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "promocoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "papel" "papeis_usuario" NOT NULL DEFAULT 'colaborador',
    "situacao" "situacoes_usuario" NOT NULL DEFAULT 'ativo',
    "gestor_id" UUID,
    "area_id" UUID,
    "nivel_id" UUID,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "credenciais" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "usuario_id" UUID NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "troca_obrigatoria" BOOLEAN NOT NULL DEFAULT true,
    "tentativas_falhas" INTEGER NOT NULL DEFAULT 0,
    "bloqueada_ate" TIMESTAMPTZ,
    "senha_alterada_em" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "credenciais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessoes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "usuario_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expira_em" TIMESTAMPTZ NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "sessoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "areas_slug_key" ON "areas"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "areas_ordem_key" ON "areas"("ordem");

-- CreateIndex
CREATE UNIQUE INDEX "trilhas_slug_key" ON "trilhas"("slug");

-- CreateIndex
CREATE INDEX "trilhas_area_id_idx" ON "trilhas"("area_id");

-- CreateIndex
CREATE UNIQUE INDEX "niveis_slug_key" ON "niveis"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "niveis_ordem_key" ON "niveis"("ordem");

-- CreateIndex
CREATE INDEX "trilhas_niveis_nivel_id_idx" ON "trilhas_niveis"("nivel_id");

-- CreateIndex
CREATE UNIQUE INDEX "trilhas_niveis_trilha_id_nivel_id_key" ON "trilhas_niveis"("trilha_id", "nivel_id");

-- CreateIndex
CREATE UNIQUE INDEX "trilhas_niveis_id_trilha_id_key" ON "trilhas_niveis"("id", "trilha_id");

-- CreateIndex
CREATE UNIQUE INDEX "certificados_slug_key" ON "certificados"("slug");

-- CreateIndex
CREATE INDEX "trilhas_niveis_certificados_certificado_id_idx" ON "trilhas_niveis_certificados"("certificado_id");

-- CreateIndex
CREATE UNIQUE INDEX "trilhas_niveis_certificados_trilha_nivel_id_certificado_id_key" ON "trilhas_niveis_certificados"("trilha_nivel_id", "certificado_id");

-- CreateIndex
CREATE INDEX "matriculas_usuario_id_idx" ON "matriculas"("usuario_id");

-- CreateIndex
CREATE INDEX "matriculas_trilha_id_idx" ON "matriculas"("trilha_id");

-- CreateIndex
CREATE INDEX "matriculas_nivel_atual_id_idx" ON "matriculas"("nivel_atual_id");

-- CreateIndex
CREATE UNIQUE INDEX "matriculas_id_trilha_id_key" ON "matriculas"("id", "trilha_id");

-- CreateIndex
CREATE INDEX "etapas_nivel_matricula_id_trilha_id_idx" ON "etapas_nivel"("matricula_id", "trilha_id");

-- CreateIndex
CREATE INDEX "etapas_nivel_trilha_nivel_id_trilha_id_idx" ON "etapas_nivel"("trilha_nivel_id", "trilha_id");

-- CreateIndex
CREATE INDEX "etapas_nivel_avaliador_id_idx" ON "etapas_nivel"("avaliador_id");

-- CreateIndex
CREATE INDEX "etapas_nivel_situacao_idx" ON "etapas_nivel"("situacao");

-- CreateIndex
CREATE UNIQUE INDEX "etapas_nivel_matricula_id_trilha_nivel_id_tipo_key" ON "etapas_nivel"("matricula_id", "trilha_nivel_id", "tipo");

-- CreateIndex
CREATE INDEX "envios_certificado_matricula_id_trilha_id_idx" ON "envios_certificado"("matricula_id", "trilha_id");

-- CreateIndex
CREATE INDEX "envios_certificado_trilha_nivel_id_trilha_id_idx" ON "envios_certificado"("trilha_nivel_id", "trilha_id");

-- CreateIndex
CREATE INDEX "envios_certificado_trilha_nivel_id_certificado_id_idx" ON "envios_certificado"("trilha_nivel_id", "certificado_id");

-- CreateIndex
CREATE INDEX "envios_certificado_avaliador_id_idx" ON "envios_certificado"("avaliador_id");

-- CreateIndex
CREATE INDEX "envios_certificado_situacao_idx" ON "envios_certificado"("situacao");

-- CreateIndex
CREATE UNIQUE INDEX "envios_certificado_matricula_id_trilha_nivel_id_certificado_key" ON "envios_certificado"("matricula_id", "trilha_nivel_id", "certificado_id");

-- CreateIndex
CREATE INDEX "promocoes_matricula_id_idx" ON "promocoes"("matricula_id");

-- CreateIndex
CREATE INDEX "promocoes_de_nivel_id_idx" ON "promocoes"("de_nivel_id");

-- CreateIndex
CREATE INDEX "promocoes_para_nivel_id_idx" ON "promocoes"("para_nivel_id");

-- CreateIndex
CREATE INDEX "promocoes_aprovado_por_id_idx" ON "promocoes"("aprovado_por_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE INDEX "usuarios_gestor_id_idx" ON "usuarios"("gestor_id");

-- CreateIndex
CREATE INDEX "usuarios_area_id_idx" ON "usuarios"("area_id");

-- CreateIndex
CREATE INDEX "usuarios_nivel_id_idx" ON "usuarios"("nivel_id");

-- CreateIndex
CREATE UNIQUE INDEX "credenciais_usuario_id_key" ON "credenciais"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessoes_token_hash_key" ON "sessoes"("token_hash");

-- CreateIndex
CREATE INDEX "sessoes_usuario_id_idx" ON "sessoes"("usuario_id");

-- CreateIndex
CREATE INDEX "sessoes_expira_em_idx" ON "sessoes"("expira_em");

-- AddForeignKey
ALTER TABLE "trilhas" ADD CONSTRAINT "trilhas_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trilhas_niveis" ADD CONSTRAINT "trilhas_niveis_trilha_id_fkey" FOREIGN KEY ("trilha_id") REFERENCES "trilhas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trilhas_niveis" ADD CONSTRAINT "trilhas_niveis_nivel_id_fkey" FOREIGN KEY ("nivel_id") REFERENCES "niveis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trilhas_niveis_certificados" ADD CONSTRAINT "trilhas_niveis_certificados_trilha_nivel_id_fkey" FOREIGN KEY ("trilha_nivel_id") REFERENCES "trilhas_niveis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trilhas_niveis_certificados" ADD CONSTRAINT "trilhas_niveis_certificados_certificado_id_fkey" FOREIGN KEY ("certificado_id") REFERENCES "certificados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_trilha_id_fkey" FOREIGN KEY ("trilha_id") REFERENCES "trilhas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_nivel_atual_id_fkey" FOREIGN KEY ("nivel_atual_id") REFERENCES "niveis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "etapas_nivel" ADD CONSTRAINT "etapas_nivel_matricula_id_trilha_id_fkey" FOREIGN KEY ("matricula_id", "trilha_id") REFERENCES "matriculas"("id", "trilha_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "etapas_nivel" ADD CONSTRAINT "etapas_nivel_trilha_nivel_id_trilha_id_fkey" FOREIGN KEY ("trilha_nivel_id", "trilha_id") REFERENCES "trilhas_niveis"("id", "trilha_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "etapas_nivel" ADD CONSTRAINT "etapas_nivel_avaliador_id_fkey" FOREIGN KEY ("avaliador_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_certificado_matricula_id_trilha_id_fkey" FOREIGN KEY ("matricula_id", "trilha_id") REFERENCES "matriculas"("id", "trilha_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_certificado_trilha_nivel_id_trilha_id_fkey" FOREIGN KEY ("trilha_nivel_id", "trilha_id") REFERENCES "trilhas_niveis"("id", "trilha_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_certificado_trilha_nivel_id_certificado_id_fkey" FOREIGN KEY ("trilha_nivel_id", "certificado_id") REFERENCES "trilhas_niveis_certificados"("trilha_nivel_id", "certificado_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_certificado_avaliador_id_fkey" FOREIGN KEY ("avaliador_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promocoes" ADD CONSTRAINT "promocoes_matricula_id_fkey" FOREIGN KEY ("matricula_id") REFERENCES "matriculas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promocoes" ADD CONSTRAINT "promocoes_de_nivel_id_fkey" FOREIGN KEY ("de_nivel_id") REFERENCES "niveis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promocoes" ADD CONSTRAINT "promocoes_para_nivel_id_fkey" FOREIGN KEY ("para_nivel_id") REFERENCES "niveis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "promocoes" ADD CONSTRAINT "promocoes_aprovado_por_id_fkey" FOREIGN KEY ("aprovado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_gestor_id_fkey" FOREIGN KEY ("gestor_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_nivel_id_fkey" FOREIGN KEY ("nivel_id") REFERENCES "niveis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credenciais" ADD CONSTRAINT "credenciais_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ─────────────────────────────────────────────────────────────────────────────
-- Escrito à mão (ADR-0011): invariantes que o Prisma Schema não expressa.
-- Cada CHECK abaixo está listada em docs/db/modelo-de-dados.md. Ficam no banco, e
-- não só nos services, porque seed, scripts e futuros caminhos de escrita pulam a
-- validação da aplicação.
--
-- ATENÇÃO para a próxima `prisma migrate dev`: o Prisma 6 não conhece índice
-- parcial e vai propor um DROP INDEX "matriculas_uma_ativa_por_trilha". Apague
-- essa linha da migration gerada.
-- ─────────────────────────────────────────────────────────────────────────────

-- usuarios: e-mail sempre em minúsculas, para o @unique valer sem depender da caixa.
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_email_minusculo" CHECK ("email" = lower("email"));
-- usuarios: ninguém é gestor de si mesmo.
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_gestor_diferente" CHECK ("gestor_id" IS NULL OR "gestor_id" <> "id");

-- trilhas: só a trilha básica não tem área; toda trilha de carreira tem.
ALTER TABLE "trilhas" ADD CONSTRAINT "trilhas_area_conforme_tipo" CHECK (("tipo" = 'basico') = ("area_id" IS NULL));

-- credenciais: contador de tentativas nunca negativo.
ALTER TABLE "credenciais" ADD CONSTRAINT "credenciais_tentativas_nao_negativas" CHECK ("tentativas_falhas" >= 0);

-- matriculas: data de conclusão/cancelamento existe exatamente no estado correspondente.
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_conclusao_coerente" CHECK (("situacao" = 'concluida') = ("concluida_em" IS NOT NULL));
ALTER TABLE "matriculas" ADD CONSTRAINT "matriculas_cancelamento_coerente" CHECK (("situacao" = 'cancelada') = ("cancelada_em" IS NOT NULL));
-- matriculas: no máximo uma matrícula ativa por pessoa e trilha; rematrícula depois de concluir ou cancelar é permitida.
CREATE UNIQUE INDEX "matriculas_uma_ativa_por_trilha" ON "matriculas"("usuario_id", "trilha_id") WHERE "situacao" = 'ativa';

-- etapas_nivel: o que saiu de pendente tem data de envio.
ALTER TABLE "etapas_nivel" ADD CONSTRAINT "etapas_envio_coerente" CHECK ("situacao" = 'pendente' OR "enviada_em" IS NOT NULL);
-- etapas_nivel: avaliador e data de avaliação existem juntos, e só em aprovada/recusada.
ALTER TABLE "etapas_nivel" ADD CONSTRAINT "etapas_avaliacao_coerente" CHECK ((("situacao" IN ('aprovada', 'recusada')) = ("avaliada_em" IS NOT NULL)) AND (("avaliada_em" IS NULL) = ("avaliador_id" IS NULL)));
-- etapas_nivel: recusa sempre explica o motivo.
ALTER TABLE "etapas_nivel" ADD CONSTRAINT "etapas_recusa_com_comentario" CHECK ("situacao" <> 'recusada' OR length(btrim(coalesce("comentario", ''))) > 0);

-- envios_certificado: o que saiu de pendente tem link e data de envio.
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_envio_coerente" CHECK ("situacao" = 'pendente' OR ("enviado_em" IS NOT NULL AND "url" IS NOT NULL));
-- envios_certificado: avaliador e data de avaliação existem juntos, e só em aprovado/recusado.
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_avaliacao_coerente" CHECK ((("situacao" IN ('aprovada', 'recusada')) = ("avaliado_em" IS NOT NULL)) AND (("avaliado_em" IS NULL) = ("avaliador_id" IS NULL)));
-- envios_certificado: recusa sempre explica o motivo.
ALTER TABLE "envios_certificado" ADD CONSTRAINT "envios_recusa_com_comentario" CHECK ("situacao" <> 'recusada' OR length(btrim(coalesce("comentario", ''))) > 0);

-- promocoes: promoção muda de nível.
ALTER TABLE "promocoes" ADD CONSTRAINT "promocoes_niveis_distintos" CHECK ("de_nivel_id" <> "para_nivel_id");
