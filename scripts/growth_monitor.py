#!/usr/bin/env python3
"""Weekly Search Console growth monitor for PerfumeRegistry.

Reads Search Console performance, writes a short Markdown/JSON report, and
refreshes tools/keyword-targets.txt with the best uncovered guide-intent
queries. The existing twice-weekly guide generator reads that target file.
"""

from __future__ import annotations

import json
import os
import re
import sys
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORT_DIR = ROOT / "reports" / "growth-monitor"
TARGETS_FILE = ROOT / "tools" / "keyword-targets.txt"
DEFAULT_SITE = "sc-domain:perfumeregistry.com"
SITE_HOST = "perfumeregistry.com"

SPANISH_STOPWORDS = {
    "de", "del", "para", "por", "como", "que", "es", "son", "con", "sin",
    "la", "el", "los", "las", "en", "y", "mi", "su", "sus", "al", "una",
    "un", "se", "lo", "si", "no", "cual", "donde", "cuando", "porque",
    "autenticidad", "verificar", "originales", "original", "precio",
    "mejores", "mejor", "perfumes", "colonias", "hombres", "mujer",
}

INTENT_WORDS = {
    "best", "vs", "review", "reviews", "guide", "how", "compare",
    "comparison", "difference", "under", "size", "sizes", "oz", "ml",
    "dupe", "dupes", "clone", "clones", "authentic", "authenticity",
    "fake", "real", "tester", "testers", "mini", "travel", "gift",
    "gifts", "office", "winter", "summer", "spring", "fall", "night",
    "day", "lasting", "longevity", "sillage", "projection", "cheap",
    "affordable", "budget", "price", "for", "men", "mens", "women",
    "womens", "unisex", "beginner", "beginners", "signature", "layering",
    "body", "hair", "skin", "dry", "oily", "sensitive", "strong", "light",
    "fresh", "woody", "floral", "gourmand", "citrus", "amber", "oud",
    "vanilla", "rose", "sweet", "clean", "date", "wedding", "interview",
    "school", "work", "gym", "sample", "samples", "decant", "refill",
}

GENERIC_STOPWORDS = {
    "a", "an", "and", "the", "of", "to", "in", "on", "at", "with", "from",
    "by", "or", "is", "are", "it", "this", "that", "your", "you", "my",
}


def stem(token: str) -> str:
    if len(token) > 3 and token.endswith("s") and not token.endswith("ss"):
        return token[:-1]
    return token


def tokens(text: str) -> set[str]:
    return {stem(t) for t in re.findall(r"[a-z0-9]+", text.lower()) if len(t) >= 2}


def normalized(text: str) -> str:
    return " ".join(re.findall(r"[a-z0-9]+", text.lower()))


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def existing_coverage() -> tuple[list[set[str]], set[str]]:
    """Return token sets from existing guide slugs/titles and exact keywords."""
    sets: list[set[str]] = []
    exact: set[str] = set()

    def add(text: str) -> None:
        text = str(text or "").strip()
        if not text:
            return
        ts = tokens(text)
        if ts:
            sets.append(ts)
        exact.add(normalized(text))

    try:
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8", errors="ignore")
        for match in re.finditer(r"<loc>https://www\.perfumeregistry\.com/(?:guides|es/guias)/([^<]+)</loc>", sitemap):
            add(match.group(1).replace("/", " ").replace("-", " "))
    except OSError:
        pass

    for filename in ("daily-guides.json", "daily-guides-queue.json", "brand-template-rewrites.json"):
        data = load_json(ROOT / "scripts" / "data" / filename, {})
        items = data.get("pages", {}) if isinstance(data, dict) else {}
        if items:
            data = list(items.values())
        if isinstance(data, list):
            for g in data:
                if not isinstance(g, dict):
                    continue
                add(g.get("slug", ""))
                add(g.get("esSlug", ""))
                add(g.get("primaryKeyword", ""))
                for key in ("titleEn", "titleEs", "title"):
                    value = g.get(key, "")
                    if isinstance(value, dict):
                        add(value.get("en", ""))
                        add(value.get("es", ""))
                    else:
                        add(value)
    return sets, exact


