"""
Proof of consent (DPDP Act): one record for every form submission, kept apart from the
submission itself, saying who agreed, when, on which form and to which exact wording.

Records are never purged by a cleanup job (there is deliberately no expiry index), and nothing
is made up for submissions received before this was added: those carry only the old
`consent` / `consent_at` fields.
"""
import logging
import re
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import urlsplit

from fastapi import Request

from app.database.connection import get_database
from app.utils import consent_notices
from app.utils.consent_texts import CONSENT_TEXTS, DEFAULT_PURPOSES, FORM_PURPOSES
from app.utils.netutil import client_ip
from app.utils.timestamps import submitted_at_ist

COLLECTION = "consent_records"
logger = logging.getLogger("consent")


def _reference_of(submission) -> str:
    if isinstance(submission, str):
        return submission
    if isinstance(submission, dict):
        return str(submission["id"])
    return str(submission.id)


async def record(
    request: Request,
    form_id: str,
    submission,
    *,
    name: Optional[str],
    email: Optional[str],
    phone: Optional[str] = None,
    account_email: Optional[str] = None,   # the signed-in account, when the form needs one
    consent_version: Optional[str] = None,
    notice_version: Optional[str] = None,
    consent_items: Optional[list] = None,
) -> Optional[str]:
    """Call after a submission has been saved, only when the visitor's own tick came with it.

    `submission` is what was just saved (or its reference as text). Nothing here can raise: the
    visitor must never be told their form failed after it was saved. Returns the record's id, or None if it
    could not be saved.
    """
    reference = ""
    try:
        reference = _reference_of(submission)
        now = datetime.now(timezone.utc)
        document = {
            "created_at": now,
            "created_at_ist": submitted_at_ist(now),
            "name": name or "",
            "email": str(email or "").strip().lower(),
            "account_email": str(account_email or "").strip().lower(),
            "phone": phone or "",
            "form_id": form_id,
            "purposes_agreed": FORM_PURPOSES.get(form_id, DEFAULT_PURPOSES),
            "purposes_refused": [],
            "notice_version": None,   # filled below when a notice was shown
            "notice_language": None,
            # None = the page sent no version (opened before this release): the wording is not guessed
            "consent_text_version": consent_version,
            "consent_text": CONSENT_TEXTS.get(consent_version) if consent_version else None,
            "submission_reference": reference,
            "source_page": urlsplit(request.headers.get("referer", "")).path[:200],   # path only, never the query string
            "ip_address": client_ip(request),
            "user_agent": request.headers.get("user-agent", "")[:300],
        }
        document.update(consent_notices.proof(form_id, notice_version, consent_version, consent_items) or {})
        return str((await get_database()[COLLECTION].insert_one(document)).inserted_id)
    except Exception:
        # The submission is already saved, so the visitor is not shown an error; this must be noticed in the logs.
        logger.error("CONSENT RECORD NOT SAVED: form=%s submission=%s", form_id, reference, exc_info=True)
        return None


def build_query(search: Optional[str], form_id: Optional[str], dates: dict) -> dict:
    """`search` matches part of the name, phone number, or either email address."""
    query = dict(dates)
    if search and search.strip():
        pattern = {"$regex": re.escape(search.strip()), "$options": "i"}
        query["$or"] = [{"name": pattern}, {"email": pattern}, {"account_email": pattern}, {"phone": pattern}]
    if form_id:
        query["form_id"] = form_id
    return query


async def find(query: dict, skip: int = 0, limit: int = 0) -> tuple[list[dict], int]:
    collection = get_database()[COLLECTION]
    total = await collection.count_documents(query)
    cursor = collection.find(query).sort("created_at", -1).skip(skip)
    if limit:
        cursor = cursor.limit(limit)
    items = []
    async for doc in cursor:
        doc["record_id"] = str(doc.pop("_id"))
        items.append(doc)
    return items, total
