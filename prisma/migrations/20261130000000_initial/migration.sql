BEGIN;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nome" VARCHAR(80) NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "criadoEm" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Categoria" (
    "id" TEXT NOT NULL,
    "nome" VARCHAR(40) NOT NULL,
    "tipo" TEXT NOT NULL,
    "padrao" BOOLEAN NOT NULL DEFAULT false,
    "usuarioId" TEXT,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lancamento" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "valorCentavos" INTEGER NOT NULL,
    "data" DATE NOT NULL,
    "descricao" VARCHAR(120),
    "categoriaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "contaId" TEXT,
    "criadoEm" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Lancamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conta" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descricao" VARCHAR(120) NOT NULL,
    "valorCentavos" INTEGER NOT NULL,
    "vencimento" DATE NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ABERTA',
    "baixadaEm" DATE,
    "categoriaId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "criadoEm" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Conta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Categoria_usuarioId_idx" ON "Categoria"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Categoria_nome_tipo_usuarioId_key" ON "Categoria"("nome", "tipo", "usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Lancamento_contaId_key" ON "Lancamento"("contaId");

-- CreateIndex
CREATE INDEX "Lancamento_usuarioId_data_idx" ON "Lancamento"("usuarioId", "data");

-- CreateIndex
CREATE INDEX "Lancamento_usuarioId_tipo_data_idx" ON "Lancamento"("usuarioId", "tipo", "data");

-- CreateIndex
CREATE INDEX "Lancamento_categoriaId_idx" ON "Lancamento"("categoriaId");

-- CreateIndex
CREATE UNIQUE INDEX "Lancamento_contaId_usuarioId_key" ON "Lancamento"("contaId", "usuarioId");

-- CreateIndex
CREATE INDEX "Conta_usuarioId_status_vencimento_idx" ON "Conta"("usuarioId", "status", "vencimento");

-- CreateIndex
CREATE INDEX "Conta_categoriaId_idx" ON "Conta"("categoriaId");

-- CreateIndex
CREATE UNIQUE INDEX "Conta_id_usuarioId_key" ON "Conta"("id", "usuarioId");

-- AddForeignKey
ALTER TABLE "Categoria" ADD CONSTRAINT "Categoria_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lancamento" ADD CONSTRAINT "Lancamento_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lancamento" ADD CONSTRAINT "Lancamento_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lancamento" ADD CONSTRAINT "Lancamento_contaId_usuarioId_fkey" FOREIGN KEY ("contaId", "usuarioId") REFERENCES "Conta"("id", "usuarioId") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conta" ADD CONSTRAINT "Conta_categoriaId_fkey" FOREIGN KEY ("categoriaId") REFERENCES "Categoria"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conta" ADD CONSTRAINT "Conta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Usuario"
    ADD CONSTRAINT "Usuario_email_normalizado" CHECK ("email" <> '' AND "email" = lower(btrim("email"))),
    ADD CONSTRAINT "Usuario_nome_check" CHECK (length(btrim("nome")) >= 2);

ALTER TABLE "Categoria"
    ADD CONSTRAINT "Categoria_nome_check" CHECK (length(btrim("nome")) > 0),
    ADD CONSTRAINT "Categoria_tipo_check" CHECK ("tipo" IN ('RECEITA', 'DESPESA')),
    ADD CONSTRAINT "Categoria_titular_check" CHECK ("padrao" = ("usuarioId" IS NULL));

CREATE UNIQUE INDEX "Categoria_padrao_nome_tipo_key"
    ON "Categoria" ("nome", "tipo") WHERE "padrao" AND "usuarioId" IS NULL;

ALTER TABLE "Conta"
    ADD CONSTRAINT "Conta_tipo_check" CHECK ("tipo" IN ('A_PAGAR', 'A_RECEBER')),
    ADD CONSTRAINT "Conta_descricao_check" CHECK (length(btrim("descricao")) > 0),
    ADD CONSTRAINT "Conta_valor_check" CHECK ("valorCentavos" > 0),
    ADD CONSTRAINT "Conta_status_check" CHECK (
        ("status" = 'ABERTA' AND "baixadaEm" IS NULL)
        OR ("status" = 'BAIXADA' AND "baixadaEm" IS NOT NULL)
    );

ALTER TABLE "Lancamento"
    ADD CONSTRAINT "Lancamento_tipo_check" CHECK ("tipo" IN ('RECEITA', 'DESPESA')),
    ADD CONSTRAINT "Lancamento_valor_check" CHECK ("valorCentavos" > 0);

-- As contas convertem o seu tipo para o tipo financeiro do lançamento.
CREATE FUNCTION "verificar_categoria_financeira"() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    tipo_esperado text;
BEGIN
    tipo_esperado := NEW."tipo";
    IF TG_TABLE_NAME = 'Conta' THEN
        tipo_esperado := CASE NEW."tipo" WHEN 'A_PAGAR' THEN 'DESPESA' WHEN 'A_RECEBER' THEN 'RECEITA' END;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM "Categoria" AS categoria
        WHERE categoria."id" = NEW."categoriaId"
          AND categoria."tipo" = tipo_esperado
          AND (categoria."padrao" OR categoria."usuarioId" = NEW."usuarioId")
    ) THEN
        RAISE EXCEPTION 'Categoria incompatível com o tipo ou o titular da operação' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER "Conta_categoria_consistente"
    BEFORE INSERT OR UPDATE OF "categoriaId", "tipo", "usuarioId" ON "Conta"
    FOR EACH ROW EXECUTE FUNCTION "verificar_categoria_financeira"();

CREATE TRIGGER "Lancamento_categoria_consistente"
    BEFORE INSERT OR UPDATE OF "categoriaId", "tipo", "usuarioId" ON "Lancamento"
    FOR EACH ROW EXECUTE FUNCTION "verificar_categoria_financeira"();

-- A classificação e a titularidade são fixas durante a vida da categoria.
CREATE FUNCTION "impedir_reclassificacao_categoria"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF ROW(NEW."tipo", NEW."padrao", NEW."usuarioId")
        IS DISTINCT FROM ROW(OLD."tipo", OLD."padrao", OLD."usuarioId") THEN
        RAISE EXCEPTION 'Tipo e titularidade da categoria são imutáveis' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER "Categoria_classificacao_imutavel"
    BEFORE UPDATE OF "tipo", "padrao", "usuarioId" ON "Categoria"
    FOR EACH ROW EXECUTE FUNCTION "impedir_reclassificacao_categoria"();

COMMIT;
