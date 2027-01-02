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
TARGETS_ES_FILE = ROOT / "tools" / "keyword-targets-es.txt"
DEFAULT_SITE = "sc-domain:perfumeregistry.com"
SITE_HOST = "perfumeregistry.com"

SPANISH_STOPWORDS = {
    "de", "del", "para", "por", "como", "que", "es", "son", "con", "sin",
    "la", "el", "los", "las", "en", "y", "mi", "su", "sus", "al", "una",
    "un", "se", "lo", "si", "no", "cual", "donde", "cuando", "porque",
    "autenticidad", "verificar", "originales", "original", "precio",
    "mejores", "mejor", "perfumes", "colonias", "hombres", "mujer",
}

# Strong words that mark a buying-guide question, not just a scent note or
# product name. Guide generation needs an explicit question to answer.
GUIDE_INTENT = {
    "best", "top", "vs", "versus", "compare", "comparison", "difference",
    "dupe", "dupes", "clone", "clones", "guide", "how", "buying", "choose",
    "choice", "worth", "authentic", "authenticity", "fake", "real", "original",
    "tester", "testers", "under", "budget", "affordable", "cheap", "lasting",
    "longevity", "sillage", "projection", "layering", "beginner", "beginners",
    "signature", "alternative", "alternatives", "recommend", "recommended",
    "size", "durability", "stronger", "weaker",
}

# Spanish buying-guide words. Words shared with English (original, dupe, vale)
# only count as intent when the query also has a clear Spanish marker.
SPANISH_GUIDE_INTENT = {
    "autenticidad", "autentico", "autentica", "autenticos", "autenticas",
    "verificar", "comprobar", "original", "originales", "falso", "falsa",
    "falsos", "falsas", "copia", "copias", "imitacion", "clon", "clones",
    "dupe", "dupes", "tamano", "tamanos", "talla", "tallas",
    "precio", "precios", "barato", "barata", "baratos", "baratas",
    "economico", "economica", "mejor", "mejores", "diferencia",
    "diferencias", "comparar", "comparativa", "guia", "guias", "consejos",
    "como", "cual", "cuales", "cuanto", "cuanta", "dura", "duracion",
    "donde", "comprar", "vale", "merece", "regalo", "regalos",
}
SPANISH_MARKER_INTENT = SPANISH_GUIDE_INTENT - {"original", "dupe", "dupes", "vale"}
SPANISH_GENERIC = {
    "perfume", "perfumes", "colonia", "colonias", "fragancia", "fragancias",
    "aroma", "aromas", "hombre", "hombres", "mujer", "mujeres",
}
ENGLISH_MARKERS = {
    "how", "what", "which", "best", "is", "are", "does", "do", "the",
    "of", "for", "vs", "versus", "worth", "guide", "sizes", "review",
    "buy", "cheap", "long", "lasting",
}

