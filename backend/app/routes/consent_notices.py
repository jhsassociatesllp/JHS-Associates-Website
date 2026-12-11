"""The notice and consent lines the website's forms show. Public: it is the text printed on the forms."""
from fastapi import APIRouter, Response

from app.utils import consent_notices

router = APIRouter(prefix="/consent-notices", tags=["Consent notices"])


@router.get("")
async def current_notices(response: Response):
    response.headers["Cache-Control"] = "no-store"
    on = consent_notices.enabled()
    if not on:
        return {"enabled": False, "forms": {}}
    return {"enabled": True, "forms": consent_notices.public_notices(),
            "availability_statement": consent_notices.AVAILABILITY_STATEMENT}
