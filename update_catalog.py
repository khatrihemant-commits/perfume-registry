#!/usr/bin/env python3
"""
Pulls the latest FragranceX dropship feed via FTP and rebuilds products.json,
sitemap.xml, and feed.xml with pricing = (wholesale cost) * (1 + margin), rounded to .99.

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
from datetime import datetime, timezone
from ftplib import FTP
import pandas as pd
from scripts.supplier_inventory import availability_from_supplier
from scripts.product_url_history import SlugAllocator, merge_history

# ==== Pricing rules ====
MARGIN = 0.40          # 40% markup over wholesale cost
FEED_FILENAME = "outgoingfeed_new.csv"  # the file we pull from the FTP root

def safe_str(val):
    """Safely converts Pandas values to clean strings without 'nan' artifacts."""
    if val is None or pd.isna(val):
        return ""
    s = str(val).strip()
    return "" if s.lower() == "nan" else s

def price_from_cost(cost):
    raw = cost * (1 + MARGIN)
    return math.ceil(raw) - 0.01  # psychological rounding to a .99 ending

def short_desc(d, n=220):
    d_clean = safe_str(d)
    if not d_clean:
        return ""
    d_clean = re.sub(r"\s+", " ", d_clean).strip()
    return d_clean if len(d_clean) <= n else d_clean[: n].rsplit(" ", 1)[0] + "…"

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
    text = text.replace(".", "-")  # 3.4 -> 3-4 (preserve as separator)
    text = re.sub(r"[^a-z0-9]+", "-", text)
    text = re.sub(r"-+", "-", text)
    return text.strip("-")

def clean_and_format_title(raw_name, brand, type_str, size_str):
    """
    Cleans up duplicate brand names and intelligently appends Concentration (EDP/EDT) 
    and Size (e.g. 3.4 oz) without duplication.
    """
    text = safe_str(raw_name)
    brand_clean = safe_str(brand)
    type_clean = safe_str(type_str)
    size_clean = safe_str(size_str)
    
    if not text:
        text = ""
    
    text = re.sub(r"\s+", " ", text).strip()
    
    if brand_clean:
        # 1. Remove trailing "by <Brand>"
        pattern_by = re.compile(rf"\s+by\s+{re.escape(brand_clean)}$", re.IGNORECASE)
        text = pattern_by.sub("", text)
        
        # 2. Fix duplicated brand prefixes (e.g. "Versace Versace" -> "Versace")
        dup_brand_pattern = re.compile(rf"({re.escape(brand_clean)}\s+)+", re.IGNORECASE)
        text = dup_brand_pattern.sub(f"{brand_clean} ", text).strip()
        
        # 3. Ensure title starts with brand name
        if not text.lower().startswith(brand_clean.lower()):
            text = f"{brand_clean} {text}"
            
    # Remove lingering "by ..." trailing fragments
    text = re.sub(r"\s+by\s+[A-Za-z0-9\s]+$", "", text, flags=re.IGNORECASE)

    # 4. Add Concentration (EDP/EDT/Cologne) if not already present
    if type_clean:
        if type_clean.lower() not in text.lower():
            concentration_keywords = ["eau de parfum", "eau de toilette", "edp", "edt", "cologne", "parfum", "extrait", "gift set"]
            if not any(kw in text.lower() for kw in concentration_keywords):
                text = f"{text} {type_clean}"

    # 5. Add Size ONLY if not already in text or in type string
    if size_clean and size_clean != "--":
        size_lower = size_clean.lower()
        if size_lower not in text.lower() and size_lower not in type_clean.lower():
            text = f"{text} {size_clean}"
    
    return re.sub(r"\s+", " ", text).strip()

CATEGORY_PATH = {"mens": "mens-cologne", "womens": "womens-perfume", "unisex": "unisex-fragrances", "gift-sets": "gift-sets"}
SITE_URL = "https://www.perfumeregistry.com"

# ==== Sitemap Generator ====
def write_sitemap(records):
    urls = ["/", "/shop", "/about-us", "/faq", "/shipping-and-returns", "/track-order"]
    urls += [f"/shop/{p}" for p in CATEGORY_PATH.values()]
    urls += [f"/products/{r['slug']}" for r in records]
    with open("sitemap.xml", "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for u in urls:
            priority = "1.0" if u == "/" else ("0.5" if u.startswith("/products/") else "0.7")
            f.write(f'  <url><loc>{SITE_URL}{u}</loc><changefreq>weekly</changefreq><priority>{priority}</priority></url>\n')
        f.write("</urlset>\n")
    print(f"Wrote sitemap.xml with {len(urls)} URLs.")

# ==== FTP Download ====
def download_feed():
    host = os.environ["FTP_HOST"]
    user = os.environ["FTP_USER"]
    password = os.environ["FTP_PASS"]
    
    target_file = FEED_FILENAME
    buf = io.BytesIO()

    print(f"Connecting to {host}...")
    with FTP(host, timeout=60) as ftp:
        ftp.login(user=user, passwd=password)
        ftp.set_pasv(True)
        
        current_dir = ftp.pwd()
        print(f"Logged in. Current directory is: {current_dir}")
        
        if current_dir != "/frgxdatafeed":
            try:
                ftp.cwd("frgxdatafeed")
                print("Successfully changed directory to /frgxdatafeed")
            except Exception as e:
                print(f"Note: Could not change directory: {e}")

        print("Files found in directory:")
        files = ftp.nlst()
        for f in files:
            print(f" - {f}")

        print(f"Attempting to download: {target_file}")
        try:
            ftp.retrbinary(f"RETR {target_file}", buf.write)
            print("Download successful!")
        except Exception as e:
            print(f"Download failed: {e}. Trying fallback with full path...")
            ftp.retrbinary(f"RETR /frgxdatafeed/{target_file}", buf.write)

    buf.seek(0)
    return buf

# ==== Google Merchant Center feed (feed.xml) ====
def write_merchant_feed(records):
    from xml.sax.saxutils import escape as xesc
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
             '  <channel>',
             '    <title>PerfumeRegistry.com — Designer Fragrance Outlet</title>',
             f'    <link>{SITE_URL}</link>',
             '    <description>100% Authentic Designer Fragrances at Outlet Prices</description>']
    for p in records:
        title = p["title"]
        desc = p["desc"] or title
        lines.append('    <item>')
        lines.append(f'      <g:id>{xesc(p["id"])}</g:id>')
        lines.append(f'      <g:title>{xesc(title)}</g:title>')
        lines.append(f'      <g:description>{xesc(desc)}</g:description>')
        lines.append(f'      <g:link>{SITE_URL}/products/{xesc(p["slug"])}</g:link>')
        lines.append(f'      <g:image_link>{xesc(p["image"])}</g:image_link>')
        lines.append(f'      <g:price>{float(format(p["price"] * (1.5 if p["price"] < 30 else 1.35), ".2f")):.2f} USD</g:price>')
        lines.append('      <g:availability>in_stock</g:availability>')
        lines.append(f'      <g:brand>{xesc(p["brand"])}</g:brand>')
        lines.append('      <g:condition>new</g:condition>')
        lines.append('      <g:identifier_exists>false</g:identifier_exists>')
        lines.append('    </item>')
    lines.append('  </channel>')
    lines.append('</rss>')
    with open("feed.xml", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"Wrote feed.xml with {len(records)} items.")

# ==== Catalog Builder ====
def build_catalog(csv_buffer, previous_records=None, url_history=None):
    if previous_records is None:
        with open("products.json", encoding="utf-8") as f:
            previous_records = json.load(f)
    if url_history is None:
        with open("scripts/data/product-url-history.json", encoding="utf-8") as f:
            url_history = json.load(f)
    allocator = SlugAllocator(previous_records, url_history)
    df = pd.read_csv(csv_buffer, dtype=str)
    stock_column = os.environ.get("SUPPLIER_STOCK_COLUMN", "").strip()
    stock_format = os.environ.get("SUPPLIER_STOCK_FORMAT", "").strip()
    if stock_column:
        if stock_column not in df.columns:
            raise ValueError("Configured supplier stock column is missing")
        availability_from_supplier("", stock_format)  # fail before writing any catalog

    df["Wholesale_USD"] = pd.to_numeric(df["Wholesale_USD"], errors="coerce")
    df = df[df["Wholesale_USD"] > 0].copy()

    records = []
    for _, r in df.iterrows():
        cost = r["Wholesale_USD"]
        brand = safe_str(r["BRAND"])
        raw_name = safe_str(r["NAME"])
        type_str = safe_str(r["TYPE"])
        size_str = safe_str(r["Size"])

        # Formats: Brand + Name + Concentration + Size (without any duplication)
        formatted_name = clean_and_format_title(raw_name, brand, type_str, size_str)
        
        base_slug = slugify(formatted_name)
        slug = allocator.allocate(safe_str(r["ITEM"]), base_slug)
        
        stock = ({"availability": availability_from_supplier(safe_str(r[stock_column]), stock_format)}
                 if stock_column else {})
        records.append({
            "id": safe_str(r["ITEM"]),
            "catalog_status": "active_feed",
            "offer_valid_from": datetime.now(timezone.utc).date().isoformat(),
            "orderable": stock.get("availability") != "out_of_stock",
            "slug": slug,
            "name": formatted_name,
            "title": formatted_name,
            "product_name": formatted_name,   # Alias for view.js
            "productName": formatted_name,    # Alias for view.js
            "displayName": formatted_name,    # Alias for view.js
            "fullName": formatted_name,       # Alias for view.js
            "brand": brand,
            "type": type_str,
            "size": size_str,
            "gender": safe_str(r["GENDER"]).title(),
            "category": bucket_category(safe_str(r["GENDER"]), type_str),
            "desc": short_desc(r["DESCRIPTION"]),
            "image": safe_str(r["IMAGE"]),
            "price": round(price_from_cost(cost), 2),
            "cost": round(cost, 2),
            "src": safe_str(r["URL"]),
            **stock,
        })
    return records

# ==== Main Execution ====
def main():
    try:
        print(f"Connecting to FTP and downloading {FEED_FILENAME}...")
        buf = download_feed()
        print("Download complete. Building catalog...")
        with open("products.json", encoding="utf-8") as f:
            previous_records = json.load(f)
        with open("scripts/data/product-url-history.json", encoding="utf-8") as f:
            url_history = json.load(f)
        records = build_catalog(buf, previous_records, url_history)
        if not records:
            raise ValueError("Refusing to replace catalog with an empty supplier snapshot")
        url_history = merge_history(merge_history(url_history, previous_records), records)
        with open("scripts/data/product-url-history.json", "w", encoding="utf-8") as f:
            json.dump(url_history, f, separators=(",", ":"))
        with open("products.json", "w", encoding="utf-8") as f:
            json.dump(records, f, separators=(",", ":"))
        
        write_sitemap(records)
        write_merchant_feed(records)
        
        print(f"SUCCESS: Wrote products.json with {len(records)} products, sitemap.xml, and feed.xml.")
        print("HTML files were protected and left untouched.")
    except Exception as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
