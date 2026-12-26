-- CallBack prototype schema (Cloudflare D1 / SQLite)
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS leads;

CREATE TABLE leads (
  id          TEXT PRIMARY KEY,
  created_at  TEXT NOT NULL,
  caller      TEXT NOT NULL,
  scenario    TEXT NOT NULL,
  service     TEXT NOT NULL,
  zip         TEXT NOT NULL,
  event       TEXT NOT NULL,          -- answered | missed | voicemail | failed
  urgency     TEXT NOT NULL DEFAULT 'unclassified', -- unclassified | emergency | urgent | routine
  status      TEXT NOT NULL,          -- answered | texted | qualified | handed_off | closed
  handoff_to  TEXT,
  simulated   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE messages (
  id          TEXT PRIMARY KEY,
  lead_id     TEXT NOT NULL REFERENCES leads(id),
  direction   TEXT NOT NULL,          -- outbound | inbound
  channel     TEXT NOT NULL DEFAULT 'sms',
  body        TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  simulated   INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_leads_created ON leads(created_at DESC);
CREATE INDEX idx_messages_lead ON messages(lead_id, created_at);
