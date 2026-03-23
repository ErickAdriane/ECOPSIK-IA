from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.api.v1.router import router as v1_router
from app.core.settings import settings
from app.db.oracle import close_oracle_pool, init_oracle_pool
from app.services.site_admin_service import SiteAdminService

app = FastAPI(title="ECOPSIK\u00c9")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_allow_origins.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_base_dir = Path(__file__).resolve().parents[1]
_uploads_dir = _base_dir / "media" / "uploads"
_uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=str(_uploads_dir)), name="media")


@app.on_event("startup")
def on_startup() -> None:
    init_oracle_pool()

    if settings.seed_site_admin_email and settings.seed_site_admin_password:
        SiteAdminService().ensure_seed_admin(
            full_name=settings.seed_site_admin_full_name,
            email=settings.seed_site_admin_email,
            password=settings.seed_site_admin_password,
        )


@app.on_event("shutdown")
def on_shutdown() -> None:
    close_oracle_pool()


app.include_router(v1_router)
