-- Migration: Add twoFactorBackupCodes column to users table
-- PostgreSQL on Hostinger VM

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS two_factor_backup_codes JSONB DEFAULT '[]'::jsonb;

-- Verify
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'users' AND column_name = 'two_factor_backup_codes';