GENERIC_STOPWORDS = {
    "a", "an", "and", "the", "of", "to", "in", "on", "at", "with", "from",
    "by", "or", "is", "are", "it", "this", "that", "your", "you", "my",
    "for", "about", "best", "top",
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


def content_signature(query: str) -> set[str]:
    """Tokens that describe the product or topic, without filler/intent words."""
    stop = {stem(w) for w in GENERIC_STOPWORDS}
    return tokens(query) - GUIDE_INTENT - stop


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
        text_tokens = tokens(q)
        if text_tokens & SPANISH_STOPWORDS:
            continue
        if not (text_tokens & GUIDE_INTENT):
            continue
        # Reject vague fragments and product names. A useful guide target
        # needs a question word plus at least two product/topic words.
        if len(content_signature(q)) < 2:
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
    seen_signatures: list[set[str]] = []
    for _, row in ordered:
        q = normalized((row.get("keys") or [""])[0])
        sig = content_signature(q)
        # Drop reordered or near-identical product queries, such as
        # "lancome tresor midnight rose" and "midnight rose lancome".
        duplicate = any(
            len(sig & prev) / max(1, len(sig | prev)) >= 0.65
            or len(sig & prev) / min(len(sig), len(prev)) >= 0.85
            for prev in seen_signatures
        )
        if duplicate:
            continue
        result.append(q)
        seen_signatures.append(sig)
        if len(result) >= limit:
            break
    return result


def plain_words(text: str) -> list[str]:
    """Lowercase words with Spanish accents folded to plain letters."""
    folded = text.lower().translate(str.maketrans("áéíóúüñ", "aeiouun"))
    return re.findall(r"[a-z0-9]+", folded)


def spanish_topic_signature(query: str) -> set[str]:
    """Topic tokens of a Spanish query, without filler and intent words."""
    words = {stem(w) for w in plain_words(query)}
    filler = {stem(w) for w in SPANISH_STOPWORDS | SPANISH_GUIDE_INTENT | SPANISH_GENERIC}
    return words - filler


def spanish_topic_is_new(query: str, coverage: list[set[str]], exact: set[str]) -> bool:
    """True when the query is uncovered and its topic is not in any guide."""
    if query_is_covered(query, coverage, exact):
        return False
    sig = spanish_topic_signature(query)
    if not sig:
        return False
    return not any(sig <= cov for cov in coverage)


def select_spanish_targets(rows: list[dict], coverage: list[set[str]], exact: set[str], limit: int = 12) -> list[str]:
    """Pick uncovered Spanish guide-intent queries for tools/keyword-targets-es.txt."""
    scored: dict[str, tuple[float, dict]] = {}
    for row in rows:
        keys = row.get("keys") or []
        if not keys:
            continue
        q = str(keys[0]).strip().lower()
        if not q or len(q) > 80 or len(q) < 10:
            continue
        if any(bad in q for bad in ("site:", "http:", "https:", '"', "---", "inurl:", "intitle:")):
            continue
        if re.search(r"\b20\d\d\b", q):
            continue
        raw = plain_words(q)
        if len(raw) < 2 or len(raw) > 9 or all(w.isdigit() for w in raw):
            continue
        word_set = set(raw)
        if word_set & {"com", "net", "org", "www", "coupon", "coupons", "promo", "sale", "sales", "clearance", "deal", "deals"}:
            continue
        if word_set & ENGLISH_MARKERS:
            continue
        if not (word_set & SPANISH_GUIDE_INTENT):
            continue
        accented = any(ch in q for ch in "áéíóúüñ¿¡")
        if not accented and not (word_set & (SPANISH_STOPWORDS | SPANISH_MARKER_INTENT)):
            continue
        sig = spanish_topic_signature(q)
        # Reject vague queries and existing topics (for example "armaf
        # autenticidad" when an Armaf verification guide already exists).
        if not spanish_topic_is_new(q, coverage, exact):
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
    seen_signatures: list[set[str]] = []
    for _, row in ordered:
        q = normalized((row.get("keys") or [""])[0])
        sig = spanish_topic_signature(q)
        duplicate = any(
            len(sig & prev) / max(1, len(sig | prev)) >= 0.65
            or len(sig & prev) / min(len(sig), len(prev)) >= 0.85
            for prev in seen_signatures
        )
        if duplicate:
            continue
        result.append(q)
        seen_signatures.append(sig)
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


def compare_metrics(current: dict, previous: dict) -> dict:
    """Return current, previous and delta metrics for two Search Console totals."""
    c_clicks, c_impressions, c_position = row_metrics(current)
    p_clicks, p_impressions, p_position = row_metrics(previous)
    c_ctr = round(c_clicks / c_impressions * 100, 2) if c_impressions else 0.0
    p_ctr = round(p_clicks / p_impressions * 100, 2) if p_impressions else 0.0
    return {
        "current": {"clicks": c_clicks, "impressions": c_impressions, "ctrPercent": c_ctr, "position": c_position},
        "previous": {"clicks": p_clicks, "impressions": p_impressions, "ctrPercent": p_ctr, "position": p_position},
        "delta": {
            "clicks": c_clicks - p_clicks,
            "impressions": c_impressions - p_impressions,
            "ctrPercent": round(c_ctr - p_ctr, 2),
            "position": round(c_position - p_position, 2),
        },
    }


def language_split(pages: list[dict]) -> dict:
    """Group page rows into Spanish (/es/) and English for the competitor-plan KPI."""
    buckets = {
        "en": {"clicks": 0, "impressions": 0},
        "es": {"clicks": 0, "impressions": 0},
    }
    for row in pages:
        page = str((row.get("keys") or [""])[0])
        clicks, impressions, _ = row_metrics(row)
        lang = "es" if re.search(r"perfumeregistry\.com/es(?:[/?#]|$)", page) else "en"
        buckets[lang]["clicks"] += clicks
        buckets[lang]["impressions"] += impressions
    total_clicks = sum(v["clicks"] for v in buckets.values())
    total_impressions = sum(v["impressions"] for v in buckets.values())
    for v in buckets.values():
        v["clickSharePercent"] = round(v["clicks"] / total_clicks * 100, 2) if total_clicks else 0.0
        v["impressionSharePercent"] = round(v["impressions"] / total_impressions * 100, 2) if total_impressions else 0.0
    return {"totalClicks": total_clicks, "totalImpressions": total_impressions, "en": buckets["en"], "es": buckets["es"]}


def write_report(site_url: str, start: date, end: date, total: dict, queries: list[dict],
                 pages: list[dict], countries: list[dict], devices: list[dict],
                 sitemaps: list[dict], targets: list[str], status: str = "OK",
                 comparison: dict | None = None, appearances: list[dict] | None = None,
                 spanish_targets: list[str] | None = None) -> None:
    REPORT_DIR.mkdir(parents=True, exist_ok=True)
    clicks, impressions, position = row_metrics(total)
    ctr = round((clicks / impressions * 100), 2) if impressions else 0.0
    language = language_split(pages)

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
        "## Priority Spanish query targets for the guide generator",
        "",
    ])
    if spanish_targets:
        lines.extend(f"- {t}" for t in spanish_targets)
    else:
        lines.append("- No uncovered Spanish guide-intent queries met the threshold this week. Existing Spanish targets are unchanged.")
    if comparison:
        windows = (
            ("Last 28 days", f"{start.isoformat()} to {end.isoformat()}", comparison.get("period28")),
            ("Previous 28 days", f"{(start - timedelta(days=28)).isoformat()} to {(start - timedelta(days=1)).isoformat()}", comparison.get("period28")),
            ("Last 7 days", f"{(end - timedelta(days=6)).isoformat()} to {end.isoformat()}", comparison.get("period7")),
            ("Previous 7 days", f"{(end - timedelta(days=13)).isoformat()} to {(end - timedelta(days=7)).isoformat()}", comparison.get("period7")),
        )
        lines.extend([
            "",
            "## Period comparison",
            "",
            "Rolling windows end on the report end date; the two 28-day windows and the two 7-day windows are adjacent.",
            "",
            "| Window | Dates | Clicks | Impressions | CTR | Position |",
            "|---|---|---:|---:|---:|---:|",
        ])
        for label, dates, block in windows:
            if not block:
                continue
            key = "current" if label.startswith("Last") else "previous"
            m = block.get(key, {})
            lines.append(
                f"| {label} | {dates} | {m.get('clicks', 0)} | {m.get('impressions', 0)} | {m.get('ctrPercent', 0.0)}% | {m.get('position', 0)} |"
            )
        delta = (comparison.get("period28") or {}).get("delta", {})
        if delta:
            lines.extend([
                "",
                f"- Change, last 28 days vs previous 28 days: {delta.get('clicks', 0):+d} clicks, "
                f"{delta.get('impressions', 0):+d} impressions, {delta.get('ctrPercent', 0.0):+}% CTR, "
                f"{delta.get('position', 0.0):+} average position (lower is better).",
            ])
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
        "## Language split",
        "",
        "| Language | Clicks | Click share | Impressions | Impression share |",
        "|---|---:|---:|---:|---:|",
        f"| English (/en/) | {language.get('en', {}).get('clicks', 0)} | {language.get('en', {}).get('clickSharePercent', 0.0)}% | {language.get('en', {}).get('impressions', 0)} | {language.get('en', {}).get('impressionSharePercent', 0.0)}% |",
        f"| Spanish (/es/) | {language.get('es', {}).get('clicks', 0)} | {language.get('es', {}).get('clickSharePercent', 0.0)}% | {language.get('es', {}).get('impressions', 0)} | {language.get('es', {}).get('impressionSharePercent', 0.0)}% |",
        "",
        "## Search appearance",
        "",
        "| Appearance | Clicks | Impressions | Position |",
        "|---|---:|---:|---:|",
        *(top(appearances or [], 8, "searchAppearance")),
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
        "- Period comparisons use adjacent Search Console windows, not forecasts.",
        "- Language split groups page rows by `/es/` paths; pages missing from the page rows are excluded.",
        "- Query targets exclude existing guide coverage and non-English queries.",
        "- Spanish targets live in `tools/keyword-targets-es.txt`; new guides must still pass the review and duplication gates.",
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
        "comparison": comparison or {},
        "languageSplit": language,
        "searchAppearance": [
            {"appearance": (r.get("keys") or [""])[0], "clicks": row_metrics(r)[0], "impressions": row_metrics(r)[1], "position": row_metrics(r)[2]}
            for r in sorted(appearances or [], key=lambda r: (-int(r.get("impressions", 0) or 0), -int(r.get("clicks", 0) or 0)))[:20]
        ],
        "targets": targets,
        "spanishTargets": spanish_targets or [],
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
    accepted = next(
        q for q in (
            "best rare dragonfruit cologne for accountants",
            "best rare moonflower cologne for librarians",
        )
        if not query_is_covered(q, coverage, exact)
    )
    rows = [
        {"keys": [candidate], "clicks": 0, "impressions": 12, "position": 18},
        {"keys": [accepted], "clicks": 0, "impressions": 13, "position": 21},
        {"keys": ["clean fresh"], "clicks": 0, "impressions": 40, "position": 12},
        {"keys": ["everyday office"], "clicks": 0, "impressions": 30, "position": 14},
        {"keys": ["creed sizes"], "clicks": 0, "impressions": 25, "position": 16},
        {"keys": ["tom ford santal blush sample"], "clicks": 0, "impressions": 25, "position": 16},
        {"keys": ["lancome tresor midnight rose"], "clicks": 0, "impressions": 24, "position": 15},
        {"keys": ["best lancome tresor midnight rose guide"], "clicks": 0, "impressions": 18, "position": 20},
        {"keys": ["midnight rose lancome best guide"], "clicks": 0, "impressions": 16, "position": 19},
        {"keys": ["victoria secret perfume sizes"], "clicks": 0, "impressions": 14, "position": 22},
        {"keys": ["armaf autenticidad"], "clicks": 2, "impressions": 22, "position": 8},
        {"keys": ["how to verify armaf"], "clicks": 0, "impressions": 20, "position": 12},
        {"keys": ["bleu de chanel vs dior sauvage"], "clicks": 0, "impressions": 30, "position": 10},
    ]
    targets = select_targets(rows, coverage, exact)
    assert candidate in targets, targets
    for rejected in (
        "clean fresh", "everyday office", "creed sizes", "tom ford santal blush sample",
        "lancome tresor midnight rose", "midnight rose lancome best guide",
        "armaf autenticidad", "how to verify armaf", "bleu de chanel vs dior sauvage",
    ):
        assert rejected not in targets, (rejected, targets)
    assert "best lancome tresor midnight rose guide" in targets, targets
    assert "victoria secret perfume sizes" in targets, targets
    assert accepted in targets, targets
    assert len(targets) == len(set(targets)), targets
    cmp = compare_metrics(
        {"clicks": 60, "impressions": 12000, "position": 30.0},
        {"clicks": 85, "impressions": 16850, "position": 31.5},
    )
    assert cmp["current"] == {"clicks": 60, "impressions": 12000, "ctrPercent": 0.5, "position": 30.0}, cmp
    assert cmp["previous"]["ctrPercent"] == 0.5, cmp
    assert cmp["delta"] == {"clicks": -25, "impressions": -4850, "ctrPercent": 0.0, "position": -1.5}, cmp
    empty = compare_metrics({}, {})
    assert empty["delta"] == {"clicks": 0, "impressions": 0, "ctrPercent": 0.0, "position": 0}, empty
    split = language_split([
        {"keys": ["https://www.perfumeregistry.com/es/guias/como-comprobar-fragancias-de-armaf"], "clicks": 12, "impressions": 289, "position": 7.6},
        {"keys": ["https://www.perfumeregistry.com/guides/hugo-boss-vs-calvin-klein"], "clicks": 2, "impressions": 125, "position": 6.3},
        {"keys": ["https://www.perfumeregistry.com/brand/dior"], "clicks": 1, "impressions": 49, "position": 46.7},
    ])
    assert split["totalClicks"] == 15 and split["totalImpressions"] == 463, split
    assert split["es"]["clicks"] == 12 and split["es"]["impressions"] == 289, split
    assert split["es"]["clickSharePercent"] == 80.0 and split["es"]["impressionSharePercent"] == 62.42, split
    assert split["en"]["clickSharePercent"] == 20.0 and split["en"]["impressionSharePercent"] == 37.58, split
    zeros = language_split([])
    assert zeros["es"]["clickSharePercent"] == 0.0 and zeros["totalClicks"] == 0, zeros
    es_accepted = next(
        q for q in (
            "cuanto dura lattafa asad",
            "cuanto dura armaf club de nuit",
            "cuanto dura hugo boss bottled",
        )
        if spanish_topic_is_new(q, coverage, exact)
    )
    es_rows = rows + [
        {"keys": [es_accepted], "clicks": 0, "impressions": 15, "position": 14},
        {"keys": ["mejor perfume para hombre"], "clicks": 0, "impressions": 40, "position": 10},
        {"keys": ["how to verify armaf"], "clicks": 0, "impressions": 20, "position": 18},
        {"keys": ["best original cologne for men"], "clicks": 0, "impressions": 25, "position": 12},
    ]
    es_targets = select_spanish_targets(es_rows, coverage, exact)
    assert es_accepted in es_targets, es_targets
    for rejected in ("mejor perfume para hombre", "how to verify armaf", "best original cologne for men", "bleu de chanel vs dior sauvage"):
        assert rejected not in es_targets, (rejected, es_targets)
    assert len(es_targets) == len(set(es_targets)), es_targets
    print(json.dumps({"selftest": "pass", "targets": targets, "spanishTargets": es_targets, "comparison": cmp, "languageSplit": split}))


