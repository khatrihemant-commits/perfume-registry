-- Marketing Platform D1 schema. Apply with:
--   wrangler d1 execute marketing-db --remote --file=schema.sql
-- All timestamps are ISO-8601 UTC strings.

CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  username    TEXT NOT NULL UNIQUE COLLATE NOCASE,
  pass_hash   TEXT NOT NULL,                       -- pbkdf2$iterations$salt$hash
  role        TEXT NOT NULL CHECK (role IN ('admin','manager','viewer')),
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contacts (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  email           TEXT NOT NULL UNIQUE COLLATE NOCASE,
  first_name      TEXT NOT NULL DEFAULT '',
  last_name       TEXT NOT NULL DEFAULT '',
  tags            TEXT NOT NULL DEFAULT '',        -- comma separated, lowercase
  status          TEXT NOT NULL DEFAULT 'subscribed'
                  CHECK (status IN ('subscribed','unsubscribed','bounced')),
  consent_source  TEXT NOT NULL DEFAULT '',        -- where/how consent was obtained
  created_at      TEXT NOT NULL,
  unsubscribed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);

CREATE TABLE IF NOT EXISTS campaigns (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  subject      TEXT NOT NULL,
  html         TEXT NOT NULL,
  text_body    TEXT NOT NULL DEFAULT '',
  tag_filter   TEXT NOT NULL DEFAULT '',           -- empty = all subscribed contacts
  status       TEXT NOT NULL DEFAULT 'draft'
               CHECK (status IN ('draft','scheduled','sending','sent','failed')),
  cursor       INTEGER NOT NULL DEFAULT 0,         -- last contact id processed
  total        INTEGER NOT NULL DEFAULT 0,
  sent_count   INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  last_error   TEXT,
  created_by   TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  contact_id  INTEGER NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('open','click')),
  url         TEXT,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_campaign ON email_events(campaign_id, type);
CREATE INDEX IF NOT EXISTS idx_events_created ON email_events(created_at);

CREATE TABLE IF NOT EXISTS scheduled_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  kind        TEXT NOT NULL CHECK (kind IN ('social','email_campaign','wa_campaign')),
  title       TEXT NOT NULL DEFAULT '',
  payload     TEXT NOT NULL,                       -- JSON
  run_at      TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending','running','done','failed','paused')),
  priority    INTEGER NOT NULL DEFAULT 0,
  attempts    INTEGER NOT NULL DEFAULT 0,
  last_error  TEXT,
  result      TEXT,                                -- JSON
  created_by  TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sched_due ON scheduled_items(status, run_at);

CREATE TABLE IF NOT EXISTS trends (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  source     TEXT NOT NULL,
  keyword    TEXT NOT NULL,
  score      REAL NOT NULL DEFAULT 0,
  meta       TEXT,
  fetched_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_trends_kw ON trends(keyword, fetched_at);

CREATE TABLE IF NOT EXISTS activity_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  username   TEXT NOT NULL,
  action     TEXT NOT NULL,
  detail     TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_log(created_at);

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
