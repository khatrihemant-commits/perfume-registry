#!/usr/bin/env python3
"""Ethical backlink opportunity researcher for PerfumeRegistry.

Finds relevant outreach prospects and prepares human-review drafts. It NEVER
auto-posts links, submits comments/forms, buys links, or emails people.
"""
from __future__ import annotations
import base64, csv, json, os, re, sys, time
from datetime import date, timedelta
from pathlib import Path
from urllib.parse import urlparse
import requests
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "reports"
OUT.mkdir(exist_ok=True)
SITE = "https://www.perfumeregistry.com"
HEADERS = {"User-Agent": "PerfumeRegistry-LinkResearch/1.0 (contact: site owner; research only)"}
SESSION = requests.Session()
SESSION.headers.update(HEADERS)

def write_csv(path, rows, fields):
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)

def gsc_rows():
    raw = os.getenv("GSC_SERVICE_ACCOUNT_JSON", "").strip()
    if not raw:
        print("GSC_SERVICE_ACCOUNT_JSON missing; GSC page-priority report skipped.")
        return []
    try:
        from google.oauth2 import service_account
        from googleapiclient.discovery import build
        info = json.loads(raw)
        creds = service_account.Credentials.from_service_account_info(
            info, scopes=["https://www.googleapis.com/auth/webmasters.readonly"])
        service = build("searchconsole", "v1", credentials=creds, cache_discovery=False)
        end = date.today() - timedelta(days=3)
        start = end - timedelta(days=27)
        site_url = os.getenv("GSC_SITE_URL", "sc-domain:perfumeregistry.com")
        rows, start_row = [], 0
        while start_row < 25000:
            resp = service.searchanalytics().query(siteUrl=site_url, body={
                "startDate": start.isoformat(), "endDate": end.isoformat(),
                "dimensions": ["page"], "rowLimit": 25000, "startRow": start_row
            }).execute()
            batch = resp.get("rows", [])
            rows.extend(batch)
            if len(batch) < 25000: break
            start_row += len(batch)
        normalized = []
        for r in rows:
            keys = r.get("keys", [])
            url = keys[0] if keys else ""
            if "perfumeregistry.com" not in urlparse(url).netloc:
                continue
            pos = float(r.get("position", 100))
            normalized.append({"page":url, "clicks":int(r.get("clicks",0)),
                "impressions":int(r.get("impressions",0)), "ctr":round(float(r.get("ctr",0)),5),
                "position":round(pos,2), "priority_reason":"position 5-20" if 5 <= pos <= 20 else "other"})
        normalized.sort(key=lambda x: (0 if 5 <= x["position"] <= 20 else 1,
                                       -x["impressions"], -x["clicks"]))
        top50 = normalized[:50]
        write_csv(OUT / "gsc_top_pages.csv", top50,
                  ["page","clicks","impressions","ctr","position","priority_reason"])
        return top50
    except Exception as e:
        print(f"GSC fetch failed (check property access/secret): {e}", file=sys.stderr)
        return []

def sitemap_urls():
    urls = []
    for sitemap in (SITE + "/sitemap.xml", SITE + "/sitemap_index.xml"):
        try:
            res = SESSION.get(sitemap, timeout=20)
            if not res.ok: continue
            root = ET.fromstring(res.text)
            locs = [e.text for e in root.iter() if e.tag.endswith("loc") and e.text]
            if locs and any("sitemap" in u.lower() for u in locs[:20]):
                for child in locs[:30]:
                    try:
                        rr = SESSION.get(child, timeout=20)
                        if rr.ok:
                            rt = ET.fromstring(rr.text)
                            urls.extend(e.text for e in rt.iter() if e.tag.endswith("loc") and e.text)
                    except Exception: pass
            else: urls.extend(locs)
            if urls: break
        except Exception as e: print(f"Sitemap read failed for {sitemap}: {e}")
    return list(dict.fromkeys(u for u in urls if "perfumeregistry.com" in urlparse(u).netloc))

def cse_search(query):
    key, cx = os.getenv("GOOGLE_CSE_API_KEY"), os.getenv("GOOGLE_CSE_ID")
    if not key or not cx: return []
    try:
        r = SESSION.get("https://www.googleapis.com/customsearch/v1",
            params={"key":key,"cx":cx,"q":query,"num":10},timeout=25)
        r.raise_for_status()
        return r.json().get("items", [])
    except Exception as e:
        print(f"Custom Search failed for {query!r}: {e}", file=sys.stderr)
        return []

def moz_metrics(url):
    access_id, secret = os.getenv("MOZ_ACCESS_ID"), os.getenv("MOZ_SECRET_KEY")
    if not access_id or not secret: return None
    token = base64.b64encode(f"{access_id}:{secret}".encode()).decode()
    try:
        r = SESSION.post("https://lsapi.seomoz.com/v2/url_metrics",
            headers={"Authorization":"Basic " + token, "Content-Type":"application/json"},
            json=[{"url":url}],timeout=25)
        r.raise_for_status()
        data = r.json()
        if isinstance(data, list) and data: return data[0]
    except Exception as e: print(f"Moz metrics failed for {url}: {e}", file=sys.stderr)
    return None

