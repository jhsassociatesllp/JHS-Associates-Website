"""Run: python tests/test_consent_dispute.py (needs mongomock-motor; no real database, no email).

"I never agreed to this": starting from nothing but an email address, an admin must be able to show the
consent record for every form that person sent, including the notice version they saw.
Also: the view-only Grievance Officer role, a failed record write, and that nothing erases the records.
"""
import asyncio
import csv
import io
import logging
import os
import sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from bson import ObjectId
from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient
from pypdf import PdfWriter

from app.auth import deps
from app.config.settings import settings
from app.controllers import applicant as applicant_ctrl, career as career_ctrl, consent_record, otp as otp_ctrl, retention
from app.database import connection
from app.main import app
from app.schemas.admin import AdminInDB, AdminRole
from app.services import email_service
from app.utils import consent_notices, ratelimit, retention_rules

connection.db.client = AsyncMongoMockClient()
db = connection.get_database()
settings.consent_notices_enabled = True
settings.privacy_tools_enabled = True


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


async def fake_job(*a, **k):
    return {"id": "job-1", "title": "Associate", "description": "d", "requirements": []}


async def fake_score(*a, **k):
    return {"score": 50, "status": "ok", "match": "fair", "threshold": 60, "components": {}, "matched_keywords": [], "missing_keywords": []}


career_ctrl.create_application_with_resume = fake_application
career_ctrl.get_job = fake_job
career_ctrl.score_resume_bytes = fake_score
career_ctrl.ats.candidate_tips = lambda r: []

PERSON = "asha@example.com"       # the address the dispute starts from
ACCOUNT = "asha.account@example.com"
app.dependency_overrides[deps.get_current_user] = lambda: {"id": "u1", "email": ACCOUNT, "name": "Asha Rao", "is_verified": True}
# the enquiry form also accepts guests; here the sender is signed in
app.dependency_overrides[deps.get_optional_user] = app.dependency_overrides[deps.get_current_user]
client = TestClient(app)
failed = 0


def check(name, cond, extra=""):
    global failed
    failed += 0 if cond else 1
    print(("PASS " if cond else "FAIL ") + name, "" if cond else extra)


def run(coro):
    return asyncio.run(coro)


def rows(collection, **query):
    async def go():
        return [d async for d in db[collection].find(query)]
    return run(go())


def ticks(form, *items):
    notice = consent_notices.NOTICES[form]
    return {"consent": True, "consent_version": notice["consent_version"], "notice_version": notice["notice_version"],
            "consent_items": list(items)}


def as_form(fields):
    return {k: ("true" if v is True else v) for k, v in fields.items()}


pdf_bytes = io.BytesIO()
writer = PdfWriter()
writer.add_blank_page(200, 200)
writer.write(pdf_bytes)
PDF = {"resume": ("cv.pdf", pdf_bytes.getvalue(), "application/pdf")}


