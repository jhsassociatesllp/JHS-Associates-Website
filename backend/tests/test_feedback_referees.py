"""Run: python tests/test_feedback_referees.py (needs mongomock-motor; no real database, no email).

Feedback form: referees need the submitter's confirmation, a referee gets a privacy notice before first use and
can object (their details are erased and never stored again), and a testimonial is only publishable with its own tick.
"""
import asyncio
import io
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient
from openpyxl import load_workbook

from app.auth import deps
from app.config.settings import settings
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
    sent.append((to, subject, html))
    return True


email_service._send_email = capture
client = TestClient(app)
failed = 0


def check(name, cond, extra=""):
    global failed
    failed += 0 if cond else 1
    print(("PASS " if cond else "FAIL ") + name, "" if cond else extra)


def run(coro):
    return asyncio.run(coro)


def feedback_docs():
    async def go():
        return [d async for d in db["feedback"].find({}).sort("created_at", 1)]
    return run(go())


def sign_in(role):
    app.dependency_overrides[deps.get_current_admin] = lambda: AdminInDB(id="1", email="hr@example.com", password="x", role=role, name="HR")


def form(*items, referees=(), testimonial="Excellent work by the team.", name="Asha Rao"):
    n = consent_notices.NOTICES["feedback"]
    return {"client_name": "Acme Ltd", "nature_of_assignment": "Statutory audit", "name": name, "designation": "CFO",
            "testimonial": testimonial, "references": list(referees),
            "consent": True, "consent_version": n["consent_version"], "notice_version": n["notice_version"], "consent_items": list(items)}


REF = {"company_name": "Beta Ltd", "name_designation": "Dev Mehta, Director", "phone": "9876543210", "email": "dev@beta.example"}


def post(body):
    netutil._hits.clear()
    return client.post("/api/feedback/", json=body)


# ── the submitter must confirm the referees' permission ──────────────────────
r = post(form("handle_request", referees=[REF]))
check("a referee without the confirmation is refused", r.status_code == 422 and "permission" in r.text, r.text[:200])
check("nothing was stored", not feedback_docs())
r = post(form("handle_request", referees=[{"company_name": "", "name_designation": "", "phone": "", "email": ""}]))
check("an empty referee row needs no confirmation", r.status_code == 201, r.text[:200])
r = post(form("handle_request", "referees_permission", referees=[REF], name="Meera Shah"))
check("with the confirmation it is accepted", r.status_code == 201, r.text[:200])
doc = [d for d in feedback_docs() if d["name"] == "Meera Shah"][0]
ref = doc["references"][0]
check("the referee is stored with an id, not yet contacted", ref["ref_id"] and ref["contact_status"] == "not_contacted", ref)
check("empty rows are not stored", len(feedback_docs()[0]["references"]) == 0)
record = run(db["consent_records"].find_one({"form_id": "feedback", "name": "Meera Shah"}))
check("consent record lists the confirmation", "referees_permission" in record["purposes_agreed"], record["purposes_agreed"])

# ── testimonial publication consent ──────────────────────────────────────────
check("testimonial without its tick: stored as not given", doc["testimonial_publication"]["consent"] is False, doc.get("testimonial_publication"))
post(form("handle_request", "publish_testimonial", name="Ravi Kumar"))
ravi = [d for d in feedback_docs() if d["name"] == "Ravi Kumar"][0]
check("testimonial with its tick: publishable", ravi["testimonial_publication"]["consent"] is True)
post(form("handle_request", "publish_testimonial", name="No Words", testimonial=""))
nowords = [d for d in feedback_docs() if d["name"] == "No Words"][0]
check("ticking publication with no testimonial gives nothing to publish", nowords["testimonial_publication"]["consent"] is False)
old = {k: v for k, v in doc.items() if k not in ("_id", "testimonial_publication")}
old.update({"name": "Before Release", "testimonial": "Old words", "references": []})
run(db["feedback"].insert_one(old))

sign_in(AdminRole.HR_ADMIN)
listing = {d["name"]: d for d in client.get("/api/feedback/").json()}
check("admin list: ticked testimonial shows consent", listing["Ravi Kumar"]["testimonial_publication"]["consent"] is True)
check("admin list: old testimonial has no record of consent", listing["Before Release"]["testimonial_publication"] is None)

wb = load_workbook(io.BytesIO(client.get("/api/export/feedback").content))
sheet = list(wb.active.iter_rows(values_only=True))
header = list(sheet[0])
col = header.index("Publication consent")
by_name = {row[header.index("Submitted by")]: row for row in sheet[1:]}
check("export: given / not given / not recorded", by_name["Ravi Kumar"][col] == "Given" and "NOT GIVEN" in by_name["Meera Shah"][col]
      and "NOT RECORDED" in by_name["Before Release"][col], [by_name[n][col] for n in by_name])
check("export: referees stay in the last column", header[-1] == "References" and "[notice not sent yet]" in by_name["Meera Shah"][-1], by_name["Meera Shah"][-1])

