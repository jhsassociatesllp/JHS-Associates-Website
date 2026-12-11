"""Read-only view and CSV export of the consent records. Super Admin, HR Admin and Grievance Officer only."""
import csv
import io
import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, Query, Request, Response

from app.auth.deps import require_roles
from app.controllers import consent_record
from app.controllers.cookie_consent import csv_safe
from app.database.connection import get_database
from app.routes.exports import _date_query
from app.schemas.admin import AdminInDB, AdminRole
from app.utils.netutil import client_ip

record_readers = require_roles([AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN, AdminRole.GRIEVANCE_OFFICER])

router = APIRouter(prefix="/consent-records", tags=["Consent records"])

CSV_COLUMNS = [
    "record_id", "created_at_ist", "name", "email", "account_email", "phone", "form_id", "purposes_agreed", "purposes_refused",
    "notice_version", "notice_language", "notice_text", "consent_text_version", "consent_text", "submission_reference", "source_page",
    "ip_address", "user_agent",
]


@router.get("")
async def list_records(
    search: Optional[str] = Query(None, max_length=254),
    form_id: Optional[str] = Query(None, max_length=40),
    date_from: Optional[str] = Query(None, max_length=10),
    date_to: Optional[str] = Query(None, max_length=10),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_admin: AdminInDB = Depends(record_readers),
):
    dates, _ = _date_query(date_from, date_to)
    items, total = await consent_record.find(consent_record.build_query(search, form_id, dates), skip, limit)
    return {"items": items, "total": total}


@router.get("/export")
async def export_records(
    request: Request,
    search: Optional[str] = Query(None, max_length=254),
    form_id: Optional[str] = Query(None, max_length=40),
    date_from: Optional[str] = Query(None, max_length=10),
    date_to: Optional[str] = Query(None, max_length=10),
    current_admin: AdminInDB = Depends(record_readers),
):
    dates, label = _date_query(date_from, date_to)
    items, total = await consent_record.find(consent_record.build_query(search, form_id, dates))

    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(CSV_COLUMNS)
    for item in items:
        row = []
        for column in CSV_COLUMNS:
            value = item.get(column)
            if isinstance(value, list):
                value = "; ".join(value)
            row.append(csv_safe("" if value is None else str(value)))
        writer.writerow(row)

    # Taking the records out of the system is itself recorded (who, when, how many).
    try:
        await get_database()["admin_audit_log"].insert_one({
            "at": datetime.now(timezone.utc), "actor": current_admin.email, "method": "GET",
            "path": "/api/consent-records/export", "status": 200, "ip": client_ip(request),
            "kind": "export", "rows": total,
        })
    except Exception:
        logging.getLogger("consent").warning("could not record the consent export", exc_info=True)

    return Response(
        content=out.getvalue().encode("utf-8-sig"),   # BOM so Excel reads non-English names correctly
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="JHS_Consent_Records_{label}.csv"',
            "Cache-Control": "no-store",
            "X-Application-Count": str(total),
        },
    )
