"""Run: python tests/test_consent_notices.py (needs mongomock-motor; no real database, no email).

Notice and separate consent ticks on every form: with the switch off the old forms work as before;
with it on, a submission without the current versions and every required tick is refused, optional
ticks never block, and the consent record keeps the exact words shown.
"""
import asyncio
import io
import os
import sys
from typing import get_args

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient
from pypdf import PdfWriter

from app.auth import deps
from app.config.settings import settings
from app.controllers import applicant as applicant_ctrl, career as career_ctrl, otp as otp_ctrl
from app.database import connection
from app.main import app
from app.schemas.appointment import Speciality
from app.schemas.career import ApplicantProfile, HowHeard, Qualification
from app.services import email_service
from app.utils import consent_notices, netutil, ratelimit

connection.db.client = AsyncMongoMockClient()
db = connection.get_database()


async def ok(*a, **k):
    return True


email_service._send_email = ok
email_service._send_email_one = ok
otp_ctrl.consume_token = ok
ratelimit.check = lambda *a, **k: None
app.dependency_overrides[deps.get_current_user] = lambda: {"id": "u1", "email": "member@example.com", "name": "Member"}

client = TestClient(app)
failed = 0


def check(name, cond, extra=""):
    global failed
    failed += 0 if cond else 1
    print(("PASS " if cond else "FAIL ") + name, "" if cond else extra)


def run(coro):
    return asyncio.run(coro)


def find(collection, **query):
    async def go():
        return [d async for d in db[collection].find(query)]
    return run(go())


def ticks(form_id, *items):
    notice = consent_notices.NOTICES[form_id]
    return {"consent": True, "consent_version": notice["consent_version"], "notice_version": notice["notice_version"],
            "consent_items": list(items)}


def contact(**extra):
    netutil._hits.clear()
    contact.n += 1
    return client.post("/api/contact/", json={"name": "Asha Rao", "email": "asha@example.com", "phone": "9876543210",
                                              "message": f"Please call me back, request {contact.n}.", **extra})


contact.n = 0
OLD = {"consent": True, "consent_version": "form-2026-10"}

# --- switched off (the live site) ---
settings.consent_notices_enabled = False
r = client.get("/api/consent-notices")
check("off: no notices are offered", r.json() == {"enabled": False, "forms": {}}, r.text)
check("off: the old form still works", contact(**OLD).status_code == 201)
check("off: its record is unchanged", find("consent_records", form_id="contact")[0]["notice_version"] is None)

# --- switched on (staging) ---
settings.consent_notices_enabled = True
forms = client.get("/api/consent-notices").json()["forms"]
check("on: every form has a notice and a required tick", len(forms) == 11 and all(
    f["notice"] and any(i["required"] for i in f["items"]) for f in forms.values()), list(forms))
check("unapproved wording is marked as a placeholder", all(
    "[Placeholder" in i["label"] for f in forms.values() if not f["approved"] for i in f["items"]))

r = contact(**OLD)
check("on: the old payload is refused", r.status_code == 422, r.text)
r = contact(**ticks("contact"))
check("on: a missing required tick is refused and named", r.status_code == 422 and "Please tick:" in r.text, r.text)
r = contact(**{**ticks("contact", "handle_request"), "notice_version": "contact-notice-unknown"})
check("on: an unknown notice version is refused", r.status_code == 422, r.text)
r = contact(**ticks("contact", "handle_request", "something_else"))
check("on: an unknown consent item is refused", r.status_code == 422, r.text)
before = len(find("contact_us"))
r = contact(**ticks("contact", "handle_request"))
check("on: with the required tick it is accepted", r.status_code == 201, r.text)
saved = find("contact_us")
check("refused submissions were never saved", len(saved) == before + 1)
check("the enquiry itself does not carry consent fields", not {"consent_items", "notice_version"} & set(saved[-1]))
record = find("consent_records", form_id="contact", submission_reference=r.json()["id"])[0]
check("record keeps the versions, ticks and exact words",
      record["notice_version"] == forms["contact"]["notice_version"] and record["purposes_agreed"] == ["handle_request"]
      and "Fields on this form" in record["notice_text"] and record["consent_text"] == forms["contact"]["items"][0]["label"], record)

# optional tick: refusing it does not block
netutil._hits.clear()
base = {"client_name": "Acme Ltd", "nature_of_assignment": "Audit", "name": "Ravi Shah", "designation": "CFO"}
r = client.post("/api/feedback/", json={**base, **ticks("feedback", "handle_request")})
check("optional purpose refused, form still accepted", r.status_code == 201, r.text)
rec = find("consent_records", form_id="feedback")
check("the refusal is recorded", rec and rec[0]["purposes_refused"] == ["referees_permission", "publish_testimonial"], rec)

# every other route refuses a submission with no ticks
netutil._hits.clear()
person = {"first_name": "Nina", "last_name": "Das", "email": "nina@example.com"}
others = {
    "proposal": ("/api/proposal/", {**person, "inquiry_reason": "Other", "subject": "Audit help", "message": "We need an audit this year."}),
    "alumni": ("/api/alumni/", {**person, "company": "Acme", "designation": "Manager", "tenure": "2018-2020", "last_role": "Senior"}),
    "consultation_request": ("/api/consulting/requests", {"partner_name": "A Partner", "appointment_type": "General Consultation"}),
}
for form_id, (url, body) in others.items():
    r = client.post(url, json={**body, "consent": True})
    check(f"{form_id}: refused without the notice ticks", r.status_code == 422, f"{r.status_code} {r.text[:200]}")
