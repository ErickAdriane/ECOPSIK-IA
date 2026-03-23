from fastapi import APIRouter, Depends, File, Form, UploadFile

from app.schemas.media import MediaPost
from app.security.dependencies import require_site_admin
from app.services.media_service import MediaService

router = APIRouter()

_service = MediaService()


@router.get("/media", response_model=list[MediaPost])
def list_media() -> list[MediaPost]:
    items = _service.list_posts()
    return [MediaPost(**p) for p in items]


@router.post("/media/upload", response_model=MediaPost)
def upload_media(
    _subject: str = Depends(require_site_admin),
    file: UploadFile = File(...),
    title: str = Form(...),
    description: str | None = Form(default=None),
) -> MediaPost:
    post = _service.create_post(file=file, title=title, description=description)
    return MediaPost(**post)
