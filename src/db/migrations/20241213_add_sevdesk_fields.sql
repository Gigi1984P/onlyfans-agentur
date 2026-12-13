-- Migration: Sevdesk-Integration für Revenue & Payouts
-- Datum: 2026-12-13

ALTER TABLE revenue_entries
  ADD COLUMN IF NOT EXISTS sevdesk_voucher_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS sevdesk_synced_at TIMESTAMP;

ALTER TABLE payouts
  ADD COLUMN IF NOT EXISTS sevdesk_voucher_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS sevdesk_synced_at TIMESTAMP;

-- Index für schnelle Lookups
CREATE INDEX IF NOT EXISTS idx_revenue_sevdesk
  ON revenue_entries(sevdesk_voucher_id);

CREATE INDEX IF NOT EXISTS idx_payouts_sevdesk
  ON payouts(sevdesk_voucher_id);
