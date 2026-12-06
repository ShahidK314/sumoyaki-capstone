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
    model_config = ConfigDict(extra="forbid")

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


class GeminiStructuredOutput(BaseModel):
    """Schema passed to Gemini Developer API structured output."""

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
    extraction: ExtractionData
    uncertain_fields: list[str]
    missing_fields: list[str]
    model_info: ModelInfo
    warnings: list[str]
    latency_ms: int
