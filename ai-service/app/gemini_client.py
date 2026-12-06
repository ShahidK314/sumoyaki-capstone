"""Adapter klien Google Gemini (SDK google-genai) — AI-10, AI-11, Q-08, Q-28.

Tanggung jawab modul ini hanya memanggil Gemini dengan structured output JSON
dan memetakan error penyedia ke exception internal (app/errors.py).
Prompt, few-shot, dan logika ekstraksi TIDAK ditulis di sini.

Privasi: isi prompt dan respons model tidak pernah di-log atau dimasukkan ke
pesan error; yang di-log hanya nama model, latensi, dan kode status.
"""

from __future__ import annotations

import logging
import time
from dataclasses import dataclass
from functools import lru_cache
from typing import Generic, TypeVar

import httpx
from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import BaseModel, ValidationError

from app.config import Settings, get_settings
from app.errors import AITimeout, AIUnavailable, ProviderError, QuotaExceeded

try:  # SDK memakai httpx2 bila terpasang; tangani keduanya.
    import httpx2  # type: ignore[import-not-found]
except ImportError:  # pragma: no cover - tergantung lingkungan
    httpx2 = None

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

# Total percobaan = 1 panggilan awal + maks 1 retry (hanya koneksi/5xx).
MAX_ATTEMPTS = 2
RETRY_DELAY_S = 0.5

_TIMEOUT_ERRORS: tuple[type[BaseException], ...] = (
    httpx.TimeoutException,
    TimeoutError,
    *((httpx2.TimeoutException,) if httpx2 else ()),
)
# TransportError mencakup ConnectError/NetworkError/RemoteProtocolError; cek timeout lebih dulu.
_CONNECTION_ERRORS: tuple[type[BaseException], ...] = (
    httpx.TransportError,
    ConnectionError,
    *((httpx2.TransportError,) if httpx2 else ()),
)
# Kode 4xx yang menandakan konfigurasi (API key / model) tidak valid.
_MISCONFIG_STATUS = {401, 403, 404}


@dataclass(frozen=True)
class StructuredResult(Generic[T]):
    data: T
    model: str
    latency_ms: int


class _Retryable(Exception):
    """Penanda internal: percobaan gagal karena koneksi/5xx dan boleh diulang."""

    def __init__(self, final_error: Exception) -> None:
        super().__init__(type(final_error).__name__)
        self.final_error = final_error


