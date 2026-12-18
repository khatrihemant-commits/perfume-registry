-- First-party checkout item capture.
--
-- The orders service can persist a Stripe order without its line items (the
-- payment-intent webhook only knows the amount). This table keeps the cart the
-- buyer actually submitted so the admin dashboard can still show and fulfil the
-- order. It stores line items and totals only: no name, email or address.
--
-- Rows are written by POST /api/checkout-items and read by the authenticated
-- GET /admin/api/checkout-items. Apply to CONTACTS_DB (the storefront database).

CREATE TABLE IF NOT EXISTS checkout_item_captures (
  order_id TEXT PRIMARY KEY,
  items_json TEXT NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  shipping_cents INTEGER NOT NULL,
  discount_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS checkout_item_captures_created_at
  ON checkout_item_captures (created_at);

-- Optional housekeeping (run manually or from a cron when you decide a
-- retention window): DELETE FROM checkout_item_captures WHERE created_at < ?;
