from fastapi import APIRouter, HTTPException, status

from app.core.settings import settings
from app.schemas.auth import LoginRequest, LoginResponse
from app.services.company_owner_service import CompanyOwnerService
from app.security.tokens import create_token

router = APIRouter()

_service = CompanyOwnerService()


@router.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    owner = _service.authenticate(email=payload.email, password=payload.password)
    if not owner:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas")

    token = create_token(
        secret=settings.auth_token_secret,
        subject=owner["email"],
        ttl_seconds=settings.auth_token_ttl_seconds,
        role="company_owner",
    )
    return LoginResponse(access_token=token)
