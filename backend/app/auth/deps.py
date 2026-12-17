# from fastapi import Depends, HTTPException, status
# from fastapi.security import OAuth2PasswordBearer
# from jose import jwt, JWTError
# from app.auth.security import SECRET_KEY, ALGORITHM
# from app.schemas.admin import TokenData, AdminInDB, AdminRole
# from app.database.connection import get_database
# from typing import List

# oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/admin/login-form")

# async def get_current_admin(token: str = Depends(oauth2_scheme)):
#     credentials_exception = HTTPException(
#         status_code=status.HTTP_401_UNAUTHORIZED,
#         detail="Could not validate credentials",
#         headers={"WWW-Authenticate": "Bearer"},
#     )
#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
#         email: str = payload.get("sub")
#         role: str = payload.get("role")
#         if email is None:
#             raise credentials_exception
#         token_data = TokenData(email=email, role=role)
#     except JWTError:
#         raise credentials_exception
    
#     db = get_database()
#     admin_data = await db["admins"].find_one({"email": token_data.email})
#     if admin_data is None:
#         raise credentials_exception
    
#     admin_data["id"] = str(admin_data["_id"])
#     del admin_data["_id"]
#     return AdminInDB(**admin_data)

# def require_roles(allowed_roles: List[AdminRole]):
#     def role_checker(current_admin: AdminInDB = Depends(get_current_admin)):
#         if current_admin.role not in allowed_roles:
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail="Insufficient permissions"
#             )
#         return current_admin
#     return role_checker

# # Convenience functions for specific roles
# def require_super_admin(current_admin: AdminInDB = Depends(get_current_admin)):
#     if current_admin.role != AdminRole.SUPER_ADMIN:
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Super admin access required"
#         )
#     return current_admin

# def require_admin_or_above(current_admin: AdminInDB = Depends(get_current_admin)):
#     allowed_roles = [AdminRole.ADMIN, AdminRole.SUPER_ADMIN, AdminRole.HR_ADMIN]
#     if current_admin.role not in allowed_roles:
#         raise HTTPException(
#             status_code=status.HTTP_403_FORBIDDEN,
#             detail="Admin access required"
#         )
#     return current_admin


from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
import jwt
from jwt.exceptions import InvalidTokenError

from app.auth.security import SECRET_KEY, ALGORITHM
from app.schemas.admin import TokenData, AdminInDB, AdminRole
from app.database.connection import get_database
from typing import List, Optional

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/admin/login-form")
applicant_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/careers/auth/google")
consulting_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/consulting/auth/google")
site_user_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


async def find_admin_by_email(email: str):
    db = get_database()
    return await db["admins"].find_one({
        "$or": [
            {"email": email},
            {"emails": email},
        ]
    })


def normalize_admin_data(admin_data: dict, email: str) -> dict:
    admin_data["id"] = str(admin_data["_id"])
    admin_data.pop("_id", None)
    admin_data["email"] = admin_data.get("email") or email
    admin_data["role"] = admin_data.get("role") or AdminRole.ADMIN   # least privilege when no role is set
    admin_data["name"] = admin_data.get("name") or email.split("@")[0].replace(".", " ").title()
    admin_data["created_at"] = admin_data.get("created_at")
    admin_data["last_login"] = admin_data.get("last_login")
    return admin_data


async def get_current_admin(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        # Only tokens issued by the admin login are admin tokens. A site-user,
        # careers or consulting token must never open the admin API.
        if payload.get("type") != "admin":
            raise credentials_exception

        # A signed-out token stops working immediately (see POST /admin/logout).
        jti = payload.get("jti")
        if jti:
            try:
                if await get_database()["revoked_tokens"].find_one({"jti": jti}, {"_id": 1}):
                    raise credentials_exception
            except HTTPException:
                raise
            except Exception:
                pass   # a database hiccup must not lock every admin out

        email: str = payload.get("sub")
        role: str = payload.get("role")

        if email is None:
            raise credentials_exception

        token_data = TokenData(email=email, role=role)

    except InvalidTokenError:
        raise credentials_exception

    admin_data = await find_admin_by_email(token_data.email)

    if admin_data is None:
        raise credentials_exception

    admin_data = normalize_admin_data(admin_data, token_data.email)
    return AdminInDB(**admin_data)


def require_roles(allowed_roles: List[AdminRole]):
    def role_checker(
        current_admin: AdminInDB = Depends(get_current_admin)
    ):
        if current_admin.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions"
            )

        return current_admin

    return role_checker


