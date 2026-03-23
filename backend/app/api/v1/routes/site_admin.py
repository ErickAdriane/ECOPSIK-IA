from fastapi import APIRouter, Depends, HTTPException, status

from app.core.settings import settings
from app.schemas.auth import LoginRequest, LoginResponse
from app.schemas.site_admin import SiteAdminCreateRequest, SiteAdminCreateResponse, SiteAdminPublic
from app.security.dependencies import require_site_admin
from app.security.tokens import create_token
from app.services.site_admin_service import SiteAdminService

router = APIRouter()

_service = SiteAdminService()


@router.post("/auth/site-admin/login", response_model=LoginResponse)
def login_site_admin(payload: LoginRequest) -> LoginResponse:
    admin = _service.authenticate(email=payload.email, password=payload.password)
    if not admin:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas")

    token = create_token(
        secret=settings.auth_token_secret,
        subject=admin["email"],
        ttl_seconds=settings.auth_token_ttl_seconds,
        role="site_admin",
    )
    return LoginResponse(access_token=token)


@router.post("/admin/site-admins", response_model=SiteAdminCreateResponse)
def create_site_admin(
    payload: SiteAdminCreateRequest,
    _subject: str = Depends(require_site_admin),
) -> SiteAdminCreateResponse:
    try:
        admin, temp_password = _service.create_admin(full_name=payload.full_name, email=payload.email)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    return SiteAdminCreateResponse(admin=SiteAdminPublic(**admin), temp_password=temp_password)
