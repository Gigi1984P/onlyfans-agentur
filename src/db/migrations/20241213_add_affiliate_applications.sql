CREATE TABLE IF NOT EXISTS "affiliate_applications" (
  "id" serial PRIMARY KEY,
  "name" varchar(255) NOT NULL,
  "email" varchar(255) NOT NULL,
  "website" varchar(255),
  "audience" text,
  "status" varchar(50) DEFAULT 'pending',
  "created_at" timestamp DEFAULT NOW()
);
