"""Logika ekstraksi pesanan dari teks chat (GEN-01, AI-01, AI-05, AI-06).

Alur: validasi input -> susun prompt -> panggil Gemini (gemini_client) ->
validasi ulang aturan bisnis di Python -> tambahkan penanda wajib.

Privasi: raw_text, nama, dan nomor pelanggan tidak pernah di-log atau dimasukkan
ke pesan error. Yang di-log hanya request_id, model, latensi, dan jumlah.
"""

from __future__ import annotations

import logging
import re
import time
from datetime import date, datetime, timedelta, timezone

from app import gemini_client
from app.config import Settings
from app.errors import GenValidationError, ProviderError
from app.prompts import build_prompt
from app.schemas import (
    ExtractedItem,
    Extraction,
    ExtractionRequest,
    ExtractionResponse,
    LLMExtraction,
    ModelInfo,
    ProductType,
    ToppingOption,
)

logger = logging.getLogger(__name__)

PROVIDER_NAME = "google-gemini-developer-api"
# Indonesia tidak memakai DST, jadi offset tetap UTC+7 setara Asia/Jakarta.
JAKARTA_TZ = timezone(timedelta(hours=7), name="Asia/Jakarta")
WEEKDAYS_ID = ("Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu")

VALID_PIECES = {
    ProductType.TAKOYAKI: {5, 10, 15},
    ProductType.OKONOMIYAKI: {1},
}
ITEM_FIELDS = ("product_type", "box_quantity", "pieces_per_box", "topping_option")
TOP_FIELDS = ("customer_name", "customer_whatsapp", "fulfillment_date")

# Semua warnings dibuat deterministik di Python; warnings dari model diabaikan
# agar tidak dobel dan tidak membawa teks bebas dari model.
WARN_TIME = "Chat menyebut jam/waktu; hanya tanggal yang disimpan, periksa jadwal."
WARN_WEEKDAY = "Tanggal diambil dari nama hari tanpa tanggal pasti; konfirmasi tanggal ke pelanggan."
WARN_DATE_MISSING = "Tanggal pengambilan/pengantaran tidak disebut; tanyakan ke pelanggan."
# {items} diisi nomor item 1-based, mis. "1, 3".
WARN_TOPPING_MISSING = "Topping belum disebut untuk item {items}; tanyakan ke pelanggan."
WARN_SIZE_MISSING = "Ukuran (isi per box) belum disebut untuk item {items}; tanyakan ke pelanggan."
WARN_QTY_MISSING = "Jumlah box belum disebut untuk item {items}; tanyakan ke pelanggan."

_ITEM_WARNINGS = (
    ("topping_option", WARN_TOPPING_MISSING),
    ("pieces_per_box", WARN_SIZE_MISSING),
    ("box_quantity", WARN_QTY_MISSING),
)

_GREETING_RE = re.compile(r"\bselamat\s+(pagi|siang|sore|malam)\b", re.IGNORECASE)
_TIME_RE = re.compile(
    r"\bjam\s*\d|\bpukul\b|\b\d{1,2}[.:]\d{2}\b|\b(pagi|siang|sore|malam)\b",
    re.IGNORECASE,
)
_WEEKDAY_RE = re.compile(r"\b(senin|selasa|rabu|kamis|jum'?at|sabtu|minggu)\b", re.IGNORECASE)
_RELATIVE_DAY_RE = re.compile(r"\b(besok|lusa|hari\s+ini)\b", re.IGNORECASE)
_EXPLICIT_DATE_RE = re.compile(
    r"\b\d{1,2}\s*[/-]\s*\d{1,2}\b"
    r"|\btanggal\s*\d"
    r"|\b\d{1,2}\s+(jan|feb|mar|apr|mei|jun|jul|agu|agt|aug|sep|okt|oct|nov|des|dec)[a-z]*\b",
    re.IGNORECASE,
)
_UNCERTAIN_PATH_RE = re.compile(
    r"^(?:customer_name|customer_whatsapp|fulfillment_date(?:\.waktu)?|items"
    r"|items\[(\d+)\]\.(?:product_type|box_quantity|pieces_per_box|topping_option))$"
)


# --- titik masuk ---------------------------------------------------------------


def run_extraction(req: ExtractionRequest, settings: Settings) -> ExtractionResponse:
    start = time.perf_counter()

    raw_text = req.raw_text
    if not raw_text.strip():
        raise GenValidationError("raw_text tidak boleh kosong.")
    if len(raw_text) > settings.max_raw_text_chars:
        raise GenValidationError(f"raw_text melebihi {settings.max_raw_text_chars} karakter.")

    prompt_version = (req.prompt_version or settings.prompt_version).strip()
    model = _resolve_model_config(req.model_config_id, settings)

    prompt = build_prompt(
        prompt_version,
        today=today_label(),
        raw_text=raw_text,
        privacy_mode=req.privacy_mode.value,
    )

    result = gemini_client.generate_structured(prompt, LLMExtraction, model=model)
    response = build_response(
        result.data,
        raw_text=raw_text,
        model_info=ModelInfo(provider=PROVIDER_NAME, model=result.model, prompt_version=prompt_version),
        latency_ms=int((time.perf_counter() - start) * 1000),
    )
    logger.info(
        "Ekstraksi selesai",
        extra={
            "request_id": req.request_id,
            "model": result.model,
            "latency_ms": response.latency_ms,
            "item_count": len(response.extraction.items),
            "uncertain_count": len(response.uncertain_fields),
        },
    )
    return response


