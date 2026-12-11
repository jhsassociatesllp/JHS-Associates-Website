from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

from app.utils.validation import Email, FormGuard, Message, Name, Phone, optional_blank_to_none

RequestType = Literal["access", "correction", "erasure", "withdrawal", "nomination", "grievance"]
About = Literal["enquiry", "job_application", "update_emails", "account", "event", "other"]
RequestStatus = Literal["verification_pending", "received", "in_progress", "responded", "closed"]


class RightsRequestCreate(FormGuard):
    request_type: RequestType
    name: Name
    email: Email
    phone: Optional[Phone] = None
    about: List[About] = Field(default_factory=list, max_length=6)   # helps find the records
    description: Message

    @field_validator("phone", mode="before")
    @classmethod
    def _blank(cls, value):
        return optional_blank_to_none(value)


class RightsConfirm(BaseModel):
    reference_id: str = Field(..., max_length=40)
    token: str = Field(..., max_length=100)


class RightsUpdate(BaseModel):
    status: Optional[RequestStatus] = None
    assigned_to: Optional[str] = Field(None, max_length=254)
    identity_proof: Optional[str] = Field(None, max_length=300)
    response_summary: Optional[str] = Field(None, max_length=2000)
    note: Optional[str] = Field(None, max_length=1000)


class AccountDelete(BaseModel):
    confirm: str = Field(..., max_length=20)
    password: Optional[str] = Field(None, max_length=128)


class RecordRef(BaseModel):
    collection: str = Field(..., max_length=40)
    id: str = Field(..., max_length=40)
    reason: str = Field("", max_length=300)
