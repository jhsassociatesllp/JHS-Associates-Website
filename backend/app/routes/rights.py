"""Privacy tools: the public rights / grievance form, a visitor's own account data, and the admin queue.

The public side answers only when PRIVACY_TOOLS_ENABLED is set (staging until Legal approves).
"""
import csv
import hashlib
import io
import json
import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response

from app.auth.deps import get_current_user, require_roles
from app.auth.security import verify_password
from app.config.settings import settings
from app.utils import consent_notices
from app.controllers import consent_record, retention
from app.controllers import rights_request as ctrl
from app.controllers.cookie_consent import csv_safe
from app.controllers.user import get_user_by_email
from app.database.connection import get_database
from app.schemas.admin import AdminInDB, AdminRole
from app.schemas.rights import AccountDelete, RecordRef, RightsConfirm, RightsRequestCreate, RightsUpdate
from app.utils.netutil import client_ip, throttle
from app.utils.retention_rules import ALWAYS_KEPT, NOTICE_HOURS, RULES
from app.utils.timestamps import submitted_at_ist
from app.utils.validation import guard_form

hr_access = require_roles([AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN])
# the Grievance Officer works the queue: view, assign, answer, close, export. Erasure stays with the Super Admin.
queue_access = require_roles([AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN, AdminRole.GRIEVANCE_OFFICER])
super_only = require_roles([AdminRole.SUPER_ADMIN])

router = APIRouter(tags=["Privacy"])


def _open() -> None:
    if not settings.privacy_tools_enabled:
        raise HTTPException(404, "Not found")


def _call_error(exc) -> HTTPException:
    return HTTPException(exc.status_code, exc.detail)


# ── public form ─────────────────────────────────────────────────────────────

@router.get("/rights/config")
async def config():
    return {"open": settings.privacy_tools_enabled, "response_days": settings.rights_response_days}


@router.post("/rights/requests", status_code=201)
async def submit(request: Request, data: RightsRequestCreate):
    _open()
    await guard_form(request, data, "rights", per_hour=8, per_minute=3, dup=data.email + data.description)
    consent_notices.require("rights_request", data.notice_version, data.consent_version, data.consent_items)
    # the form emails the address typed into it, so one address cannot be sent more than a few a day
    throttle("rights:to:" + hashlib.sha256(data.email.encode()).hexdigest(), 86400, 3,
             "We have already received requests for this address today. Please write to us instead.")
    result = await ctrl.create(data)
    await consent_record.record(request, "rights_request", result["reference_id"], name=data.name, email=data.email,
                                phone=data.phone, consent_version=data.consent_version,
                                notice_version=data.notice_version, consent_items=data.consent_items)
    # the same answer whether or not anything is held about this address
    return {"reference_id": result["reference_id"], "response_days": settings.rights_response_days}


@router.post("/rights/confirm")
async def confirm(request: Request, data: RightsConfirm):
    _open()
    throttle(f"rights:confirm:{client_ip(request)}", 600, 20)
    try:
        await ctrl.confirm(data.reference_id, data.token)
    except ctrl.RightsError as exc:
        raise _call_error(exc)
    return {"confirmed": True}


# ── a signed-in visitor's own data ──────────────────────────────────────────

@router.get("/account/export")
async def export_my_data(user: dict = Depends(get_current_user)):
    _open()
    throttle(f"account:export:{user['id']}", 3600, 5)
    data = await retention.export_account(user)
    return Response(
        content=json.dumps(data, indent=2, ensure_ascii=False, default=str),
        media_type="application/json; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="my-jhs-data.json"', "Cache-Control": "no-store"},
    )


@router.post("/account/delete")
async def delete_my_account(data: AccountDelete, user: dict = Depends(get_current_user)):
    _open()
    throttle(f"account:delete:{user['id']}", 600, 5)
    if data.confirm.strip().upper() != "DELETE":
        raise HTTPException(422, "Type DELETE to confirm.")
    stored = await get_user_by_email(user["email"])
    if stored and stored.get("password_hash") and not verify_password(data.password or "", stored["password_hash"]):
        raise HTTPException(403, "The password is not correct.")
    await retention.delete_account(user)
    return {"deleted": True}


# ── admin: the queue ────────────────────────────────────────────────────────

