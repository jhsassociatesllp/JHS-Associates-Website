from fastapi import APIRouter, Depends, HTTPException, Request, status
from app.auth.deps import require_roles
from app.utils import consent_notices
from app.controllers import consent_record
from app.schemas.admin import AdminInDB, AdminRole
from app.schemas.alumni import AlumniCreate, AlumniResponse
from app.controllers.alumni import create_alumni_registration, get_all_alumni
from typing import List
from app.utils.validation import guard_form

router = APIRouter(prefix="/alumni", tags=["Alumni"])

hr_access = require_roles([AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN])

@router.post("/", response_model=AlumniResponse, status_code=status.HTTP_201_CREATED)
async def submit_alumni(request: Request, alumni: AlumniCreate):
    await guard_form(request, alumni, "alumni", per_hour=10, per_minute=3, dup=alumni.email + alumni.company)
    consent_notices.require("alumni", alumni.notice_version, alumni.consent_version, alumni.consent_items)
    try:
        result = await create_alumni_registration(alumni)
        await consent_record.record(request, "alumni", result, name=f"{alumni.first_name} {alumni.last_name}", email=alumni.email,
                                    phone=alumni.phone, consent_version=alumni.consent_version, notice_version=alumni.notice_version, consent_items=alumni.consent_items)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit alumni registration"
        )

@router.get("/", response_model=List[AlumniResponse])
async def list_alumni(current_admin: AdminInDB = Depends(hr_access)):
    try:
        alumni_list = await get_all_alumni()
        return alumni_list
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve alumni registrations"
        )
