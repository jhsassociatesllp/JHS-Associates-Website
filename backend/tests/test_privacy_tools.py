"""Run: python tests/test_privacy_tools.py (needs mongomock-motor; no real database, no email).

Rights / grievance requests, retention and erasure, a visitor's own account data, and CSP reports.
"""
import asyncio
import csv
import io
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from bson import ObjectId
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient

from app.auth import deps
from app.auth.security import create_access_token, get_password_hash
from app.config.settings import settings
from app.controllers import retention, rights_request
from app.database import connection
from app.main import app
from app.schemas.admin import AdminInDB, AdminRole
from app.services import email_service
from app.utils import netutil, ratelimit
from app.utils.retention_rules import RULES

connection.db.client = AsyncMongoMockClient()
db = connection.get_database()

sent = []          # every email that would have gone out
mail_works = True


async def fake_email(to, name, subject, html, *a, **k):
    if mail_works:
        sent.append((to, subject, html))
    return mail_works


email_service._send_email = fake_email
email_service._send_email_one = fake_email
ratelimit.check = lambda *a, **k: None

client = TestClient(app)
failed = 0
NOW = datetime.now(timezone.utc)


def check(name, cond, extra=""):
    global failed
    failed += 0 if cond else 1
    print(("PASS " if cond else "FAIL ") + name, "" if cond else extra)


def run(coro):
    return asyncio.run(coro)


def one(collection, **query):
    return run(db[collection].find_one(query))


def many(collection, **query):
    async def go():
        return [d async for d in db[collection].find(query)]
    return run(go())


def add(collection, **doc):
    return str(run(db[collection].insert_one(doc)).inserted_id)


def sign_in(role):
    app.dependency_overrides[deps.get_current_admin] = lambda: AdminInDB(id="1", email="officer@example.com", password="x", role=role, name="Officer")


def no_limits():
    netutil._hits.clear()


# ── the rights form is closed until it is switched on ───────────────────────
form = {"request_type": "access", "name": "Asha Rao", "email": "asha@example.com", "phone": "", "about": ["enquiry"],
        "description": "Please tell me what you hold. VISIT-EVIL-LINK", "consent": True, "consent_version": "form-2026-10"}
settings.privacy_tools_enabled = False
check("closed: config says so", client.get("/api/rights/config").json()["open"] is False)
check("closed: form refused, nothing stored", client.post("/api/rights/requests", json=form).status_code == 404 and not many("rights_requests"))
settings.privacy_tools_enabled = True

# ── every request type, without an account ──────────────────────────────────
references = {}
for kind in rights_request.TYPES:
    no_limits()
    sent.clear()
    r = client.post("/api/rights/requests", json={**form, "request_type": kind, "email": f"{kind}@example.com"})
    references[kind] = r.json().get("reference_id")
    mail = [m for m in sent if m[0] == f"{kind}@example.com"]
    check(f"{kind}: accepted, reference returned and emailed", r.status_code == 201 and len(mail) == 1 and references[kind] in mail[0][2], r.text[:200])

mail = [m for m in sent if m[0] == "grievance@example.com"][0][2]
check("acknowledgement states the published standard", "within ninety (90) days of receipt" in mail)
check("nothing the sender typed is in the email", "VISIT-EVIL-LINK" not in mail and "Asha Rao" not in mail)
check("the officer is told", any(m[0] == settings.grievance_officer_email for m in sent))
doc = one("rights_requests", reference_id=references["access"])
check("due date is 90 days from receipt", (doc["due_at"] - doc["created_at"]).days == 90 and doc["status"] == "verification_pending")
check("only a hash of the link is stored", "token_hash" in doc["verification"] and len(doc["verification"]["token_hash"]) == 64)
check("the tick is kept as proof of consent", len(many("consent_records", form_id="rights_request")) == len(rights_request.TYPES))

no_limits()
check("honeypot filled -> refused", client.post("/api/rights/requests", json={**form, "website": "x", "email": "bot@example.com"}).status_code == 400)
check("no tick -> refused", client.post("/api/rights/requests", json={**form, "consent": False}).status_code == 422)
codes = []
for i in range(4):
    netutil._hits = netutil._hits  # keep the per-address count, clear only the per-visitor ones
    for key in [k for k in netutil._hits if k.startswith("rights:m:") or k.startswith("rights:h:")]:
        netutil._hits.pop(key)
    codes.append(client.post("/api/rights/requests", json={**form, "email": "flood@example.com", "description": f"Request number {i} here."}).status_code)
