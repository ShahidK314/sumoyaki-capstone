import json
import logging
import re
import time
from typing import Any

from google import genai
from google.genai import types
from pydantic import ValidationError

from .config import Settings
from .schemas import (
    ALLOWED_TAKOYAKI_SIZES,
    FORBIDDEN_DOMAIN_KEYS,
    ExtractionData,
    ExtractionRequest,
    ExtractionResponse,
    GeminiStructuredOutput,
    ModelInfo,
)

logger = logging.getLogger("sumoyaki.ai_service")

SYSTEM_INSTRUCTION = """Anda adalah asisten ekstraksi pesanan Sumoyaki (Takoyaki & Okonomiyaki).
Tugas Anda mengubah teks percakapan WhatsApp berbahasa Indonesia menjadi JSON terstruktur sesuai skema.

ATURAN DOMAIN WAJIB:
1. Produk hanya `TAKOYAKI` atau `OKONOMIYAKI`.
2. Ukuran isi per box (`pieces_per_box`):
   - `TAKOYAKI` HANYA boleh `5`, `10`, atau `15`.
   - `OKONOMIYAKI` HANYA boleh `1`.
   - Jangan pernah menebak ukuran jika tidak jelas.
3. Topping (`topping_option`) HANYA boleh `OCTOPUS`, `KEJU`, `CAMPUR`, atau `null` jika tidak disebutkan/tidak jelas.
   - Jangan pernah membuat `Polos`, `Sosis`, atau rincian jumlah per komponen topping.
   - `CAMPUR` dicatat sebagai satu kategori utuh.
4. Tanggal pemenuhan (`fulfillment_date`):
   - Format `YYYY-MM-DD` saja (TANPA jam/waktu).
   - Jika chat menyebut jam/pukul, JANGAN simpan jam ke `fulfillment_date`; tambahkan `"fulfillment_time"` ke `uncertain_fields` dan jelaskan di `warnings`.
   - Jika tanggal tidak disebutkan atau masih relatif tanpa kepastian, set `null` (atau tandai di `uncertain_fields` dan `missing_fields`).
5. JANGAN PERNAH mengarang data pelanggan, nomor WhatsApp, produk, atau harga. Tidak ada field harga (`price_per_box`, `total_price`).
6. Setiap field yang kosong, ambigu, atau ragu wajib dicantumkan di `uncertain_fields` (dan `missing_fields` bila kosong).
7. JANGAN pernah menyertakan field `topping_mode`, `topping_type`, `topping_components`, atau `order_item_toppings`.

CONTOH FEW-SHOT:
Contoh 1 (Menyebut "campur" dan jam):
Input: "Halo kak, saya Rina (081234567890) mau pesan Takoyaki 2 box isi 10 topping campur buat besok tanggal 2026-12-10 jam 4 sore."
Output JSON:
{
  "customer_name": "Rina",
  "customer_whatsapp": "081234567890",
  "fulfillment_date": "2026-12-10",
  "notes": "",
  "items": [
    {
      "product_type": "TAKOYAKI",
      "box_quantity": 2,
      "pieces_per_box": 10,
      "topping_option": "CAMPUR"
    }
  ],
  "uncertain_fields": ["fulfillment_time"],
  "missing_fields": [],
  "warnings": ["Penyebutan jam (jam 4 sore) tidak disimpan ke database; hanya tanggal yang dicatat."]
}

Contoh 2 (Okonomiyaki & data kurang lengkap):
Input: "Kak pesan okonomiyaki 1 box keju ya, nanti kabari lagi"
Output JSON:
{
  "customer_name": null,
  "customer_whatsapp": null,
  "fulfillment_date": null,
  "notes": "",
  "items": [
    {
      "product_type": "OKONOMIYAKI",
      "box_quantity": 1,
      "pieces_per_box": 1,
      "topping_option": "KEJU"
    }
  ],
  "uncertain_fields": ["customer_name", "customer_whatsapp", "fulfillment_date"],
  "missing_fields": ["customer_name", "customer_whatsapp", "fulfillment_date"],
  "warnings": ["Nama pelanggan, nomor WhatsApp, dan tanggal pemenuhan belum tersedia."]
}
"""


class AiServiceError(Exception):
    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


def _contains_forbidden_keys(obj: Any) -> str | None:
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in FORBIDDEN_DOMAIN_KEYS:
                return k
            nested = _contains_forbidden_keys(v)
            if nested:
                return nested
    elif isinstance(obj, list):
        for item in obj:
            nested = _contains_forbidden_keys(item)
            if nested:
                return nested
    return None


def _validate_domain_rules(parsed: GeminiStructuredOutput) -> ExtractionData:
    if parsed.fulfillment_date is not None:
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", parsed.fulfillment_date):
            raise AiServiceError(
                502,
                "PROVIDER_ERROR",
                "Keluaran AI tidak sesuai format tanggal YYYY-MM-DD.",
            )

    normalized_items = []
    for item in parsed.items:
        if item.product_type == "TAKOYAKI" and item.pieces_per_box not in ALLOWED_TAKOYAKI_SIZES:
            raise AiServiceError(
                502,
                "PROVIDER_ERROR",
                "Keluaran AI memuat ukuran box Takoyaki di luar aturan (5/10/15).",
            )
        if item.product_type == "OKONOMIYAKI" and item.pieces_per_box != 1:
            raise AiServiceError(
                502,
                "PROVIDER_ERROR",
                "Keluaran AI memuat ukuran box Okonomiyaki selain 1.",
            )
        normalized_items.append(
            item.model_copy(
                update={"qty_pcs": item.box_quantity * item.pieces_per_box}
            )
        )

    return ExtractionData(
        customer_name=parsed.customer_name,
        customer_whatsapp=parsed.customer_whatsapp,
        fulfillment_date=parsed.fulfillment_date,
        notes=parsed.notes or "",
        items=normalized_items,
    )


