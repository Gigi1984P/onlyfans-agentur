-- Chat Sessions Tabelle für Operator Performance Tracking
CREATE TABLE IF NOT EXISTS chat_sessions (
  id SERIAL PRIMARY KEY,
  tenant_id INTEGER NOT NULL REFERENCES tenants(id),
  creator_id INTEGER NOT NULL REFERENCES creators(id),
  operator_id INTEGER NOT NULL REFERENCES users(id),
  fan_identifier VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active' NOT NULL,
  messages_count INTEGER DEFAULT 0,
  revenue_generated INTEGER DEFAULT 0, -- in Cent
  first_response_time INTEGER, -- Sekunden bis zur ersten Antwort
  avg_response_time INTEGER, -- Durchschnittliche Response-Zeit in Sekunden
  started_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexe für schnelle Queries
CREATE INDEX IF NOT EXISTS idx_chat_sessions_tenant ON chat_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_operator ON chat_sessions(operator_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_creator ON chat_sessions(creator_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_status ON chat_sessions(status);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_created ON chat_sessions(created_at);