check("one address can only be sent a few a day", codes == [201, 201, 201, 429], codes)

# ── confirming the email address, and withdrawal taking effect ──────────────
add("users", email="Withdrawal@example.com", first_name="W", notify_new_insights=True, is_verified=True)
no_limits()
sent.clear()
r = client.post("/api/rights/requests", json={**form, "request_type": "withdrawal", "email": "withdrawal@example.com", "description": "Stop emailing me please."})
reference = r.json()["reference_id"]
token = re.search(r"#confirm=" + reference + r"\.([\w-]+)", [m for m in sent if m[0] == "withdrawal@example.com"][0][2]).group(1)
check("a wrong token is refused", client.post("/api/rights/confirm", json={"reference_id": reference, "token": "nope"}).status_code == 400)
check("nothing changes before confirmation", one("users", email="Withdrawal@example.com")["notify_new_insights"] is True)
r = client.post("/api/rights/confirm", json={"reference_id": reference, "token": token})
check("link confirms the request", r.status_code == 200 and one("rights_requests", reference_id=reference)["status"] == "received", r.text[:200])
check("withdrawal switches update emails off", one("users", email="Withdrawal@example.com")["notify_new_insights"] is False)

# ── the queue ───────────────────────────────────────────────────────────────
check("queue needs a login", client.get("/api/rights/admin").status_code == 401)
sign_in(AdminRole.ADMIN)
check("content admin cannot see it", client.get("/api/rights/admin").status_code == 403)
sign_in(AdminRole.GRIEVANCE_OFFICER)
check("Grievance Officer can open the queue and the register", client.get("/api/rights/admin").status_code == 200
      and client.get("/api/rights/admin/export").status_code == 200)
sign_in(AdminRole.HR_ADMIN)
items = client.get("/api/rights/admin").json()["items"]
check("queue lists every request, soonest due first, without the secret", len(items) >= 7 and "token_hash" not in str(items)
      and [i["due_at"] for i in items] == sorted(i["due_at"] for i in items))
url = f"/api/rights/admin/{references['access']}"
check("cannot work on it before identity is confirmed", client.patch(url, json={"status": "in_progress"}).status_code == 409)
r = client.patch(url, json={"identity_proof": "Spoke on the phone number on file", "assigned_to": "gro@example.com"})
check("officer records what was relied on", r.status_code == 200 and r.json()["status"] == "received", r.text[:200])
client.patch(url, json={"status": "in_progress", "note": "Collecting the records"})
check("cannot close without an answer", client.patch(url, json={"status": "closed"}).status_code == 409)
client.patch(url, json={"status": "responded", "response_summary": "Summary of data sent by email"})
r = client.patch(url, json={"status": "closed"})
check("closed with a closing date", r.status_code == 200 and r.json()["closed_at"] and r.json()["days_left"] is None, r.text[:200])
rows = list(csv.DictReader(io.StringIO(client.get("/api/rights/admin/export").content.decode("utf-8-sig"))))
mine = [x for x in rows if x["reference_id"] == references["access"]][0]
check("register export holds the whole history", all(w in mine["history"] for w in ("Request submitted", "Identity accepted", "In progress", "Closed"))
      and mine["response_summary"] == "Summary of data sent by email", mine["history"])
add("contact_us", email="erasure@example.com", name="E", created_at=NOW)
held = client.get(f"/api/rights/admin/{references['erasure']}/records").json()["records"]
check("officer can see what is held for the address", any(h["collection"] == "contact_us" for h in held), held)
check("HR admin cannot mark records for erasure", client.post(f"/api/rights/admin/{references['erasure']}/mark-erasure").status_code == 403)
sign_in(AdminRole.SUPER_ADMIN)
check("not before identity is confirmed", client.post(f"/api/rights/admin/{references['erasure']}/mark-erasure").status_code == 409)
client.patch(f"/api/rights/admin/{references['erasure']}", json={"identity_proof": "Confirmed in writing"})
r = client.post(f"/api/rights/admin/{references['erasure']}/mark-erasure")
check("marked for erasure, nothing deleted yet", r.json()["marked"] == 1 and one("contact_us", email="erasure@example.com")["erase_requested_at"], r.text[:200])

