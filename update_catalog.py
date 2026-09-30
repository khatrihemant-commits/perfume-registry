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
    # NOTE: robots.txt is no longer auto-generated here — you've customized it by hand,
    # and this script would otherwise silently overwrite that every night.

def download_feed():
    host = os.environ["FTP_HOST"]
    user = os.environ["FTP_USER"]
    password = os.environ["FTP_PASS"]
    
    # The file we want
    target_file = "outgoingfeed_new.csv"
    buf = io.BytesIO()

    print(f"Connecting to {host}...")
    with FTP(host, timeout=60) as ftp:
        ftp.login(user=user, passwd=password)
        ftp.set_pasv(True)
        
        # 1. Print current location to debug
        current_dir = ftp.pwd()
        print(f"Logged in. Current directory is: {current_dir}")
        
        # 2. Try to get into the folder, but don't crash if we are already there
        if current_dir != "/frgxdatafeed":
            try:
                ftp.cwd("frgxdatafeed")
                print("Successfully changed directory to /frgxdatafeed")
            except Exception as e:
                print(f"Note: Could not change directory (might already be there): {e}")

        # 3. List all files so we can see them in the GitHub log
        print("Files found in this directory:")
        files = ftp.nlst()
        for f in files:
            print(f" - {f}")

        # 4. Try to download
        print(f"Attempting to download: {target_file}")
        try:
            ftp.retrbinary(f"RETR {target_file}", buf.write)
            print("Download successful!")
        except Exception as e:
            print(f"Download failed: {e}")
            # If it fails, try downloading with the full path
            print("Trying fallback with full path...")
            ftp.retrbinary(f"RETR /frgxdatafeed/{target_file}", buf.write)

    buf.seek(0)
    return buf

# ==== Prerendered per-page HTML (fixes SPA meta-tag/OG bug) ====
# Every route gets its own tiny-diff static HTML file, generated from page-template.html,
# with a correct <title>/meta description/canonical/OG tags/JSON-LD baked in at build time.
# The body and script are identical to the main site — the client JS still fully renders
# and takes over once loaded. This is what non-JS crawlers and social-link previews see.

import html as html_module

def esc(s):
    return html_module.escape(str(s), quote=True)

def load_template():
    with open("page-template.html", "r", encoding="utf-8") as f:
        return f.read()

def render_page(template, title, description, canonical, og_image, jsonld):
    out = template
    out = out.replace("{{PAGE_TITLE}}", esc(title))
    out = out.replace("{{PAGE_DESCRIPTION}}", esc(description))
    out = out.replace("{{PAGE_CANONICAL}}", esc(canonical))
    out = out.replace("{{OG_IMAGE}}", esc(og_image or ""))
    out = out.replace("{{JSONLD_BLOCK}}", json.dumps(jsonld, separators=(",", ":")).replace("</", "<\\/"))
    return out

def product_jsonld(p):
    return [
        {
            "@context": "https://schema.org", "@type": "Product", "name": display_name(p),
            "brand": {"@type": "Brand", "name": p["brand"]},
            "description": p["desc"] or f"{p['name']} by {p['brand']}",
            "image": p["image"], "sku": p["id"],
            "offers": {
                "@type": "Offer", "price": f"{p['price']:.2f}", "priceCurrency": "USD",
                "availability": "https://schema.org/InStock",
                "seller": {"@type": "Organization", "name": "RangOutlet"},
                "url": f"{SITE_URL}/products/{p['slug']}"
            }
        },
        {
            "@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE_URL}/"},
                {"@type": "ListItem", "position": 2, "name": CATEGORY_LABELS.get(p["category"], "Shop"),
                 "item": f"{SITE_URL}/shop/{CATEGORY_PATH.get(p['category'], '')}"},
                {"@type": "ListItem", "position": 3, "name": p["name"], "item": f"{SITE_URL}/products/{p['slug']}"}
            ]
        }
    ]

def display_name(p):
    """Product names from the supplier usually already end in 'by <Brand>'. Avoid doubling the brand."""
    n = p["name"]
    return n if p["brand"].lower() in n.lower() else f"{p['brand']} {n}"

CATEGORY_LABELS = {"mens": "Men's", "womens": "Women's", "unisex": "Unisex", "gift-sets": "Gift Sets"}

