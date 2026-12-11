"""Run: python tests/test_consent_records.py (needs mongomock-motor; no real database, no email).

Proof of consent: every form that has a tick leaves a record saying who, when, which form and
which wording; no tick means no record; only Super Admin / HR Admin can read or export them.
"""
import asyncio
import csv
import io
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from bson import ObjectId
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient

from app.auth import deps
from app.database import connection
from app.main import app
from app.schemas.admin import AdminInDB, AdminRole
from app.services import email_service
from app.controllers import career as career_ctrl, otp as otp_ctrl
from app.utils import ratelimit

connection.db.client = AsyncMongoMockClient()
db = connection.get_database()


async def no_email(*a, **k):
    return True


email_service._send_email = no_email
email_service._send_email_one = no_email
ratelimit.check = lambda *a, **k: None


async def fake_consume(*a, **k):
    return None


otp_ctrl.consume_token = fake_consume


async def fake_application(data, **kw):
    return {"id": "app-1", "full_name": data.full_name, "email": data.email, "phone": data.phone, "status": "new",
            "created_at": "2026-12-01T00:00:00Z", "updated_at": "2026-12-01T00:00:00Z"}


career_ctrl.create_application_with_resume = fake_application
app.dependency_overrides[deps.get_current_user] = lambda: {"id": "u1", "email": "member@example.com", "name": "Member"}

client = TestClient(app)
failed = 0


def check(name, cond, extra=""):
    global failed
    failed += 0 if cond else 1
    print(("PASS " if cond else "FAIL ") + name, "" if cond else extra)


def records(**query):
    async def go():
        return [d async for d in db["consent_records"].find(query)]
    return asyncio.run(go())


PAGE = {"referer": "https://jhsassociates.in/contact?utm=x&email=leak@example.com", "user-agent": "test-browser"}
contact = {"name": "Asha Rao", "email": "Asha@Example.com", "phone": "9876543210", "message": "Please call me back soon.",
           "consent": True, "consent_version": "form-2026-10"}

r = client.post("/api/contact/", json=contact, headers=PAGE)
rec = records(form_id="contact")
check("contact: saved and recorded", r.status_code == 201 and len(rec) == 1, r.text[:200])
if rec:
    one = rec[0]
    check("record says who and which submission", one["name"] == "Asha Rao" and one["email"] == "asha@example.com"
          and one["submission_reference"] == r.json()["id"], one)
    check("record holds the exact wording shown", one["consent_text_version"] == "form-2026-10"
          and one["consent_text"].startswith("I agree to the Privacy Policy"), one)
    check("page is the path only (no query string)", one["source_page"] == "/contact" and one["user_agent"] == "test-browser", one)
    check("no notice is claimed (none is shown yet)", one["notice_version"] is None)

async def stored_contact():
    return await db["contact_us"].find_one({})
check("submission itself is stored as before (no new fields)", "consent_version" not in asyncio.run(stored_contact()))

before = len(records())
r = client.post("/api/contact/", json={**contact, "consent": False, "message": "No tick on this one at all."})
check("no tick -> refused, nothing recorded", r.status_code == 422 and len(records()) == before, r.status_code)
r = client.post("/api/contact/", json={**contact, "consent_version": "made-up", "message": "Unknown wording version here."})
check("unknown wording version -> refused", r.status_code == 422 and len(records()) == before, r.status_code)
old_page = {k: v for k, v in contact.items() if k != "consent_version"}
r = client.post("/api/contact/", json={**old_page, "message": "Sent by a page opened earlier."})
rec = records(consent_text_version=None)
check("page without a version still works; wording is not guessed", r.status_code == 201 and len(rec) == 1 and rec[0]["consent_text"] is None, r.text[:200])

r = client.post("/api/proposal/", json={"first_name": "Bilal", "last_name": "Khan", "email": "bilal@example.com",
                                        "inquiry_reason": "General inquiry", "subject": "Audit help", "message": "Need an audit proposal.",
                                        "consent": True, "consent_version": "form-2026-10"})
check("proposal: recorded", r.status_code == 201 and records(form_id="proposal")[0]["name"] == "Bilal Khan", r.text[:200])

r = client.post("/api/alumni/", json={"first_name": "Chitra", "last_name": "Iyer", "email": "chitra@example.com", "company": "Acme",
                                      "designation": "Manager", "tenure": "2 years", "last_role": "Associate",
                                      "consent": True, "consent_version": "form-2026-10"})
check("alumni: recorded", r.status_code == 201 and records(form_id="alumni")[0]["name"] == "Chitra Iyer", r.text[:200])

r = client.post("/api/feedback/", json={"client_name": "Acme Ltd", "nature_of_assignment": "Statutory audit", "name": "Dev Mehta",
                                        "designation": "CFO", "consent": True, "consent_version": "form-2026-10"})
