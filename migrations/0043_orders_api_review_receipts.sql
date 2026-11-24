-- Apply ONLY to the external orders-api's dedicated free-tier bridge D1.
CREATE TABLE IF NOT EXISTS review_bridge_receipts (
 idempotency_key TEXT PRIMARY KEY,
 payload_hash TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('sending','sent','uncertain','suppressed')),
 provider_id TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
