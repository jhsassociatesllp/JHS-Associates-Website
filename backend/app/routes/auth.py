from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Depends, HTTPException, Request

from app.auth.deps import get_current_user, site_user_oauth2_scheme
from app.utils import consent_notices
from app.controllers import consent_record
from app.auth.security import ALGORITHM, SECRET_KEY, create_access_token
from app.database.connection import get_database
from app.auth.throttle import MAX_FAILS, MAX_FAILS_PER_IP, check_login_allowed, clear_failures, record_failure
from app.utils.netutil import client_ip, throttle
from app.controllers import applicant as applicant_ctrl
from app.controllers import user as user_ctrl
from app.schemas.user import (
    AuthResponse,
    SignupResponse,
    GoogleAuthRequest,
    UserLogin,
    UserResponse,
    UserSignup,
)
from app.services.email_service import send_user_welcome_email

router = APIRouter(prefix="/auth", tags=["Site Account"])

USER_TOKEN_EXPIRES = timedelta(hours=8)   # was 30 days, then 24 h; shorter sessions limit the damage of a stolen token


def _issue_token(user: dict) -> str:
    return create_access_token(
        {"sub": user["email"], "uid": user["id"], "type": "site_user"},
        expires_delta=USER_TOKEN_EXPIRES,
    )


@router.post("/signup", response_model=SignupResponse, status_code=201)
async def signup(request: Request, data: UserSignup):
    throttle(f"signup:{client_ip(request)}", 3600, 8, "Too many sign-up attempts. Please try again later.")
    consent_notices.require("signup", data.notice_version, data.consent_version, data.consent_items)
    user = await user_ctrl.create_user_with_password(data)
    await consent_record.record(request, "signup", user, name=data.full_name(), email=data.email,
                                consent_version=data.consent_version, notice_version=data.notice_version,
                                consent_items=data.consent_items)
    if consent_notices.enabled():
        await user_ctrl.set_publications(user["email"], "publications" in data.consent_items)
    await send_user_welcome_email(user)
    # No session is opened here: the new member signs in next with the email and password just chosen.
    return {"message": "Account created successfully. Please sign in to continue.", "email": user["email"]}


@router.post("/login", response_model=AuthResponse)
async def login(request: Request, data: UserLogin):
    ip = client_ip(request)
    keys = [(f"user:{data.email.lower()}", MAX_FAILS), (f"ip:{ip}", MAX_FAILS_PER_IP)]
    await check_login_allowed(keys)
    try:
        user = await user_ctrl.authenticate_user(data.email, data.password)
    except HTTPException as exc:
        if exc.status_code in (400, 401, 403):
            await record_failure([k for k, _ in keys])
        raise
    await clear_failures(f"user:{data.email.lower()}")
    return {"token": _issue_token(user), "user": user}


@router.post("/google", response_model=AuthResponse)
async def google_signin(request: Request, data: GoogleAuthRequest):
    google_payload = applicant_ctrl.verify_google_credential(data.credential)
    # A new account: the visitor sees the notice and ticks BEFORE anything is created.
    new_account = consent_notices.enabled() and not await user_ctrl.get_user_by_email(google_payload["email"])
    if new_account:
        if not data.consent_items:
            raise HTTPException(428, "Please read the notice and tick the box to create your account.")
        consent_notices.require("signup", data.notice_version, data.consent_version, data.consent_items)
    user = await user_ctrl.upsert_user_from_google(google_payload)
    if new_account:
        await consent_record.record(request, "signup", user, name=user["name"], email=user["email"],
                                    consent_version=data.consent_version, notice_version=data.notice_version,
                                    consent_items=data.consent_items)
        await user_ctrl.set_publications(user["email"], "publications" in data.consent_items)
    return {"token": _issue_token(user), "user": user}


@router.post("/logout", status_code=204)
async def logout(token: str = Depends(site_user_oauth2_scheme)):
    """Ends this session for good: the token's id is remembered until the token would have expired anyway."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.InvalidTokenError:
        return None
    jti, exp = payload.get("jti"), payload.get("exp")
    if jti and exp:
        col = get_database()["revoked_tokens"]
        await col.create_index("expires_at", expireAfterSeconds=0)
        await col.update_one({"jti": jti}, {"$set": {"jti": jti, "expires_at": datetime.fromtimestamp(exp, tz=timezone.utc)}}, upsert=True)
    return None


@router.get("/me", response_model=UserResponse)
async def current_user(user: dict = Depends(get_current_user)):
    """Lets the frontend proactively check whether a stored session token is
    still valid (and the account still active) on page load, rather than
    only discovering an expired/revoked session when a gated action fails."""
    return user
