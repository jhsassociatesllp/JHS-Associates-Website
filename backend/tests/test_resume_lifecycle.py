"""Run: python tests/test_resume_lifecycle.py (needs mongomock-motor and a PDF library; no real database, no email).

Careers résumés: both upload points need the visitor's consent before the file is read, a check-only upload leaves
nothing behind, a stored application résumé is labelled and carries its erasure deadline, and the file and everything
read from it go together when the retention engine erases the application.
"""
import asyncio
import io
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
from app.controllers import career as career_ctrl, retention
from app.database import connection
from app.main import app
from app.schemas.admin import AdminInDB, AdminRole
from app.services import email_service
from app.utils import consent_notices, netutil

connection.db.client = AsyncMongoMockClient()
db = connection.get_database()
settings.consent_notices_enabled = True
sent = []


async def capture(to, name, subject, html, *a, **k):
    sent.append(to)
    return True


email_service._send_email = capture


class FakeBucket:
    """mongomock has no GridFS: this stores a file the way GridFS does, one entry plus its pieces."""
    def __init__(self, database, bucket_name="fs"):
        self.name = bucket_name

    async def upload_from_stream(self, filename, data, metadata=None):
        files = (await db[self.name + ".files"].insert_one({"filename": filename, "length": len(data), "metadata": metadata or {}})).inserted_id
        await db[self.name + ".chunks"].insert_one({"files_id": files, "n": 0, "data": data})
        return files


career_ctrl.AsyncIOMotorGridFSBucket = FakeBucket
app.dependency_overrides[deps.get_current_user] = lambda: {"id": "u1", "email": "asha.account@example.com", "name": "Asha Rao", "is_verified": True}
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


def snapshot():
    """How many documents each collection holds, apart from the consent proof and bookkeeping."""
    async def go():
        return {n: await db[n].count_documents({}) for n in await db.list_collection_names()}
    return run(go())


