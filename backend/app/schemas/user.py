from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.utils.consent_texts import check_consent_version


class UserSignup(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=80)
    last_name: str = Field(..., min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    agree_terms: bool
    consent_version: Optional[str] = Field(None, max_length=60)
    notice_version: Optional[str] = Field(None, max_length=60)
    consent_items: list[str] = Field(default_factory=list, max_length=10)

    @field_validator("agree_terms")
    @classmethod
    def _must_agree(cls, v: bool) -> bool:
        if v is not True:
            raise ValueError("Please agree to the Terms & Conditions and Privacy Policy.")
        return v

    @field_validator("consent_version")
    @classmethod
    def _consent_version(cls, v: Optional[str]) -> Optional[str]:
        return check_consent_version(v)

    def full_name(self) -> str:
        return f"{self.first_name.strip()} {self.last_name.strip()}".strip()


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class GoogleAuthRequest(BaseModel):
    credential: str
    # sent only when a new account is being created and the consent notices are on
    consent_version: Optional[str] = Field(None, max_length=60)
    notice_version: Optional[str] = Field(None, max_length=60)
    consent_items: list[str] = Field(default_factory=list, max_length=10)


class UserResponse(BaseModel):
    id: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    name: str
    email: EmailStr
    picture: Optional[str] = None
    google_id: Optional[str] = None
    auth_provider: str = "password"
    is_verified: bool = False
    status: str = "active"
    created_at: datetime
    last_login: Optional[datetime] = None


class SignupResponse(BaseModel):
    message: str
    email: EmailStr


class AuthResponse(BaseModel):
    token: str
    user: UserResponse