@router.get("/rights/admin")
async def queue(status: Optional[str] = Query(None, max_length=30), current_admin: AdminInDB = Depends(queue_access)):
    return {"items": await ctrl.list_requests(status), "types": ctrl.TYPES, "statuses": ctrl.STATUSES}


CSV_COLUMNS = ["reference_id", "created_at_ist", "type_label", "name", "email", "phone", "about", "description",
               "status_label", "verification", "assigned_to", "acknowledgement_sent_at", "due_at", "response_summary",
               "closed_at", "history"]


def _cell(column: str, item: dict) -> str:
    value = item.get(column)
    if column == "verification":
        value = f"{value.get('status')}: {value.get('method')}"
    elif column == "history":
        value = "\n".join(f"{submitted_at_ist(e['at'])} | {e['by']} | {e['action']}" for e in value)
    elif isinstance(value, datetime):
        value = submitted_at_ist(value)
    elif isinstance(value, list):
        value = "; ".join(value)
    return csv_safe("" if value is None else str(value))


@router.get("/rights/admin/export")
async def export_register(request: Request, current_admin: AdminInDB = Depends(queue_access)):
    items = await ctrl.list_requests()
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(CSV_COLUMNS)
    for item in items:
        writer.writerow([_cell(c, item) for c in CSV_COLUMNS])
    try:
        await get_database()["admin_audit_log"].insert_one({
            "at": datetime.now(timezone.utc), "actor": current_admin.email, "method": "GET",
            "path": "/api/rights/admin/export", "status": 200, "ip": client_ip(request), "kind": "export", "rows": len(items),
        })
    except Exception:
        logging.getLogger("rights").warning("could not record the register export", exc_info=True)
    return Response(content=out.getvalue().encode("utf-8-sig"), media_type="text/csv; charset=utf-8", headers={
        "Content-Disposition": 'attachment; filename="JHS_Grievance_Register.csv"', "Cache-Control": "no-store",
        "X-Application-Count": str(len(items))})


@router.patch("/rights/admin/{reference_id}")
async def update_request(reference_id: str, data: RightsUpdate, current_admin: AdminInDB = Depends(queue_access)):
    try:
        return await ctrl.update(reference_id, data, current_admin.email)
    except ctrl.RightsError as exc:
        raise _call_error(exc)


@router.get("/rights/admin/{reference_id}/records")
async def held_records(reference_id: str, current_admin: AdminInDB = Depends(queue_access)):
    try:
        return {"records": await ctrl.held_records(reference_id)}
    except ctrl.RightsError as exc:
        raise _call_error(exc)


@router.post("/rights/admin/{reference_id}/mark-erasure")
async def mark_erasure(reference_id: str, current_admin: AdminInDB = Depends(super_only)):
    try:
        return {"marked": await ctrl.mark_for_erasure(reference_id, current_admin.email)}
    except ctrl.RightsError as exc:
        raise _call_error(exc)


# ── admin: retention ────────────────────────────────────────────────────────

@router.get("/retention")
async def retention_overview(current_admin: AdminInDB = Depends(super_only)):
    rows = await retention.plan()
    counts = {key: {"due": 0, "scheduled": 0, "open": 0, "held": 0} for key in RULES}
    for row in rows:
        counts[row["category"]][row["state"]] += 1
    needing = sorted((r for r in rows if r["state"] != "scheduled" and r["category"] != "grievances"),
                     key=lambda r: (r["state"] != "due", r["created_at"] or datetime.min.replace(tzinfo=timezone.utc)))
    return {
        "erasure_enabled": settings.retention_erasure_enabled,
        "notice_hours": NOTICE_HOURS,
        "rules": [{"key": key, **rule, **counts[key]} for key, rule in RULES.items()],
        "records": needing[:200],
        "no_rule": await retention.other_records(),
        "always_kept": list(ALWAYS_KEPT.values()),
        "deletions": await retention.deletion_log(100),
    }


@router.post("/retention/resolve")
async def resolve(data: RecordRef, current_admin: AdminInDB = Depends(super_only)):
    try:
        await retention.mark_resolved(data.collection, data.id, current_admin.email)
    except retention.RetentionError as exc:
        raise _call_error(exc)
    return {"ok": True}


@router.post("/retention/hold")
async def hold(data: RecordRef, current_admin: AdminInDB = Depends(super_only)):
    try:
        await retention.set_hold(data.collection, data.id, data.reason)
    except retention.RetentionError as exc:
        raise _call_error(exc)
    return {"ok": True}
