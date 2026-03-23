from fastapi import Depends, Header, HTTPException, status

from app.core.settings import settings
from app.security.tokens import verify_token


def get_bearer_token(authorization: str | None = Header(default=None, alias="Authorization")) -> str:
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing Authorization header")
    if not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Authorization header")
    return authorization.split(" ", 1)[1].strip()


def require_company_owner(token: str = Depends(get_bearer_token)) -> str:
    try:
        payload = verify_token(secret=settings.auth_token_secret, token=token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    sub = payload.get("sub")
    role = payload.get("role")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    if role != "company_owner":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    return str(sub)


def require_site_admin(token: str = Depends(get_bearer_token)) -> str:
    try:
        payload = verify_token(secret=settings.auth_token_secret, token=token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    sub = payload.get("sub")
    role = payload.get("role")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    if role != "site_admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    return str(sub)


def require_owner_or_site_admin(token: str = Depends(get_bearer_token)) -> str:
    try:
        payload = verify_token(secret=settings.auth_token_secret, token=token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    sub = payload.get("sub")
    role = payload.get("role")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    if role not in {"company_owner", "site_admin"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
    return str(sub)


def optional_site_admin_subject(
    authorization: str | None = Header(default=None, alias="Authorization"),
) -> str | None:
    if not authorization:
        return None
    if not authorization.lower().startswith("bearer "):
        return None

    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = verify_token(secret=settings.auth_token_secret, token=token)
    except Exception:
        return None

    if payload.get("role") != "site_admin":
        return None
    sub = payload.get("sub")
    return str(sub) if sub else None
