import json
import os
import secrets
import string
from pathlib import Path
from threading import RLock

from app.security.passwords import hash_password, verify_password


class SiteAdminService:
    def __init__(self) -> None:
        self._lock = RLock()
        base_dir = Path(__file__).resolve().parents[2]
        self._data_dir = base_dir / "data"
        self._index_path = self._data_dir / "site_admins.json"
        self._data_dir.mkdir(parents=True, exist_ok=True)

    def _load(self) -> list[dict]:
        if not self._index_path.exists():
            return []
        raw = self._index_path.read_text(encoding="utf-8").strip()
        if not raw:
            return []
        try:
            data = json.loads(raw)
            return data if isinstance(data, list) else []
        except Exception:
            return []

    def _save(self, admins: list[dict]) -> None:
        tmp = self._index_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(admins, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, self._index_path)

    def _gen_temp_password(self, length: int = 14) -> str:
        alphabet = string.ascii_letters + string.digits
        return "".join(secrets.choice(alphabet) for _ in range(length))

    def create_admin(self, *, full_name: str, email: str) -> tuple[dict, str]:
        email_norm = email.strip().lower()
        temp_password = self._gen_temp_password()

        with self._lock:
            admins = self._load()
            if any(a.get("email") == email_norm for a in admins):
                raise ValueError("E-mail já cadastrado")

            admin = {
                "full_name": full_name.strip(),
                "email": email_norm,
                "password_hash": hash_password(temp_password),
                "active": True,
            }
            admins.append(admin)
            self._save(admins)

        safe_admin = {k: v for k, v in admin.items() if k != "password_hash"}
        return safe_admin, temp_password

    def ensure_seed_admin(self, *, full_name: str, email: str, password: str) -> bool:
        email_norm = email.strip().lower()
        if not email_norm or not password:
            return False

        with self._lock:
            admins = self._load()
            if any(a.get("email") == email_norm for a in admins):
                return False

            admin = {
                "full_name": full_name.strip() or "Administrador",
                "email": email_norm,
                "password_hash": hash_password(password),
                "active": True,
            }
            admins.append(admin)
            self._save(admins)

        return True

    def authenticate(self, *, email: str, password: str) -> dict | None:
        email_norm = email.strip().lower()
        with self._lock:
            admins = self._load()

        for a in admins:
            if a.get("email") != email_norm:
                continue
            if not a.get("active", True):
                return None
            if not verify_password(password, a.get("password_hash", "")):
                return None
            return {k: v for k, v in a.items() if k != "password_hash"}

        return None
