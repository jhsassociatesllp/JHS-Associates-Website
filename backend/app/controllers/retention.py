"""
Retention and erasure (DPDP Act, section 8(7)).

* `plan()` only reads: it works out each record's deadline from app/utils/retention_rules.py.
* `run()` does nothing unless RETENTION_ERASURE_ENABLED is set. It then tells the person 48 hours
  ahead, erases the record and its résumé file, and writes what was erased (never the content)
  to the deletion log.
* A legal hold, or an employee's record, is never erased.
"""
import asyncio
import logging
import re
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from bson import ObjectId
from bson.errors import InvalidId

from app.config.settings import settings
from app.database.connection import get_database
from app.services import email_service
from app.utils.retention_rules import NO_RULE, NOTICE_HOURS, RULES, SOURCES

logger = logging.getLogger("retention")

DELETION_LOG = "deletion_log"
RUN_EVERY_SECONDS = 24 * 3600


class RetentionError(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail


def _aware(value) -> Optional[datetime]:
    if not isinstance(value, datetime):
        return None
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise RetentionError(404, "Record not found")


def same_email(email: str) -> dict:
    """Matches the address exactly, whatever the capital letters."""
    return {"$regex": f"^{re.escape(email.strip())}$", "$options": "i"}


def evaluate(collection: str, doc: dict, now: datetime) -> tuple[str, Optional[datetime], str]:
    """(state, deadline, reason). state is held | open | scheduled | due."""
    rule_key, finished, date_field, _ = SOURCES[collection]
    if doc.get("legal_hold"):
        return "held", None, f"Legal hold: {doc['legal_hold']}"
    if collection == "career_applications" and doc.get("status") == "hired":
        return "held", None, "Employee record (employment + 8 years)"

    # an erasure the person asked for brings the date forward; grievance records are kept for their full period
    deadline = None
    if collection != "rights_requests":
        deadline = _aware(doc.get("erase_requested_at"))
    if deadline is None:
        anchor = _aware(doc.get("resolved_at"))
        if anchor is None and doc.get("status") in finished:
            anchor = _aware(doc.get(date_field)) or _aware(doc.get("created_at"))
        if anchor is None:
            return "open", None, "Not marked resolved yet"
        deadline = anchor + timedelta(days=RULES[rule_key]["days"])
    return ("due" if deadline <= now else "scheduled"), deadline, ""


def _summary(collection: str, doc: dict, state: str, deadline, reason: str) -> dict:
    email_field = SOURCES[collection][3]
    return {
        "collection": collection,
        "id": str(doc["_id"]),
        "category": SOURCES[collection][0],
        "name": doc.get("full_name") or doc.get("name") or doc.get("user_name")
        or " ".join(filter(None, [doc.get("first_name"), doc.get("last_name")])),
        "email": doc.get(email_field) or "",
        "created_at": _aware(doc.get("created_at")),
        "deadline": deadline,
        "state": state,
        "reason": reason,
    }


async def plan(now: Optional[datetime] = None) -> list[dict]:
    """Every record that has a retention rule, with its deadline. Reads only."""
    now = now or datetime.now(timezone.utc)
    rows = []
    for collection in SOURCES:
        async for doc in get_database()[collection].find({}):
            rows.append(_summary(collection, doc, *evaluate(collection, doc, now)))
    return rows


async def other_records() -> list[dict]:
    db = get_database()
    return [{"label": label, "count": await db[name].count_documents({})} for name, (label, _) in NO_RULE.items()]


async def records_for_email(email: str) -> list[dict]:
    """What the website holds under one address (used to answer an access request)."""
    db = get_database()
    found = []
    names = {name: (RULES[rule]["label"] + f" ({name.replace('_', ' ')})", field) for name, (rule, _, _, field) in SOURCES.items()}
    names.update(NO_RULE)
    names["consent_records"] = ("Proof of consent", "email")
    for collection, (label, field) in names.items():
        if not field:
            continue
        query = {field: same_email(email)}
        if collection == "consent_records":
            query = {"$or": [query, {"account_email": same_email(email)}]}
        count = await db[collection].count_documents(query)
        if count:
            found.append({"collection": collection, "label": label, "count": count})
    return found


async def _log(category: str, collection: str, reference: str, rule: str, trigger: str, job_id: str, files: int = 0) -> None:
    await get_database()[DELETION_LOG].insert_one({
        "at": datetime.now(timezone.utc), "category": category, "collection": collection,
        "record_reference": reference, "rule": rule, "trigger": trigger, "job_id": job_id, "files_erased": files,
    })


async def _erase(collection: str, doc: dict, trigger: str, job_id: str) -> None:
    db = get_database()
    files = 0
    if collection == "career_applications" and doc.get("resume_file_id"):
        # the résumé is stored in GridFS: remove its entry and every piece of it
        file_id = _oid(doc["resume_file_id"])
        files = (await db["career_resumes.files"].delete_one({"_id": file_id})).deleted_count
        await db["career_resumes.chunks"].delete_many({"files_id": file_id})
    await db[collection].delete_one({"_id": doc["_id"]})
    rule_key = SOURCES[collection][0]
    await _log(rule_key, collection, str(doc["_id"]), RULES[rule_key]["policy_period"], trigger, job_id, files)


async def _send_notice(email: str, deadline: datetime) -> bool:
    # TO BE APPROVED BY LEGAL before erasure is switched on.
    body = f"""
    <tr><td colspan="2" style="padding:6px 0 14px;line-height:1.7;color:#2b3445;">
      Hello,<br><br>
      The information you sent us through the JHS website has reached the end of its retention period under our
      Privacy Policy and is due to be erased. It will be erased no sooner than {NOTICE_HOURS} hours from now.<br><br>
      If you need us to keep it, or have a question, please write to {settings.grievance_officer_email}.
    </td></tr>"""
    html = email_service._wrap_html("Your information is due to be erased", body)
    return await email_service._send_email(email, "", "JHS: your information is due to be erased", html)


async def run(now: Optional[datetime] = None, trigger: str = "schedule") -> dict:
    """One erasure cycle. Does nothing at all while erasure is switched off."""
    result = {"enabled": settings.retention_erasure_enabled, "notices": 0, "erased": 0, "failed": 0}
    if not settings.retention_erasure_enabled:
        return result
    now = now or datetime.now(timezone.utc)
    job_id = uuid.uuid4().hex[:12]
    db = get_database()

    for collection, (rule_key, _, _, email_field) in SOURCES.items():
        docs = [d async for d in db[collection].find({})]
        for doc in docs:
            try:
                state, deadline, _reason = evaluate(collection, doc, now)
                if deadline and _aware(doc.get("retention_due_at")) != deadline:
                    await db[collection].update_one({"_id": doc["_id"]}, {"$set": {"retention_due_at": deadline}})
                if state != "due":
                    continue
                email = doc.get(email_field)
                if RULES[rule_key]["notice"] and email:
                    sent = _aware(doc.get("retention_notice_sent_at"))
                    if sent is None:
                        if await _send_notice(email, deadline):
                            await db[collection].update_one({"_id": doc["_id"]}, {"$set": {"retention_notice_sent_at": now}})
                            result["notices"] += 1
                        else:
                            result["failed"] += 1   # never erase somebody who could not be told: try again next time
                        continue
                    if now - sent < timedelta(hours=NOTICE_HOURS):
                        continue
                await _erase(collection, doc, trigger, job_id)
                result["erased"] += 1
            except Exception:
                result["failed"] += 1
                logger.error("ERASURE FAILED: %s %s", collection, doc.get("_id"), exc_info=True)

    if result["failed"]:
        await email_service._send_email(
            settings.grievance_officer_email, "Grievance Officer", "JHS website: some records could not be erased",
            email_service._wrap_html("Erasure needs attention", f'<tr><td colspan="2">{int(result["failed"])} record(s) could not '
                                     f"be erased or notified in run {job_id}. See the server log.</td></tr>"))
    logger.info("Retention run %s: %s", job_id, result)
    return result


async def worker_loop() -> None:
    logger.info("Retention worker started")
    while True:
        try:
            await run()
        except asyncio.CancelledError:
            raise
        except Exception:
            logger.exception("Retention run error")
        await asyncio.sleep(RUN_EVERY_SECONDS)


async def _update_record(collection: str, record_id: str, change: dict) -> None:
    if collection not in SOURCES:
        raise RetentionError(404, "Record not found")
    result = await get_database()[collection].update_one({"_id": _oid(record_id)}, change)
    if result.matched_count != 1:
        raise RetentionError(404, "Record not found")


async def mark_resolved(collection: str, record_id: str, admin_email: str) -> None:
    await _update_record(collection, record_id, {"$set": {"resolved_at": datetime.now(timezone.utc), "resolved_by": admin_email}})


async def set_hold(collection: str, record_id: str, reason: str) -> None:
    """An empty reason releases the hold."""
    reason = reason.strip()
    change = {"$set": {"legal_hold": reason}} if reason else {"$unset": {"legal_hold": ""}}
    await _update_record(collection, record_id, change)


async def request_erasure(email: str, reference: str) -> int:
    """Brings forward the deadline of this person's records (not grievance records). Erasure itself stays with run()."""
    db = get_database()
    now = datetime.now(timezone.utc)
    marked = 0
    for collection, (_, _, _, field) in SOURCES.items():
        if collection == "rights_requests":
            continue
        res = await db[collection].update_many({field: same_email(email)},
                                               {"$set": {"erase_requested_at": now, "erase_request_reference": reference}})
        marked += res.modified_count
    return marked


async def deletion_log(limit: int = 200) -> list[dict]:
    rows = []
    async for doc in get_database()[DELETION_LOG].find({}).sort("at", -1).limit(limit):
        doc.pop("_id", None)
        rows.append(doc)
    return rows


# ── a signed-in visitor's own account ───────────────────────────────────────

# kept out of a person's download: staff notes and bookkeeping, not their data
_INTERNAL = {"password_hash", "admin_note", "handled_by", "resolved_by", "hr_email_status", "legal_hold",
             "retention_due_at", "retention_notice_sent_at", "erase_request_reference"}


def _plain(value):
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, datetime):
        return _aware(value).isoformat()
    if isinstance(value, dict):
        return {k: _plain(v) for k, v in value.items() if k not in _INTERNAL}
    if isinstance(value, list):
        return [_plain(v) for v in value]
    return value


