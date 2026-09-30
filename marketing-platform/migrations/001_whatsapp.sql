-- Only needed if you ALREADY applied the original schema.sql. New installs: just use schema.sql.
-- npx wrangler d1 execute marketing-db --remote --file=migrations/001_whatsapp.sql

-- ---------------- WhatsApp (Meta Cloud API) ----------------
CREATE TABLE IF NOT EXISTS wa_contacts (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  phone           TEXT NOT NULL UNIQUE,            -- digits only, with country code (E.164 without +)
  name            TEXT NOT NULL DEFAULT '',
  tags            TEXT NOT NULL DEFAULT '',
  status          TEXT NOT NULL DEFAULT 'inbound_only' CHECK (status IN ('opted_in','opted_out','inbound_only')),
  consent_source  TEXT NOT NULL DEFAULT '',
  last_inbound_at TEXT,                            -- start of the 24h customer-service window
  created_at      TEXT NOT NULL,
  opted_out_at    TEXT
);
CREATE TABLE IF NOT EXISTS wa_campaigns (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  template_name TEXT NOT NULL,
  language      TEXT NOT NULL,
  params        TEXT NOT NULL DEFAULT '[]',        -- JSON array; supports {{first_name}} {{name}}
  tag_filter    TEXT NOT NULL DEFAULT '',
  status        TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','sending','sent','failed')),
  cursor        INTEGER NOT NULL DEFAULT 0,
  total         INTEGER NOT NULL DEFAULT 0,
  sent_count    INTEGER NOT NULL DEFAULT 0,
  failed_count  INTEGER NOT NULL DEFAULT 0,
  last_error    TEXT,
  created_by    TEXT NOT NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS wa_messages (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  contact_id    INTEGER NOT NULL,
  direction     TEXT NOT NULL CHECK (direction IN ('in','out')),
  type          TEXT NOT NULL DEFAULT 'text',
  body          TEXT NOT NULL DEFAULT '',
  wa_message_id TEXT,
  status        TEXT NOT NULL DEFAULT 'received',  -- received | sent | delivered | read | failed
  error         TEXT,
  campaign_id   INTEGER,
  created_at    TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_wa_msg_id ON wa_messages(wa_message_id) WHERE wa_message_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_wa_msg_contact ON wa_messages(contact_id, id);

-- SQLite cannot alter a CHECK constraint, so rebuild scheduled_items (data is preserved).
ALTER TABLE scheduled_items RENAME TO scheduled_items_old;
DROP INDEX IF EXISTS idx_sched_due;
CREATE TABLE scheduled_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  kind        TEXT NOT NULL CHECK (kind IN ('social','email_campaign','wa_campaign')),
  title       TEXT NOT NULL DEFAULT '',
  payload     TEXT NOT NULL,
  run_at      TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','done','failed','paused')),
  priority    INTEGER NOT NULL DEFAULT 0,
  attempts    INTEGER NOT NULL DEFAULT 0,
  last_error  TEXT,
  result      TEXT,
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
INSERT INTO scheduled_items SELECT id,kind,title,payload,run_at,status,priority,attempts,last_error,result,created_by,created_at,updated_at FROM scheduled_items_old;
DROP TABLE scheduled_items_old;
CREATE INDEX IF NOT EXISTS idx_sched_due ON scheduled_items(status, run_at);
