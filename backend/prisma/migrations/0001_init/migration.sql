-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('DIPROSES', 'SELESAI', 'DIBATALKAN');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('BELUM_DIBAYAR', 'LUNAS');

-- CreateEnum
CREATE TYPE "OrderSource" AS ENUM ('MANUAL', 'AI');

-- CreateEnum
CREATE TYPE "ProductType" AS ENUM ('TAKOYAKI', 'OKONOMIYAKI');

-- CreateEnum
CREATE TYPE "ToppingOption" AS ENUM ('OCTOPUS', 'KEJU', 'CAMPUR');

-- CreateEnum
CREATE TYPE "AiDraftStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DISCARDED');

-- CreateTable
CREATE TABLE "admin_users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admin_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" UUID NOT NULL,
    "order_code" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "customer_whatsapp" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'DIPROSES',
    "payment_status" "PaymentStatus" NOT NULL DEFAULT 'BELUM_DIBAYAR',
    "fulfillment_date" DATE NOT NULL,
    "source" "OrderSource" NOT NULL DEFAULT 'MANUAL',
    "notes" TEXT,
    "created_by_admin_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_type" "ProductType" NOT NULL,
    "box_quantity" INTEGER NOT NULL,
    "pieces_per_box" INTEGER NOT NULL,
    "topping_option" "ToppingOption" NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_status_logs" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "previous_status" "OrderStatus",
    "new_status" "OrderStatus" NOT NULL,
    "changed_by_admin_id" UUID,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,

    CONSTRAINT "order_status_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_extraction_drafts" (
    "id" UUID NOT NULL,
    "raw_text" TEXT NOT NULL,
    "raw_text_retention_until" TIMESTAMP(3),
    "extracted_data" JSONB NOT NULL,
    "uncertain_fields" JSONB NOT NULL,
    "model_info" TEXT,
    "status" "AiDraftStatus" NOT NULL DEFAULT 'PENDING',
    "confirmed_at" TIMESTAMP(3),
    "discarded_at" TIMESTAMP(3),
    "extraction_meta" JSONB,
    "created_by_admin_id" UUID,
    "confirmed_order_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_extraction_drafts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_users_email_key" ON "admin_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "orders_order_code_key" ON "orders"("order_code");

-- CreateIndex
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- CreateIndex
CREATE INDEX "orders_fulfillment_date_idx" ON "orders"("fulfillment_date");

-- CreateIndex
CREATE INDEX "orders_created_at_idx" ON "orders"("created_at");

-- CreateIndex
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");

-- CreateIndex
CREATE INDEX "order_status_logs_order_id_idx" ON "order_status_logs"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_extraction_drafts_confirmed_order_id_key" ON "ai_extraction_drafts"("confirmed_order_id");

-- CreateIndex
CREATE INDEX "ai_extraction_drafts_status_idx" ON "ai_extraction_drafts"("status");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_created_by_admin_id_fkey" FOREIGN KEY ("created_by_admin_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_status_logs" ADD CONSTRAINT "order_status_logs_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_status_logs" ADD CONSTRAINT "order_status_logs_changed_by_admin_id_fkey" FOREIGN KEY ("changed_by_admin_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_extraction_drafts" ADD CONSTRAINT "ai_extraction_drafts_created_by_admin_id_fkey" FOREIGN KEY ("created_by_admin_id") REFERENCES "admin_users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_extraction_drafts" ADD CONSTRAINT "ai_extraction_drafts_confirmed_order_id_fkey" FOREIGN KEY ("confirmed_order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
