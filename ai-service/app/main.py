import hmac
from fastapi import FastAPI, Header, HTTPException, status
from .config import load_settings

app = FastAPI(
    title="Sumoyaki Internal AI Service",
    version="0.1.0",
    description=(
        "Layanan internal ekstraksi chat pesanan Sumoyaki berbasis FastAPI + Gemini Developer API. "
        "Hanya diakses oleh backend Express.js melalui kontrak /internal/v1/* dan tidak terhubung ke database."
    ),
    docs_url="/docs",
    openapi_url="/openapi.json",
)


def verify_internal_secret(x_internal_secret: str | None = Header(default=None)) -> None:
    """Reject requests that do not carry a valid shared secret from Express.js."""
    settings = load_settings()
    expected = settings.internal_shared_secret
    if not expected or not x_internal_secret or not hmac.compare_digest(x_internal_secret, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"code": "INTERNAL_AUTH_FAILED", "message": "Autentikasi antarlayanan gagal."},
        )


@app.get("/internal/v1/health", tags=["Health"])
def health_check() -> dict:
    """Health check endpoint for Render and Express.js internal monitoring."""
    settings = load_settings()
    return {
        "data": {
            "status": "ok",
            "service": "sumoyaki-ai-service",
            "gemini_configured": bool(settings.gemini_api_key),
            "model": settings.gemini_model,
        }
    }
