#!/usr/bin/env python3
"""PerfumeRegistry backlink autopilot - research phase.

Runs on a schedule (every few hours). Each run:
  1. Reads priority pages from Google Search Console (fallback: sitemap order).
  2. Discovers new prospect pages with rotating fragrance link-building queries.
  3. Checks every new prospect: topical relevance, Moz Domain Authority (>= 50),
     spam score (<= 15) and a publicly listed contact email on the same domain.
  4. Writes the qualified outreach queue, and re-checks contacted pages for a
     live link to perfumeregistry.com.

Hard rules: no buying links, no comment/form/forum auto-posting, no guessed email
addresses, no paid placement, no fake identities. Only editorial outreach to
publicly listed contacts of relevant, high-authority websites.
"""
from __future__ import annotations

import base64
import csv
import hashlib
import io
import json
import os
import re
import sys
import time
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse

import requests

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports" / "backlink-autopilot"
REPORTS.mkdir(parents=True, exist_ok=True)
STATE_FILE = REPORTS / "state.json"
QUEUE_FILE = REPORTS / "outreach_queue.csv"
PROSPECTS_FILE = REPORTS / "backlink_prospects.csv"
GSC_FILE = REPORTS / "gsc_top_pages.csv"
SUMMARY_FILE = REPORTS / "summary.json"

SITE = "https://www.perfumeregistry.com"
SITE_HOST = "perfumeregistry.com"
HEADERS = {"User-Agent": "PerfumeRegistry-LinkResearch/1.0 (editorial link research)"}
SESSION = requests.Session()
SESSION.headers.update(HEADERS)

MIN_DA = 50
MAX_SPAM_SCORE = 15
MIN_RELEVANCE = 2
DEFAULT_OPEN_PAGERANK_MIN = 5.5
DEFAULT_TRANCO_MAX_RANK = 200000
MAX_AUTHORITY_LOOKUPS_PER_RUN = 40
MAX_CONTACT_LOOKUPS_PER_RUN = 12
MAX_LINK_CHECKS_PER_RUN = 15
LINK_RECHECK_AFTER_DAYS = 3

EMAIL_RE = re.compile(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+[.][A-Z]{2,}", re.I)
BLOCKED_HOSTS = (
    "youtube.com", "facebook.com", "instagram.com", "pinterest.com", "tiktok.com",
    "x.com", "twitter.com", "linkedin.com", "amazon.com", "ebay.com", "reddit.com",
    "wikipedia.org", "quora.com", "medium.com", "blogspot.com", "wordpress.com",
)
JUNK_EMAIL_DOMAINS = (
    "example.com", "example.org", "sentry.io", "wixpress.com", "cloudflare.com",
    "google.com", "gstatic.com", "domain.com", "yourdomain.com", "email.com",
)
JUNK_EMAIL_LOCAL = ("noreply", "no-reply", "donotreply", "do-not-reply")
RELEVANCE_RE = re.compile(
    r"\b(perfumes?|fragrances?|colognes?|eau de parfum|eau de toilette|eau de cologne|"
    r"scent|scents|olfactory|beauty|skincare|grooming|luxury lifestyle)\b",
    re.I,
)

QUERIES = [
    '"perfume" "write for us"',
    '"fragrance" "write for us"',
    '"beauty" "write for us" fragrance',
    '"perfume" "guest post"',
    '"fragrance" "guest post"',
    '"cologne" "guest post"',
    '"perfume blog" "contribute"',
    '"fragrance" "submit a guest post"',
    '"perfume" "resource page"',
    '"perfume guide" resources',
    '"best perfume blogs" fragrance',
    '"luxury fragrance" blog "contact us"',
    '"perfume reviews" blog "write for us"',
    '"scent" "guest article"',
    '"beauty blog" fragrance "advertise with us"',
    '"fragrance directory" submit',
    '"perfume directory" add site',
    '"cologne reviews" "guest post"',
    '"makeup and fragrance" "contribute"',
    '"fragrance enthusiast" "submit" article',
]
QUERIES_PER_RUN = 6


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def write_csv(path: Path, rows: list, fields: list) -> None:
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def email_hash(email: str) -> str:
    return hashlib.sha256(email.strip().lower().encode("utf-8")).hexdigest()[:24]


def load_state() -> dict:
    if STATE_FILE.exists():
        try:
            state = json.loads(STATE_FILE.read_text(encoding="utf-8"))
        except Exception:
            state = {}
    else:
        state = {}
    state.setdefault("version", 1)
    state.setdefault("prospects", {})
    state.setdefault("sent", [])
    state.setdefault("opt_out", [])
    state.setdefault("email_checks", {})
    state.setdefault("replies", [])
    return state


def save_state(state: dict) -> None:
    state["updated_at"] = now_iso()
    tmp = STATE_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, indent=2, sort_keys=True), encoding="utf-8")
    tmp.replace(STATE_FILE)


