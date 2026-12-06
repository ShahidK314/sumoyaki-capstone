import hmac
from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from .config import load_settings
from .gemini_service import AiServiceError, extract_order_with_gemini
from .schemas import ExtractionRequest, ExtractionResponse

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


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    _request: Request, exc: RequestValidationError
) -> JSONResponse:
    # Jangan pernah sertakan raw_text atau data pribadi di pesan error validasi (DP-09)
    safe_details = [
        {"field": ".".join(str(loc) for loc in err.get("loc", [])), "type": err.get("type")}
        for err in exc.errors()
    ]
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "error": {
                "code": "GEN_VALIDATION_ERROR",
                "message": "Permintaan ekstraksi tidak valid. Periksa panjang dan format input.",
                "details": safe_details,
            }
        },
    )


@app.exception_handler(AiServiceError)
async def ai_service_exception_handler(_request: Request, exc: AiServiceError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"code": exc.code, "message": exc.message}},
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
    """Health check endpoint for Render and Express.js internal monitoring (GEN-02)."""
    settings = load_settings()
    return {
        "data": {
            "status": "ok",
            "service": "sumoyaki-ai-service",
            "gemini_configured": bool(settings.gemini_api_key),
            "model": settings.gemini_model,
        }
    }


@app.get(
    "/internal/v1/models",
    tags=["Models"],
    dependencies=[Depends(verify_internal_secret)],
)
def list_models() -> dict:
    """List active Gemini model and prompt version for auditability (GEN-03)."""
    settings = load_settings()
    return {
        "data": {
            "active_model": {
                "provider": "google-gemini-developer-api",
                "model": settings.gemini_model,
                "prompt_version": settings.prompt_version,
                "timeout_seconds": settings.provider_timeout_seconds,
            }
        }
    }


@app.post(
    "/internal/v1/extractions",
    response_model=ExtractionResponse,
    tags=["Extractions"],
    dependencies=[Depends(verify_internal_secret)],
)
def create_extraction(payload: ExtractionRequest) -> ExtractionResponse:
    """Extract structured order draft from WhatsApp chat text via Gemini API (GEN-01)."""
    if not payload.raw_text.strip():
        raise AiServiceError(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "GEN_VALIDATION_ERROR",
            "Teks percakapan WhatsApp tidak boleh kosong.",
        )

    settings = load_settings()
    return extract_order_with_gemini(payload, settings)
