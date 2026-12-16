-- CreateEnum
CREATE TYPE "decisoes_avaliacao" AS ENUM ('aprovada', 'recusada');

-- CreateTable
CREATE TABLE "avaliacoes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "etapa_id" UUID,
    "envio_id" UUID,
    "decisao" "decisoes_avaliacao" NOT NULL,
    "comentario" TEXT,
    "link_avaliado" TEXT,
    "avaliador_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "avaliacoes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "avaliacoes_etapa_id_idx" ON "avaliacoes"("etapa_id");

-- CreateIndex
CREATE INDEX "avaliacoes_envio_id_idx" ON "avaliacoes"("envio_id");

-- CreateIndex
CREATE INDEX "avaliacoes_avaliador_id_idx" ON "avaliacoes"("avaliador_id");

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_etapa_id_fkey" FOREIGN KEY ("etapa_id") REFERENCES "etapas_nivel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_envio_id_fkey" FOREIGN KEY ("envio_id") REFERENCES "envios_certificado"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_avaliador_id_fkey" FOREIGN KEY ("avaliador_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ─────────────────────────────────────────────────────────────────────────────
-- Escrito à mão (ADR-0011): invariantes que o Prisma Schema não expressa,
-- listadas em docs/db/modelo-de-dados.md.
-- ─────────────────────────────────────────────────────────────────────────────

-- avaliacoes: cada registro vem de exatamente uma origem, a etapa ou o envio de certificado.
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_uma_origem" CHECK (num_nonnulls("etapa_id", "envio_id") = 1);
-- avaliacoes: recusa sempre explica o motivo.
ALTER TABLE "avaliacoes" ADD CONSTRAINT "avaliacoes_recusa_com_comentario" CHECK ("decisao" <> 'recusada' OR length(btrim(coalesce("comentario", ''))) > 0);
