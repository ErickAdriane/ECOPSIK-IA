from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.company_owner import CompanyOwnerCreateRequest, CompanyOwnerCreateResponse, CompanyOwnerPublic
from app.security.dependencies import require_site_admin
from app.services.company_owner_service import CompanyOwnerService

router = APIRouter()

_service = CompanyOwnerService()


@router.post("/admin/company-owners", response_model=CompanyOwnerCreateResponse)
def create_company_owner(
    payload: CompanyOwnerCreateRequest,
    _subject: str = Depends(require_site_admin),
) -> CompanyOwnerCreateResponse:
    try:
        owner = _service.create_owner(
            full_name=payload.full_name,
            email=payload.email,
            cpf=payload.cpf,
            ddd=payload.ddd,
            phone=payload.phone,
            company_name=payload.company_name,
            password=payload.password,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    return CompanyOwnerCreateResponse(owner=CompanyOwnerPublic(**owner))