def query_is_covered(query: str, coverage: list[set[str]], exact: set[str]) -> bool:
    qn = normalized(query)
    if qn in exact:
        return True
    qt = tokens(query)
    if not qt:
        return True
    for cov in coverage:
        if len(qt & cov) / len(qt) >= 0.6:
            return True
    return False


def select_targets(rows: list[dict], coverage: list[set[str]], exact: set[str], limit: int = 12) -> list[str]:
    scored: dict[str, tuple[float, dict]] = {}
    for row in rows:
        keys = row.get("keys") or []
        if not keys:
            continue
        raw = str(keys[0]).strip()
        q = raw.lower()
        if not q or len(q) > 80 or len(q) < 10:
            continue
        if any(bad in q for bad in ("site:", "http:", "https:", '"', "---", "inurl:", "intitle:")):
            continue
        if re.search(r"\b20\d\d\b", q):
            continue
        words = re.findall(r"[a-z0-9]+", q)
        if len(words) < 2 or len(words) > 9 or all(w.isdigit() for w in words):
            continue
        if set(words) & {"com", "net", "org", "www", "coupon", "coupons", "promo", "sale", "sales", "clearance", "deal", "deals"}:
            continue
        text_tokens = set(words)
        if text_tokens & SPANISH_STOPWORDS:
            continue
        if not (text_tokens & INTENT_WORDS):
            continue
        if query_is_covered(q, coverage, exact):
            continue
        impressions = int(row.get("impressions", 0) or 0)
        clicks = int(row.get("clicks", 0) or 0)
        position = float(row.get("position", 100) or 100)
        if impressions <= 0 or position < 3 or position > 55 or clicks > 1:
            continue
        if impressions < 3 and not (8 <= position <= 25):
            continue
        score = float(impressions)
        if position <= 15:
            score *= 2.0
        elif position <= 30:
            score *= 1.5
        if clicks == 0:
            score *= 1.15
        score += max(0.0, 30.0 - position) * 0.05
        key = normalized(q)
        if key not in scored or score > scored[key][0]:
            scored[key] = (score, row)
    ordered = sorted(scored.values(), key=lambda item: (-item[0], str((item[1].get("keys") or [""])[0])))
    result: list[str] = []
    seen_tokens: list[set[str]] = []
    for _, row in ordered:
        q = normalized((row.get("keys") or [""])[0])
        qt = tokens(q)
        # Avoid near-duplicate targets that differ by one filler word.
        if any(len(qt & prev) / max(1, len(qt | prev)) >= 0.8 for prev in seen_tokens):
            continue
        result.append(q)
        seen_tokens.append(qt)
        if len(result) >= limit:
            break
    return result


def build_service():
    raw = (os.getenv("GOOGLE_SERVICE_ACCOUNT_JSON") or os.getenv("GSC_SERVICE_ACCOUNT_JSON") or "").strip()
    if not raw:
        return None
    from google.oauth2 import service_account
    from googleapiclient.discovery import build

    info = json.loads(raw)
    creds = service_account.Credentials.from_service_account_info(
        info, scopes=["https://www.googleapis.com/auth/webmasters.readonly"]
    )
    return build("searchconsole", "v1", credentials=creds, cache_discovery=False)


def gsc_query(service, site_url: str, start: date, end: date, dimensions: list[str], row_limit: int = 25000) -> list[dict]:
    rows: list[dict] = []
    start_row = 0
    body_base = {
        "startDate": start.isoformat(),
        "endDate": end.isoformat(),
        "rowLimit": row_limit,
    }
    if dimensions:
        body_base["dimensions"] = dimensions
    while start_row < 100000:
        body = dict(body_base)
        body["startRow"] = start_row
        response = service.searchanalytics().query(siteUrl=site_url, body=body).execute()
        batch = response.get("rows", [])
        rows.extend(batch)
        if len(batch) < row_limit:
            break
        start_row += len(batch)
    return rows


