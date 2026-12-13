-- Migration: DocuSign-Felder für Contract Management
-- Datum: 2026-12-13

ALTER TABLE contracts
  ADD COLUMN IF NOT EXISTS docusign_envelope_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS signed_pdf_url VARCHAR(500);

-- Index für schnelle Webhook-Lookups
CREATE INDEX IF NOT EXISTS idx_contracts_docusign_envelope
  ON contracts(docusign_envelope_id);