def _resolve_model_config(model_config_id: str | None, settings: Settings) -> str | None:
    if model_config_id is None or not model_config_id.strip():
        return None  # pakai GEMINI_MODEL
    model = model_config_id.strip()
    if model not in settings.model_candidates:
        raise GenValidationError("model_config_id tidak ada di GEMINI_MODEL_CANDIDATES.")
    return model


def today_label(now: datetime | None = None) -> str:
    today = (now or datetime.now(JAKARTA_TZ)).astimezone(JAKARTA_TZ).date()
    return f"{today.isoformat()} ({WEEKDAYS_ID[today.weekday()]})"


# --- validasi & penanda ------------------------------------------------------------


def build_response(
    llm: LLMExtraction,
    *,
    raw_text: str,
    model_info: ModelInfo,
    latency_ms: int,
) -> ExtractionResponse:
    extraction = validate_and_normalize(llm)

    uncertain: list[str] = []
    missing: list[str] = []
    warnings: list[str] = []

    # Penanda dari model (disaring agar hanya path yang dikenal).
    for path in llm.uncertain_fields:
        path = path.strip()
        match = _UNCERTAIN_PATH_RE.match(path)
        if match and (match.group(1) is None or int(match.group(1)) < len(extraction.items)):
            uncertain.append(path)

    # Field null -> missing (+ uncertain).
    for field in TOP_FIELDS:
        if getattr(extraction, field) is None:
            missing.append(field)
            uncertain.append(field)
    if not extraction.items:
        missing.append("items")
        uncertain.append("items")
    for i, item in enumerate(extraction.items):
        for field in ITEM_FIELDS:
            if getattr(item, field) is None:
                path = f"items[{i}].{field}"
                missing.append(path)
                uncertain.append(path)

    # Jam/waktu disebut -> hanya ditandai, tidak disimpan (Q-34).
    if llm.time_mentioned or mentions_time(raw_text):
        uncertain.append("fulfillment_date.waktu")
        warnings.append(WARN_TIME)

    # Tanggal dari nama hari saja -> tentatif, wajib diperiksa.
    if extraction.fulfillment_date is not None and (
        llm.date_from_weekday_only or date_from_weekday_only(raw_text)
    ):
        uncertain.append("fulfillment_date")
        warnings.append(WARN_WEEKDAY)

    if extraction.fulfillment_date is None:
        warnings.append(WARN_DATE_MISSING)

    for field, template in _ITEM_WARNINGS:
        numbers = [str(i) for i, item in enumerate(extraction.items, start=1) if getattr(item, field) is None]
        if numbers:
            warnings.append(template.format(items=", ".join(numbers)))

    return ExtractionResponse(
        extraction=extraction,
        uncertain_fields=_dedupe(uncertain),
        missing_fields=_dedupe(missing),
        warnings=_dedupe(warnings),
        model_info=model_info,
        latency_ms=latency_ms,
    )


def validate_and_normalize(llm: LLMExtraction) -> Extraction:
    """Validasi ulang aturan bisnis; pelanggaran = keluaran di luar skema -> 502 (AI-06)."""
    items = [_validate_item(item) for item in llm.items]
    return Extraction(
        customer_name=_clean_str(llm.customer_name),
        customer_whatsapp=_clean_str(llm.customer_whatsapp),
        fulfillment_date=_parse_date(llm.fulfillment_date),
        items=items,
    )


def _validate_item(item) -> ExtractedItem:
    product = _to_enum(ProductType, item.product_type, "product_type")
    topping = _to_enum(ToppingOption, item.topping_option, "topping_option")

    box_quantity = item.box_quantity
    if box_quantity is not None and box_quantity < 1:
        raise ProviderError("Keluaran AI tidak valid: box_quantity harus >= 1.")

    pieces = item.pieces_per_box
    if product is ProductType.OKONOMIYAKI and pieces is None:
        pieces = 1  # satu-satunya nilai sah (BR-10), bukan tebakan
    if pieces is not None:
        allowed = VALID_PIECES[product] if product else set().union(*VALID_PIECES.values())
        if pieces not in allowed:
            raise ProviderError("Keluaran AI tidak valid: pieces_per_box tidak sesuai produk.")

    return ExtractedItem(
        product_type=product,
        box_quantity=box_quantity,
        pieces_per_box=pieces,
        topping_option=topping,
    )


def _to_enum(enum_cls, value: str | None, field: str):
    value = _clean_str(value)
    if value is None:
        return None
    try:
        return enum_cls(value.upper())
    except ValueError:
        raise ProviderError(f"Keluaran AI tidak valid: {field} di luar enum.") from None


def _parse_date(value: str | None) -> date | None:
    value = _clean_str(value)
    if value is None:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        raise ProviderError("Keluaran AI tidak valid: fulfillment_date bukan YYYY-MM-DD.") from None


def _clean_str(value: str | None) -> str | None:
    if value is None:
        return None
    value = value.strip()
    return value or None


def mentions_time(raw_text: str) -> bool:
    without_greetings = _GREETING_RE.sub(" ", raw_text)
    return bool(_TIME_RE.search(without_greetings))


def date_from_weekday_only(raw_text: str) -> bool:
    return bool(
        _WEEKDAY_RE.search(raw_text)
        and not _EXPLICIT_DATE_RE.search(raw_text)
        and not _RELATIVE_DAY_RE.search(raw_text)
    )


def _dedupe(values: list[str]) -> list[str]:
    return list(dict.fromkeys(values))
