import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=_ENV_PATH, override=False)


@dataclass(frozen=True)
class Settings:
    port: int
    gemini_api_key: str
    gemini_model: str
    internal_shared_secret: str
    request_timeout_seconds: int
    provider_timeout_seconds: int
    prompt_version: str


def load_settings() -> Settings:
    """Load runtime configuration from environment variables without hardcoding secrets."""
    provider_timeout_raw = (
        os.getenv("GEMINI_PROVIDER_TIMEOUT_SECONDS")
        or os.getenv("GEMINI_TIMEOUT_SECONDS")
        or "45"
    )
    return Settings(
        port=int(os.getenv("PORT", "8000")),
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip() or "gemini-3.5-flash-lite",
        internal_shared_secret=os.getenv("INTERNAL_AI_SERVICE_SECRET", "").strip(),
        request_timeout_seconds=int(os.getenv("AI_REQUEST_TIMEOUT_SECONDS", "60")),
        provider_timeout_seconds=int(provider_timeout_raw),
        prompt_version=os.getenv("AI_PROMPT_VERSION", "v1.0.0-mvp").strip() or "v1.0.0-mvp",
    )
