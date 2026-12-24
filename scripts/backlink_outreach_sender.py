#!/usr/bin/env python3
"""Send a small, bounded batch of relevant outreach using Gmail API OAuth.

Fails closed unless explicitly enabled and all required credentials/compliance
configuration exist. Only sends to publicly listed addresses attached to
verified DA>=50 prospects, once per address/domain, with a daily cap.
"""
from __future__ import annotations
import base64, csv, json, os, sys
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"
DRAFTS = REPORTS / "outreach_drafts.csv"
STATE = REPORTS / "outreach_sent.json"

def main():
    if os.getenv("ENABLE_AUTOMATED_OUTREACH", "").strip().lower() != "true":
        print("Automated outreach disabled; set ENABLE_AUTOMATED_OUTREACH=true to enable.")
        return
    required = ["GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REFRESH_TOKEN", "OUTREACH_POSTAL_ADDRESS"]
    missing = [name for name in required if not os.getenv(name, "").strip()]
    if missing:
        print("Automated outreach skipped; missing required configuration: " + ", ".join(missing))
        return
    if not DRAFTS.exists():
        print("No outreach_drafts.csv found; nothing to send.")
        return

    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build

    creds = Credentials(
        token=None,
        refresh_token=os.environ["GMAIL_REFRESH_TOKEN"],
        token_uri="https://oauth2.googleapis.com/token",
        client_id=os.environ["GMAIL_CLIENT_ID"],
        client_secret=os.environ["GMAIL_CLIENT_SECRET"],
        scopes=["https://www.googleapis.com/auth/gmail.send"],
    )
    service = build("gmail", "v1", credentials=creds, cache_discovery=False)
    profile = service.users().getProfile(userId="me").execute()
    sender_email = profile.get("emailAddress", "")
    if not sender_email:
        raise RuntimeError("Gmail API did not return the authenticated sender address.")

    state = json.loads(STATE.read_text(encoding="utf-8")) if STATE.exists() else {"sent": []}
    sent = state.setdefault("sent", [])
    today = datetime.now(timezone.utc).date().isoformat()
    sent_today = sum(1 for item in sent if item.get("sent_at_utc", "").startswith(today))
    cap = max(1, min(int(os.getenv("MAX_EMAILS_PER_DAY", "3")), 5))
    if sent_today >= cap:
        print(f"Daily outreach cap reached ({sent_today}/{cap}); no email sent.")
        return

    sent_keys = {item.get("dedupe_key", "") for item in sent}
    sent_count = 0
    with DRAFTS.open(newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for row in rows:
        if sent_today + sent_count >= cap:
            break
        email = (row.get("contact_email") or "").strip().lower()
        domain = (row.get("prospect_domain") or "").strip().lower()
        source_url = (row.get("contact_source_url") or "").strip()
        try:
            da = float(row.get("verified_DA") or 0)
        except ValueError:
            da = 0
        if not email or not domain or not source_url or da < 50:
            continue
        source_host = urlparse(source_url).hostname or ""
        if not (source_host == domain or source_host.endswith("." + domain)):
            continue
        dedupe_key = domain + "|" + email
        if dedupe_key in sent_keys:
            continue
        subject = (row.get("outreach_subject") or "").strip()
        target = (row.get("suggested_target_page") or "").strip()
        body = (row.get("outreach_draft") or "").strip()
        if not subject or not target.startswith("https://www.perfumeregistry.com/") or not body:
            continue
        body += (
            "\n\nIf you do not want further outreach from PerfumeRegistry, reply with "
            "'no further contact' and we will record that preference.\n\n"
            + os.environ["OUTREACH_POSTAL_ADDRESS"].strip()
        )
        msg = EmailMessage()
        msg["To"] = email
        msg["From"] = sender_email
        msg["Subject"] = subject
        msg.set_content(body)
        raw = base64.urlsafe_b64encode(msg.as_bytes()).decode("ascii")
        response = service.users().messages().send(userId="me", body={"raw": raw}).execute()
        record = {
            "domain": domain, "email": email, "dedupe_key": dedupe_key,
            "target_url": target, "sent_at_utc": datetime.now(timezone.utc).isoformat(),
            "gmail_message_id": response.get("id", ""), "gmail_thread_id": response.get("threadId", ""),
            "contact_source_url": source_url, "verified_DA": da,
        }
        sent.append(record)
        sent_keys.add(dedupe_key)
        sent_count += 1
        # Persist after each successful send to reduce duplicate risk if a later send fails.
        STATE.write_text(json.dumps(state, indent=2), encoding="utf-8")
        print(f"Sent to {email}; Gmail message ID {response.get('id', 'unavailable')}")

    print(json.dumps({"sender": sender_email, "sent_today_before": sent_today,
                      "sent_this_run": sent_count, "daily_cap": cap,
                      "total_logged_sent": len(sent)}, indent=2))

if __name__ == "__main__":
    main()
