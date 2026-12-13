-- Creator Portal Magic Link Tokens
CREATE TABLE IF NOT EXISTS "creator_access_tokens" (
  "id" serial PRIMARY KEY,
  "creator_id" integer NOT NULL REFERENCES "creators"("id") ON DELETE CASCADE,
  "token" varchar(255) NOT NULL UNIQUE,
  "expires_at" timestamp NOT NULL DEFAULT NOW() + INTERVAL '7 days',
  "used_at" timestamp,
  "created_at" timestamp DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_creator_tokens_creator ON "creator_access_tokens"("creator_id");
CREATE INDEX IF NOT EXISTS idx_creator_tokens_token ON "creator_access_tokens"("token");