pdf = io.BytesIO()
writer = PdfWriter()
writer.add_blank_page(200, 200)
writer.write(pdf)
PDF = {"resume": ("cv.pdf", pdf.getvalue(), "application/pdf")}
job = run(db["career_jobs"].insert_one({"title": "Audit Associate", "department": "Audit", "location": "Mumbai", "employment_type": "Full time",
                                        "experience": "0-2 years", "description": "Statutory audit work", "status": "open", "keywords": ["audit", "tally"],
                                        "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)})).inserted_id
JOB = str(job)


def form(form_id, items):
    n = consent_notices.NOTICES[form_id]
    return {"consent": "true" if items else "false", "consent_version": n["consent_version"],
            "notice_version": n["notice_version"], "consent_items": list(items)}


# ── the notice names the processing, in both places ──────────────────────────
for form_id in ("resume_check", "career_application"):
    headings = [p["heading"] for p in consent_notices.NOTICES[form_id]["notice"]]
    check(f"{form_id}: notice has sections for how the résumé is processed and what is taken from it",
          "How your resume is processed" in headings and "What is taken from it" in headings, headings)
check("other forms are unchanged", "How your resume is processed" not in [p["heading"] for p in consent_notices.NOTICES["contact"]["notice"]])

# ── check only: consent first, and nothing is kept ───────────────────────────
before = snapshot()
r = client.post("/api/careers/ats-check", files=PDF, data={"job_id": JOB, **form("resume_check", [])})
check("no consent: the file is refused before it is read", r.status_code == 422 and snapshot() == before, r.text[:200])
r = client.post("/api/careers/ats-check", files=PDF, data={"job_id": JOB})
check("an old page sending no consent is refused too", r.status_code == 422, r.text[:200])
r = client.post("/api/careers/ats-check", files=PDF, data={"job_id": JOB, **form("resume_check", ["check_resume"])})
check("with consent the match is delivered", r.status_code == 200 and "score" in r.json(), r.text[:200])
after = snapshot()
changed = {n: after.get(n, 0) - before.get(n, 0) for n in after if after.get(n, 0) != before.get(n, 0)}
check("and the only thing kept is the proof of consent", changed == {"consent_records": 1}, changed)
check("no résumé file, no chunks, no parsed profile", not rows("career_resumes.files") and not rows("career_resumes.chunks") and not rows("career_applications"))
check("the proof of consent holds the purpose and notice version", rows("consent_records", form_id="resume_check")[0]["purposes_agreed"] == ["check_resume"])

# ── an application: stored, labelled, with a visible deadline ────────────────
application_fields = {"job_id": JOB, "full_name": "Asha Rao", "email": "asha@example.com", "phone": "9876543210",
                      "highest_qualification": "Graduate", "profile": "Fresher", "how_heard": "LinkedIn"}
netutil._hits.clear()
r = client.post("/api/careers/applications/upload", files=PDF, data={**application_fields, **form("career_application", [])})
check("application without consent is refused and nothing stored", r.status_code == 422 and not rows("career_applications") and not rows("career_resumes.files"), r.text[:200])
netutil._hits.clear()
r = client.post("/api/careers/applications/upload", files=PDF, data={**application_fields, **form("career_application", ["handle_application"])})
check("application with consent is accepted", r.status_code == 201, r.text[:300])
app_doc = rows("career_applications")[0]
file_doc = rows("career_resumes.files")[0]
record = rows("consent_records", form_id="career_application")[0]
meta = file_doc["metadata"]
check("the file is labelled with its origin, application, consent record and rule",
      meta["origin"] == "application" and meta["application_id"] == str(app_doc["_id"]) and meta["consent_record_id"] == str(record["_id"])
      and meta["retention_rule"] == "applications", meta)
check("the application points to its consent record", app_doc["consent_record_id"] == str(record["_id"]))
check("what was read from the résumé is stored on the application, so it goes with it", "ats_details" in app_doc and "ats_score" in app_doc)

app.dependency_overrides[deps.get_current_admin] = lambda: AdminInDB(id="1", email="hr@example.com", password="x", role=AdminRole.HR_ADMIN, name="HR")
listing = client.get("/api/careers/admin/applications").json()[0]
check("HR sees there is no deadline yet, and why", listing["retention"]["state"] == "open" and listing["retention"]["deadline"] is None
      and "Unsuccessful candidates: 1 year" in listing["retention"]["period"], listing["retention"])
r = client.patch(f"/api/careers/admin/applications/{app_doc['_id']}/status", json={"status": "rejected"})
retention_view = r.json()["retention"]
deadline = datetime.fromisoformat(retention_view["deadline"])
check("once rejected the deadline is one year on", r.status_code == 200 and retention_view["state"] == "scheduled"
      and abs((deadline - datetime.now(timezone.utc).replace(tzinfo=deadline.tzinfo)).days - 365) <= 1, retention_view)
tag_deadline = rows("career_resumes.files")[0]["metadata"]["retention_deadline"]
check("the label on the file carries the same deadline", tag_deadline is not None and abs((tag_deadline.replace(tzinfo=None) - deadline.replace(tzinfo=None)).total_seconds()) < 2, tag_deadline)
r = client.patch(f"/api/careers/admin/applications/{app_doc['_id']}/status", json={"status": "hired"})
check("an employee's record has no erase date", r.json()["retention"]["state"] == "held" and rows("career_resumes.files")[0]["metadata"]["retention_deadline"] is None)
client.patch(f"/api/careers/admin/applications/{app_doc['_id']}/status", json={"status": "rejected"})

# ── erasure: the file, its pieces and the reading of it go together, with a log entry ──
settings.retention_erasure_enabled = True
future = datetime.now(timezone.utc) + timedelta(days=366)
sent.clear()
run(retention.run(now=future))
check("the person is told two days before it is erased", "asha.account@example.com" in sent and rows("career_applications"))
run(retention.run(now=future + timedelta(hours=49)))
check("the application, its reading, the file and its pieces are gone",
      not rows("career_applications") and not rows("career_resumes.files") and not rows("career_resumes.chunks"))
log = rows("deletion_log")
check("the deletion log proves it, without the content", log and log[-1]["record_reference"] == str(app_doc["_id"]) and log[-1]["files_erased"] == 1
      and "Asha" not in str(log) and "asha" not in str(log).lower(), log)
check("the proof of consent stays", len(rows("consent_records", form_id="career_application")) == 1)
settings.retention_erasure_enabled = False

print("\nALL PASSED" if not failed else f"\n{failed} FAILED")
sys.exit(1 if failed else 0)
