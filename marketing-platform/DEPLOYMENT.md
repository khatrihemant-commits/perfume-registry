# Deployment

The dashboard (static files) is served by your existing store deployment at `/marketing-platform/`.
The API is a **separate Worker** you deploy from this folder.

## 1. Create resources (once)
```bash
cd marketing-platform && npm install
npx wrangler login
npx wrangler kv namespace create KV          # paste id into wrangler.toml
npx wrangler d1 create marketing-db          # paste database_id into wrangler.toml
npm run db:init                              # applies schema.sql
```

## 2. Configure `wrangler.toml`
Set `ALLOWED_ORIGINS` (your site origin), `MAIL_FOOTER_ADDRESS` (real postal address; email sending is blocked until set), then deploy once to learn the Worker URL and put it in `PUBLIC_API_URL`:
```bash
npx wrangler deploy
```

## 3. Secrets (never commit these)
```bash
openssl rand -base64 48 | npx wrangler secret put JWT_SECRET
npx wrangler secret put SETUP_TOKEN            # any 16+ char string, used once
```
Then only what you use:

| Feature | Secrets |
|---|---|
| Email (SendGrid) | `SENDGRID_API_KEY` |
| Email (Mailgun) | `MAILGUN_API_KEY`, `MAILGUN_DOMAIN` (EU: var `MAILGUN_BASE_URL=https://api.eu.mailgun.net`) |
| AI drafts & product picks | `OPENAI_API_KEY` |
| Google Trends | `SERPAPI_KEY` |
| Telegram | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` |
| Discord | `DISCORD_WEBHOOK_URL` |
| Mastodon | `MASTODON_INSTANCE` (https URL), `MASTODON_TOKEN` |
| Bluesky | `BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD` |
| Facebook Page | `FB_PAGE_ID`, `FB_PAGE_TOKEN` (long-lived Page token) |
| Instagram (image posts) | `IG_USER_ID`, `FB_PAGE_TOKEN` |
| X | `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET` (your API tier must allow posting) |
| WhatsApp | `WA_TOKEN`, `WA_PHONE_NUMBER_ID`, `WA_BUSINESS_ACCOUNT_ID`, `WA_VERIFY_TOKEN` (any random string you choose), `WA_APP_SECRET` (Meta app secret) |
| LinkedIn | `LINKEDIN_TOKEN` (expires ~60 days), `LINKEDIN_AUTHOR_URN` |

## WhatsApp setup (Meta Cloud API)
1. developers.facebook.com -> create a **Business** app -> add the **WhatsApp** product; note the Phone Number ID and WhatsApp Business Account ID.
2. Create a **System User** in Business Settings, give it the app + WhatsApp account, generate a token with `whatsapp_business_messaging` and `whatsapp_business_management` (this is `WA_TOKEN`; a System User token does not expire in 24h like the test token).
3. Create and get **marketing templates approved** in WhatsApp Manager. Only approved templates with text-only body parameters can be sent by this tool.
4. Deploy, then in the app's WhatsApp -> Configuration set Callback URL `https://YOUR-WORKER/webhook/whatsapp`, verify token = `WA_VERIFY_TOKEN`, and subscribe to **messages**.
5. Add your own number as an opted-in contact and use **Send test** before any campaign.

Rules built in: campaigns reach only opted-in contacts; free-form replies only within 24h of the customer's last message; STOP/START keywords are handled automatically; imports never re-subscribe opted-out numbers. Meta bills per conversation and limits how many new people you can message per day based on your quality tier.

**Already applied the original schema?** Run `npx wrangler d1 execute marketing-db --remote --file=migrations/001_whatsapp.sql` once. New installs only need `schema.sql`.

## 4. Point the frontend at the API
Edit `js/config.js` -> `API_BASE`, commit, push. Open `https://YOUR-SITE/marketing-platform/`, click **First time? Create the admin account**, use your `SETUP_TOKEN`, then run `npx wrangler secret delete SETUP_TOKEN`.

## 5. CI
Add repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Pushes to `main` run tests and deploy the Worker.

## Security notes
- Add a Cloudflare WAF rate-limiting rule for `/api/*`; built-in limits cover only login, setup, AI and test-email.
- The Worker URL must be HTTPS. Auth is a Bearer token (no cookies), so CSRF does not apply.
- Sending email to people who have not opted in violates CAN-SPAM/GDPR; the importer requires you to confirm consent.

## Troubleshooting
- **"Cannot reach the API"**: wrong `API_BASE`, or your origin is missing from `ALLOWED_ORIGINS`.
- **Reddit returns 403**: Reddit sometimes blocks Cloudflare IPs; use Google Trending instead.
- **Emails not sending**: Settings page shows exactly which variable is missing.
