from fastapi import APIRouter, Depends

from app.schemas.devwell import (
    DevWellAnalyzeRequest,
    DevWellAnalyzeResponse,
    DevWellCapabilitiesResponse,
    DevWellCapabilitiesUpdateRequest,
)
from app.security.dependencies import require_owner_or_site_admin, require_site_admin
from app.services.devwell_service import DevWellService

router = APIRouter()

_service = DevWellService()


@router.get("/devwell/capabilities", response_model=DevWellCapabilitiesResponse)
def get_capabilities(_subject: str = Depends(require_owner_or_site_admin)) -> DevWellCapabilitiesResponse:
    return _service.capabilities()


@router.put("/devwell/capabilities", response_model=DevWellCapabilitiesResponse)
def update_capabilities(
    payload: DevWellCapabilitiesUpdateRequest,
    _subject: str = Depends(require_site_admin),
) -> DevWellCapabilitiesResponse:
    return _service.set_capabilities(payload)


@router.post("/devwell/analyze", response_model=DevWellAnalyzeResponse)
def analyze(payload: DevWellAnalyzeRequest, _subject: str = Depends(require_owner_or_site_admin)) -> DevWellAnalyzeResponse:
    return _service.analyze(payload)


@router.post("/devwell/analyze/demo", response_model=DevWellAnalyzeResponse)
def analyze_demo(_subject: str = Depends(require_site_admin)) -> DevWellAnalyzeResponse:
    sample = DevWellAnalyzeRequest(
        period_days=14,
        reopened_issues=3,
        repeated_refactors=2,
        pr_comment_count=18,
        avg_tasks_in_progress=6,
        context_switches=5,
        hotfix_count=4,
        hotspots=[
            {"module": "auth", "churn": 10, "bugfixes": 2, "rework": 2},
            {"module": "payments", "churn": 18, "bugfixes": 3, "rework": 1},
            {"module": "core", "churn": 8, "bugfixes": 1, "rework": 3},
        ],
    )
    return _service.analyze(sample)
