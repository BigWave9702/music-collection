DROP INDEX "user_addresses_user_id_key";
ALTER TABLE "user_addresses"
  ADD COLUMN "country" VARCHAR(2) NOT NULL DEFAULT 'VN',
  ADD COLUMN "recipient_name" VARCHAR(120),
  ADD COLUMN "recipient_phone" VARCHAR(30),
  ADD COLUMN "is_default" BOOLEAN NOT NULL DEFAULT false;
UPDATE "user_addresses" a SET "country" = COALESCE(u."country", 'VN'), "is_default" = true FROM "users" u WHERE a."user_id" = u."id";
CREATE INDEX "user_addresses_user_id_idx" ON "user_addresses"("user_id");
CREATE UNIQUE INDEX "user_addresses_one_default_per_user" ON "user_addresses"("user_id") WHERE "is_default" = true;
