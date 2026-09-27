#!/usr/bin/env python3
"""
Pulls the latest FragranceX dropship feed via FTP and rebuilds products.json
with pricing = (wholesale cost + shipping) * (1 + margin), rounded to .99.

Credentials are read from environment variables (set as GitHub Actions secrets):
  FTP_HOST, FTP_USER, FTP_PASS

Run daily via the accompanying GitHub Actions workflow.
"""

import os
import io
import re
import json
import math
import sys
from ftplib import FTP
import pandas as pd

# ==== Pricing rules — adjust freely ====
# Shipping is now computed at the cart level on the site itself (free over $50, else a flat
# fee) — NOT baked into each item's price. Keep MARGIN in sync with what the site expects.
MARGIN = 0.40          # 40% markup over wholesale cost
FEED_FILENAME = "outgoingfeed_new.csv"  # the file we pull from the FTP root

def price_from_cost(cost):
    raw = cost * (1 + MARGIN)
    return math.ceil(raw) - 0.01  # psychological rounding to a .99 ending

def short_desc(d, n=220):
    if not isinstance(d, str):
        return ""
    d = re.sub(r"\s+", " ", d).strip()
    return d if len(d) <= n else d[: n].rsplit(" ", 1)[0] + "…"

def bucket_category(gender, type_):
    t = (type_ or "").lower()
    if "gift set" in t:
        return "gift-sets"
    if "unisex" in t:
        return "unisex"
    return "womens" if (gender or "").strip().lower() == "women" else "mens"

def slugify(text):
    text = text.lower()
    text = text.replace("'", "").replace(",", "")
    text = text.replace(".", "-")  # 3.4 -> 3-4 (preserve as separator, don't merge digits)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    text = re.sub(r"-+", "-", text)
    return text.strip("-")

CATEGORY_PATH = {"mens": "mens-cologne", "womens": "womens-perfume", "unisex": "unisex-fragrances", "gift-sets": "gift-sets"}
SITE_URL = "https://www.rangoutlet.com"

def write_sitemap(records):
    from datetime import date
    today = date.today().isoformat()
    urls = ["/", "/shop", "/about-us", "/faq", "/shipping-and-returns", "/track-order"]
    urls += [f"/shop/{p}" for p in CATEGORY_PATH.values()]
    urls += [f"/products/{r['slug']}" for r in records]
    with open("sitemap.xml", "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for u in urls:
            priority = "1.0" if u == "/" else ("0.5" if u.startswith("/products/") else "0.7")
            f.write(f'  <url><loc>{SITE_URL}{u}</loc><lastmod>{today}</lastmod><changefreq>weekly</changefreq><priority>{priority}</priority></url>\n')
        f.write("</urlset>\n")
    with open("robots.txt", "w") as f:
        f.write(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n")

def download_feed():
    host = os.environ["FTP_HOST"]
    user = os.environ["FTP_USER"]
    password = os.environ["FTP_PASS"]

    buf = io.BytesIO()
    with FTP(host, timeout=60) as ftp:
        ftp.login(user=user, passwd=password)
        ftp.retrbinary(f"RETR {FEED_FILENAME}", buf.write)
    buf.seek(0)
    return buf

def build_catalog(csv_buffer):
    df = pd.read_csv(csv_buffer, dtype=str)
    df["Wholesale_USD"] = pd.to_numeric(df["Wholesale_USD"], errors="coerce")
    df = df[df["Wholesale_USD"] > 0].copy()

    records = []
    seen_slugs = set()
    for _, r in df.iterrows():
        cost = r["Wholesale_USD"]
        brand = r["BRAND"] or ""
        name = r["NAME"] or ""
        size = r["Size"] if isinstance(r["Size"], str) else ""
        base_slug = slugify(f"{brand} {name} {size}")
        slug = base_slug
        n = 2
        while slug in seen_slugs:
            slug = f"{base_slug}-{n}"
            n += 1
        seen_slugs.add(slug)
        records.append({
            "id": r["ITEM"],
            "slug": slug,
            "name": name,
            "brand": brand,
            "type": r["TYPE"],
            "size": size,
            "gender": (r["GENDER"] or "").strip().title(),
            "category": bucket_category(r["GENDER"], r["TYPE"]),
            "desc": short_desc(r["DESCRIPTION"]),
            "image": r["IMAGE"],
            "price": round(price_from_cost(cost), 2),
            "cost": round(cost, 2),
            "src": r["URL"],
        })
    return records

def main():
    try:
        print(f"Connecting to FTP and downloading {FEED_FILENAME}...")
        buf = download_feed()
        print("Download complete. Building catalog...")
        records = build_catalog(buf)
        with open("products.json", "w") as f:
            json.dump(records, f, separators=(",", ":"))
        write_sitemap(records)
        print(f"Wrote products.json with {len(records)} products, plus sitemap.xml and robots.txt.")
    except Exception as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
