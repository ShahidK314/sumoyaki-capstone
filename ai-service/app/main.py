import hmac
import logging
from fastapi import Depends, FastAPI, HTTPException, Request, Security, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.security import APIKeyHeader
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .config import load_settings
from .gemini_service import AiServiceError, extract_order_with_gemini
from .schemas import (
    ErrorResponse,
    ExtractionRequest,
    ExtractionResponse,
    HealthResponse,
    ModelsResponse,
)

OPENAPI_TAGS = [
    {
        "name": "Health",
        "description": "Pemeriksaan kesiapan layanan AI internal dan konfigurasi provider Gemini (GEN-02).",
    },
    {
        "name": "Models",
        "description": "Daftar konfigurasi model Gemini dan versi prompt aktif untuk auditabilitas (GEN-03).",
    },
    {
        "name": "Extractions",
        "description": "Ekstraksi teks percakapan WhatsApp menjadi draft pesanan terstruktur (GEN-01).",
    },
]

INTERNAL_SECRET_HEADER = APIKeyHeader(
    name="X-Internal-Secret",
    auto_error=False,
    description="Shared secret antarlayanan dari environment variable INTERNAL_AI_SERVICE_SECRET.",
)


class CatchAllMiddleware:
    """Last-resort ASGI guard: maps unexpected errors to 500 INTERNAL_ERROR without PII leakage."""

    def __init__(self, asgi_app: ASGIApp) -> None:
        self.asgi_app = asgi_app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.asgi_app(scope, receive, send)
            return

        started = False

        async def send_wrapper(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.asgi_app(scope, receive, send_wrapper)
        except Exception as exc:  # noqa: BLE001
            logging.getLogger("sumoyaki.ai_service").error(
                "ai_service_unhandled_error type=%s",
                type(exc).__name__,
            )
            if not started:
                response = JSONResponse(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    content={
                        "error": {
                            "code": "INTERNAL_ERROR",
                            "message": "Terjadi kesalahan internal pada layanan AI.",
                        }
                    },
                )
                await response(scope, receive, send)


app = FastAPI(
    title="Sumoyaki Internal AI Service",
    version="0.1.0",
    description=(
        "Dokumentasi API internal layanan ekstraksi chat pesanan Sumoyaki berbasis FastAPI + Google Gemini Developer API. "
        "Dokumentasi ini terpisah dari dokumentasi API utama Express.js dan hanya digunakan untuk komunikasi internal "
        "melalui kontrak `/internal/v1/*` tanpa koneksi database."
    ),
    openapi_tags=OPENAPI_TAGS,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)
app.add_middleware(CatchAllMiddleware)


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


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    # Log hanya tipe error tanpa raw_text, kredensial, atau detail PII (DP-09).
    logging.getLogger("sumoyaki.ai_service").error(
        "ai_service_unhandled_error type=%s",
        type(exc).__name__,
    )
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "Terjadi kesalahan internal pada layanan AI.",
            }
        },
    )


def verify_internal_secret(
    x_internal_secret: str | None = Security(INTERNAL_SECRET_HEADER),
) -> None:
    """Reject requests that do not carry a valid shared secret from Express.js."""
    settings = load_settings()
    expected = settings.internal_shared_secret
    if not expected or not x_internal_secret or not hmac.compare_digest(x_internal_secret, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"code": "INTERNAL_AUTH_FAILED", "message": "Autentikasi antarlayanan gagal."},
        )


INTERNAL_AUTH_ERROR_RESPONSE = {
    401: {
        "description": "Autentikasi antarlayanan gagal (header X-Internal-Secret tidak valid atau kosong).",
        "content": {
            "application/json": {
                "example": {
                    "detail": {
                        "code": "INTERNAL_AUTH_FAILED",
                        "message": "Autentikasi antarlayanan gagal.",
                    }
                }
            }
        },
    }
}

EXTRACTION_ERROR_RESPONSES = {
    **INTERNAL_AUTH_ERROR_RESPONSE,
    422: {
        "model": ErrorResponse,
        "description": "Input tidak valid (GEN_VALIDATION_ERROR): teks kosong atau melebihi batas panjang.",
        "content": {
            "application/json": {
                "example": {
                    "error": {
                        "code": "GEN_VALIDATION_ERROR",
                        "message": "Permintaan ekstraksi tidak valid. Periksa panjang dan format input.",
                        "details": [{"field": "body.raw_text", "type": "string_too_short"}],
                    }
                }
            }
        },
    },
    429: {
        "model": ErrorResponse,
        "description": "Kuota atau rate limit provider Gemini habis (QUOTA_EXCEEDED).",
        "content": {
            "application/json": {
                "example": {
                    "error": {
                        "code": "QUOTA_EXCEEDED",
                        "message": "Kuota layanan AI sedang habis. Silakan gunakan formulir manual.",
                    }
                }
            }
        },
    },
    500: {
        "model": ErrorResponse,
        "description": "Kesalahan tak terduga pada layanan AI internal (INTERNAL_ERROR).",
    },
    502: {
        "model": ErrorResponse,
        "description": "Provider error atau keluaran Gemini di luar skema yang diizinkan (PROVIDER_ERROR).",
        "content": {
            "application/json": {
                "example": {
                    "error": {
                        "code": "PROVIDER_ERROR",
                        "message": "Keluaran layanan AI tidak sesuai skema pesanan.",
                    }
                }
            }
        },
    },
    503: {
        "model": ErrorResponse,
        "description": "Layanan AI belum dikonfigurasi atau tidak tersedia (AI_UNAVAILABLE).",
    },
    504: {
        "model": ErrorResponse,
        "description": "Permintaan ke Gemini melebihi batas waktu (AI_TIMEOUT).",
    },
}


@app.get(
    "/internal/v1/health",
    response_model=HealthResponse,
    tags=["Health"],
    summary="GEN-02 — Cek kesehatan layanan AI internal",
)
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
    response_model=ModelsResponse,
    tags=["Models"],
    summary="GEN-03 — Daftar model dan versi prompt aktif",
    responses=INTERNAL_AUTH_ERROR_RESPONSE,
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
    summary="GEN-01 — Ekstrak teks chat WhatsApp menjadi draft pesanan",
    responses=EXTRACTION_ERROR_RESPONSES,
    dependencies=[Depends(verify_internal_secret)],
)
def create_extraction(payload: ExtractionRequest) -> ExtractionResponse:
    """Extract structured order draft from WhatsApp chat text via Gemini API (GEN-01)."""
    if not payload.raw_text.strip():
        raise AiServiceError(
            422,
            "GEN_VALIDATION_ERROR",
            "Teks percakapan WhatsApp tidak boleh kosong.",
        )

    settings = load_settings()
    try:
        return extract_order_with_gemini(payload, settings)
    except AiServiceError:
        raise
    except Exception as exc:
        logging.getLogger("sumoyaki.ai_service").error(
            "ai_service_unhandled_error type=%s",
            type(exc).__name__,
        )
        raise AiServiceError(
            500,
            "INTERNAL_ERROR",
            "Terjadi kesalahan internal pada layanan AI.",
        ) from None