async def _all(collection: str, query: dict) -> list[dict]:
    return [_plain(d) async for d in get_database()[collection].find(query)]


async def export_account(user: dict) -> dict:
    """Everything linked to this account. Records that only share the email address are included
    only when the address is verified, so nobody can read another person's data by signing up with it."""
    uid, email = user["id"], user["email"]
    out = {
        "account": await _all("users", {"_id": _oid(uid)}),
        "downloads": await _all("user_activity", {"user_id": uid}),
        "job_applications": await _all("career_applications", {"applicant_id": uid}),
        "proposal_requests": await _all("proposals", {"user_id": uid}),
        "appointments": await _all("appointments", {"user_id": uid}),
        "consultation_requests": await _all("consultation_requests", {"user_id": uid}),
    }
    if user.get("is_verified"):
        for key, collection in (("contact_messages", "contact_us"), ("alumni_forms", "alumni"),
                                ("event_registrations", "event_registrations"), ("consent_records", "consent_records"),
                                ("rights_requests", "rights_requests")):
            query = {"email": same_email(email)}
            if collection == "consent_records":
                query = {"$or": [query, {"account_email": same_email(email)}]}
            rows = await _all(collection, query)
            for row in rows:
                row.pop("verification", None)
            out[key] = rows
    return out


async def delete_account(user: dict) -> dict:
    """Erases the account and its download history now. Forms already sent follow their retention periods."""
    db = get_database()
    uid, email = user["id"], user["email"]
    job_id = uuid.uuid4().hex[:12]
    erased = {}
    targets = [("user_activity", {"user_id": uid}), ("users", {"_id": _oid(uid)})]
    if user.get("is_verified"):   # separate Google sign-in profiles of the same, proven address
        targets += [("consulting_users", {"email": same_email(email)}), ("career_applicants", {"email": same_email(email)})]
    for collection, query in targets:
        count = (await db[collection].delete_many(query)).deleted_count
        erased[collection] = count
        if count:
            await _log("account", collection, uid, "Account deleted by its owner", "account deletion", job_id)
    return erased
