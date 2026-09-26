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
    for _, r in df.iterrows():
        cost = r["Wholesale_USD"]
        records.append({
            "id": r["ITEM"],
            "name": r["NAME"],
            "brand": r["BRAND"],
            "type": r["TYPE"],
            "size": r["Size"] if isinstance(r["Size"], str) else "",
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
        print(f"Wrote products.json with {len(records)} products.")
    except Exception as e:
        print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
