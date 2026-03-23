from fastapi import APIRouter

from app.api.v1.routes.admin import router as admin_router
from app.api.v1.routes.auth import router as auth_router
from app.api.v1.routes.devwell import router as devwell_router
from app.api.v1.routes.health import router as health_router
from app.api.v1.routes.media import router as media_router
from app.api.v1.routes.site_admin import router as site_admin_router
from app.api.v1.routes.triage import router as triage_router

router = APIRouter()

router.include_router(health_router, tags=["health"])
router.include_router(auth_router, prefix="/v1", tags=["auth"])
router.include_router(admin_router, prefix="/v1", tags=["admin"])
router.include_router(site_admin_router, prefix="/v1", tags=["site-admin"])
router.include_router(media_router, prefix="/v1", tags=["media"])
router.include_router(triage_router, prefix="/v1", tags=["triage"])
router.include_router(devwell_router, prefix="/v1", tags=["devwell"])
