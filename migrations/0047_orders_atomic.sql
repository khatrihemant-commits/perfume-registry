-- Apply only to a dedicated orders D1 database, never the storefront contacts DB.
CREATE TABLE IF NOT EXISTS atomic_payment_orders (
  order_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL CHECK(provider IN ('stripe','paypal')),
  provider_order_id TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK(amount_cents > 0),
  currency TEXT NOT NULL CHECK(currency = 'usd'),
  order_json TEXT NOT NULL CHECK(json_valid(order_json)),
  version INTEGER NOT NULL DEFAULT 1 CHECK(version > 0),
  UNIQUE(provider, provider_order_id)
);
-- Historical imports stay separate and never confer verified payment status.
CREATE TABLE IF NOT EXISTS legacy_order_archive (
  order_id TEXT PRIMARY KEY,
  order_json TEXT NOT NULL CHECK(json_valid(order_json)),
  source TEXT NOT NULL DEFAULT 'kv-import'
);
-- Durable notification intent - no email is sent by this migration.
CREATE TABLE IF NOT EXISTS atomic_order_notifications (
  order_id TEXT NOT NULL REFERENCES atomic_payment_orders(order_id),
  kind TEXT NOT NULL CHECK(kind IN ('confirmation')),
  state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sending','sent','uncertain')),
  lease TEXT,
  provider_id TEXT,
  PRIMARY KEY(order_id,kind)
);