netutil._hits.clear()
r = client.post("/api/consulting/requests", json={**others["consultation_request"][1], **ticks("consultation_request", "handle_request")})
check("appointment with a partner: accepted with the tick and recorded",
      r.status_code == 201 and len(find("consent_records", form_id="consultation_request")) == 1, r.text[:200])

netutil._hits.clear()
booking = {"mobile": "9876543210", "full_name": "Nina Das", "email": "nina@example.com", "speciality": get_args(Speciality)[0], "consent": True}
r = client.post("/api/appointments/", json=booking)
check("book appointment: refused without the notice ticks", r.status_code == 422, r.text[:200])
netutil._hits.clear()
r = client.post("/api/appointments/", json={**booking, **ticks("appointment", "handle_request")})
check("book appointment: accepted with the tick and recorded",
      r.status_code == 201 and len(find("consent_records", form_id="appointment")) == 1, r.text[:200])

netutil._hits.clear()
ask = {"request_type": "access", "name": "Nina Das", "email": "nina@example.com", "description": "Please send me what you hold.", "consent": True}
settings.privacy_tools_enabled = True
r = client.post("/api/rights/requests", json=ask)
check("rights request: refused without the notice ticks", r.status_code == 422, r.text[:200])
netutil._hits.clear()
r = client.post("/api/rights/requests", json={**ask, **ticks("rights_request", "handle_request")})
check("rights request: accepted with the tick", r.status_code in (200, 201), r.text[:200])

writer, buffer = PdfWriter(), io.BytesIO()
writer.add_blank_page(width=200, height=200)
writer.write(buffer)
pdf = {"resume": ("cv.pdf", buffer.getvalue(), "application/pdf")}
r = client.post("/api/careers/ats-check", data={"job_id": "x"}, files=pdf)
check("resume check: refused before the file is read, without the tick", r.status_code == 422, r.text[:200])

# job application: a multipart upload, so the ticks arrive as repeated form fields
async def fake_application(data, **kw):
    return {"id": "app-1", "full_name": data.full_name, "email": data.email, "phone": data.phone, "status": "new",
            "created_at": "2026-12-01T00:00:00Z", "updated_at": "2026-12-01T00:00:00Z"}


career_ctrl.create_application_with_resume = fake_application
application = {"full_name": "Kiran Jain", "email": "member@example.com", "phone": "9876543210",
               "consent": "true"}
application.update(highest_qualification=get_args(Qualification)[0], profile=get_args(ApplicantProfile)[0], how_heard=get_args(HowHeard)[0])
netutil._hits.clear()
r = client.post("/api/careers/applications/upload", data=application, files=pdf)
check("job application: refused without the notice ticks", r.status_code == 422 and "out of date" in r.text, r.text[:300])
netutil._hits.clear()
t = ticks("career_application", "handle_application")
r = client.post("/api/careers/applications/upload", files=pdf, data={**application, "consent_version": t["consent_version"],
                "notice_version": t["notice_version"], "consent_items": t["consent_items"]})
rec = find("consent_records", form_id="career_application")
check("job application: accepted with the tick and recorded",
      r.status_code == 201 and rec and rec[0]["purposes_agreed"] == ["handle_application"], f"{r.status_code} {r.text[:300]}")

# sign-up
netutil._hits.clear()
account = {"first_name": "Mina", "last_name": "Roy", "email": "mina@example.com", "password": "Test-only-1234", "agree_terms": True}
r = client.post("/api/auth/signup", json=account)
check("sign-up: refused without the notice ticks, no account made", r.status_code == 422 and not find("users", email=account["email"]), r.text[:200])
r = client.post("/api/auth/signup", json={**account, **ticks("signup", "create_account")})
made = find("users", email=account["email"])
check("sign-up: made with the required tick; publications refused means no emails",
      r.status_code == 201 and made and made[0]["notify_new_insights"] is False, r.text[:200])

# Google: the notice step comes BEFORE the account exists
applicant_ctrl.verify_google_credential = lambda c: {"email": c, "sub": "g-" + c, "name": "Gita Pal", "email_verified": True}
r = client.post("/api/auth/google", json={"credential": "gita@example.com"})
check("Google, new person: asked to read and tick first", r.status_code == 428, r.text)
check("Google, new person: nothing created yet", not find("users", email="gita@example.com"))
r = client.post("/api/auth/google", json={"credential": "gita@example.com", **ticks("signup", "create_account", "publications")})
made = find("users", email="gita@example.com")
check("Google: account made after the tick, publications as chosen",
      r.status_code == 200 and made and made[0]["notify_new_insights"] is True
      and find("consent_records", email="gita@example.com"), r.text[:200])
r = client.post("/api/auth/google", json={"credential": "gita@example.com"})
check("Google: an existing account just signs in", r.status_code == 200, r.text)
for url, collection in (("/api/careers/auth/google", "career_applicants"), ("/api/consulting/auth/google", "consulting_users")):
    r = client.post(url, json={"credential": "newperson@example.com"})
    check(f"unused sign-in {url} creates nobody new", r.status_code == 403 and not find(collection, email="newperson@example.com"), r.text)

print("ALL PASSED" if not failed else f"{failed} FAILED")
sys.exit(1 if failed else 0)
