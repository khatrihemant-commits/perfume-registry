PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS subscribers (
 email TEXT PRIMARY KEY COLLATE NOCASE CHECK(email=lower(email)), name TEXT NOT NULL DEFAULT '',
 source TEXT NOT NULL CHECK(source IN ('order','newsletter','both')), locale TEXT NOT NULL DEFAULT 'en' CHECK(locale IN ('en','es')),
 order_count INTEGER NOT NULL DEFAULT 0, last_order_id TEXT, last_order_at TEXT,
 subscribed INTEGER NOT NULL DEFAULT 0 CHECK(subscribed IN (0,1)), unsubscribed_at TEXT,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS contact_orders (
 order_id TEXT PRIMARY KEY, customer_email TEXT NOT NULL REFERENCES subscribers(email), customer_name TEXT NOT NULL,
 locale TEXT NOT NULL, completed_at TEXT NOT NULL, product_slugs_json TEXT NOT NULL, imported_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS review_invites (
 order_id TEXT PRIMARY KEY REFERENCES contact_orders(order_id), customer_email TEXT NOT NULL, customer_name TEXT NOT NULL,
 product_slugs_json TEXT NOT NULL, token_hash TEXT NOT NULL, invite_sent_at TEXT, submitted_at TEXT
);
CREATE TABLE IF NOT EXISTS review_outbox (
 order_id TEXT NOT NULL REFERENCES contact_orders(order_id), kind TEXT NOT NULL CHECK(kind IN ('local','trustpilot')),
 state TEXT NOT NULL DEFAULT 'queued' CHECK(state IN ('queued','sending','sent','suppressed','uncertain')),
 lease TEXT, sent_at TEXT, provider_id TEXT, PRIMARY KEY(order_id,kind)
);
CREATE TABLE IF NOT EXISTS product_reviews (
 id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES contact_orders(order_id), product_slug TEXT NOT NULL,
 customer_email TEXT NOT NULL, display_name TEXT NOT NULL, locale TEXT NOT NULL CHECK(locale IN ('en','es')),
 rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), headline TEXT NOT NULL, comment TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 created_at TEXT NOT NULL, approved_at TEXT, moderated_at TEXT, UNIQUE(order_id,product_slug)
);
CREATE INDEX IF NOT EXISTS reviews_public ON product_reviews(product_slug,status,created_at);
CREATE INDEX IF NOT EXISTS contacts_filter ON subscribers(source,locale,subscribed,email);
CREATE TABLE IF NOT EXISTS review_send_budget (
 day TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0
);
-- Storefront CONTACTS_DB only. Repeat-safe, existing orders/consent never overwritten.
CREATE TABLE IF NOT EXISTS contact_order_totals (
 order_id TEXT PRIMARY KEY REFERENCES contact_orders(order_id),
 total_paid_cents INTEGER NOT NULL CHECK(total_paid_cents>=0 AND total_paid_cents<=100000000),
 currency TEXT NOT NULL CHECK(currency='USD')
);
CREATE TABLE IF NOT EXISTS contact_subscription_dates (
 email TEXT PRIMARY KEY REFERENCES subscribers(email), subscribed_at TEXT NOT NULL
);