# ── retention periods match the published Policy ────────────────────────────
policy = (Path(__file__).resolve().parents[2] / "frontend/src/components/legal/PrivacyPolicy.tsx").read_text(encoding="utf-8")
for key, rule in RULES.items():
    row = [line for line in policy.splitlines() if line.strip().startswith(f'["{rule["policy_purpose"]}"')]
    check(f"policy table agrees: {key}", len(row) == 1 and row[0].rstrip().rstrip(",").endswith(f'"{rule["policy_period"]}"]'), row)
frontend_rights = (Path(__file__).resolve().parents[2] / "frontend/src/data/privacyRights.ts").read_text(encoding="utf-8")
check("form, Policy and email use the same response sentence", rights_request.RESPONSE_STANDARD in frontend_rights)

# ── erasure ─────────────────────────────────────────────────────────────────
run(db["contact_us"].delete_many({}))
old, recent = NOW - timedelta(days=500), NOW - timedelta(days=30)
file_id = ObjectId()
add("career_resumes.files", _id=file_id, filename="cv.pdf")
add("career_resumes.chunks", files_id=file_id, data=b"PDF")
due_app = add("career_applications", full_name="Old Candidate", email="old@example.com", status="rejected", created_at=old, updated_at=old, resume_file_id=str(file_id))
hired = add("career_applications", full_name="Hired", email="hired@example.com", status="hired", created_at=old, updated_at=old)
undecided = add("career_applications", full_name="Undecided", email="un@example.com", status="new", created_at=old, updated_at=old)
new_rejected = add("career_applications", full_name="Recent", email="recent@example.com", status="rejected", created_at=recent, updated_at=recent)
message = add("contact_us", name="Msg", email="msg@example.com", message="secret text", created_at=old)
held_message = add("contact_us", name="Held", email="held@example.com", created_at=old, resolved_at=old, legal_hold="Court matter 12")
grievance = add("rights_requests", reference_id="OLD-1", email="g@example.com", status="closed", created_at=NOW - timedelta(days=1500), due_at=old, closed_at=NOW - timedelta(days=1200))

states = {r["id"]: r["state"] for r in run(retention.plan())}
check("deadlines worked out", states[due_app] == "due" and states[hired] == "held" and states[undecided] == "open"
      and states[new_rejected] == "scheduled" and states[message] == "open" and states[held_message] == "held" and states[grievance] == "due", states)

settings.retention_erasure_enabled = False
sent.clear()
result = run(retention.run())
check("switched off: nothing erased, written or emailed", result["erased"] == 0 and not sent and one("career_applications", _id=ObjectId(due_app))
      and "retention_due_at" not in one("career_applications", _id=ObjectId(due_app)))

check("overview is Super Admin only", (sign_in(AdminRole.HR_ADMIN), client.get("/api/retention").status_code)[1] == 403)
sign_in(AdminRole.SUPER_ADMIN)
overview = client.get("/api/retention").json()
check("overview shows rules, open records and categories without a rule", overview["erasure_enabled"] is False
      and any(r["id"] == message for r in overview["records"]) and any(n["label"] == "Alumni" for n in overview["no_rule"]))
r = client.post("/api/retention/resolve", json={"collection": "contact_us", "id": message})
check("a message can be marked resolved", r.status_code == 200 and {x["id"]: x["state"] for x in run(retention.plan())}[message] == "scheduled")
check("only retention collections can be changed", client.post("/api/retention/hold", json={"collection": "admins", "id": message, "reason": "x"}).status_code == 404)
run(db["contact_us"].update_one({"_id": ObjectId(message)}, {"$set": {"resolved_at": old}}))

