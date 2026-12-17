from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Literal, Optional
from datetime import datetime

from app.utils.validation import Email, FormGuard, Name, Phone, ShortText, _text, optional_blank_to_none

ContactService = Literal[
    "Audit & Assurance", "Taxation Services", "Consulting", "Outsourcing",
    "SOC Attestation", "Single Window Assistance", "Other",
    "IT Assurance", "Corporate Finance", "Startups & MSMEs", "Learning & Development", "Compliance Learning",
]

# The offices a visitor can ask for (same names as frontend/src/data/offices.ts)
ContactOffice = Literal[
    "Andheri (East) Head Office", "Mazgaon", "Masjid Bunder", "Kalyan", "Ahmedabad", "Vadodara", "Rajkot",
    "Surat", "Vapi", "Delhi", "Hyderabad", "Bengaluru", "Kolkata", "Chennai",
]


class ContactCreate(FormGuard):
    name: Name
    email: Email
    phone: Optional[Phone] = None
    company: Optional[ShortText] = None
    service: Optional[ContactService] = None
    office: Optional[ContactOffice] = None
    message: _text(10, 1000)

    @field_validator("phone", "company", "service", "office", mode="before")
    @classmethod
    def _blank(cls, v):
        return optional_blank_to_none(v)

class ContactResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None
    service: Optional[str] = None
    office: Optional[str] = None
    message: str
    created_at: datetime

    class Config:
        populate_by_name = True
