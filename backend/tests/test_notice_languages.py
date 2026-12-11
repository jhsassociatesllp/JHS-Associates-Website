"""Run: python tests/test_notice_languages.py (needs mongomock-motor; no real database, no email).

Notices in more than one language: only approved translation files are used, the language the person read is
recorded with their consent, a new language is a new file and nothing else, and a language with no approved text
falls back to English with the availability sentence. The translation text below is made-up TEST text, not a translation.
"""
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from mongomock_motor import AsyncMongoMockClient

from app.auth import deps
from app.config.settings import settings
from app.database import connection
from app.main import app
from app.schemas.admin import AdminInDB, AdminRole
from app.utils import consent_notices as cn, netutil

connection.db.client = AsyncMongoMockClient()
db = connection.get_database()
settings.consent_notices_enabled = True
client = TestClient(app)
app.dependency_overrides[deps.get_current_admin] = lambda: AdminInDB(id="1", email="o@example.com", password="x", role=AdminRole.SUPER_ADMIN, name="O")
failed = 0


def check(name, cond, extra=""):
    global failed
    failed += 0 if cond else 1
    print(("PASS " if cond else "FAIL ") + name, "" if cond else extra)


def entry(form_id, code, label_prefix):
    english = cn.NOTICES[form_id]
    return {"notice_version": f"{form_id}-notice-{code}-1", "consent_version": f"{form_id}-consent-{code}-1",
            "notice": [{"heading": f"[TEST {code}] {p['heading']}", "text": f"[TEST {code}] section {i}"} for i, p in enumerate(english["notice"])],
            "items": {item["id"]: f"[TEST {code}] {item['id']}" for item in english["items"]}}


