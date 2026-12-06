"""Skema request/response kontrak GEN-01 (PRD 8.12) dan skema keluaran mentah Gemini.

Contoh di sini memakai data sintetis; jangan pernah memakai nama/nomor asli.
"""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PrivacyMode(str, Enum):
    AS_IS = "AS_IS"
    MASKED = "MASKED"


class ProductType(str, Enum):
    TAKOYAKI = "TAKOYAKI"
    OKONOMIYAKI = "OKONOMIYAKI"


class ToppingOption(str, Enum):
    OCTOPUS = "OCTOPUS"
    KEJU = "KEJU"
    CAMPUR = "CAMPUR"


# --- request -----------------------------------------------------------------


class ExtractionRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "request_id": "3f1c2b9e-0000-4000-8000-000000000001",
                    "raw_text": "Halo kak, pesan takoyaki 2 box isi 10 campur, antar besok sore ya",
                    "privacy_mode": "MASKED",
                    "prompt_version": "v1",
                    "locale": "id-ID",
                }
            ]
        }
    )

    request_id: str = Field(min_length=1, max_length=100)
    # Panjang maksimum dicek di kode (MAX_RAW_TEXT_CHARS dari environment).
    raw_text: str
    privacy_mode: PrivacyMode = PrivacyMode.MASKED
    prompt_version: str | None = Field(default=None, description="Default: PROMPT_VERSION dari environment.")
    model_config_id: str | None = Field(
        default=None,
        description="Harus salah satu dari GEMINI_MODEL_CANDIDATES; kosong = GEMINI_MODEL.",
    )
    locale: str = "id-ID"


# --- response ----------------------------------------------------------------


class ExtractedItem(BaseModel):
    product_type: ProductType | None = None
    box_quantity: int | None = None
    pieces_per_box: int | None = None
    topping_option: ToppingOption | None = None


class Extraction(BaseModel):
    customer_name: str | None = None
    customer_whatsapp: str | None = None
    fulfillment_date: date | None = None
    items: list[ExtractedItem] = Field(default_factory=list)


class ModelInfo(BaseModel):
    provider: str
    model: str
    prompt_version: str


class ExtractionResponse(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "extraction": {
                        "customer_name": None,
                        "customer_whatsapp": None,
                        "fulfillment_date": "2026-03-03",
                        "items": [
                            {
                                "product_type": "TAKOYAKI",
                                "box_quantity": 2,
                                "pieces_per_box": 10,
                                "topping_option": "CAMPUR",
                            }
                        ],
                    },
                    "uncertain_fields": ["customer_name", "customer_whatsapp", "fulfillment_date.waktu"],
                    "missing_fields": ["customer_name", "customer_whatsapp"],
                    "warnings": ["Chat menyebut jam/waktu; hanya tanggal yang disimpan, periksa jadwal."],
                    "model_info": {
                        "provider": "google-gemini-developer-api",
                        "model": "gemini-3.8-flash",
                        "prompt_version": "v1",
                    },
                    "latency_ms": 1420,
                }
            ]
        }
    )

    extraction: Extraction
    uncertain_fields: list[str]
    missing_fields: list[str]
    warnings: list[str]
    model_info: ModelInfo
    latency_ms: int


class ErrorBody(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorBody


# --- GEN-02 health ------------------------------------------------------------


class HealthConfig(BaseModel):
    """Hanya status terkonfigurasi (true/false); nilai rahasia tidak pernah dikembalikan."""

    gemini_api_key_configured: bool
    gemini_model_configured: bool
    internal_secret_configured: bool


class ProviderCheck(BaseModel):
    ok: bool
    error_code: str | None = Field(default=None, description="Kode error internal bila gagal, mis. QUOTA_EXCEEDED.")
    latency_ms: int | None = None


class HealthResponse(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "status": "ok",
                    "service": "sumoyaki-ai-service",
                    "version": "0.2.0",
                    "config": {
                        "gemini_api_key_configured": True,
                        "gemini_model_configured": True,
                        "internal_secret_configured": True,
                    },
                    "provider_check": {"ok": True, "error_code": None, "latency_ms": 210},
                },
                {
                    "status": "degraded",
                    "service": "sumoyaki-ai-service",
                    "version": "0.2.0",
                    "config": {
                        "gemini_api_key_configured": True,
                        "gemini_model_configured": True,
                        "internal_secret_configured": True,
                    },
                    "provider_check": {"ok": False, "error_code": "QUOTA_EXCEEDED", "latency_ms": None},
                },
            ]
        }
    )

    status: Literal["ok", "degraded"]
    service: str
    version: str
    config: HealthConfig
    provider_check: ProviderCheck | None = Field(
        default=None, description="Hanya diisi bila ?deep=true (panggilan ringan ke Gemini)."
    )


# --- GEN-03 models ------------------------------------------------------------


class ModelsResponse(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "provider": "google-gemini-developer-api",
                    "active_model": "gemini-3.8-flash",
                    "model_candidates": ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
                    "active_prompt_version": "v1",
                    "available_prompt_versions": ["v1"],
                }
            ]
        }
    )

    provider: str
    active_model: str | None = Field(description="GEMINI_MODEL; null bila belum diset.")
    model_candidates: list[str] = Field(description="GEMINI_MODEL_CANDIDATES (nilai sah untuk model_config_id).")
    active_prompt_version: str = Field(description="PROMPT_VERSION default.")
    available_prompt_versions: list[str]


# --- keluaran mentah Gemini (longgar; aturan bisnis divalidasi ulang di Python) ---


class LLMItem(BaseModel):
    product_type: str | None = None
    box_quantity: int | None = None
    pieces_per_box: int | None = None
    topping_option: str | None = None


class LLMExtraction(BaseModel):
    customer_name: str | None = None
    customer_whatsapp: str | None = None
    fulfillment_date: str | None = None  # YYYY-MM-DD
    items: list[LLMItem] = Field(default_factory=list)
    time_mentioned: bool = False
    date_from_weekday_only: bool = False
    uncertain_fields: list[str] = Field(default_factory=list)
    # Tetap ada agar skema prompt v1 tidak berubah, tetapi nilainya DIABAIKAN:
    # warnings respons dibuat deterministik di app/extraction.py.
    warnings: list[str] = Field(default_factory=list)
