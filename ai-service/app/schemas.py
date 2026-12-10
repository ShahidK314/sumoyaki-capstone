from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

MAX_RAW_TEXT_LENGTH = 2000

FORBIDDEN_DOMAIN_KEYS = {
    "price_per_box",
    "total_price",
    "topping_mode",
    "topping_type",
    "topping_components",
    "order_item_toppings",
}

ALLOWED_TAKOYAKI_SIZES = (5, 10, 15)


class ExtractionRequest(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        json_schema_extra={
            "example": {
                "request_id": "550e8400-e29b-41d4-a716-446655440000",
                "raw_text": "Halo kak, saya [NAMA_1] pesan takoyaki 2 box isi 10 campur untuk besok sore ya",
                "privacy_mode": "MASKED",
                "prompt_version": "v1.0.0",
                "model_config_id": "default",
                "locale": "id-ID",
            }
        },
    )

    request_id: str | None = Field(default=None, max_length=128)
    raw_text: str = Field(..., min_length=1, max_length=MAX_RAW_TEXT_LENGTH)
    privacy_mode: Literal["AS_IS", "MASKED"] = "MASKED"
    prompt_version: str | None = Field(default=None, max_length=64)
    model_config_id: str | None = Field(default=None, max_length=64)
    locale: str = Field(default="id-ID", max_length=16)


class ExtractedOrderItem(BaseModel):
    model_config = ConfigDict(extra="forbid")

    product_type: Literal["TAKOYAKI", "OKONOMIYAKI"]
    box_quantity: int = Field(..., ge=1)
    pieces_per_box: int
    qty_pcs: int | None = None
    topping_option: Literal["OCTOPUS", "KEJU", "CAMPUR"] | None = None


class ExtractionData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    customer_name: str | None = None
    customer_whatsapp: str | None = None
    fulfillment_date: str | None = None
    notes: str = ""
    items: list[ExtractedOrderItem] = Field(default_factory=list)


class GeminiResponseItem(BaseModel):
    """Gemini-compatible item schema without additionalProperties (rejected by Gemini response_schema)."""

    product_type: Literal["TAKOYAKI", "OKONOMIYAKI"]
    box_quantity: int = Field(..., ge=1)
    pieces_per_box: int
    qty_pcs: int | None = None
    topping_option: Literal["OCTOPUS", "KEJU", "CAMPUR"] | None = None


class GeminiResponseSchema(BaseModel):
    """Gemini-compatible structured output schema without additionalProperties."""

    customer_name: str | None = None
    customer_whatsapp: str | None = None
    fulfillment_date: str | None = None
    notes: str = ""
    items: list[GeminiResponseItem] = Field(default_factory=list)
    uncertain_fields: list[str] = Field(default_factory=list)
    missing_fields: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)


class GeminiStructuredOutput(BaseModel):
    """Strict validation schema for parsed Gemini Developer API structured output."""

    model_config = ConfigDict(extra="forbid")

    customer_name: str | None = None
    customer_whatsapp: str | None = None
    fulfillment_date: str | None = None
    notes: str = ""
    items: list[ExtractedOrderItem] = Field(default_factory=list)
    uncertain_fields: list[str] = Field(default_factory=list)
    missing_fields: list[str] = Field(default_factory=list)
    warnings: list[str] = Field(default_factory=list)


class ModelInfo(BaseModel):
    provider: str = "google-gemini-developer-api"
    model: str
    prompt_version: str


class ExtractionResponse(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "extraction": {
                    "customer_name": None,
                    "customer_whatsapp": None,
                    "fulfillment_date": "2026-12-07",
                    "notes": "",
                    "items": [
                        {
                            "product_type": "TAKOYAKI",
                            "box_quantity": 2,
                            "pieces_per_box": 10,
                            "qty_pcs": 20,
                            "topping_option": "CAMPUR",
                        }
                    ],
                },
                "uncertain_fields": ["customer_name", "customer_whatsapp", "fulfillment_time"],
                "missing_fields": ["customer_whatsapp"],
                "model_info": {
                    "provider": "google-gemini-developer-api",
                    "model": "gemini-3.5-flash-lite",
                    "prompt_version": "v1.0.0",
                },
                "warnings": ["Jam tidak disimpan; hanya tanggal yang dicatat."],
                "latency_ms": 1420,
            }
        }
    )

    extraction: ExtractionData
    uncertain_fields: list[str]
    missing_fields: list[str]
    model_info: ModelInfo
    warnings: list[str]
    latency_ms: int


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: list[dict[str, str | None]] | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail


class HealthData(BaseModel):
    status: Literal["ok"]
    service: str
    gemini_configured: bool
    model: str


class HealthResponse(BaseModel):
    data: HealthData


class ActiveModelInfo(BaseModel):
    provider: str
    model: str
    prompt_version: str
    timeout_seconds: int


class ModelsData(BaseModel):
    active_model: ActiveModelInfo


class ModelsResponse(BaseModel):
    data: ModelsData
