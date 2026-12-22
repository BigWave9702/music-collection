CREATE TABLE "notification_preferences" (
  "user_id" UUID NOT NULL PRIMARY KEY,
  "email_on_follow" BOOLEAN NOT NULL DEFAULT false,
  "email_on_reply" BOOLEAN NOT NULL DEFAULT false,
  "email_on_mention" BOOLEAN NOT NULL DEFAULT false,
  "email_product_news" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "notification_preferences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