def _map_provider_exception(exc: Exception) -> AiServiceError:
    if isinstance(exc, AiServiceError):
        return exc

    msg = str(exc).lower()
    exc_name = type(exc).__name__.lower()

    if (
        isinstance(exc, TimeoutError)
        or "timeout" in exc_name
        or "timed out" in msg
        or "deadline" in msg
    ):
        return AiServiceError(
            504,
            "AI_TIMEOUT",
            "Permintaan ke layanan Google Gemini melebihi batas waktu.",
        )

    status_attr = getattr(exc, "status_code", None) or getattr(exc, "code", None)
    if (
        status_attr == 429
        or "429" in msg
        or "resource_exhausted" in msg
        or "quota" in msg
        or "rate limit" in msg
    ):
        return AiServiceError(
            429,
            "QUOTA_EXCEEDED",
            "Kuota atau batas permintaan Google Gemini sedang penuh.",
        )

    return AiServiceError(
        502,
        "PROVIDER_ERROR",
        "Terjadi gangguan pada layanan Google Gemini atau format keluaran tidak valid.",
    )


def build_gemini_client(settings: Settings) -> genai.Client:
    """Create a Google Gemini Developer API client configured with provider timeout."""
    timeout_ms = max(1, settings.provider_timeout_seconds) * 1000
    return genai.Client(
        api_key=settings.gemini_api_key,
        http_options=types.HttpOptions(timeout=timeout_ms),
    )


def extract_order_with_gemini(
    req: ExtractionRequest,
    settings: Settings,
    client: Any | None = None,
) -> ExtractionResponse:
    """Extract structured order draft from WhatsApp text using Google Gemini Developer API."""
    if not settings.gemini_api_key and client is None:
        raise AiServiceError(
            503,
            "AI_UNAVAILABLE",
            "Layanan AI belum dikonfigurasi (GEMINI_API_KEY kosong).",
        )

    model_name = settings.gemini_model
    prompt_version = req.prompt_version or settings.prompt_version
    safe_request_id = re.sub(r"[^a-zA-Z0-9._-]", "", req.request_id or "")[:64] or "-"
    start_time = time.perf_counter()

    active_client = client or build_gemini_client(settings)

    try:
        response = active_client.models.generate_content(
            model=model_name,
            contents=(
                f"Locale: {req.locale}\n"
                f"Privacy mode: {req.privacy_mode}\n"
                f"Teks percakapan WhatsApp:\n{req.raw_text}"
            ),
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.1,
                response_mime_type="application/json",
                response_schema=GeminiStructuredOutput,
            ),
        )

        raw_json_text = getattr(response, "text", None) or ""
        if not raw_json_text.strip():
            raise AiServiceError(
                502,
                "PROVIDER_ERROR",
                "Respons Gemini kosong.",
            )

        payload_dict = json.loads(raw_json_text)
        forbidden_key = _contains_forbidden_keys(payload_dict)
        if forbidden_key:
            raise AiServiceError(
                502,
                "PROVIDER_ERROR",
                f"Keluaran AI memuat field terlarang ({forbidden_key}).",
            )

        parsed = GeminiStructuredOutput.model_validate(payload_dict)
        extraction = _validate_domain_rules(parsed)
    except (json.JSONDecodeError, ValidationError) as parse_err:
        logger.warning(
            "ai_extraction_schema_error request_id=%s model=%s err=%s",
            safe_request_id,
            model_name,
            type(parse_err).__name__,
        )
        raise AiServiceError(
            502,
            "PROVIDER_ERROR",
            "Keluaran AI tidak sesuai dengan skema JSON pesanan yang disepakati.",
        ) from parse_err
    except Exception as exc:
        mapped = _map_provider_exception(exc)
        logger.warning(
            "ai_extraction_failed request_id=%s model=%s code=%s",
            safe_request_id,
            model_name,
            mapped.code,
        )
        raise mapped from exc

    latency_ms = int((time.perf_counter() - start_time) * 1000)
    logger.info(
        "ai_extraction_success request_id=%s model=%s latency_ms=%d items=%d",
        safe_request_id,
        model_name,
        latency_ms,
        len(extraction.items),
    )

    return ExtractionResponse(
        extraction=extraction,
        uncertain_fields=list(dict.fromkeys(parsed.uncertain_fields)),
        missing_fields=list(dict.fromkeys(parsed.missing_fields)),
        model_info=ModelInfo(
            provider="google-gemini-developer-api",
            model=model_name,
            prompt_version=prompt_version,
        ),
        warnings=parsed.warnings,
        latency_ms=latency_ms,
    )