check("feedback: recorded", r.status_code == 201 and records(form_id="feedback")[0]["name"] == "Dev Mehta", r.text[:300])

r = client.post("/api/appointments/", json={"mobile": "9876543210", "full_name": "Esha Nair", "email": "esha@example.com",
                                            "speciality": "Taxation", "consent": True, "consent_version": "form-2026-10"},
                headers={"X-OTP-Token": "t"})
check("appointment: recorded", r.status_code == 201 and records(form_id="appointment")[0]["phone"] == "9876543210", r.text[:300])

form = {"full_name": "Farah Ali", "email": "farah@example.com", "phone": "9876543210", "highest_qualification": "Graduate",
        "profile": "Fresher", "how_heard": "LinkedIn", "consent": "true", "consent_version": "form-2026-10"}
r = client.post("/api/careers/applications/upload", data=form, files={"resume": ("cv.pdf", b"%PDF-1.4\n" + b"0" * 400, "application/pdf")})
check("job application: recorded", r.status_code == 201 and records(form_id="career_application")[0]["submission_reference"] == "app-1", r.text[:300])


async def make_event():
    from datetime import datetime, timedelta, timezone
    start = datetime.now(timezone.utc) + timedelta(days=10)
    doc = {"_id": ObjectId(), "title": "Tax seminar", "event_type": "Seminar", "summary": "s", "description": "d", "start_at": start,
           "end_at": start + timedelta(hours=2), "mode": "online", "status": "published", "registered": 0, "capacity": 0,
           "registration_open": True, "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)}
    await db["events"].insert_one(doc)
    return str(doc["_id"])


event_id = asyncio.run(make_event())
r = client.post(f"/api/events/{event_id}/register", json={"name": "Gita Shah", "email": "gita@example.com", "phone": "9876543210",
                                                          "consent": True, "consent_version": "event-2026-10"})
rec = records(form_id="event_registration")
check("event registration: recorded with the event wording", r.status_code == 201 and rec and rec[0]["consent_text"].startswith("I agree that JHS may contact me about this event"), r.text[:300])

signup = {"first_name": "Hari", "last_name": "Das", "email": "hari@example.com", "password": "a-long-password-1", "consent_version": "signup-2026-10"}
r = client.post("/api/auth/signup", json={**signup, "agree_terms": False})
check("sign-up without the tick -> refused by the server", r.status_code == 422 and not records(form_id="signup"), r.status_code)
r = client.post("/api/auth/signup", json={**signup, "agree_terms": True})
rec = records(form_id="signup")
check("sign-up: recorded", r.status_code == 201 and rec and rec[0]["purposes_agreed"] == ["terms_and_privacy_policy"], r.text[:300])
check("no password in the record", rec and "a-long-password-1" not in str(rec))

# ── admin view and export ────────────────────────────────────────────────
r = client.get("/api/consent-records")
check("no login -> 401", r.status_code == 401, r.status_code)


def sign_in(role):
    app.dependency_overrides[deps.get_current_admin] = lambda: AdminInDB(id="1", email="boss@example.com", password="x", role=role, name="Boss")


sign_in(AdminRole.ADMIN)
check("content admin -> 403", client.get("/api/consent-records").status_code == 403 and client.get("/api/consent-records/export").status_code == 403)
sign_in(AdminRole.HR_ADMIN)
r = client.get("/api/consent-records", params={"search": "ASHA@"})
check("search by part of an email, any case", r.status_code == 200 and r.json()["total"] == 2, r.text[:300])
r = client.get("/api/consent-records", params={"form_id": "alumni"})
check("filter by form", r.json()["total"] == 1 and r.json()["items"][0]["record_id"], r.text[:200])
r = client.get("/api/consent-records", params={"search": ".*"})
check("search text is not treated as a pattern", r.json()["total"] == 0, r.text[:200])

client.post("/api/contact/", json={**contact, "name": "=HYPERLINK(1)", "email": "x@example.com", "message": "Spreadsheet formula in a name."})
sign_in(AdminRole.SUPER_ADMIN)
r = client.get("/api/consent-records/export")
rows = list(csv.DictReader(io.StringIO(r.content.decode("utf-8-sig"))))
check("CSV export has every record", r.status_code == 200 and len(rows) == len(records()) and "attachment" in r.headers["content-disposition"], r.status_code)
check("CSV neutralises spreadsheet formulas", any(row["name"] == "'=HYPERLINK(1)" for row in rows), [row["name"] for row in rows])


async def audit():
    return [d async for d in db["admin_audit_log"].find({"kind": "export"})]


log = asyncio.run(audit())
check("the export itself is logged", len(log) == 1 and log[0]["actor"] == "boss@example.com", log)

print("\nALL PASSED" if not failed else f"\n{failed} FAILED")
sys.exit(1 if failed else 0)
