CREATE TABLE "user_addresses" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "province_code" VARCHAR(2) NOT NULL,
  "province_name" VARCHAR(150) NOT NULL,
  "ward_code" VARCHAR(5) NOT NULL,
  "ward_name" VARCHAR(150) NOT NULL,
  "street_address" VARCHAR(300) NOT NULL,
  "latitude" DOUBLE PRECISION,
  "longitude" DOUBLE PRECISION,
  "location_expires_at" TIMESTAMPTZ(3),
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_addresses_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_addresses_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "user_addresses_location_check" CHECK (("latitude" IS NULL AND "longitude" IS NULL AND "location_expires_at" IS NULL) OR ("latitude" IS NOT NULL AND "longitude" IS NOT NULL AND "latitude" BETWEEN -90 AND 90 AND "longitude" BETWEEN -180 AND 180 AND "location_expires_at" IS NOT NULL))
);
CREATE UNIQUE INDEX "user_addresses_user_id_key" ON "user_addresses"("user_id");
