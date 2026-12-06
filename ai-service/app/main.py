"""Entry point FastAPI layanan GenAI internal (PRD 8.12).

Privasi: tidak ada handler/log yang menyalin isi request (raw_text, nama, nomor).
Error tak terduga dicatat hanya nama tipenya, dan rantai exception diputus
agar traceback tidak membawa data pelanggan.
"""

import logging

from fastapi import APIRouter, Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.auth import verify_internal_key
from app.config import Settings, get_settings
from app.errors import AIServiceError, GenValidationError
from app.extraction import run_extraction
from app.schemas import ErrorResponse, ExtractionRequest, ExtractionResponse

logger = logging.getLogger(__name__)

API_PREFIX = "/internal/v1"


def _error_payload(exc: AIServiceError) -> dict:
    return {"error": {"code": exc.code, "message": exc.message}}


def _error_response(exc: AIServiceError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=_error_payload(exc))


_ERROR_DOCS = {
    401: "X-Internal-API-Key salah atau kosong (UNAUTHORIZED).",
    422: "raw_text kosong/terlalu panjang, prompt_version atau model_config_id tidak dikenal (GEN_VALIDATION_ERROR).",
    429: "Kuota penyedia AI habis (QUOTA_EXCEEDED).",
    502: "Penyedia AI error atau keluaran di luar skema/aturan bisnis (PROVIDER_ERROR).",
    503: "Layanan belum dikonfigurasi atau penyedia tidak tersedia (AI_UNAVAILABLE).",
    504: "Melebihi batas waktu (AI_TIMEOUT).",
    500: "Kesalahan tak terduga (INTERNAL_ERROR).",
}

router = APIRouter(prefix=API_PREFIX)


@router.post(
    "/extractions",
    response_model=ExtractionResponse,
    summary="GEN-01: ekstraksi draft pesanan dari teks chat",
    dependencies=[Depends(verify_internal_key)],
    responses={code: {"model": ErrorResponse, "description": desc} for code, desc in _ERROR_DOCS.items()},
)
def create_extraction(
    req: ExtractionRequest,
    settings: Settings = Depends(get_settings),
) -> ExtractionResponse:
    try:
        return run_extraction(req, settings)
    except AIServiceError:
        raise
    except Exception as exc:
        logger.error("Ekstraksi gagal tak terduga", extra={"error_type": type(exc).__name__})
        raise AIServiceError() from None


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
    version="0.1.0",
    description="Kontrak internal GenAI (GEN-01..GEN-03) — hanya untuk backend Express. "
    "Autentikasi: header X-Internal-API-Key.",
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
