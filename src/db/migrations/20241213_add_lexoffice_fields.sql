-- Migration: Lexoffice-Integration für Revenue & Payouts
-- Datum: 2026-12-13

ALTER TABLE revenue_entries
  ADD COLUMN IF NOT EXISTS lexoffice_voucher_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS lexoffice_synced_at TIMESTAMP;

ALTER TABLE payouts
  ADD COLUMN IF NOT EXISTS lexoffice_voucher_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS lexoffice_synced_at TIMESTAMP;

-- Index für schnelle Lookups
CREATE INDEX IF NOT EXISTS idx_revenue_lexoffice
  ON revenue_entries(lexoffice_voucher_id);

CREATE INDEX IF NOT EXISTS idx_payouts_lexoffice
  ON payouts(lexoffice_voucher_id);