def write(directory, code, **changes):
    data = {"language": code, "label": f"TEST-{code}", "approved": True, "forms": {"contact": entry("contact", code, "")}}
    data.update(changes)
    (Path(directory) / f"{code}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


def activate(directory):
    """Use a content folder, the way a restart would."""
    found = cn.load_translations(Path(directory))
    cn.LANGUAGES.clear(); cn.LANGUAGES.update(found["languages"])
    cn.TRANSLATIONS.clear(); cn.TRANSLATIONS.update(found["forms"])
    cn.CONSENT_VERSIONS.clear()
    cn.CONSENT_VERSIONS.update({n["consent_version"] for n in cn.NOTICES.values()})
    cn.CONSENT_VERSIONS.update({e["consent_version"] for f in found["forms"].values() for e in f.values()})


def post_contact(notice_version, consent_version, items=("handle_request",)):
    netutil._hits.clear()
    return client.post("/api/contact/", json={"name": "Asha Rao", "email": "asha@example.com", "phone": "9876543210",
                                              "message": "Please call me back soon.", "consent": True, "consent_version": consent_version,
                                              "notice_version": notice_version, "consent_items": list(items)})


real = Path(cn.CONTENT_DIR)
tmp = Path(tempfile.mkdtemp())
shutil.copy(real / "languages.json", tmp / "languages.json")

# ── as shipped: no approved translation yet ──────────────────────────────────
check("as shipped, the launch languages are listed", {"hi", "mr"} <= set(cn.LANGUAGES), cn.LANGUAGES)
check("as shipped, nothing is translated", not [f for f in real.glob("*.json") if f.name != "languages.json" and json.loads(f.read_text(encoding="utf-8")).get("approved")])
shipped = client.get("/api/consent-notices").json()
contact = shipped["forms"]["contact"]
check("the English notice is always offered and available", contact["languages"][0] == {"code": "en", "label": "English", "available": True})
check("Hindi and Marathi are offered but marked not available", {l["code"]: l["available"] for l in contact["languages"]} == {"en": True, "hi": False, "mr": False} and contact["translations"] == {})
check("the availability sentence comes from the content file", shipped["availability_statement"] == cn.AVAILABILITY_STATEMENT and "Legal" in cn.AVAILABILITY_STATEMENT)

# ── a language is added as content only ──────────────────────────────────────
write(tmp, "hi")
activate(tmp)
contact = client.get("/api/consent-notices").json()["forms"]["contact"]
check("an approved file makes Hindi available for that form", {l["code"]: l["available"] for l in contact["languages"]}["hi"] is True and "hi" in contact["translations"])
check("the other forms still fall back", not client.get("/api/consent-notices").json()["forms"]["alumni"]["translations"])
hi = contact["translations"]["hi"]
r = post_contact(hi["notice_version"], hi["consent_version"])
check("a visitor can consent on the Hindi notice", r.status_code == 201, r.text[:200])
import asyncio
rec = asyncio.run(db["consent_records"].find_one({"form_id": "contact"}))
check("the record names the language and keeps the words that were shown",
      rec["notice_language"] == "hi" and rec["notice_version"] == hi["notice_version"] and "[TEST hi]" in rec["notice_text"]
      and rec["consent_text"] == "[TEST hi] handle_request" and rec["consent_text_version"] == hi["consent_version"], rec)
english = cn.NOTICES["contact"]
r = post_contact(english["notice_version"], english["consent_version"])
check("English still works and is recorded as English", r.status_code == 201 and asyncio.run(db["consent_records"].count_documents({"notice_language": "en"})) == 1, r.text[:200])
r = post_contact(hi["notice_version"], english["consent_version"])
check("a notice from one language with the consent line of another is refused", r.status_code == 422, r.text[:200])
r = post_contact("contact-notice-fr-1", "contact-consent-fr-1")
check("a language that does not exist is refused", r.status_code == 422, r.text[:200])
r = post_contact(hi["notice_version"], hi["consent_version"], items=())
check("the required tick is still required in Hindi", r.status_code == 422 and "[TEST hi]" in r.text, r.text[:200])
check("the admin export has the language column", "notice_language" in client.get("/api/consent-records/export").content.decode("utf-8-sig").splitlines()[0])
check("the admin list shows the language", client.get("/api/consent-records").json()["items"][0]["notice_language"] in ("hi", "en"))

# ── adding Marathi needs only a file ─────────────────────────────────────────
write(tmp, "mr")
activate(tmp)
mr = client.get("/api/consent-notices").json()["forms"]["contact"]["translations"]["mr"]
r = post_contact(mr["notice_version"], mr["consent_version"])
check("a second language is added by a new file only", r.status_code == 201 and asyncio.run(db["consent_records"].count_documents({"notice_language": "mr"})) == 1, r.text[:200])
write(tmp, "ta")
(tmp / "languages.json").write_text(json.dumps({"availability_statement": "s", "languages": [{"code": "hi", "label": "x"}, {"code": "mr", "label": "y"}]}), encoding="utf-8")
activate(tmp)
check("a language file works even when not listed in the registry", "ta" in cn.LANGUAGES)

# ── files that must not be used ──────────────────────────────────────────────
for name, change, why in (
    ("ur", {"approved": False}, "not approved"),
    ("bn", {"forms": {"contact": {**entry("contact", "bn", ""), "items": {"wrong": "x"}}}}, "wrong consent lines"),
    ("gu", {"forms": {"contact": {**entry("contact", "gu", ""), "notice": [{"heading": "h", "text": "t"}]}}}, "too few sections"),
    ("kn", {"forms": {"contact": {**entry("contact", "kn", ""), "notice_version": cn.NOTICES["contact"]["notice_version"]}}}, "reuses the English version"),
    ("pa", {"language": "xx"}, "wrong language code"),
):
    write(tmp, name, **change)
(tmp / "te.json").write_text("{not json", encoding="utf-8")
activate(tmp)
check("files that are unapproved, broken or against the rules are ignored",
      not ({"ur", "bn", "gu", "kn", "pa", "te"} & {c for per in cn.TRANSLATIONS.values() for c in per}), cn.TRANSLATIONS.keys())
check("good files beside them still work", "hi" in cn.TRANSLATIONS["contact"])

# ── notices off: nothing changes ─────────────────────────────────────────────
settings.consent_notices_enabled = False
check("with the notices off nothing is served", client.get("/api/consent-notices").json()["forms"] == {})
shutil.rmtree(tmp)

print("\nALL PASSED" if not failed else f"\n{failed} FAILED")
sys.exit(1 if failed else 0)
