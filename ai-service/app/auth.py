"""Verifikasi shared secret internal (Q-29) antara backend Express dan ai-service."""

import secrets

from fastapi import Depends, Security
from fastapi.security import APIKeyHeader

from app.config import Settings, get_settings
from app.errors import AIUnavailable, Unauthorized

API_KEY_HEADER = "X-Internal-API-Key"

_api_key_header = APIKeyHeader(name=API_KEY_HEADER, auto_error=False)


def verify_internal_key(
    api_key: str | None = Security(_api_key_header),
    settings: Settings = Depends(get_settings),
) -> None:
    secret = settings.internal_ai_service_secret
    if secret is None:
        raise AIUnavailable("INTERNAL_AI_SERVICE_SECRET belum diset.")
    if not api_key or not secrets.compare_digest(
        api_key.encode("utf-8"), secret.get_secret_value().encode("utf-8")
    ):
        raise Unauthorized()
