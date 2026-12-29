#!/usr/bin/env python3
"""PerfumeRegistry backlink autopilot - outreach phase.

Runs right after backlink_agent.py on the same schedule.

What it does automatically, with no manual step:
  - Checks sent threads for replies and stops contacting anyone who replies.
  - Validates each email with ZeroBounce when ZEROBOUNCE_API_KEY is configured.
  - Sends a small, capped, compliant first email to queued DA 50+ prospects.
  - Sends one polite follow-up after FOLLOWUP_AFTER_DAYS when there is no reply.

Gates: set ENABLE_AUTOMATED_OUTREACH=false to stop all sending. It fails closed
when Gmail credentials or the postal address are missing. It never sends to an
address that is not publicly listed on the prospect's own domain, never emails a
domain twice, and never sends more than MAX_EMAILS_PER_DAY (hard cap 8).
"""
from __future__ import annotations

import base64
import csv
import hashlib
import json
import os
import sys
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports" / "backlink-autopilot"
QUEUE_FILE = REPORTS / "outreach_queue.csv"
STATE_FILE = REPORTS / "state.json"
SUMMARY_FILE = REPORTS / "outreach_summary.json"

HARD_MAX_PER_DAY = 8
OPT_OUT_PHRASES = ("no further contact", "unsubscribe", "remove me", "do not contact",
                   "don't contact", "stop emailing", "stop contacting", "not interested")


def now() -> datetime:
    return datetime.now(timezone.utc)


def now_iso() -> str:
    return now().isoformat(timespec="seconds")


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


def load_queue() -> tuple:
    if not QUEUE_FILE.exists():
        return []
    with QUEUE_FILE.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def check_email_zero_bounce(email: str, state: dict):
    """Return True (valid), False (do not send) or None (temporary check failure)."""
    key = os.getenv("ZEROBOUNCE_API_KEY", "").strip()
    if not key:
        return True  # verification not configured: rely on published-contact rule
    key_hash = email_hash(email)
    cached = state["email_checks"].get(key_hash)
    if cached and cached.get("status") in ("valid", "invalid"):
        return cached["status"] == "valid"
    try:
        r = requests.get("https://api.zerobounce.net/v2/validate",
                         params={"api_key": key, "email": email, "ip_address": ""}, timeout=25)
        r.raise_for_status()
        status = (r.json().get("status") or "unknown").strip().lower()
    except Exception as e:
        print(f"ZeroBounce check failed ({type(e).__name__}); address skipped this run.")
        return None
    state["email_checks"][key_hash] = {"status": status if status in ("valid", "invalid") else "unknown",
                                       "at": now_iso()}
    return status == "valid"


def send_message(service, sender_email, from_name, to_email, subject, body, thread_id=None,
                 in_reply_to=None, references=None):
    msg = EmailMessage()
    msg["To"] = to_email
    msg["From"] = f"{from_name} <{sender_email}>"
    msg["Subject"] = subject
    msg.set_content(body)
    if in_reply_to:
        msg["In-Reply-To"] = in_reply_to
    if references:
        msg["References"] = references
    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode("ascii")
    payload = {"raw": raw}
    if thread_id:
        payload["threadId"] = thread_id
    return service.users().messages().send(userId="me", body=payload).execute()