def require_super_admin(
    current_admin: AdminInDB = Depends(get_current_admin)
):
    if current_admin.role != AdminRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Super admin access required"
        )

    return current_admin


def require_admin_or_above(
    current_admin: AdminInDB = Depends(get_current_admin)
):
    allowed_roles = [
        AdminRole.ADMIN,
        AdminRole.SUPER_ADMIN,
        AdminRole.HR_ADMIN
    ]

    if current_admin.role not in allowed_roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    return current_admin


async def get_current_applicant(token: str = Depends(applicant_oauth2_scheme)) -> dict:
    from app.controllers.applicant import get_applicant_by_id

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please sign in with Google to apply",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except InvalidTokenError:
        raise credentials_exception

    if payload.get("type") != "applicant":
        raise credentials_exception

    applicant_id = payload.get("uid")
    if not applicant_id:
        raise credentials_exception

    applicant = await get_applicant_by_id(applicant_id)
    if applicant is None:
        raise credentials_exception

    # Missing status (older records) is treated as active for backward
    # compatibility — only an explicit non-"active" status (e.g. an
    # HR-suspended account) blocks the token.
    if applicant.get("status") not in (None, "active"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been disabled. Please contact HR.",
        )

    return applicant


async def get_current_consulting_user(token: str = Depends(consulting_oauth2_scheme)) -> dict:
    from app.controllers.consultation import get_consulting_user_by_id

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please sign in with Google to request a consultation",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except InvalidTokenError:
        raise credentials_exception

    if payload.get("type") != "consulting_user":
        raise credentials_exception

    user_id = payload.get("uid")
    if not user_id:
        raise credentials_exception

    user = await get_consulting_user_by_id(user_id)
    if user is None:
        raise credentials_exception

    # Missing status (older records) is treated as active for backward
    # compatibility — only an explicit non-"active" status (e.g. an
    # HR-suspended account) blocks the token.
    if user.get("status") not in (None, "active"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been disabled. Please contact HR.",
        )

    return user


async def get_optional_user(request: Request) -> Optional[dict]:
    """For forms that work with or without an account: the signed-in user, or None for a guest.
    A token that is sent but not valid is still refused, exactly as for get_current_user."""
    scheme, _, token = request.headers.get("authorization", "").partition(" ")
    if scheme.lower() != "bearer" or not token:
        return None
    return await get_current_user(token)


async def get_current_user(token: str = Depends(site_user_oauth2_scheme)) -> dict:
    """Unified site-account dependency — gates downloads, job applications,
    proposal requests and appointment bookings behind one login."""
    from app.controllers.user import get_user_by_id

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Please sign in to continue",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except InvalidTokenError:
        raise credentials_exception

    if payload.get("type") != "site_user":
        raise credentials_exception

    # A token that was signed out (logout) stops working immediately, before its expiry.
    jti = payload.get("jti")
    if jti:
        try:
            if await get_database()["revoked_tokens"].find_one({"jti": jti}, {"_id": 1}):
                raise credentials_exception
        except HTTPException:
            raise
        except Exception:
            pass   # a database hiccup must not lock everyone out

    user_id = payload.get("uid")
    if not user_id:
        raise credentials_exception

    user = await get_user_by_id(user_id)
    if user is None:
        raise credentials_exception

    if user.get("status") not in (None, "active"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been disabled. Please contact us.",
        )

    return user
