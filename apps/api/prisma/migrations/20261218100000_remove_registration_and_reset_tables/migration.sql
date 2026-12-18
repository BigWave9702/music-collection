-- Removes obsolete registration and reset data.
DROP TABLE IF EXISTS "verification_challenges";
DROP TABLE IF EXISTS "registration_requests";
DROP TABLE IF EXISTS "auth_tokens";
DROP TYPE IF EXISTS "RegistrationStatus";
DROP TYPE IF EXISTS "ChallengePurpose";
DROP TYPE IF EXISTS "TokenPurpose";