async def make_event():
    start = datetime.now(timezone.utc) + timedelta(days=10)
    doc = {"_id": ObjectId(), "title": "Tax seminar", "event_type": "Seminar", "summary": "s", "description": "d",
           "start_at": start, "end_at": start + timedelta(hours=2), "mode": "online", "status": "published",
           "registered": 0, "capacity": 0, "registration_open": True,
           "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)}
    await db["events"].insert_one(doc)
    return str(doc["_id"])


event_id = run(make_event())
phone = "9876543210"

# ── one person sends every form ──────────────────────────────────────────
sent = {
    "contact": client.post("/api/contact/", json={"name": "Asha Rao", "email": PERSON, "phone": phone,
                           "message": "Please call me back soon.", **ticks("contact", "handle_request")}),
    "proposal": client.post("/api/proposal/", json={"first_name": "Asha", "last_name": "Rao", "email": PERSON,
                            "inquiry_reason": "General inquiry", "subject": "Audit help", "message": "Need an audit proposal.",
                            **ticks("proposal", "handle_request")}),
    "alumni": client.post("/api/alumni/", json={"first_name": "Asha", "last_name": "Rao", "email": PERSON, "company": "Acme",
                          "designation": "Manager", "tenure": "2 years", "last_role": "Associate", **ticks("alumni", "handle_request")}),
    "feedback": client.post("/api/feedback/", json={"client_name": "Acme Ltd", "nature_of_assignment": "Statutory audit",
                            "name": "Asha Rao", "designation": "CFO", **ticks("feedback", "handle_request")}),
    "appointment": client.post("/api/appointments/", headers={"X-OTP-Token": "t"}, json={"mobile": phone, "full_name": "Asha Rao",
                               "email": PERSON, "speciality": "Taxation", **ticks("appointment", "handle_request")}),
    "consultation_request": client.post("/api/consulting/requests", json={"appointment_type": "discovery_call",
                                        "partner_name": "A Partner", **ticks("consultation_request", "handle_request")}),
    "career_application": client.post("/api/careers/applications/upload", files=PDF, data=as_form({"full_name": "Asha Rao",
                                      "email": PERSON, "phone": phone, "highest_qualification": "Graduate", "profile": "Fresher",
                                      "how_heard": "LinkedIn", **ticks("career_application", "handle_application")})),
    "resume_check": client.post("/api/careers/ats-check", files=PDF,
                                data={"job_id": "job-1", **as_form(ticks("resume_check", "check_resume"))}),
    "signup": client.post("/api/auth/signup", json={"first_name": "Asha", "last_name": "Rao", "email": PERSON,
                          "password": "a-long-password-1", "agree_terms": True, **ticks("signup", "create_account")}),
    "event_registration": client.post(f"/api/events/{event_id}/register", json={"name": "Asha Rao", "email": PERSON,
                                      "phone": phone, **ticks("event_registration", "handle_registration")}),
    "rights_request": client.post("/api/rights/requests", json={"request_type": "access", "name": "Asha Rao", "email": PERSON,
                                  "description": "Please send me what you hold about me.", **ticks("rights_request", "handle_request")}),
}
for form, response in sent.items():
    check(f"sent: {form}", response.status_code in (200, 201), f"{response.status_code} {response.text[:300]}")
check("every form that exists was tried", set(sent) == set(consent_notices.NOTICES))


# ── the Grievance Officer answers the dispute ────────────────────────────
def sign_in(role):
    app.dependency_overrides[deps.get_current_admin] = lambda: AdminInDB(
        id="1", email="officer@example.com", password="x", role=role, name="Officer")


sign_in(AdminRole.GRIEVANCE_OFFICER)


def search(text):
    r = client.get("/api/consent-records", params={"search": text, "limit": 200})
    return {i["form_id"]: i for i in r.json()["items"]}


# forms that need a sign-in are stored under the account's address as well
by_typed, by_account = search(PERSON), search(ACCOUNT)
found = {**by_account, **by_typed}
no_address = {"feedback"}                       # the feedback form asks for no email address
signed_in_only = {"consultation_request", "resume_check"}   # they only know the account's address
check("by the typed address: every form that asked for one", set(by_typed) == set(sent) - no_address - signed_in_only, sorted(by_typed))
check("by the account address: every signed-in form",
      set(by_account) == {"proposal", "appointment", "career_application"} | signed_in_only, sorted(by_account))
found.update(search("Asha Rao"))
check("with the name too, all forms are found", set(found) == set(sent), sorted(set(sent) - set(found)))

for form, record in sorted(found.items()):
    notice = consent_notices.NOTICES[form]
    complete = all([record["record_id"], record["created_at_ist"], record["name"], record["submission_reference"],
                    record["notice_version"] == notice["notice_version"], record["consent_text_version"] == notice["consent_version"],
                    record["purposes_agreed"], record["notice_text"], record["consent_text"]])
    check(f"complete record: {form}", complete, record)
check("optional purposes left unticked are recorded as refused",
      found["signup"]["purposes_refused"] == ["publications"] and found["feedback"]["purposes_refused"] == ["referees_permission", "publish_testimonial"])

r = client.get("/api/consent-records/export", params={"search": PERSON})
table = list(csv.DictReader(io.StringIO(r.content.decode("utf-8-sig"))))
check("the same records export to CSV with the notice wording", r.status_code == 200 and len(table) == len(by_typed)
      and all(row["notice_version"] and row["notice_text"] for row in table), r.status_code)
check("the export is logged against the officer", rows("admin_audit_log", kind="export")[0]["actor"] == "officer@example.com")

# ── that role can do nothing else ────────────────────────────────────────
for path in ("/api/contact/", "/api/alumni/", "/api/feedback/", "/api/proposal/", "/api/careers/admin/applications",
             "/api/consulting/admin/requests", "/api/retention", "/api/csp-report",
             "/api/admin/contacts", "/api/admin/users", "/api/admin/audit-log"):
    status = client.get(path).status_code
    check(f"Grievance Officer refused: {path}", status == 403, status)
check("Grievance Officer works the rights queue and exports the register",
      client.get("/api/rights/admin").status_code == 200 and client.get("/api/rights/admin/export").status_code == 200)
check("but cannot mark records for erasure", client.post("/api/rights/admin/JHS-DR-X/mark-erasure").status_code == 403)
stats = client.get("/api/dashboard/stats").json()
check("dashboard gives that role no figures and no names",
      stats["content"] is None and stats["submissions"] is None and stats["recent"] == [], stats)
check("the records cannot be changed or deleted through the API",
      client.delete("/api/consent-records").status_code == 405 and client.post("/api/consent-records").status_code == 405)

# ── nothing erases them ──────────────────────────────────────────────────
check("not part of the retention engine", "consent_records" not in retention_rules.SOURCES
      and "consent_records" not in retention_rules.NO_RULE and "consent_records" in retention_rules.ALWAYS_KEPT)
count = len(rows("consent_records"))
run(retention.delete_account({"id": str(ObjectId()), "email": PERSON, "is_verified": True}))
check("deleting the account keeps the proof of consent", len(rows("consent_records")) == count)


# ── a record that cannot be written is loud in the log ───────────────────
class Capture(logging.Handler):
    messages = []

    def emit(self, record):
        self.messages.append((record.levelname, record.getMessage()))


logging.getLogger("consent").addHandler(Capture())
real = consent_record.get_database


class Broken:
    def __getitem__(self, name):
        raise RuntimeError("database unavailable")


consent_record.get_database = lambda: Broken()
r = client.post("/api/contact/", json={"name": "Asha Rao", "email": PERSON, "message": "A second enquiry from me today.",
                                       **ticks("contact", "handle_request")})
consent_record.get_database = real
check("the enquiry is still accepted", r.status_code == 201, r.text[:200])
check("and the missing record is logged as an error",
      any(level == "ERROR" and "CONSENT RECORD NOT SAVED" in text and "form=contact" in text for level, text in Capture.messages),
      Capture.messages)

print("\nALL PASSED" if not failed else f"\n{failed} FAILED")
sys.exit(1 if failed else 0)