def write_prerendered_pages(records):
    template = load_template()
    os.makedirs("products", exist_ok=True)
    os.makedirs("shop", exist_ok=True)

    # Homepage
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(render_page(template,
            "RangOutlet — Premium Fragrances. Outlet Prices.",
            "Authentic designer fragrances at outlet prices. Thousands of men's and women's colognes and perfumes, free shipping over $50.",
            f"{SITE_URL}/", "", {}))

    # Shop (all)
    with open("shop.html", "w", encoding="utf-8") as f:
        f.write(render_page(template, "Shop All Fragrances — RangOutlet",
            "Browse thousands of authentic designer fragrances at outlet prices. Free shipping over $50.",
            f"{SITE_URL}/shop", "", {}))

    # Category pages
    for cat, path in CATEGORY_PATH.items():
        label = CATEGORY_LABELS[cat]
        with open(f"shop/{path}.html", "w", encoding="utf-8") as f:
            f.write(render_page(template, f"{label} — Outlet Prices | RangOutlet",
                f"Shop {label.lower()} fragrances at outlet prices, up to 80% off retail. 100% authentic. Free shipping over $50.",
                f"{SITE_URL}/shop/{path}", "",
                {"@context": "https://schema.org", "@type": "CollectionPage", "name": f"{label} | RangOutlet",
                 "url": f"{SITE_URL}/shop/{path}"}))

    # Static pages
    static_pages = {
        "about-us": ("About — RangOutlet", "Learn about RangOutlet, our authenticity guarantee, and how we keep designer fragrance prices low."),
        "faq": ("FAQ — RangOutlet", "Answers to common questions about authenticity, shipping, returns, and payment at RangOutlet."),
        "privacy": ("Privacy Policy — RangOutlet", "How RangOutlet collects, uses, and protects your information."),
        "terms": ("Terms of Service — RangOutlet", "The terms that govern purchases made on RangOutlet."),
        "shipping-and-returns": ("Shipping & Returns — RangOutlet", "RangOutlet shipping timelines, free shipping threshold, and our 30-day return policy."),
        "track-order": ("Track Your Order — RangOutlet", "Check the status and tracking information for your RangOutlet order."),
        "wishlist": ("Your Wishlist — RangOutlet", "Fragrances you have saved for later."),
    }
    for path, (title, desc) in static_pages.items():
        with open(f"{path}.html", "w", encoding="utf-8") as f:
            f.write(render_page(template, title, desc, f"{SITE_URL}/{path}", "", {}))

    # Product pages — the big one
    for p in records:
        title = display_name(p) + (f" {p['size']}" if p['size'] else "") + f" — ${p['price']:.2f} | RangOutlet"
        description = f"Buy {display_name(p)}" + (f" {p['size']}" if p['size'] else "") + f" for ${p['price']:.2f}. Free shipping over $50. Shop now at RangOutlet."
        canonical = f"{SITE_URL}/products/{p['slug']}"
        with open(f"products/{p['slug']}.html", "w", encoding="utf-8") as f:
            f.write(render_page(template, title, description, canonical, p["image"], product_jsonld(p)))

    print(f"Generated {len(records)} product pages, {len(CATEGORY_PATH)} category pages, "
          f"{len(static_pages)} static pages, plus index.html and shop.html.")

# ==== Google Merchant Center feed (feed.xml) ====
def write_merchant_feed(records):
    from xml.sax.saxutils import escape as xesc
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
             '  <channel>',
             '    <title>RangOutlet.com — Designer Fragrance Outlet</title>',
             f'    <link>{SITE_URL}</link>',
             '    <description>100% Authentic Designer Fragrances at Outlet Prices</description>']
    for p in records:
        title = display_name(p) + (f" {p['size']}" if p["size"] else "")
        desc = p["desc"] or title  # use the real description, not a repeat of the title
        lines.append('    <item>')
        lines.append(f'      <g:id>{xesc(p["id"])}</g:id>')
        lines.append(f'      <g:title>{xesc(title)}</g:title>')
        lines.append(f'      <g:description>{xesc(desc)}</g:description>')
        lines.append(f'      <g:link>{SITE_URL}/products/{xesc(p["slug"])}</g:link>')  # matches the www canonical used site-wide
        lines.append(f'      <g:image_link>{xesc(p["image"])}</g:image_link>')
        lines.append(f'      <g:price>{p["price"]:.2f} USD</g:price>')
        lines.append('      <g:availability>in_stock</g:availability>')
        lines.append(f'      <g:brand>{xesc(p["brand"])}</g:brand>')
        lines.append('      <g:condition>new</g:condition>')
        lines.append('      <g:identifier_exists>false</g:identifier_exists>')  # no GTIN/MPN data from the supplier feed
        lines.append('    </item>')
    lines.append('  </channel>')
    lines.append('</rss>')
    with open("feed.xml", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"Wrote feed.xml with {len(records)} items.")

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
        write_prerendered_pages(records)
        write_merchant_feed(records)
        print(f"Wrote products.json with {len(records)} products, plus sitemap.xml, "
              f"{len(records)} prerendered product pages, and feed.xml.")
    except Exception as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
