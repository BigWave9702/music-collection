ALTER TABLE "roles" ADD COLUMN "display_name" VARCHAR(100);
UPDATE "roles" SET "display_name" = CASE "code"
  WHEN 'admin' THEN 'Quản trị viên'
  WHEN 'user' THEN 'Người dùng'
  WHEN 'artist' THEN 'Nghệ sĩ'
  WHEN 'seller' THEN 'Người bán'
  ELSE "code"
END;
