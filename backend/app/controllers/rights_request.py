"""
Rights requests and grievances (DPDP Act, sections 11 to 14).

A request gets a reference number and an acknowledgement email at once. The email holds a link that
proves the sender controls the address; until then nothing is changed or disclosed. Every step is
added to the request's history, which is what the grievance register export prints.
"""
import hashlib
import hmac
import secrets
from datetime import datetime, timedelta, timezone
from html import escape as esc
from typing import Optional

from app.config.settings import settings
from app.controllers import notify, retention
from app.database.connection import get_database
from app.services import email_service
from app.utils.timestamps import submitted_at_ist

COLLECTION = "rights_requests"
LINK_VALID = timedelta(days=30)

# names as in section 10 of the Privacy Policy
TYPES = {
    "access": "Right to access",
    "correction": "Right to correction and completion",
    "erasure": "Right to erasure",
    "withdrawal": "Right to withdraw consent",
    "nomination": "Right to nominate",
    "grievance": "Right to grievance redressal",
}
# the Policy's own sentence (section 14); the figure in it is settings.rights_response_days
RESPONSE_STANDARD = ("The Firm will acknowledge and respond to grievances within ninety (90) days of receipt, "
                     "or within any shorter timeline prescribed under the DPDP Act and rules made thereunder.")
STATUSES = {
    "verification_pending": "Identity verification pending",
    "received": "Received",
    "in_progress": "In progress",
    "responded": "Responded",
    "closed": "Closed",
}


