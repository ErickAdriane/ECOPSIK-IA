import json
import os
import re
from pathlib import Path
from threading import RLock

from app.security.passwords import hash_password, verify_password


class CompanyOwnerService:
    def __init__(self) -> None:
        self._lock = RLock()
        base_dir = Path(__file__).resolve().parents[2]
        self._data_dir = base_dir / "data"
        self._index_path = self._data_dir / "company_owners.json"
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

    def _save(self, owners: list[dict]) -> None:
        tmp = self._index_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(owners, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, self._index_path)

    _strong_password_re = re.compile(r"^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$")

    def _validate_strong_password(self, password: str) -> None:
        if not self._strong_password_re.match(password):
            raise ValueError(
                "Senha fraca. Requisitos: 1 letra maiúscula, 1 número, 1 caractere especial e mínimo 10 caracteres."
            )

    def create_owner(
        self,
        *,
        full_name: str,
        email: str,
        cpf: str,
        ddd: str,
        phone: str,
        company_name: str,
        password: str,
    ) -> dict:
        email_norm = email.strip().lower()
        self._validate_strong_password(password)

        with self._lock:
            owners = self._load()
            if any(o.get("email") == email_norm for o in owners):
                raise ValueError("E-mail já cadastrado")

            owner = {
                "full_name": full_name.strip(),
                "email": email_norm,
                "cpf": cpf.strip(),
                "ddd": ddd.strip(),
                "phone": phone.strip(),
                "company_name": company_name.strip(),
                "password_hash": hash_password(password),
                "active": True,
            }
            owners.append(owner)
            self._save(owners)

        safe_owner = {k: v for k, v in owner.items() if k != "password_hash"}
        return safe_owner

    def authenticate(self, *, email: str, password: str) -> dict | None:
        email_norm = email.strip().lower()
        with self._lock:
            owners = self._load()

        for o in owners:
            if o.get("email") != email_norm:
                continue
            if not o.get("active", True):
                return None
            if not verify_password(password, o.get("password_hash", "")):
                return None
            return {k: v for k, v in o.items() if k != "password_hash"}

        return None
