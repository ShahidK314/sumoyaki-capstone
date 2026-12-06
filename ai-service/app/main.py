"""Entry point FastAPI layanan GenAI internal (PRD 8.12, GEN-01..GEN-03).

Privasi: tidak ada handler/log yang menyalin isi request (raw_text, nama, nomor).
Error tak terduga dicatat hanya nama tipenya, dan rantai exception diputus
agar traceback tidak membawa data pelanggan.
"""

import logging

from fastapi import APIRouter, Body, Depends, FastAPI, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app import gemini_client
from app.auth import API_KEY_HEADER, verify_internal_key
from app.config import Settings, get_settings
from app.errors import (
    AIServiceError,
    AITimeout,
    AIUnavailable,
    GenValidationError,
    ProviderError,
    QuotaExceeded,
    Unauthorized,
)
from app.extraction import PROVIDER_NAME, run_extraction
from app.prompts import available_versions
from app.schemas import (
    ErrorResponse,
    ExtractionRequest,
    ExtractionResponse,
    HealthConfig,
    HealthResponse,
    ModelsResponse,
    ProviderCheck,
)

logger = logging.getLogger(__name__)

API_PREFIX = "/internal/v1"
SERVICE_NAME = "sumoyaki-ai-service"
SERVICE_VERSION = "0.2.0"
TAG = "GenAI internal"


def _error_payload(exc: AIServiceError) -> dict:
    return {"error": {"code": exc.code, "message": exc.message}}


def _error_response(exc: AIServiceError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=_error_payload(exc))


# --- dokumentasi error (AI-18) ----------------------------------------------------

_ERROR_DOCS: dict[int, tuple[type[AIServiceError], str]] = {
    401: (Unauthorized, "X-Internal-API-Key salah atau kosong (UNAUTHORIZED)."),
    422: (
        GenValidationError,
        "raw_text kosong/terlalu panjang, prompt_version atau model_config_id tidak dikenal (GEN_VALIDATION_ERROR).",
    ),
    429: (QuotaExceeded, "Kuota penyedia AI habis (QUOTA_EXCEEDED)."),
    502: (ProviderError, "Penyedia AI error atau keluaran di luar skema/aturan bisnis (PROVIDER_ERROR)."),
    503: (AIUnavailable, "Layanan belum dikonfigurasi atau penyedia tidak tersedia (AI_UNAVAILABLE)."),
    504: (AITimeout, "Melebihi batas waktu (AI_TIMEOUT)."),
    500: (AIServiceError, "Kesalahan tak terduga (INTERNAL_ERROR)."),
}


def _error_responses(*codes: int) -> dict[int, dict]:
    docs = {}
    for code in codes:
        exc_cls, description = _ERROR_DOCS[code]
        docs[code] = {
            "model": ErrorResponse,
            "description": description,
            "content": {"application/json": {"example": _error_payload(exc_cls())}},
        }
    return docs


_EXTRACTION_EXAMPLES = {
    "minimal": {
        "summary": "Minimal (prompt & model default dari environment)",
        "value": {
            "request_id": "3f1c2b9e-0000-4000-8000-000000000001",
            "raw_text": "Halo kak, pesan takoyaki 2 box isi 10 campur, antar besok sore ya",
        },
    },
    "lengkap": {
        "summary": "Dengan privacy_mode, prompt_version, dan locale",
        "value": {
            "request_id": "3f1c2b9e-0000-4000-8000-000000000002",
            "raw_text": "Kak, atas nama [NAMA] no [NOMOR], okonomiyaki 1 keju sama takoyaki 3 box isi 5 octopus buat Sabtu",
            "privacy_mode": "MASKED",
            "prompt_version": "v1",
            "locale": "id-ID",
        },
    },
}

router = APIRouter(prefix=API_PREFIX, tags=[TAG], dependencies=[Depends(verify_internal_key)])