def discover_public_email(domain, seed_url):
    """Find a publicly listed contact email; never guess address patterns."""
    candidates = [seed_url, "https://" + domain, "https://" + domain + "/contact"]
    email_re = re.compile(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}", re.I)
    for url in dict.fromkeys(candidates):
        try:
            response = SESSION.get(url, timeout=6, allow_redirects=True)
            if not response.ok:
                continue
            body = response.text[:500000]
            found = []
            found.extend(email_re.findall(body))
            for raw in found:
                email = raw.strip().replace("%40", "@").lower()
                if not email_re.fullmatch(email):
                    continue
                if any(x in email for x in ("example.com", "sentry.io", "wixpress.com", "cloudflare.com")):
                    continue
                if any(x in email.split("@",1)[0] for x in ("noreply", "no-reply", "donotreply", "do-not-reply")):
                    continue
                return {"contact_email": email, "contact_source_url": response.url}
        except Exception:
            continue
    return {"contact_email": "", "contact_source_url": ""}

def main():
    pages = gsc_rows()
    if not pages:
        # Sitemap fallback: keep the process useful, but never pretend these are GSC winners.
        pages = [{"page":u,"clicks":"","impressions":"","ctr":"","position":"",
                  "priority_reason":"sitemap fallback; GSC unavailable"} for u in sitemap_urls()[:50]]
    queries = [
        '"perfume" "write for us" beauty fragrance',
        '"fragrance" "guest post" OR "contribute"',
        '"perfume review" "submit" beauty blog',
        '"beauty" "product review" fragrance blogger',
        '"fragrance" resource page perfume education',
        '"perfume" retailer directory beauty directory',
        '"sustainable beauty" "contribute" fragrance',
        '"perfume collection" expert interview fragrance'
    ]
    prospects = {}
    for q in queries:
        for item in cse_search(q):
            link = item.get("link","")
            host = urlparse(link).netloc.lower().removeprefix("www.")
            if not host or "perfumeregistry.com" in host or any(x in host for x in
                ["youtube.com","facebook.com","instagram.com","pinterest.com","tiktok.com"]):
                continue
            entry = prospects.setdefault(host, {"domain":host,"prospect_url":link,
                "title":item.get("title",""),"snippet":item.get("snippet",""),
                "discovered_by":q,"domain_authority":"","spam_score":"","relevance":"review"})
            if q not in entry["discovered_by"]: entry["discovered_by"] += " | " + q
        time.sleep(0.2)
    reviewed = []
    contact_lookups = 0
    for i, p in enumerate(prospects.values()):
        metrics = moz_metrics("https://" + p["domain"])
        if metrics:
            p["domain_authority"] = metrics.get("domain_authority","")
            p["spam_score"] = metrics.get("spam_score","")
            p["page_authority"] = metrics.get("page_authority","")
            p["da_50_plus"] = str(float(p["domain_authority"] or 0) >= 50).lower()
        else:
            p["da_50_plus"] = "unverified"
        if p["da_50_plus"] == "true" and contact_lookups < 25:
            p.update(discover_public_email(p["domain"], p["prospect_url"]))
            contact_lookups += 1
        else:
            p.update({"contact_email": "", "contact_source_url": ""})
        # Prioritize verified DA 50+ only; all others remain clearly unverified/low priority.
        reviewed.append(p)
        if i and i % 10 == 0: time.sleep(1)
    reviewed.sort(key=lambda p: (p["da_50_plus"] != "true", p["domain"]))
    write_csv(OUT / "backlink_prospects.csv", reviewed,
        ["domain","prospect_url","title","snippet","domain_authority","page_authority",
         "spam_score","da_50_plus","relevance","discovered_by","contact_email","contact_source_url"])
    drafts = []
    targets = [p["page"] for p in pages[:50]]
    for p in reviewed:
        if p["da_50_plus"] != "true": continue
        target = targets[len(drafts) % len(targets)] if targets else SITE
        drafts.append({"prospect_domain":p["domain"],"prospect_url":p["prospect_url"],
            "contact_email":p.get("contact_email",""),"contact_source_url":p.get("contact_source_url",""),
            "verified_DA":p["domain_authority"],"suggested_target_page":target,
            "outreach_subject":"Fragrance resource that may fit your readers",
            "outreach_draft":("Hello,\n\nI came across " + p.get("title", p["domain"]) +
              " while researching fragrance resources. PerfumeRegistry publishes perfume shopping information and fragrance guides, including " +
              target + ". If this resource is genuinely useful for an existing article or resource page on your site, would you consider reviewing it for possible inclusion?\n\n"
              "If this is not relevant, reply and I will not follow up.\n\n"
              "Best,\nPerfumeRegistry")})
    write_csv(OUT / "outreach_drafts.csv", drafts,
        ["prospect_domain","prospect_url","contact_email","contact_source_url","verified_DA","suggested_target_page","outreach_subject","outreach_draft"])
    summary = {
        "run_date":date.today().isoformat(),"site":SITE,
        "gsc_connected":bool(os.getenv("GSC_SERVICE_ACCOUNT_JSON")),
        "gsc_pages_reviewed":len(pages),
        "pages_in_positions_5_20":sum(1 for p in pages if isinstance(p.get("position"),(float,int)) and 5 <= p["position"] <= 20),
        "prospects_found":len(reviewed),
        "da_50_plus_verified":sum(1 for p in reviewed if p["da_50_plus"]=="true"),
        "da_unverified":sum(1 for p in reviewed if p["da_50_plus"]=="unverified"),
        "outreach_drafts_created":len(drafts),
        "note":"Research and drafts only. No links are automatically published or outreach sent."
    }
    (OUT / "backlink_agent_summary.json").write_text(json.dumps(summary,indent=2),encoding="utf-8")
    print(json.dumps(summary,indent=2))

if __name__ == "__main__": main()