settings.retention_erasure_enabled = True
mail_works = False
result = run(retention.run())
check("if the 48-hour notice cannot be sent, the record stays", one("career_applications", _id=ObjectId(due_app)) and result["failed"] >= 2, result)
mail_works = True
sent.clear()
result = run(retention.run())
check("notice first, erase later", any(m[0] == "old@example.com" for m in sent) and one("career_applications", _id=ObjectId(due_app)), result)
check("grievance record past 3 years is erased", not one("rights_requests", reference_id="OLD-1"))
run(retention.run(now=NOW + timedelta(hours=47)))
check("still there after 47 hours", bool(one("career_applications", _id=ObjectId(due_app))))
result = run(retention.run(now=NOW + timedelta(hours=49)))
check("erased after 48 hours, résumé included", not one("career_applications", _id=ObjectId(due_app)) and not many("career_resumes.files")
      and not many("career_resumes.chunks") and not one("contact_us", _id=ObjectId(message)), result)
check("holds, employees and open records untouched", one("career_applications", _id=ObjectId(hired)) and one("career_applications", _id=ObjectId(undecided))
      and one("career_applications", _id=ObjectId(new_rejected)) and one("contact_us", _id=ObjectId(held_message)))
log = many("deletion_log")
check("deletion log says what, when and why, without the content", any(e["record_reference"] == due_app and e["files_erased"] == 1 for e in log)
      and "secret text" not in str(log) and "old@example.com" not in str(log), log[:2])
settings.retention_erasure_enabled = False

# ── a visitor's own account ─────────────────────────────────────────────────
app.dependency_overrides.pop(deps.get_current_admin, None)
uid = add("users", email="member@example.com", first_name="M", last_name="N", password_hash=get_password_hash("right-password-1"),
          auth_provider="password", is_verified=False, status="active", created_at=NOW)
add("user_activity", user_id=uid, user_email="member@example.com", resource_title="White paper", created_at=NOW)
add("proposals", user_id=uid, email="member@example.com", subject="Mine", admin_note="internal note", created_at=NOW)
add("contact_us", email="member@example.com", message="somebody may have typed my address", created_at=NOW)
headers = {"Authorization": "Bearer " + create_access_token({"sub": "member@example.com", "uid": uid, "type": "site_user"})}
check("account data needs a sign-in", client.get("/api/account/export").status_code == 401)
r = client.get("/api/account/export", headers=headers)
data = r.json()
check("download holds the account's own records", r.status_code == 200 and data["proposal_requests"][0]["subject"] == "Mine" and data["downloads"], r.text[:300])
check("no password hash or staff note in it", "password_hash" not in r.text and "internal note" not in r.text)
check("unverified address: email-matched records are not handed over", "contact_messages" not in data)
check("wrong password -> not deleted", client.post("/api/account/delete", headers=headers, json={"confirm": "DELETE", "password": "wrong-one"}).status_code == 403)
check("must type DELETE", client.post("/api/account/delete", headers=headers, json={"confirm": "yes", "password": "right-password-1"}).status_code == 422)
r = client.post("/api/account/delete", headers=headers, json={"confirm": "DELETE", "password": "right-password-1"})
check("account and download history erased", r.status_code == 200 and not one("users", email="member@example.com") and not many("user_activity", user_id=uid), r.text[:200])
check("forms already sent are kept for their retention period", bool(many("proposals", user_id=uid)))
check("the old sign-in no longer works", client.get("/api/account/export", headers=headers).status_code == 401)

# ── CSP reports ─────────────────────────────────────────────────────────────
report = {"csp-report": {"effective-directive": "script-src", "blocked-uri": "https://bad.example/x.js?token=abc",
                         "document-uri": "https://jhsassociates.in/unsubscribe?token=SECRET"}}
for _ in range(2):
    r = client.post("/api/csp-report", content=__import__("json").dumps(report), headers={"Content-Type": "application/csp-report"})
rows = many("csp_reports")
check("report counted once per rule, origin and page", r.status_code == 204 and len(rows) == 1 and rows[0]["count"] == 2, rows)
check("no query strings are kept", "SECRET" not in str(rows) and "token" not in str(rows))
check("junk is ignored", client.post("/api/csp-report", content=b"not json", headers={"Content-Type": "application/csp-report"}).status_code == 204)
check("list is for Super Admin", client.get("/api/csp-report").status_code == 401)

print("\nALL PASSED" if not failed else f"\n{failed} FAILED")
sys.exit(1 if failed else 0)
