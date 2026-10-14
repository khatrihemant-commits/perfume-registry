# 🔍 SEO Command Center — Free SEMrush Alternative

A complete SEO analysis tool deployed on **GitHub + Cloudflare** for **$0/month**.

## Features
- 📊 **Domain Dashboard** — DNS, subdomains, SSL certs, server info
- 🔗 **Backlink Finder** — Common Crawl index (3B+ pages) + HackerTarget
- 🔬 **On-Page SEO Audit** — Meta tags, headings, images, links, scoring
- ⚔️ **Competitor Intel** — Side-by-side domain comparison
- 📧 **Outreach CRM** — Track backlink prospects (Cloudflare KV database)
- 🎯 **rangoutlet.com** — Dedicated backlink building workflow

## Tech Stack (100% Free)
| Component | Service | Free Tier |
|-----------|---------|-----------|
| Frontend | Cloudflare Pages | Unlimited |
| Backend | Pages Functions | 100K req/day |
| Database | Cloudflare KV | 1GB, 100K reads/day |
| Backlinks | Common Crawl CDX | Unlimited |
| DNS | Google DNS | Unlimited |
| Subdomains | crt.sh | Unlimited |

## Setup (5 minutes)

### 1. Create Cloudflare KV Namespace
```bash
npx wrangler kv:namespace create SEO_KV