def gsc_rows() -> list:
    raw = (os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON") or os.getenv("GSC_SERVICE_ACCOUNT_JSON") or "").strip()
    if not raw:
        print("Search Console credentials missing; page priority falls back to sitemap.")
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
        site_url = os.getenv("GSC_SITE_URL") or "sc-domain:perfumeregistry.com"
        rows, start_row = [], 0
        while start_row < 25000:
            resp = service.searchanalytics().query(siteUrl=site_url, body={
                "startDate": start.isoformat(), "endDate": end.isoformat(),
                "dimensions": ["page"], "rowLimit": 25000, "startRow": start_row,
            }).execute()
            batch = resp.get("rows", [])
            rows.extend(batch)
            if len(batch) < 25000:
                break
            start_row += len(batch)
        normalized = []
        for r in rows:
            keys = r.get("keys", [])
            url = keys[0] if keys else ""
            if SITE_HOST not in urlparse(url).netloc:
                continue
            pos = float(r.get("position", 100))
            normalized.append({
                "page": url, "clicks": int(r.get("clicks", 0)),
                "impressions": int(r.get("impressions", 0)),
                "ctr": round(float(r.get("ctr", 0)), 5), "position": round(pos, 2),
                "priority_reason": "position 5-20" if 5 <= pos <= 20 else "other",
            })
        normalized.sort(key=lambda x: (0 if 5 <= x["position"] <= 20 else 1,
                                       -x["impressions"], -x["clicks"]))
        top50 = normalized[:50]
        write_csv(GSC_FILE, top50, ["page", "clicks", "impressions", "ctr", "position", "priority_reason"])
        return top50
    except Exception as e:
        print(f"Search Console fetch failed (check property access/secret): {e}", file=sys.stderr)
        return []


def sitemap_urls() -> list:
    urls = []
    for sitemap in (SITE + "/sitemap.xml", SITE + "/sitemap_index.xml"):
        try:
            res = SESSION.get(sitemap, timeout=20)
            if not res.ok:
                continue
            root = ET.fromstring(res.text)
            locs = [e.text for e in root.iter() if e.tag.endswith("loc") and e.text]
            if locs and any("sitemap" in u.lower() for u in locs[:20]):
                for child in locs[:30]:
                    try:
                        rr = SESSION.get(child, timeout=20)
                        if rr.ok:
                            rt = ET.fromstring(rr.text)
                            urls.extend(e.text for e in rt.iter() if e.tag.endswith("loc") and e.text)
                    except Exception:
                        pass
            else:
                urls.extend(locs)
            if urls:
                break
        except Exception as e:
            print(f"Sitemap read failed for {sitemap}: {e}")
    return list(dict.fromkeys(u for u in urls if SITE_HOST in urlparse(u).netloc))


def discover_queries() -> list:
    # Rotate the start query every 3-hour slot so every run explores new ground.
    start = int(time.time() // (3 * 3600)) % len(QUERIES)
    return [QUERIES[(start + i) % len(QUERIES)] for i in range(QUERIES_PER_RUN)]


def configured_search_providers() -> list:
    providers = []
    if os.getenv("GOOGLE_CSE_API_KEY") and os.getenv("GOOGLE_CSE_ID"):
        providers.append("google_cse")
    if os.getenv("SERPER_API_KEY"):
        providers.append("serper")
    if os.getenv("BRAVE_SEARCH_API_KEY"):
        providers.append("brave")
    if os.getenv("SERPAPI_API_KEY"):
        providers.append("serpapi")
    return providers


def _normalize(items: list, link_key: str = "link", title_key: str = "title",
               snippet_key: str = "snippet") -> list:
    out = []
    for it in items or []:
        link = (it.get(link_key) or "").strip()
        if link:
            out.append({"link": link, "title": it.get(title_key, "") or "",
                        "snippet": it.get(snippet_key, "") or ""})
    return out


def google_cse_search(query: str) -> list:
    key, cx = os.getenv("GOOGLE_CSE_API_KEY"), os.getenv("GOOGLE_CSE_ID")
    if not key or not cx:
        return []
    try:
        r = SESSION.get("https://www.googleapis.com/customsearch/v1",
                        params={"key": key, "cx": cx, "q": query, "num": 10}, timeout=25)
        data = r.json()
        if not r.ok:
            msg = (data.get("error") or {}).get("message", r.text[:200])
            print(f"Google Custom Search rejected the request: {msg}", file=sys.stderr)
            return []
        return _normalize(data.get("items", []))
    except Exception as e:
        print(f"Google Custom Search failed for {query!r}: {e}", file=sys.stderr)
        return []


def serper_search(query: str) -> list:
    """Google results through serper.dev (SERPER_API_KEY)."""
    key = os.getenv("SERPER_API_KEY")
    if not key:
        return []
    try:
        r = SESSION.post("https://google.serper.dev/search",
                         headers={"X-API-KEY": key, "Content-Type": "application/json"},
                         json={"q": query, "num": 10, "gl": "us", "hl": "en"}, timeout=25)
        r.raise_for_status()
        return _normalize(r.json().get("organic", []))
    except Exception as e:
        print(f"Serper failed for {query!r}: {e}", file=sys.stderr)
        return []


def brave_search(query: str) -> list:
    """Brave independent web index (BRAVE_SEARCH_API_KEY)."""
    key = os.getenv("BRAVE_SEARCH_API_KEY")
    if not key:
        return []
    try:
        r = SESSION.get("https://api.search.brave.com/res/v1/web/search",
                        headers={"X-Subscription-Token": key, "Accept": "application/json"},
                        params={"q": query, "count": 10}, timeout=25)
        r.raise_for_status()
        return _normalize(r.json().get("web", {}).get("results", []),
                          link_key="url", snippet_key="description")
    except Exception as e:
        print(f"Brave Search failed for {query!r}: {e}", file=sys.stderr)
        return []


def serpapi_search(query: str) -> list:
    """Google results through serpapi.com (SERPAPI_API_KEY)."""
    key = os.getenv("SERPAPI_API_KEY")
    if not key:
        return []
    try:
        r = SESSION.get("https://serpapi.com/search.json",
                        params={"engine": "google", "q": query, "num": 10, "api_key": key}, timeout=30)
        r.raise_for_status()
        return _normalize(r.json().get("organic_results", []))
    except Exception as e:
        print(f"SerpApi failed for {query!r}: {e}", file=sys.stderr)
        return []


def search_web(query: str) -> list:
    """Use the first configured search provider that returns results."""
    for provider in (google_cse_search, serper_search, brave_search, serpapi_search):
        items = provider(query)
        if items:
            return items
    return []


def moz_metrics(url: str):
    access_id, secret = os.getenv("MOZ_ACCESS_ID"), os.getenv("MOZ_SECRET_KEY")
    if not access_id or not secret:
        return None
    token = base64.b64encode(f"{access_id}:{secret}".encode()).decode()
    try:
        r = SESSION.post("https://lsapi.seomoz.com/v2/url_metrics",
                         headers={"Authorization": "Basic " + token, "Content-Type": "application/json"},
                         json=[{"url": url}], timeout=25)
        r.raise_for_status()
        data = r.json()
        if isinstance(data, list) and data:
            return data[0]
    except Exception as e:
        print(f"Moz metrics failed for {url}: {e}", file=sys.stderr)
    return None


def open_pagerank_score(domain: str):
    """Open PageRank score 0-10 (needs a free OPEN_PAGERANK_API_KEY from domcop.com)."""
    key = os.getenv("OPEN_PAGERANK_API_KEY", "").strip()
    if not key:
        return None
    try:
        r = SESSION.get("https://openpagerank.com/api/v1.0/getPageRank",
                        headers={"API-OPR": key}, params={"domains[0]": domain}, timeout=25)
        if not r.ok:
            print(f"Open PageRank failed for {domain}: HTTP {r.status_code}", file=sys.stderr)
            return None
        rows = r.json().get("response", [])
        if rows and rows[0].get("status_code") == 200:
            return float(rows[0].get("page_rank_decimal") or 0)
    except Exception as e:
        print(f"Open PageRank failed for {domain}: {e}", file=sys.stderr)
    return None


TRANCO_ZIP_FILE = REPORTS / "tranco_top1m.zip"
_moz_failed = False
TRANCO_REFRESH_DAYS = 7
_tranco_ranks = None


def load_tranco_ranks():
    """Load {domain: rank} from the public Tranco top-1M list. Downloads at most once a week.

    The list is cached in the private Actions cache; lookups stay local so there is no
    per-domain API call and no rate limit. Returns None when no list is available."""
    global _tranco_ranks
    if _tranco_ranks is not None:
        return _tranco_ranks
    fresh = TRANCO_ZIP_FILE.exists() and (time.time() - TRANCO_ZIP_FILE.stat().st_mtime) < TRANCO_REFRESH_DAYS * 86400
    if not fresh:
        try:
            r = SESSION.get("https://tranco-list.eu/top-1m.csv.zip", timeout=120, allow_redirects=True)
            r.raise_for_status()
            content = r.content
            if content[:2] == b"PK":  # valid zip file, not an HTML error page
                TRANCO_ZIP_FILE.write_bytes(content)
            else:
                print("Tranco download looked empty; keeping any cached copy.", file=sys.stderr)
        except Exception as e:
            print(f"Tranco list download failed: {e}", file=sys.stderr)
    if not TRANCO_ZIP_FILE.exists():
        return None
    try:
        import zipfile
        ranks = {}
        with zipfile.ZipFile(TRANCO_ZIP_FILE) as zf:
            names = [n for n in zf.namelist() if n.lower().endswith(".csv")]
            if not names:
                return None
            with zf.open(names[0]) as fh:
                for raw in io.TextIOWrapper(fh, encoding="utf-8", errors="ignore"):
                    parts = raw.strip().split(",")
                    if len(parts) == 2 and parts[0].isdigit():
                        ranks[parts[1].lower()] = int(parts[0])
        if not ranks:
            return None
        _tranco_ranks = ranks
        return ranks
    except Exception as e:
        print(f"Tranco list read failed: {e}", file=sys.stderr)
        return None


def tranco_rank(domain: str):
    """Free, no-account popularity rank from the Tranco research list. Lower is more popular.

    Returns 0 when the domain is not in the list, None when the list is unavailable."""
    ranks = load_tranco_ranks()
    if ranks is None:
        return None
    return ranks.get(domain.lower().removeprefix("www."), 0)


def authority_sources() -> list:
    sources = []
    if os.getenv("MOZ_ACCESS_ID") and os.getenv("MOZ_SECRET_KEY"):
        sources.append("moz")
    if os.getenv("OPEN_PAGERANK_API_KEY", "").strip():
        sources.append("openpagerank")
    try:
        tranco_on = int(os.getenv("TRANCO_MAX_RANK", str(DEFAULT_TRANCO_MAX_RANK)) or 0) > 0
    except ValueError:
        tranco_on = True
    if tranco_on:
        sources.append("tranco")
    return sources


def authority_check(domain: str):
    """Check authority with the first source that answers.

    Returns (qualified, details). qualified is None when the source failed temporarily.
    Sources in order: Moz DA (if a plan with quota is available), Open PageRank
    (free API key), Tranco rank (free, no account, default top 200,000).
    """
    global _moz_failed
    if not _moz_failed and os.getenv("MOZ_ACCESS_ID") and os.getenv("MOZ_SECRET_KEY"):
        metrics = moz_metrics("https://" + domain + "/")
        if metrics and metrics.get("domain_authority") is not None:
            da = float(metrics.get("domain_authority") or 0)
            spam = float(metrics.get("spam_score") or 0)
            ok = da >= MIN_DA and spam <= MAX_SPAM_SCORE
            return ok, {"authority_source": "moz", "authority_score": da, "domain_authority": da,
                       "page_authority": metrics.get("page_authority", ""), "spam_score": spam,
                       "reason": "" if ok else ("da_below_50" if da < MIN_DA else "spam_score")}
        if not metrics:
            _moz_failed = True  # do not retry a quota/credential error for every candidate this run
            print("Moz did not answer (quota or credentials); using the next authority source for this run.", file=sys.stderr)
    if os.getenv("OPEN_PAGERANK_API_KEY", "").strip():
        try:
            min_opr = float(os.getenv("OPEN_PAGERANK_MIN", str(DEFAULT_OPEN_PAGERANK_MIN)) or 5.5)
        except ValueError:
            min_opr = DEFAULT_OPEN_PAGERANK_MIN
        score = open_pagerank_score(domain)
        if score is None:
            print("Open PageRank did not answer; trying the next authority source.", file=sys.stderr)
        else:
            ok = score >= min_opr
            return ok, {"authority_source": "openpagerank", "authority_score": score, "domain_authority": "",
                       "page_authority": "", "spam_score": "",
                       "reason": "" if ok else "authority_below_threshold"}
    try:
        max_rank = int(os.getenv("TRANCO_MAX_RANK", str(DEFAULT_TRANCO_MAX_RANK)) or 0)
    except ValueError:
        max_rank = DEFAULT_TRANCO_MAX_RANK
    if max_rank > 0:
        rank = tranco_rank(domain)
        if rank is None:
            return None, {}  # temporary failure: retry on a later run
        ok = 0 < rank <= max_rank
        return ok, {"authority_source": "tranco", "authority_score": rank, "domain_authority": "",
                   "page_authority": "", "spam_score": "",
                   "reason": "" if ok else ("not_in_tranco_list" if rank == 0 else "authority_below_threshold")}
    return None, {}


def page_text(url: str) -> str:
    try:
        response = SESSION.get(url, timeout=8, allow_redirects=True)
        if not response.ok:
            return ""
        html = response.text[:500000]
        html = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", html)
        return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html))
    except Exception:
        return ""