def row_metrics(row: dict) -> tuple[int, int, float]:
    return (
        int(row.get("clicks", 0) or 0),
        int(row.get("impressions", 0) or 0),
        round(float(row.get("position", 0) or 0), 2),
    )


def write_report(site_url: str, start: date, end: date, total: dict, queries: list[dict],
                 pages: list[dict], countries: list[dict], devices: list[dict],
                 sitemaps: list[dict], targets: list[str], status: str = "OK") -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    clicks, impressions, position = row_metrics(total)
    ctr = round((clicks / impressions * 100), 2) if impressions else 0.0

    def top(rows: list[dict], limit: int, key_name: str) -> list[str]:
        ordered = sorted(rows, key=lambda r: (-int(r.get("impressions", 0) or 0), -int(r.get("clicks", 0) or 0)))[:limit]
        lines = []
        for r in ordered:
            c, i, p = row_metrics(r)
            label = (r.get("keys") or [""])[0]
            lines.append(f"| {label} | {c} | {i} | {p} |")
        if not lines:
            lines.append("| (no rows) | 0 | 0 | 0 |")
        return lines

    lines = [
        "# Weekly SEO growth report",
        "",
        f"- Generated: {date.today().isoformat()} ({status})",
        f"- Property: `{site_url}`",
        f"- Period: {start.isoformat()} to {end.isoformat()}",
        f"- Totals: {clicks} clicks, {impressions} impressions, {ctr}% CTR, average position {position}",
        "",
        "## Priority query targets for the guide generator",
        "",
    ]
    if targets:
        lines.extend(f"- {t}" for t in targets)
    else:
        lines.append("- No uncovered guide-intent queries met the threshold this week. Existing targets are unchanged.")
    lines.extend([
        "",
        "## Top queries by impressions",
        "",
        "| Query | Clicks | Impressions | Position |",
        "|---|---:|---:|---:|",
        *top(queries, 10, "query"),
        "",
        "## Top pages by impressions",
        "",
        "| Page | Clicks | Impressions | Position |",
        "|---|---:|---:|---:|",
        *top(pages, 10, "page"),
        "",
        "## Countries by impressions",
        "",
        "| Country | Clicks | Impressions | Position |",
        "|---|---:|---:|---:|",
        *top(countries, 10, "country"),
        "",
        "## Devices",
        "",
        "| Device | Clicks | Impressions | Position |",
        "|---|---:|---:|---:|",
        *top(devices, 5, "device"),
        "",
        "## Search Console sitemaps",
        "",
        "| Sitemap | Submitted | Indexed | Errors | Warnings |",
        "|---|---:|---:|---:|---:|",
    ])
    for s in sitemaps:
        contents = s.get("contents") or []
        submitted = sum(int(c.get("submitted", 0) or 0) for c in contents)
        indexed = sum(int(c.get("indexed", 0) or 0) for c in contents)
        lines.append(
            f"| {s.get('path', '')} | {submitted} | {indexed} | {s.get('errors', 0)} | {s.get('warnings', 0)} |"
        )
    if not sitemaps:
        lines.append("| (no sitemap rows) | 0 | 0 | 0 | 0 |")
    lines.extend([
        "",
        "## Notes",
        "",
        "- Search Console data can lag 2 to 3 days.",
        "- Query targets exclude existing guide coverage and non-English queries.",
        "- Competitor traffic figures are not available from the Semrush API in this workflow. Use the competitor analysis baseline in `deliverables/competitor-analysis-2027-01-01/`.",
        "",
    ])
    (REPORT_DIR / "latest.md").write_text("\n".join(lines), encoding="utf-8")
    payload = {
        "generatedAt": date.today().isoformat(),
        "status": status,
        "siteUrl": site_url,
        "startDate": start.isoformat(),
        "endDate": end.isoformat(),
        "totals": {"clicks": clicks, "impressions": impressions, "ctrPercent": ctr, "position": position},
        "targets": targets,
        "topQueries": [
            {"query": (r.get("keys") or [""])[0], "clicks": row_metrics(r)[0], "impressions": row_metrics(r)[1], "position": row_metrics(r)[2]}
            for r in sorted(queries, key=lambda r: (-int(r.get("impressions", 0) or 0), -int(r.get("clicks", 0) or 0)))[:50]
        ],
        "topPages": [
            {"page": (r.get("keys") or [""])[0], "clicks": row_metrics(r)[0], "impressions": row_metrics(r)[1], "position": row_metrics(r)[2]}
            for r in sorted(pages, key=lambda r: (-int(r.get("impressions", 0) or 0), -int(r.get("clicks", 0) or 0)))[:50]
        ],
        "sitemaps": [
            {
                "path": s.get("path", ""),
                "submitted": sum(int(c.get("submitted", 0) or 0) for c in (s.get("contents") or [])),
                "indexed": sum(int(c.get("indexed", 0) or 0) for c in (s.get("contents") or [])),
                "errors": s.get("errors", 0),
                "warnings": s.get("warnings", 0),
                "lastDownloaded": s.get("lastDownloaded"),
            }
            for s in sitemaps
        ],
    }
    (REPORT_DIR / "latest.json").write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")