class RightsError(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _aware(value: datetime) -> datetime:
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def _event(by: str, action: str) -> dict:
    return {"at": datetime.now(timezone.utc), "by": by, "action": action}


def _row(label: str, value: str) -> str:
    return (f'<tr><td style="padding:4px 14px 4px 0;color:#8a93a3;white-space:nowrap;">{esc(label)}</td>'
            f'<td style="padding:4px 0;color:#0f2340;font-weight:700;">{esc(value)}</td></tr>')


async def _acknowledge(doc: dict, token: str) -> bool:
    # Nothing typed by the sender goes into this email, so the form cannot be used to send somebody a message.
    link = f"{settings.site_url.rstrip('/')}/rights-and-grievance#confirm={doc['reference_id']}.{token}"
    body = f"""
    <tr><td colspan="2" style="padding:6px 0 14px;line-height:1.7;color:#2b3445;">We have received your request.</td></tr>
    {_row("Reference ID", doc["reference_id"])}
    {_row("Request type", TYPES[doc["request_type"]])}
    {_row("Received on", doc["created_at_ist"])}
    <tr><td colspan="2" style="padding:18px 0 8px;line-height:1.7;color:#2b3445;">
      Please confirm that this is your email address, so that we can act on the request:
    </td></tr>
    <tr><td colspan="2" style="padding:0 0 18px;">
      <a href="{esc(link, quote=True)}" style="display:inline-block;background:#0f2340;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:100px;">Confirm my request</a>
    </td></tr>
    <tr><td colspan="2" style="padding:0 0 10px;line-height:1.7;color:#2b3445;">{esc(RESPONSE_STANDARD)}</td></tr>
    <tr><td colspan="2" style="padding:0;font-size:12px;color:#8a93a3;line-height:1.6;">
      If you did not send this request, you can ignore this email. Nothing will be changed.
    </td></tr>"""
    return await email_service._send_email(doc["email"], "", f"JHS: your request {doc['reference_id']}",
                                           email_service._wrap_html("Your request has been received", body))


async def _tell_officer(doc: dict) -> None:
    body = f"""
    {_row("Reference ID", doc["reference_id"])}
    {_row("Request type", TYPES[doc["request_type"]])}
    {_row("Respond by", submitted_at_ist(doc["due_at"]))}
    <tr><td colspan="2" style="padding:16px 0 0;line-height:1.7;color:#2b3445;">Open Rights Requests in the admin panel.</td></tr>"""
    await email_service._send_email(settings.grievance_officer_email, "Grievance Officer",
                                    f"New data-rights request {doc['reference_id']}",
                                    email_service._wrap_html("New data-rights request", body))


async def create(data) -> dict:
    now = datetime.now(timezone.utc)
    token = secrets.token_urlsafe(24)
    doc = {
        "reference_id": f"JHS-DR-{now:%Y%m%d}-{secrets.token_hex(3).upper()}",
        "created_at": now,
        "created_at_ist": submitted_at_ist(now),
        "request_type": data.request_type,
        "name": data.name,
        "email": data.email,
        "phone": data.phone or "",
        "about": list(data.about),
        "description": data.description,
        "status": "verification_pending",
        "verification": {"status": "pending", "method": "Link sent to the email address", "token_hash": _hash(token),
                         "expires_at": now + LINK_VALID},
        "assigned_to": settings.grievance_officer_email,
        "acknowledgement_sent_at": None,
        "due_at": now + timedelta(days=settings.rights_response_days),
        "response_summary": "",
        "closed_at": None,
        "history": [_event("requester", "Request submitted")],
    }
    collection = get_database()[COLLECTION]
    result = await collection.insert_one(doc)
    if await _acknowledge(doc, token):
        await collection.update_one({"_id": result.inserted_id}, {
            "$set": {"acknowledgement_sent_at": datetime.now(timezone.utc)},
            "$push": {"history": _event("system", "Acknowledgement email sent")}})
    else:
        await collection.update_one({"_id": result.inserted_id}, {
            "$push": {"history": _event("system", "Acknowledgement email could NOT be sent")}})
    await _tell_officer(doc)
    return {"id": str(result.inserted_id), "reference_id": doc["reference_id"]}


async def _apply_withdrawal(doc: dict) -> None:
    """Withdrawal has a real effect at once: no more update emails to this address."""
    if doc["request_type"] != "withdrawal":
        return
    users = get_database()["users"]
    ids = [str(u["_id"]) async for u in users.find({"email": retention.same_email(doc["email"])}, {"_id": 1})]
    for uid in ids:
        await notify.set_subscription(uid, False)
    await get_database()[COLLECTION].update_one({"_id": doc["_id"]}, {
        "$push": {"history": _event("system", f"Update emails switched off for {len(ids)} account(s) with this address")}})


async def confirm(reference_id: str, token: str) -> None:
    collection = get_database()[COLLECTION]
    doc = await collection.find_one({"reference_id": reference_id})
    check = (doc or {}).get("verification") or {}
    invalid = RightsError(400, "This link is not valid any more.")
    if not doc or not check.get("token_hash") or not hmac.compare_digest(check["token_hash"], _hash(token)):
        raise invalid
    if check.get("status") == "verified":
        return
    if _aware(check["expires_at"]) < datetime.now(timezone.utc):
        raise invalid
    change = {"verification.status": "verified", "verification.verified_at": datetime.now(timezone.utc)}
    if doc["status"] == "verification_pending":
        change["status"] = "received"
    await collection.update_one({"_id": doc["_id"]}, {
        "$set": change, "$push": {"history": _event("requester", "Email address confirmed")}})
    await _apply_withdrawal(doc)


def _out(doc: dict) -> dict:
    doc.pop("_id", None)
    (doc.get("verification") or {}).pop("token_hash", None)
    doc["type_label"] = TYPES.get(doc["request_type"], doc["request_type"])
    doc["status_label"] = STATUSES.get(doc["status"], doc["status"])
    due = _aware(doc["due_at"])
    doc["days_left"] = None if doc["status"] == "closed" else (due - datetime.now(timezone.utc)).days
    return doc


async def list_requests(status: Optional[str] = None) -> list[dict]:
    """Open requests first, the one due soonest at the top; closed ones after them."""
    query = {"status": status} if status else {}
    rows = [d async for d in get_database()[COLLECTION].find(query)]
    rows.sort(key=lambda d: (d["status"] == "closed", _aware(d["due_at"])))
    return [_out(d) for d in rows]


async def _get(reference_id: str) -> dict:
    doc = await get_database()[COLLECTION].find_one({"reference_id": reference_id})
    if not doc:
        raise RightsError(404, "Request not found")
    return doc


async def update(reference_id: str, data, admin_email: str) -> dict:
    doc = await _get(reference_id)
    change, events = {}, []
    verified = doc["verification"]["status"] == "verified"
    now_verified = False

    if data.identity_proof and data.identity_proof.strip():
        change.update({"verification.status": "verified", "verification.method": data.identity_proof.strip(),
                       "verification.verified_at": datetime.now(timezone.utc)})
        events.append(f"Identity accepted: {data.identity_proof.strip()}")
        now_verified = not verified
        verified = True
        if doc["status"] == "verification_pending" and not data.status:
            change["status"] = "received"
    if data.assigned_to is not None and data.assigned_to.strip() != doc.get("assigned_to"):
        change["assigned_to"] = data.assigned_to.strip()
        events.append(f"Assigned to {data.assigned_to.strip() or 'nobody'}")
    summary = (data.response_summary or "").strip()
    if summary and summary != doc.get("response_summary"):
        change["response_summary"] = summary
        events.append(f"Response recorded: {summary}")
    if data.note and data.note.strip():
        events.append(f"Note: {data.note.strip()}")
    if data.status and data.status != doc["status"]:
        if data.status in ("in_progress", "responded") and not verified:
            raise RightsError(409, "Confirm the person's identity first (their email link, or record what you relied on).")
        if data.status in ("responded", "closed") and not (summary or doc.get("response_summary")):
            raise RightsError(409, "Write what was answered before marking this responded or closed.")
        change["status"] = data.status
        change["closed_at"] = datetime.now(timezone.utc) if data.status == "closed" else None
        events.append(f"Status changed to {STATUSES[data.status]}")
    if not events:
        return _out(doc)

    collection = get_database()[COLLECTION]
    update_doc: dict = {"$push": {"history": {"$each": [_event(admin_email, e) for e in events]}}}
    if change:
        update_doc["$set"] = change
    await collection.update_one({"_id": doc["_id"]}, update_doc)
    if now_verified:
        await _apply_withdrawal(doc)
    return _out(await _get(reference_id))


async def held_records(reference_id: str) -> list[dict]:
    doc = await _get(reference_id)
    return await retention.records_for_email(doc["email"])


async def mark_for_erasure(reference_id: str, admin_email: str) -> int:
    doc = await _get(reference_id)
    if doc["verification"]["status"] != "verified":
        raise RightsError(409, "Confirm the person's identity first.")
    if doc["request_type"] not in ("erasure", "withdrawal"):
        raise RightsError(409, "Only an erasure or withdrawal request can mark records for erasure.")
    marked = await retention.request_erasure(doc["email"], reference_id)
    await get_database()[COLLECTION].update_one({"_id": doc["_id"]}, {
        "$push": {"history": _event(admin_email, f"{marked} record(s) marked for erasure")}})
    return marked
