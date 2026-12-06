import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    port: int
    gemini_api_key: str
    gemini_model: str
    internal_shared_secret: str
    request_timeout_seconds: int


def load_settings() -> Settings:
    """Load runtime configuration from environment variables without hardcoding secrets."""
    return Settings(
        port=int(os.getenv("PORT", "8000")),
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash",
        internal_shared_secret=os.getenv("INTERNAL_AI_SERVICE_SECRET", "").strip(),
        request_timeout_seconds=int(os.getenv("AI_REQUEST_TIMEOUT_SECONDS", "60")),
    )
