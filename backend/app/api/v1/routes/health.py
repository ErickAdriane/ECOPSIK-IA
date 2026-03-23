from fastapi import APIRouter, status

from app.db.oracle import ping

router = APIRouter()


@router.get("/health", status_code=status.HTTP_200_OK)
def healthcheck() -> dict:
    try:
        ping()
        return {"status": "ok"}
    except Exception as exc:
        return {"status": "degraded", "details": str(exc)}
