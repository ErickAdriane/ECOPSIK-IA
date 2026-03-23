import json
import mimetypes
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from threading import RLock

from fastapi import UploadFile


class MediaService:
    def __init__(self) -> None:
        self._lock = RLock()

        base_dir = Path(__file__).resolve().parents[2]
        self._media_dir = base_dir / "media"
        self._uploads_dir = self._media_dir / "uploads"
        self._index_path = self._media_dir / "index.json"

        self._uploads_dir.mkdir(parents=True, exist_ok=True)

    def list_posts(self) -> list[dict]:
        with self._lock:
            if not self._index_path.exists():
                return []
            raw = self._index_path.read_text(encoding="utf-8").strip()
            if not raw:
                return []
            try:
                data = json.loads(raw)
                if isinstance(data, list):
                    return data
            except Exception:
                return []
            return []

    def _write_index(self, posts: list[dict]) -> None:
        self._media_dir.mkdir(parents=True, exist_ok=True)
        tmp = self._index_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(posts, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, self._index_path)

    def _detect_media_type(self, filename: str, content_type: str | None) -> str:
        if content_type:
            if content_type.startswith("image/"):
                return "image"
            if content_type.startswith("video/"):
                return "video"

        guessed, _ = mimetypes.guess_type(filename)
        if guessed and guessed.startswith("image/"):
            return "image"
        if guessed and guessed.startswith("video/"):
            return "video"
        return "image"

    def create_post(self, *, file: UploadFile, title: str, description: str | None) -> dict:
        now = datetime.now(timezone.utc)
        post_id = uuid.uuid4().hex

        original_name = (file.filename or "upload").strip()
        ext = Path(original_name).suffix.lower()
        if not ext:
            ext = ".bin"

        dst_name = f"{post_id}{ext}"
        dst_path = self._uploads_dir / dst_name

        with self._lock:
            with dst_path.open("wb") as out:
                while True:
                    chunk = file.file.read(1024 * 1024)
                    if not chunk:
                        break
                    out.write(chunk)

            media_type = self._detect_media_type(original_name, file.content_type)

            post = {
                "id": post_id,
                "title": title,
                "description": description,
                "media_type": media_type,
                "url": f"/media/{dst_name}",
                "created_at": now.isoformat(),
            }

            posts = self.list_posts()
            posts.append(post)
            self._write_index(posts)

        return post
