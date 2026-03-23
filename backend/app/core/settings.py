from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "local"

    cors_allow_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    admin_key: str = Field(default="CHANGE_ME_ADMIN_KEY", alias="ADMIN_KEY")

    auth_token_secret: str = Field(default="CHANGE_ME_TOKEN_SECRET", alias="AUTH_TOKEN_SECRET")
    auth_token_ttl_seconds: int = 60 * 60 * 12

    seed_site_admin_email: str | None = Field(default=None, alias="SEED_SITE_ADMIN_EMAIL")
    seed_site_admin_password: str | None = Field(default=None, alias="SEED_SITE_ADMIN_PASSWORD")
    seed_site_admin_full_name: str = Field(default="Administrador", alias="SEED_SITE_ADMIN_FULL_NAME")

    oracle_dsn: str | None = None
    oracle_user: str | None = None
    oracle_password: str | None = None

    oracle_pool_min: int = 1
    oracle_pool_max: int = 10
    oracle_pool_increment: int = 1


settings = Settings()
