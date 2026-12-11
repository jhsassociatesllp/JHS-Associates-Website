"""
People named as referees on the client feedback form.

They have seen no notice and agreed to nothing, so before the firm first uses their details it sends them a
privacy notice (admin action, one referee at a time). Its link lets them object: their details are then
erased from every feedback record, and a one-way hash of the address is kept so the address is never stored
or contacted again. Nothing is shown or exported for an objected referee.
"""
import hashlib
import hmac
import re
import secrets
from datetime import datetime, timezone
from html import escape as esc

from bson import ObjectId
from bson.errors import InvalidId

from app.config.settings import settings
from app.controllers.rights_request import _row
from app.database.connection import get_database
from app.services import email_service
from app.utils import consent_notices

COLLECTION = "feedback"
SUPPRESSED = "referee_suppressions"


class RefereeError(Exception):
    def __init__(self, status_code: int, detail: str):
        self.status_code = status_code
        self.detail = detail


def _hash(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def address_hash(email: str) -> str:
    return _hash((email or "").strip().lower())


def is_filled(ref: dict) -> bool:
    return any(str(ref.get(k) or "").strip() for k in ("company_name", "name_designation", "phone", "email"))


async def prepare(references: list[dict]) -> list[dict]:
    """The referees to store with a new submission: only filled rows, each with an id and a status.
    Anyone who has already objected is stored as objected, with no details."""
    suppressed = get_database()[SUPPRESSED]
    out = []
    for ref in references:
        if not is_filled(ref):
            continue
        item = {"company_name": ref.get("company_name", ""), "name_designation": ref.get("name_designation", ""),
                "phone": ref.get("phone", ""), "email": ref.get("email", ""),
                "ref_id": secrets.token_hex(6), "contact_status": "not_contacted"}
        if item["email"] and await suppressed.find_one({"hash": address_hash(item["email"])}):
            item.update({"company_name": "", "name_designation": "", "phone": "", "email": "",
                         "contact_status": "objected", "objected_at": datetime.now(timezone.utc)})
        out.append(item)
    return out


def _find(doc: dict, ref_id: str) -> tuple[int, dict]:
    for i, ref in enumerate(doc.get("references") or []):
        if ref.get("ref_id") == ref_id:
            return i, ref
    raise RefereeError(404, "Referee not found")


async def _load(feedback_id: str) -> dict:
    try:
        doc = await get_database()[COLLECTION].find_one({"_id": ObjectId(feedback_id)})
    except (InvalidId, TypeError):
        doc = None
    if not doc:
        raise RefereeError(404, "Feedback not found")
    return doc


def _notice_email(doc: dict, ref: dict, link: str) -> str:
    held = [("Name and designation", ref.get("name_designation")), ("Company", ref.get("company_name")),
            ("Phone", ref.get("phone")), ("Email", ref.get("email"))]
    shown = "".join(_row(label, value) for label, value in held if value)
    given_by = f"{doc.get('name', '')}, {doc.get('designation', '')} ({doc.get('client_name', '')})"
    sections = "".join(
        f'<tr><td colspan="2" style="padding:6px 0;line-height:1.7;color:#2b3445;"><strong>{esc(s["heading"])}</strong><br>{esc(s["text"])}</td></tr>'
        for s in consent_notices.REFEREE_NOTICE["sections"])
    body = f"""
    <tr><td colspan="2" style="padding:6px 0 14px;line-height:1.7;color:#2b3445;">
      {esc(given_by)} gave JHS your contact details on our client feedback form. This is the notice about what we hold.
    </td></tr>
    {shown}
    {sections}
    <tr><td colspan="2" style="padding:18px 0 8px;line-height:1.7;color:#2b3445;">
      If you do not want JHS to hold these details, press the button. We will erase them and will not contact you.
    </td></tr>
    <tr><td colspan="2" style="padding:0 0 18px;">
      <a href="{esc(link, quote=True)}" style="display:inline-block;background:#0f2340;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:100px;">Erase my details</a>
    </td></tr>"""
    return email_service._wrap_html("About the details we hold for you", body)


async def send_notice(feedback_id: str, ref_id: str, admin_email: str) -> None:
    if not consent_notices.REFEREE_NOTICE["approved"]:
        raise RefereeError(409, "Legal has not approved the referee notice yet, so it cannot be sent.")
    doc = await _load(feedback_id)
    index, ref = _find(doc, ref_id)
    if ref.get("contact_status") == "objected":
        raise RefereeError(409, "This person objected. Do not contact them.")
    if ref.get("contact_status") == "notice_sent":
        raise RefereeError(409, "The notice has already been sent to this person.")
    if not str(ref.get("email") or "").strip():
        raise RefereeError(409, "There is no email address for this person.")
    token = secrets.token_urlsafe(24)
    link = f"{settings.site_url.rstrip('/')}/referee-notice#object={feedback_id}.{ref_id}.{token}"
    sent = await email_service._send_email(ref["email"], ref.get("name_designation", ""),
                                           "JHS: details we hold about you", _notice_email(doc, ref, link))
    if not sent:
        raise RefereeError(502, "The email could not be sent. Nothing was changed.")
    now = datetime.now(timezone.utc)
    await get_database()[COLLECTION].update_one({"_id": doc["_id"]}, {"$set": {
        f"references.{index}.contact_status": "notice_sent", f"references.{index}.notice_sent_at": now,
        f"references.{index}.notice_sent_by": admin_email, f"references.{index}.token_hash": _hash(token),
        f"references.{index}.notice_version": consent_notices.REFEREE_NOTICE["version"]}})


async def object_to_holding(feedback_id: str, ref_id: str, token: str) -> None:
    """Erase this person's details from every feedback record and remember not to hold them again."""
    invalid = RefereeError(400, "This link is not valid.")
    try:
        doc = await _load(feedback_id)
        _, ref = _find(doc, ref_id)
    except RefereeError:
        raise invalid
    if not ref.get("token_hash") or not hmac.compare_digest(ref["token_hash"], _hash(token)):
        raise invalid
    email = str(ref.get("email") or "").strip()
    if not email:      # already erased: same answer as the first time
        return
    now = datetime.now(timezone.utc)
    await get_database()[SUPPRESSED].update_one({"hash": address_hash(email)}, {"$setOnInsert": {"hash": address_hash(email), "at": now}}, upsert=True)
    exact = {"$regex": f"^{re.escape(email)}$", "$options": "i"}
    async for other in get_database()[COLLECTION].find({"references.email": exact}):
        changes = {}
        for i, r in enumerate(other.get("references") or []):
            if str(r.get("email") or "").strip().lower() == email.lower():
                changes.update({f"references.{i}.company_name": "", f"references.{i}.name_designation": "",
                                f"references.{i}.phone": "", f"references.{i}.email": "",
                                f"references.{i}.contact_status": "objected", f"references.{i}.objected_at": now})
        if changes:
            await get_database()[COLLECTION].update_one({"_id": other["_id"]}, {"$set": changes})