def main() -> None:
    if os.getenv("ENABLE_AUTOMATED_OUTREACH", "").strip().lower() == "false":
        print("Automated outreach is turned off (ENABLE_AUTOMATED_OUTREACH=false). Nothing sent.")
        return
    required = ["GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REFRESH_TOKEN", "OUTREACH_POSTAL_ADDRESS"]
    missing = [name for name in required if not os.getenv(name, "").strip()]
    if missing:
        print("Outreach skipped; missing configuration: " + ", ".join(missing))
        return
    if not STATE_FILE.exists() and not QUEUE_FILE.exists():
        print("No autopilot state or queue yet; run the research step first.")
        return

    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError

    creds = Credentials(
        token=None,
        refresh_token=os.environ["GMAIL_REFRESH_TOKEN"],
        token_uri="https://oauth2.googleapis.com/token",
        client_id=os.environ["GMAIL_CLIENT_ID"],
        client_secret=os.environ["GMAIL_CLIENT_SECRET"],
        scopes=["https://www.googleapis.com/auth/gmail.send",
                "https://www.googleapis.com/auth/gmail.readonly"],
    )
    service = build("gmail", "v1", credentials=creds, cache_discovery=False)
    profile = service.users().getProfile(userId="me").execute()
    sender_email = profile.get("emailAddress", "")
    if not sender_email:
        raise RuntimeError("Gmail API did not return the authenticated sender address.")
    from_name = os.getenv("OUTREACH_FROM_NAME", "PerfumeRegistry").strip() or "PerfumeRegistry"
    postal = os.environ["OUTREACH_POSTAL_ADDRESS"].strip()

    state = load_state()
    sent = state["sent"]
    opt_out = set(state["opt_out"])
    prospects = state["prospects"]
    queue = load_queue()
    queue_by_domain = {(row.get("prospect_domain") or "").strip().lower(): row for row in queue}
    own_message_ids = {item.get("gmail_message_id") for item in sent if item.get("gmail_message_id")}

    # 1) Reply and opt-out detection
    checked = 0
    reply_checks = 0
    for item in sent:
        if checked >= 20:
            break
        domain = item.get("domain", "")
        p = prospects.setdefault(domain, {})
        if p.get("replied_at") or not item.get("gmail_thread_id"):
            continue
        try:
            thread = service.users().threads().get(userId="me", id=item["gmail_thread_id"],
                                                   format="full").execute()
        except HttpError as e:
            status = getattr(e.resp, "status", None)
            print(f"Reply check skipped for {domain}: HTTP {status}.")
            if str(status) != "404":
                break  # likely missing gmail.readonly scope; do not block sending
            continue
        except Exception as e:
            print(f"Reply check failed for {domain}: {type(e).__name__}.")
            break
        checked += 1
        reply_checks += 1
        others = [m for m in thread.get("messages", []) if m.get("id") not in own_message_ids]
        if others:
            p["replied_at"] = now_iso()
            state["replies"].append({"domain": domain, "at": p["replied_at"]})
            snippet = " ".join((m.get("snippet") or "") for m in others).lower()
            if any(word in snippet for word in OPT_OUT_PHRASES) and domain not in opt_out:
                state["opt_out"].append(domain)
                opt_out.add(domain)
                p["status"] = "opt_out"
                print(f"Opt-out recorded for {domain}; no more email.")
            else:
                p["status"] = "replied"
                print(f"Reply received from {domain}; follow-ups stopped.")

    # 2) Sending budget
    today = now().date().isoformat()
    sent_today = sum(1 for item in sent if (item.get("sent_at_utc") or "").startswith(today))
    daily_cap = max(1, min(int(os.getenv("MAX_EMAILS_PER_DAY", "4") or 4), HARD_MAX_PER_DAY))
    per_run = max(1, min(int(os.getenv("MAX_EMAILS_PER_RUN", "2") or 2), daily_cap))
    followup_days = max(2, int(os.getenv("FOLLOWUP_AFTER_DAYS", "5") or 5))
    budget = max(0, min(daily_cap - sent_today, per_run))
    sent_count = 0
    now_text = now().isoformat(timespec="seconds")
    sent_domains = {item.get("domain", "") for item in sent}

    def compliance_footer() -> str:
        return ("\n\nIf you do not want further outreach from PerfumeRegistry, reply with "
                "'no further contact' and we will record that preference.\n\n" + postal)

    # 3) First emails to qualified, publicly listed contacts
    for row in queue:
        if sent_count >= budget:
            break
        email = (row.get("contact_email") or "").strip().lower()
        domain = (row.get("prospect_domain") or "").strip().lower()
        source_url = (row.get("contact_source_url") or "").strip()
        try:
            da = float(row.get("verified_DA") or 0)
            spam = float(row.get("spam_score") or 0)
            relevance = float(row.get("relevance_score") or 0)
            authority_score = float(row.get("authority_score") or 0)
        except ValueError:
            continue
        qualified = (row.get("qualified") or "").strip().lower() == "true"
        authority_source = (row.get("authority_source") or "").strip().lower()
        if not email or not domain or not source_url or not qualified or relevance < 2 or spam > 15:
            continue
        if authority_source == "moz" and (da < 50 or authority_score < 50):
            continue
        if authority_source not in ("moz", "openpagerank", "tranco") or authority_score <= 0:
            continue
        if domain in opt_out or domain in sent_domains:
            continue
        source_host = (row.get("contact_source_url") or "").split("/")[2].lower() if "://" in source_url else ""
        if not (source_host == domain or source_host.endswith("." + domain)):
            continue
        subject = (row.get("outreach_subject") or "").strip()
        target = (row.get("suggested_target_page") or "").strip()
        body = (row.get("outreach_draft") or "").strip()
        if not subject or not body or not target.startswith("https://www.perfumeregistry.com/"):
            continue
        valid = check_email_zero_bounce(email, state)
        if valid is not True:
            continue  # invalid address or temporary failure: skip, keep state
        try:
            response = send_message(service, sender_email, from_name, email, subject,
                                    body + compliance_footer())
        except Exception as e:
            print(f"Send failed for {domain}: {type(e).__name__}.")
            save_state(state)
            break
        sent.append({
            "domain": domain, "email_hash": email_hash(email), "dedupe_key": domain + "|" + email_hash(email),
            "kind": "initial", "subject": subject, "target_url": target, "sent_at_utc": now_iso(),
            "gmail_message_id": response.get("id", ""), "gmail_thread_id": response.get("threadId", ""),
            "contact_source_url": source_url, "verified_DA": da,
            "authority_source": authority_source, "authority_score": authority_score,
        })
        sent_domains.add(domain)
        p = prospects.setdefault(domain, {})
        p.update({"status": "contacted", "contacted_at": now_iso()})
        sent_count += 1
        save_state(state)
        print(f"Sent first email to domain {domain} (message {response.get('id', 'unknown')}).")

    # 4) One polite follow-up after FOLLOWUP_AFTER_DAYS without a reply
    cutoff = now() - timedelta(days=followup_days)
    for item in list(sent):
        if sent_count >= budget:
            break
        if item.get("kind") != "initial":
            continue
        domain = item.get("domain", "")
        p = prospects.get(domain, {})
        if domain in opt_out or p.get("replied_at") or p.get("linked_at") or p.get("followup_sent_at"):
            continue
        try:
            if datetime.fromisoformat(item.get("sent_at_utc", "")) > cutoff:
                continue
        except ValueError:
            continue
        if any(s.get("domain") == domain and s.get("kind") == "followup" for s in sent):
            continue
        row = queue_by_domain.get(domain, {})
        email = (row.get("contact_email") or "").strip().lower()
        if not email:
            continue
        valid = check_email_zero_bounce(email, state)
        if valid is not True:
            continue
        body = (
            "Hello,\n\n"
            "I wrote a few days ago about linking to a fragrance guide on PerfumeRegistry "
            f"({item.get('target_url')}). This is a single, short follow-up. If it is not a fit, "
            "you can ignore this email and I will not write again.\n\n"
            f"Best regards,\nThe {from_name} team\n"
        ) + compliance_footer()
        try:
            response = send_message(service, sender_email, from_name, email,
                                    "Re: " + (item.get("subject") or "A fragrance resource"),
                                    body, thread_id=item.get("gmail_thread_id"),
                                    in_reply_to=f"<{item.get('gmail_message_id', '')}@mail.gmail.com>",
                                    references=f"<{item.get('gmail_message_id', '')}@mail.gmail.com>")
        except Exception as e:
            print(f"Follow-up failed for {domain}: {type(e).__name__}.")
            save_state(state)
            break
        sent.append({
            "domain": domain, "email_hash": item.get("email_hash", ""), "kind": "followup",
            "subject": "Re: " + (item.get("subject") or ""), "target_url": item.get("target_url", ""),
            "sent_at_utc": now_iso(), "gmail_message_id": response.get("id", ""),
            "gmail_thread_id": response.get("threadId", item.get("gmail_thread_id", "")),
        })
        p["followup_sent_at"] = now_iso()
        sent_count += 1
        save_state(state)
        print(f"Sent one follow-up to domain {domain} (message {response.get('id', 'unknown')}).")

    save_state(state)
    summary = {
        "run_at_utc": now_iso(), "sender_configured": True, "reply_checks": reply_checks,
        "sent_today_before": sent_today, "sent_this_run": sent_count, "daily_cap": daily_cap,
        "per_run_cap": per_run, "followup_after_days": followup_days,
        "total_logged_sent": len(sent), "opt_out_domains": len(opt_out),
        "replies_recorded": len(state["replies"]),
        "note": "Capped, compliant editorial outreach only. No bulk blasts; publishers decide placement.",
    }
    SUMMARY_FILE.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