def main() -> int:
    if "--selftest" in sys.argv:
        selftest()
        return 0

    site_url = os.getenv("GSC_SITE_URL") or DEFAULT_SITE
    service = build_service()
    coverage, exact = existing_coverage()
    targets = [line.strip() for line in TARGETS_FILE.read_text(encoding="utf-8").splitlines() if line.strip()] if TARGETS_FILE.exists() else []
    spanish_targets = [line.strip() for line in TARGETS_ES_FILE.read_text(encoding="utf-8").splitlines() if line.strip()] if TARGETS_ES_FILE.exists() else []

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
        appearances = gsc_query(service, site_url, start, end, ["searchAppearance"], 50)
        sitemaps = service.sitemaps().list(siteUrl=site_url).execute().get("sitemap", [])
        total = total_rows[0] if total_rows else {}
        previous_rows = gsc_query(service, site_url, start - timedelta(days=28), start - timedelta(days=1), [], 1)
        week_rows = gsc_query(service, site_url, end - timedelta(days=6), end, [], 1)
        previous_week_rows = gsc_query(service, site_url, end - timedelta(days=13), end - timedelta(days=7), [], 1)
        comparison = {
            "period28": compare_metrics(total, previous_rows[0] if previous_rows else {}),
            "period7": compare_metrics(week_rows[0] if week_rows else {}, previous_week_rows[0] if previous_week_rows else {}),
        }
        new_targets = select_targets(queries, coverage, exact)
        if new_targets:
            targets = new_targets
            TARGETS_FILE.parent.mkdir(parents=True, exist_ok=True)
            TARGETS_FILE.write_text("\n".join(targets) + "\n", encoding="utf-8")
        new_spanish_targets = select_spanish_targets(queries, coverage, exact)
        if new_spanish_targets:
            spanish_targets = new_spanish_targets
            TARGETS_ES_FILE.parent.mkdir(parents=True, exist_ok=True)
            TARGETS_ES_FILE.write_text("\n".join(spanish_targets) + "\n", encoding="utf-8")
        write_report(site_url, start, end, total, queries, pages, countries, devices, sitemaps, targets, comparison=comparison, appearances=appearances, spanish_targets=spanish_targets)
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
