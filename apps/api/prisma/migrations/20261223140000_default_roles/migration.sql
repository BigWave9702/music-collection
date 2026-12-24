-- Add the role catalog without changing existing assignments.
INSERT INTO "roles" ("code")
VALUES ('user'), ('admin'), ('artist'), ('seller')
ON CONFLICT ("code") DO NOTHING;
