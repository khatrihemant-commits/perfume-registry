-- Storefront CONTACTS_DB only. Repeat-safe, existing orders/consent never overwritten.
CREATE TABLE IF NOT EXISTS contact_order_totals (
 order_id TEXT PRIMARY KEY REFERENCES contact_orders(order_id),
 total_paid_cents INTEGER NOT NULL CHECK(total_paid_cents>=0 AND total_paid_cents<=100000000),
 currency TEXT NOT NULL CHECK(currency='USD')
);
CREATE TABLE IF NOT EXISTS contact_subscription_dates (
 email TEXT PRIMARY KEY REFERENCES subscribers(email), subscribed_at TEXT NOT NULL
);