@router.post(
    "/extractions",
    response_model=ExtractionResponse,
    summary="GEN-01: ekstraksi draft pesanan dari teks chat",
    description=(
        "Mengubah teks chat menjadi draft pesanan terstruktur beserta `uncertain_fields`, "
        "`missing_fields`, dan `warnings` (deterministik). Tidak menyimpan apa pun ke database."
    ),
    responses=_error_responses(401, 422, 429, 502, 503, 504, 500),
)
def create_extraction(
    req: ExtractionRequest = Body(openapi_examples=_EXTRACTION_EXAMPLES),
    settings: Settings = Depends(get_settings),
) -> ExtractionResponse:
    try:
        return run_extraction(req, settings)
    except AIServiceError:
        raise
    except Exception as exc:
        logger.error("Ekstraksi gagal tak terduga", extra={"error_type": type(exc).__name__})
        raise AIServiceError() from None


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="GEN-02: kesiapan layanan dan konektivitas provider",
    description=(
        "Melaporkan apakah GEMINI_API_KEY, GEMINI_MODEL, dan INTERNAL_AI_SERVICE_SECRET terkonfigurasi "
        "(hanya true/false, nilainya tidak pernah dikembalikan). Dengan `?deep=true` dilakukan panggilan "
        "ringan ke Gemini (metadata model, tanpa generasi) dan hasilnya di `provider_check`. "
        "Selalu HTTP 200 bila autentikasi lolos; `status` = `degraded` bila konfigurasi kurang atau cek provider gagal."
    ),
    responses=_error_responses(401, 503, 500),
)
def health(
    deep: bool = Query(False, description="true = lakukan panggilan ringan ke Gemini."),
    settings: Settings = Depends(get_settings),
) -> HealthResponse:
    config = HealthConfig(
        gemini_api_key_configured=settings.gemini_api_key is not None,
        gemini_model_configured=settings.gemini_model is not None,
        internal_secret_configured=settings.internal_ai_service_secret is not None,
    )
    provider_check = _check_provider() if deep else None
    healthy = all(config.model_dump().values()) and (provider_check is None or provider_check.ok)
    return HealthResponse(
        status="ok" if healthy else "degraded",
        service=SERVICE_NAME,
        version=SERVICE_VERSION,
        config=config,
        provider_check=provider_check,
    )


def _check_provider() -> ProviderCheck:
    try:
        latency_ms = gemini_client.ping()
    except AIServiceError as exc:
        return ProviderCheck(ok=False, error_code=exc.code)
    except Exception as exc:
        logger.error("Health check provider gagal tak terduga", extra={"error_type": type(exc).__name__})
        return ProviderCheck(ok=False, error_code=AIServiceError.code)
    return ProviderCheck(ok=True, latency_ms=latency_ms)


@router.get(
    "/models",
    response_model=ModelsResponse,
    summary="GEN-03: model & versi prompt untuk audit dan reproduksi evaluasi",
    description="Model aktif (GEMINI_MODEL), kandidat (GEMINI_MODEL_CANDIDATES), serta versi prompt aktif dan yang tersedia.",
    responses=_error_responses(401, 503, 500),
)
def models(settings: Settings = Depends(get_settings)) -> ModelsResponse:
    return ModelsResponse(
        provider=PROVIDER_NAME,
        active_model=settings.gemini_model,
        model_candidates=settings.model_candidates,
        active_prompt_version=settings.prompt_version,
        available_prompt_versions=available_versions(),
    )


class CatchAllMiddleware:
    """Jaring terakhir: error tak terduga -> 500 INTERNAL_ERROR tanpa traceback berisi data."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        started = False

        async def send_wrapper(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.app(scope, receive, send_wrapper)
        except Exception as exc:  # noqa: BLE001
            logger.error("Error tak terduga", extra={"error_type": type(exc).__name__})
            if not started:
                await _error_response(AIServiceError())(scope, receive, send)


app = FastAPI(
    title="Sumoyaki AI Service",
    version=SERVICE_VERSION,
    description=(
        "Kontrak internal GenAI (GEN-01..GEN-03, PRD 8.12) — hanya untuk backend Express, "
        "terpisah dari dokumentasi API utama Express.js. "
        f"Semua endpoint wajib header `{API_KEY_HEADER}`. "
        "Error memakai bentuk `{\"error\": {\"code\", \"message\"}}`. Contoh memakai data sintetis."
    ),
    openapi_tags=[{"name": TAG, "description": "Endpoint internal Express → ai-service."}],
)
app.add_middleware(CatchAllMiddleware)


@app.exception_handler(AIServiceError)
async def _ai_service_error_handler(_request: Request, exc: AIServiceError) -> JSONResponse:
    return _error_response(exc)


@app.exception_handler(RequestValidationError)
async def _validation_error_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    # Jangan gemakan detail bawaan FastAPI: field "input" bisa berisi raw_text.
    fields = sorted({".".join(str(p) for p in err.get("loc", ())[1:]) or "body" for err in exc.errors()})
    return _error_response(GenValidationError(f"Request tidak valid pada field: {', '.join(fields)}."))


app.include_router(router)
