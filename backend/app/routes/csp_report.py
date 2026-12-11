"""Where browsers report what the Content-Security-Policy would block (it runs report-only first).

Only the rule, the blocked origin and the page path are kept, counted, never anything about the visitor.
"""
import json
import logging
from datetime import datetime, timezone
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request, Response

from app.auth.deps import require_roles
from app.database.connection import get_database
from app.schemas.admin import AdminInDB, AdminRole
from app.utils.netutil import client_ip, throttle

router = APIRouter(tags=["Security"])
logger = logging.getLogger("csp")

COLLECTION = "csp_reports"
MAX_BODY = 16 * 1024
MAX_DIFFERENT = 500   # anybody can post here, so the list is capped


def _origin(value: str) -> str:
    """'https://x.com/a?b' -> 'https://x.com'; words such as inline, eval and data stay as they are."""
    parts = urlsplit(value)
    if parts.scheme in ("http", "https", "ws", "wss") and parts.netloc:
        return f"{parts.scheme}://{parts.netloc}"[:120]
    return (parts.scheme or value)[:40]


def _violations(payload) -> list[dict]:
    if isinstance(payload, dict) and isinstance(payload.get("csp-report"), dict):
        return [payload["csp-report"]]
    if isinstance(payload, list):   # the newer Reporting API
        return [p["body"] for p in payload if isinstance(p, dict) and isinstance(p.get("body"), dict)][:10]
    return []


@router.post("/csp-report", status_code=204)
async def receive(request: Request):
    try:
        throttle(f"csp:{client_ip(request)}", 600, 100)
        if int(request.headers.get("content-length") or 0) > MAX_BODY:
            return Response(status_code=204)
        body = await request.body()
        if len(body) > MAX_BODY:
            return Response(status_code=204)
        collection = get_database()[COLLECTION]
        for v in _violations(json.loads(body)):
            words = str(v.get("effective-directive") or v.get("effectiveDirective") or v.get("violated-directive") or "").split()
            blocked = _origin(str(v.get("blocked-uri") or v.get("blockedURL") or ""))
            page = urlsplit(str(v.get("document-uri") or v.get("documentURL") or "")).path[:200]
            if not words:
                continue
            key = f"{words[0][:40]}|{blocked}|{page}"
            now = datetime.now(timezone.utc)
            seen = await collection.update_one({"_id": key}, {"$inc": {"count": 1}, "$set": {"last_seen": now}})
            if seen.matched_count or await collection.count_documents({}) >= MAX_DIFFERENT:
                continue
            await collection.create_index("last_seen", expireAfterSeconds=400 * 24 * 3600)
            await collection.insert_one({"_id": key, "directive": words[0][:40], "blocked": blocked, "page": page,
                                         "count": 1, "first_seen": now, "last_seen": now})
            logger.warning("CSP would block %s %r on %s", words[0][:40], blocked, page)
    except (ValueError, KeyError, TypeError, HTTPException):
        pass   # a bad or excessive report is simply dropped
    return Response(status_code=204)


@router.get("/csp-report")
async def list_reports(current_admin: AdminInDB = Depends(require_roles([AdminRole.SUPER_ADMIN]))):
    return {"items": [d async for d in get_database()[COLLECTION].find({}).sort("count", -1)]}