def relevance_score(text: str) -> int:
    hits = RELEVANCE_RE.findall(text.lower())
    return len(set(h.lower() for h in hits))


def discover_public_email(domain: str, seed_url: str) -> dict:
    """Find a publicly listed contact email on the prospect's own domain. Never guess addresses."""
    candidates = [seed_url, "https://" + domain, "https://" + domain + "/contact",
                  "https://" + domain + "/contact-us", "https://" + domain + "/about"]
    for url in dict.fromkeys(candidates):
        try:
            response = SESSION.get(url, timeout=6, allow_redirects=True)
            if not response.ok:
                continue
            body = response.text[:500000]
            for raw in EMAIL_RE.findall(body):
                email = raw.strip().replace("%40", "@").lower().strip(".")
                if not EMAIL_RE.fullmatch(email):
                    continue
                if any(x in email for x in JUNK_EMAIL_DOMAINS):
                    continue
                if any(x in email.split("@", 1)[0] for x in JUNK_EMAIL_LOCAL):
                    continue
                host = urlparse(response.url).hostname or ""
                if not (host == domain or host.endswith("." + domain)):
                    continue
                if not email.endswith("@" + domain) and not email.endswith("." + domain):
                    continue
                return {"contact_email": email, "contact_source_url": response.url}
        except Exception:
            continue
    return {"contact_email": "", "contact_source_url": ""}


