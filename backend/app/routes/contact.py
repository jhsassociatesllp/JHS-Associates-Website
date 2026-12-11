from fastapi import APIRouter, Depends, HTTPException, Request, status
from app.auth.deps import require_roles
from app.utils import consent_notices
from app.controllers import consent_record
from app.schemas.admin import AdminInDB, AdminRole
from app.schemas.contact import ContactCreate, ContactResponse
from app.controllers.contact import create_contact_message, get_all_contacts
from typing import List
from app.utils.validation import guard_form

router = APIRouter(prefix="/contact", tags=["Contact"])

hr_access = require_roles([AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN])

@router.post("/", response_model=ContactResponse, status_code=status.HTTP_201_CREATED)
async def submit_contact(request: Request, contact: ContactCreate):
    await guard_form(request, contact, "contact", per_hour=15, per_minute=5, dup=contact.email + contact.message)   # rate limit + honeypot + Turnstile
    consent_notices.require("contact", contact.notice_version, contact.consent_version, contact.consent_items)
    try:
        result = await create_contact_message(contact)
        await consent_record.record(request, "contact", result, name=contact.name, email=contact.email,
                                    phone=contact.phone, consent_version=contact.consent_version, notice_version=contact.notice_version, consent_items=contact.consent_items)
        return result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit contact message"
        )

@router.get("/", response_model=List[ContactResponse])
async def list_contacts(current_admin: AdminInDB = Depends(hr_access)):
    try:
        contacts = await get_all_contacts()
        return contacts
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve contact messages"
        )