class GeminiClient:
    def __init__(self, settings: Settings | None = None) -> None:
        self._settings = settings or get_settings()
        self._client: genai.Client | None = None

    def _get_client(self) -> genai.Client:
        if self._client is None:
            api_key = self._settings.gemini_api_key
            if api_key is None:
                raise AIUnavailable("GEMINI_API_KEY belum diset.")
            self._client = genai.Client(
                api_key=api_key.get_secret_value(),
                http_options=types.HttpOptions(
                    timeout=int(self._settings.gemini_timeout_s * 1000),  # SDK memakai milidetik
                    # Matikan retry bawaan SDK; kebijakan retry diatur di generate_structured.
                    retry_options=types.HttpRetryOptions(attempts=1),
                ),
            )
        return self._client

    def _resolve_model(self, model: str | None) -> str:
        resolved = (model or "").strip() or self._settings.gemini_model
        if not resolved:
            raise AIUnavailable("GEMINI_MODEL belum diset.")
        return resolved

    def generate_structured(
        self,
        prompt: str,
        response_schema: type[T],
        model: str | None = None,
    ) -> StructuredResult[T]:
        """Panggil Gemini dan kembalikan output JSON yang tervalidasi skema Pydantic.

        `model` mengoverride GEMINI_MODEL untuk satu panggilan saja.
        Tidak mengirim temperature/top_p/top_k (ditolak model Gemini terbaru).
        """
        model_name = self._resolve_model(model)
        client = self._get_client()
        config = types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=response_schema,
        )

        start = time.perf_counter()
        for attempt in range(1, MAX_ATTEMPTS + 1):
            try:
                response = self._call_once(client, model_name, prompt, config)
                break
            except _Retryable as exc:
                if attempt >= MAX_ATTEMPTS or not self._retry_fits_budget(start):
                    raise exc.final_error from None
                logger.warning(
                    "Gemini gagal sementara, retry",
                    extra={"model": model_name, "attempt": attempt, "reason": str(exc)},
                )
                time.sleep(RETRY_DELAY_S)
        latency_ms = int((time.perf_counter() - start) * 1000)

        data = _parse(response, response_schema)
        logger.info("Gemini sukses", extra={"model": model_name, "latency_ms": latency_ms})
        return StructuredResult(data=data, model=model_name, latency_ms=latency_ms)

    def _retry_fits_budget(self, start: float) -> bool:
        """Retry hanya jika percobaan berikutnya (jeda + timeout penuh) masih muat di SERVICE_TIMEOUT_S."""
        elapsed_s = time.perf_counter() - start
        needed_s = elapsed_s + self._settings.gemini_timeout_s + RETRY_DELAY_S
        return needed_s <= self._settings.service_timeout_s

    @staticmethod
    def _call_once(
        client: genai.Client,
        model_name: str,
        prompt: str,
        config: types.GenerateContentConfig,
    ) -> types.GenerateContentResponse:
        try:
            return client.models.generate_content(model=model_name, contents=prompt, config=config)
        except genai_errors.APIError as exc:
            raise _map_api_error(exc, model_name) from None
        except _TIMEOUT_ERRORS:
            logger.warning("Gemini timeout", extra={"model": model_name})
            raise AITimeout() from None
        except _CONNECTION_ERRORS:
            raise _Retryable(AIUnavailable("Gagal terhubung ke penyedia AI.")) from None

    def ping(self, model: str | None = None) -> int:
        """Cek ringan konektivitas (GEN-02 deep): ambil metadata model, tanpa generasi token.

        Satu percobaan tanpa retry. Mengembalikan latensi (ms); error dipetakan ke
        exception internal yang sama dengan generate_structured.
        """
        model_name = self._resolve_model(model)
        client = self._get_client()
        start = time.perf_counter()
        try:
            client.models.get(model=model_name)
        except genai_errors.APIError as exc:
            mapped = _map_api_error(exc, model_name)
            raise (mapped.final_error if isinstance(mapped, _Retryable) else mapped) from None
        except _TIMEOUT_ERRORS:
            logger.warning("Gemini timeout", extra={"model": model_name})
            raise AITimeout() from None
        except _CONNECTION_ERRORS:
            raise AIUnavailable("Gagal terhubung ke penyedia AI.") from None
        return int((time.perf_counter() - start) * 1000)


def _map_api_error(exc: genai_errors.APIError, model_name: str) -> Exception:
    code = exc.code
    logger.warning("Gemini API error %s", code, extra={"model": model_name, "status_code": code})
    if code == 429:
        return QuotaExceeded()  # tidak di-retry
    if isinstance(code, int) and code >= 500:
        if code == 503:
            final: Exception = AIUnavailable()
        elif code == 504:
            final = AITimeout()
        else:
            final = ProviderError()
        return _Retryable(final)
    if code in _MISCONFIG_STATUS:
        return AIUnavailable("API key atau model Gemini tidak valid/tidak dapat diakses.")
    return ProviderError()


def _parse(response: types.GenerateContentResponse, schema: type[T]) -> T:
    parsed = getattr(response, "parsed", None)
    if isinstance(parsed, schema):
        return parsed
    text = getattr(response, "text", None)
    if not text:
        raise ProviderError("Penyedia AI mengembalikan respons kosong.")
    try:
        return schema.model_validate_json(text)
    except ValidationError:
        raise ProviderError("Respons penyedia AI tidak sesuai skema.") from None


@lru_cache
def get_gemini_client() -> GeminiClient:
    return GeminiClient()


def generate_structured(
    prompt: str,
    response_schema: type[T],
    model: str | None = None,
) -> StructuredResult[T]:
    """Shortcut modul memakai klien default yang dibangun dari environment."""
    return get_gemini_client().generate_structured(prompt, response_schema, model=model)


def ping(model: str | None = None) -> int:
    """Shortcut modul untuk GeminiClient.ping dengan klien default."""
    return get_gemini_client().ping(model=model)