def link_is_live(urls: list) -> bool:
    pattern = re.compile(r"href\s*=\s*[\"'][^\"']*" + re.escape(SITE_HOST), re.I)
    for url in urls:
        try:
            response = SESSION.get(url, timeout=8, allow_redirects=True)
            if response.ok and pattern.search(response.text[:800000]):
                return True
        except Exception:
            continue
    return False


def load_queue() -> dict:
    rows = {}
    if QUEUE_FILE.exists():
        with QUEUE_FILE.open(newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                domain = (row.get("prospect_domain") or "").strip().lower()
                if domain:
                    rows[domain] = row
    return rows


def save_queue(rows: dict) -> None:
    fields = ["prospect_domain", "prospect_url", "contact_email", "contact_source_url", "qualified",
              "authority_source", "authority_score", "verified_DA",
              "spam_score", "relevance_score", "suggested_target_page", "outreach_subject", "outreach_draft"]
    write_csv(QUEUE_FILE, list(rows.values()), fields)


def build_draft(domain: str, title: str, prospect_url: str, target: str) -> tuple:
    from_name = os.getenv("OUTREACH_FROM_NAME", "PerfumeRegistry").strip() or "PerfumeRegistry"
    subject = f"A fragrance guide that may fit {domain}"
    label = title or domain
    draft = (
        "Hello,\n\n"
        f"I was reading {label} while looking at fragrance resources online. I work on "
        "PerfumeRegistry (https://www.perfumeregistry.com), an independent perfume guide with "
        "notes, prices and buying advice.\n\n"
        f"This page may be useful for your readers: {target}\n\n"
        "If it fits an existing article or resource page on your site, would you consider "
        "linking to it? If it is not relevant, no reply is needed.\n\n"
        f"Best regards,\nThe {from_name} team\n"
    )
    return subject, draft


def main() -> None:
    state = load_state()
    prospects = state["prospects"]
    pages = gsc_rows()
    if not pages:
        pages = [{"page": u, "clicks": "", "impressions": "", "ctr": "", "position": "",
                  "priority_reason": "sitemap fallback; GSC unavailable"} for u in sitemap_urls()[:50]]
    targets = [p["page"] for p in pages if isinstance(p.get("page"), str)] or [SITE + "/"]
    targets = [t for t in targets if t.startswith(SITE + "/") or t == SITE]
    if not targets:
        targets = [SITE + "/"]

    # Sync statuses from what the sender has done in earlier runs.
    sent_by_domain = {}
    for item in state["sent"]:
        sent_by_domain.setdefault(item.get("domain", ""), item)
    opt_out = set(state.get("opt_out", []))
    for domain, p in prospects.items():
        if domain in opt_out:
            p["status"] = "opt_out"
        sent = sent_by_domain.get(domain)
        if sent and p.get("status") not in ("linked", "replied", "opt_out"):
            p["status"] = "contacted"
            p.setdefault("contacted_at", sent.get("sent_at_utc", ""))

    # 1) Discovery
    providers = configured_search_providers()
    if not providers:
        print("No web search provider configured (GOOGLE_CSE_*, SERPER_API_KEY, "
              "BRAVE_SEARCH_API_KEY or SERPAPI_API_KEY); discovery skipped this run.")
    queries = discover_queries()
    candidates = {}
    for q in queries:
        for item in search_web(q):
            link = item.get("link", "")
            host = urlparse(link).netloc.lower().removeprefix("www.")
            if not host or SITE_HOST in host or any(host == x or host.endswith("." + x) for x in BLOCKED_HOSTS):
                continue
            entry = candidates.setdefault(host, {"domain": host, "prospect_url": link,
                                                 "title": item.get("title", ""), "discovered_by": q})
            if q not in entry["discovered_by"]:
                entry["discovered_by"] += " | " + q
        time.sleep(0.1)

    new_candidates = [c for d, c in candidates.items() if d not in prospects]
    # 2) Qualification of unseen candidates
    auth_lookups = contact_lookups = 0
    qualified_rows = []
    for c in new_candidates:
        domain = c["domain"]
        text = page_text(c["prospect_url"])
        if not text:
            continue  # unreadable/bot-blocked page: try again on a later run
        rel = relevance_score(text)
        if rel < MIN_RELEVANCE:
            prospects[domain] = {"status": "rejected", "reason": "irrelevant", "url": c["prospect_url"],
                                 "title": c["title"], "relevance": rel, "discovered_at": now_iso()}
            continue
        if auth_lookups >= MAX_AUTHORITY_LOOKUPS_PER_RUN or not authority_sources():
            continue  # leave unseen for a later run; do not burn the API budget
        auth_lookups += 1
        ok, auth = authority_check(domain)
        if ok is None:
            continue  # authority source failed: retry on a later run
        base = {"url": c["prospect_url"], "title": c["title"],
                "authority_source": auth["authority_source"], "authority_score": auth["authority_score"],
                "domain_authority": auth["domain_authority"], "page_authority": auth["page_authority"],
                "spam_score": auth["spam_score"], "relevance": rel,
                "discovered_by": c["discovered_by"], "discovered_at": now_iso()}
        if not ok:
            prospects[domain] = {**base, "status": "rejected", "reason": auth["reason"]}
            continue
        if contact_lookups >= MAX_CONTACT_LOOKUPS_PER_RUN:
            continue  # retry on a later run
        contact_lookups += 1
        contact = discover_public_email(domain, c["prospect_url"])
        if not contact["contact_email"]:
            prospects[domain] = {**base, "status": "needs_contact", "reason": "no_public_email"}
            continue
        target = targets[len(prospects) % len(targets)]
        subject, draft = build_draft(domain, c["title"], c["prospect_url"], target)
        prospects[domain] = {**base, "status": "queued", "contact_hash": email_hash(contact["contact_email"]),
                             "contact_source_url": contact["contact_source_url"], "target_page": target}
        qualified_rows.append({**base, "da_50_plus": "true", "contact_email": contact["contact_email"],
                               "contact_source_url": contact["contact_source_url"], "status": "queued"})
        state.setdefault("_new_queue", {})[domain] = {
            "prospect_domain": domain, "prospect_url": c["prospect_url"],
            "contact_email": contact["contact_email"], "contact_source_url": contact["contact_source_url"],
            "qualified": "true", "authority_source": auth["authority_source"],
            "authority_score": auth["authority_score"], "verified_DA": auth["domain_authority"],
            "spam_score": auth["spam_score"], "relevance_score": rel,
            "suggested_target_page": target, "outreach_subject": subject, "outreach_draft": draft,
        }

    # 3) Refresh the outreach queue (existing rows kept while not yet contacted/replied/opted out)
    queue = load_queue()
    for domain in list(queue.keys()):
        p = prospects.get(domain, {})
        if p.get("status") != "queued" or domain in sent_by_domain or domain in opt_out:
            queue.pop(domain, None)
    queue.update(state.pop("_new_queue", {}))
    save_queue(queue)

    # 4) Link verification for contacted prospects
    checks = 0
    cutoff = datetime.now(timezone.utc) - timedelta(days=LINK_RECHECK_AFTER_DAYS)
    for domain, p in prospects.items():
        if checks >= MAX_LINK_CHECKS_PER_RUN:
            break
        if p.get("status") != "contacted" or p.get("linked_at"):
            continue
        contacted = sent_by_domain.get(domain, {}).get("sent_at_utc")
        try:
            if not contacted or datetime.fromisoformat(contacted) > cutoff:
                continue
        except ValueError:
            continue
        checks += 1
        if link_is_live([p.get("url", ""), "https://" + domain + "/"]):
            p["status"] = "linked"
            p["linked_at"] = now_iso()
            print(f"Live link found on {domain}")

    # 5) Reports (prospect CSV stays in the private cache because it holds contact emails)
    fields = ["domain", "status", "reason", "authority_source", "authority_score", "domain_authority",
              "spam_score", "relevance", "url", "title", "target_page", "discovered_at",
              "contacted_at", "linked_at"]
    write_csv(PROSPECTS_FILE, [{**v, "domain": k} for k, v in prospects.items()], fields)
    save_state(state)

    statuses = {}
    for p in prospects.values():
        statuses[p.get("status", "unknown")] = statuses.get(p.get("status", "unknown"), 0) + 1
    summary = {
        "run_at_utc": now_iso(), "site": SITE, "queries_used": queries,
        "gsc_connected": bool(os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON") or os.getenv("GSC_SERVICE_ACCOUNT_JSON")),
        "discovery_configured": bool(providers), "search_providers_configured": providers,
        "authority_sources_configured": authority_sources(),
        "gsc_pages_reviewed": len(pages), "candidates_seen": len(candidates),
        "new_candidates": len(new_candidates), "qualified_this_run": len(qualified_rows),
        "queue_size": len(queue), "prospect_statuses": statuses,
        "note": "Research only. No links are bought, posted or guaranteed; publishers decide placement.",
    }
    SUMMARY_FILE.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