def selftest() -> None:
    coverage, exact = existing_coverage()
    candidate = next(
        q for q in (
            "best fig leaf cologne for summer",
            "best oat milk perfume for winter",
            "best sea salt cologne for men",
        )
        if not query_is_covered(q, coverage, exact)
    )
    rows = [
        {"keys": [candidate], "clicks": 0, "impressions": 12, "position": 18},
        {"keys": ["armaf autenticidad"], "clicks": 2, "impressions": 22, "position": 8},
        {"keys": ["how to verify armaf"], "clicks": 0, "impressions": 20, "position": 12},
        {"keys": ["tom ford perfume"], "clicks": 0, "impressions": 30, "position": 22},
        {"keys": ["bleu de chanel vs dior sauvage"], "clicks": 0, "impressions": 30, "position": 10},
    ]
    targets = select_targets(rows, coverage, exact)
    assert candidate in targets, targets
    assert "armaf autenticidad" not in targets, targets
    assert "how to verify armaf" not in targets, targets
    assert "bleu de chanel vs dior sauvage" not in targets, targets
    print(json.dumps({"selftest": "pass", "targets": targets}))


def main() -> int:
    if "--selftest" in sys.argv:
        selftest()
        return 0

    site_url = os.getenv("GSC_SITE_URL") or DEFAULT_SITE
    service = build_service()
    coverage, exact = existing_coverage()
    targets = [line.strip() for line in TARGETS_FILE.read_text(encoding="utf-8").splitlines() if line.strip()] if TARGETS_FILE.exists() else []

    if service is None:
        print("Search Console credentials missing; growth monitor skipped without changing targets.")
        return 0

    end = date.today() - timedelta(days=2)
    start = end - timedelta(days=27)
    try:
        total_rows = gsc_query(service, site_url, start, end, [], 1)
        queries = gsc_query(service, site_url, start, end, ["query"], 10000)
        pages = gsc_query(service, site_url, start, end, ["page"], 10000)
        countries = gsc_query(service, site_url, start, end, ["country"], 250)
        devices = gsc_query(service, site_url, start, end, ["device"], 20)
        sitemaps = service.sitemaps().list(siteUrl=site_url).execute().get("sitemap", [])
        total = total_rows[0] if total_rows else {}
        new_targets = select_targets(queries, coverage, exact)
        if new_targets:
            targets = new_targets
            TARGETS_FILE.parent.mkdir(parents=True, exist_ok=True)
            TARGETS_FILE.write_text("\n".join(targets) + "\n", encoding="utf-8")
        write_report(site_url, start, end, total, queries, pages, countries, devices, sitemaps, targets)
        print(json.dumps({
            "status": "OK",
            "period": [start.isoformat(), end.isoformat()],
            "clicks": row_metrics(total)[0],
            "impressions": row_metrics(total)[1],
            "targets": targets,
        }))
        return 0
    except Exception as exc:
        write_report(site_url, start, end, {}, [], [], [], [], [], targets, status="FAILED")
        print(f"Growth monitor failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
