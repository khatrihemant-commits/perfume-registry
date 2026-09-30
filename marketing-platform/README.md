# Rang Outlet Marketing Hub

Self-hosted marketing dashboard: static frontend + one Cloudflare Worker API (D1 + KV + Cron). Secrets live only in Worker secrets.

**Built and tested:** login/roles (admin/manager/viewer), dashboard, trend research (Reddit, Google Trends via SerpAPI, AI picks), video creator (canvas + MediaRecorder), social publishing/scheduling (Telegram, Discord, Mastodon, Bluesky, Facebook Page, Instagram, X, LinkedIn), email (contacts, campaigns, signed unsubscribe + tracking, chunked sending via SendGrid/Mailgun), WhatsApp (opt-in contacts, approved-template campaigns, STOP/START handling, signed webhook, 24h-window inbox), scheduler (calendar, pause/resume/retry/recurring).

**Not built yet:** SMS, SEO tools, landing pages, chatbot, affiliate, reviews, A/B testing, influencer CRM, TikTok/YouTube/Pinterest/Reddit posting (need per-user OAuth and platform app review). Amazon/AliExpress scraping is intentionally excluded.

Run API tests: `npm test` (Node 22+). See DEPLOYMENT.md.
