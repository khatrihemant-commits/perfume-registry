-- External orders-api REVIEW_BRIDGE_DB ONLY. Repeat-safe additive schema.
CREATE TABLE IF NOT EXISTS review_bridge_events (
 event_key TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('order','newsletter','stripe')),
 payload TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','processing','sent')),
 attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL DEFAULT 0,
 lease TEXT, lease_until INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS review_bridge_due ON review_bridge_events(state,next_at,lease_until);
CREATE TABLE IF NOT EXISTS review_bridge_quota (
 scope TEXT PRIMARY KEY, day TEXT NOT NULL, month TEXT NOT NULL,
 day_attempts INTEGER NOT NULL DEFAULT 0, month_attempts INTEGER NOT NULL DEFAULT 0
);
