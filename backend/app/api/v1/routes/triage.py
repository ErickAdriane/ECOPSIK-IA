from fastapi import APIRouter, Depends

from app.schemas.triage import TriageRequest, TriageResponse
from app.security.dependencies import require_owner_or_site_admin
from app.services.triage_service import TriageService

router = APIRouter()

_service = TriageService()


@router.post("/triage", response_model=TriageResponse)
def triage(payload: TriageRequest, _subject: str = Depends(require_owner_or_site_admin)) -> TriageResponse:
    risk_level, signals, recommendation = _service.triage(payload.free_text)

    return TriageResponse(
        risk_level=risk_level,
        signals=signals,
        recommendation=recommendation,
        disclaimer=(
            "ECOPSIK\u00c9 fornece uma triagem automatizada de apoio e n\u00e3o substitui avalia\u00e7\u00e3o cl\u00ednica. "
            "Em caso de risco iminente, procure ajuda profissional e servi\u00e7os de emerg\u00eancia locais."
        ),
    )