# ── the notice to a referee ──────────────────────────────────────────────────
fid, rid = str(doc["_id"]), ref["ref_id"]
url = f"/api/feedback/{fid}/references/{rid}/notice"
check("notice needs a login", (app.dependency_overrides.pop(deps.get_current_admin), client.post(url).status_code)[1] == 401)
sign_in(AdminRole.ADMIN)
check("content admin cannot send it", client.post(url).status_code == 403)
sign_in(AdminRole.HR_ADMIN)
r = client.post(url)
check("not sent while Legal's wording is a placeholder", r.status_code == 409 and not any(m[0] == "dev@beta.example" for m in sent), r.text)

consent_notices.REFEREE_NOTICE["approved"] = True       # as it will be once Legal's wording is in
sent.clear()
r = client.post(url)
check("notice is sent to the referee's own address", r.status_code == 200 and len(sent) == 1 and sent[0][0] == "dev@beta.example", r.text)
body = sent[0][2]
check("it says who gave the details and what is held", "Meera Shah" in body and "Dev Mehta, Director" in body and "9876543210" in body)
check("it has the erase link", f"#object={fid}.{rid}." in body)
stored = [d for d in feedback_docs() if d["name"] == "Meera Shah"][0]["references"][0]
check("the stored copy holds only a hash of the link", len(stored["token_hash"]) == 64 and stored["token_hash"] not in body)
mine = [d for d in client.get("/api/feedback/").json() if d["name"] == "Meera Shah"][0]["references"][0]
check("status shows notice sent, with a date", mine["contact_status"] == "notice_sent" and mine["notice_sent_at"], mine)
check("the secret is never returned", "token_hash" not in str(client.get("/api/feedback/").json()))
check("sending twice is refused", client.post(url).status_code == 409)
check("an unknown referee is refused", client.post(f"/api/feedback/{fid}/references/nope/notice").status_code == 404)

# ── the referee objects ──────────────────────────────────────────────────────
token = body.split(f"#object={fid}.{rid}.")[1].split('"')[0]
bad = client.post("/api/feedback/referee-objection", json={"feedback_id": fid, "ref_id": rid, "token": "wrong"})
check("a wrong link is refused and nothing erased", bad.status_code == 400 and [d for d in feedback_docs() if d["name"] == "Meera Shah"][0]["references"][0]["email"])
# the same person named by a second client
post(form("handle_request", "referees_permission", referees=[{**REF, "email": "DEV@beta.example", "company_name": "Beta again"}], name="Second Client"))
r = client.post("/api/feedback/referee-objection", json={"feedback_id": fid, "ref_id": rid, "token": token})
check("objection accepted", r.status_code == 200 and r.json() == {"erased": True}, r.text)
for d in feedback_docs():
    for x in d["references"]:
        if x.get("contact_status") == "objected":
            check(f"erased in {d['name']}'s feedback", not any(x.get(k) for k in ("company_name", "name_designation", "phone", "email")), x)
objected = [x for d in feedback_docs() for x in d["references"] if x.get("contact_status") == "objected"]
check("both records of that person are marked objected", len(objected) == 2, objected)
check("clicking again gives the same answer", client.post("/api/feedback/referee-objection", json={"feedback_id": fid, "ref_id": rid, "token": token}).status_code == 200)
check("no address is kept, only a one-way hash", "dev@beta" not in str(run(db["referee_suppressions"].find_one({}))))
mine = [d for d in client.get("/api/feedback/").json() if d["name"] == "Meera Shah"][0]["references"][0]
check("admin sees objected, with no details", mine["contact_status"] == "objected" and not mine["email"] and not mine["phone"], mine)
sent.clear()
check("cannot send them a notice now", client.post(url).status_code == 409 and not sent)
rows = list(load_workbook(io.BytesIO(client.get("/api/export/feedback").content)).active.iter_rows(values_only=True))
check("export shows objected, not the details", any("OBJECTED - DO NOT CONTACT" in str(r[-1]) for r in rows[1:]) and "dev@beta" not in str(rows))

# a later submission naming the same address is stored as objected from the start
post(form("handle_request", "referees_permission", referees=[REF], name="Third Client"))
third = [d for d in feedback_docs() if d["name"] == "Third Client"][0]["references"][0]
check("someone who objected is never stored again", third["contact_status"] == "objected" and not third["email"], third)

# ── switch off: the form works as before ─────────────────────────────────────
settings.consent_notices_enabled = False
r = client.post("/api/feedback/", json={"client_name": "Acme", "nature_of_assignment": "Audit", "name": "Old Style", "designation": "CFO",
                                       "references": [REF], "testimonial": "Fine", "consent": True, "consent_version": "form-2026-10"})
check("with the notices off the old form still works", r.status_code == 201, r.text[:200])
check("and there is no publication record (not recorded)", [d for d in feedback_docs() if d["name"] == "Old Style"][0].get("testimonial_publication") is None)

print("\nALL PASSED" if not failed else f"\n{failed} FAILED")
sys.exit(1 if failed else 0)
