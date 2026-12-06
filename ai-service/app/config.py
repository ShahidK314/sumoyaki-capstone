"""Konfigurasi service, dibaca dari environment variable / file .env.

Nilai [TBD]/USULAN (model, timeout, secret, rasio split) tidak di-hardcode
di logika; default di sini hanya mengikuti .env.example.
"""

from functools import lru_cache

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    gemini_api_key: SecretStr | None = None
    gemini_model: str | None = None  # Q-08 [TBD]
    # Q-08: daftar model yang boleh dipilih lewat model_config_id (dipisah koma).
    gemini_model_candidates: str = "gemini-3.8-flash,gemini-3.5-flash-lite"
    gemini_timeout_s: float = Field(default=45, gt=0)  # Q-28
    service_timeout_s: float = Field(default=60, gt=0)  # Q-28
    internal_ai_service_secret: SecretStr | None = None  # Q-29
    max_raw_text_chars: int = Field(default=2000, gt=0)
    prompt_version: str = "v1"
    split_ratio: str = "70:15:15"  # Q-33
    log_level: str = "INFO"

    @field_validator("gemini_api_key", "internal_ai_service_secret", "gemini_model", mode="before")
    @classmethod
    def _empty_to_none(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value

    @field_validator("split_ratio")
    @classmethod
    def _validate_split_ratio(cls, value: str) -> str:
        parts = value.split(":")
        if len(parts) != 3 or not all(p.strip().isdigit() for p in parts):
            raise ValueError("SPLIT_RATIO harus berformat A:B:C, misal 70:15:15")
        if sum(int(p) for p in parts) != 100:
            raise ValueError("SPLIT_RATIO harus berjumlah 100")
        return value

    @field_validator("log_level")
    @classmethod
    def _normalize_log_level(cls, value: str) -> str:
        return value.strip().upper()

    @property
    def model_candidates(self) -> list[str]:
        return [m.strip() for m in self.gemini_model_candidates.split(",") if m.strip()]

    @property
    def split_ratio_tuple(self) -> tuple[int, int, int]:
        a, b, c = (int(p) for p in self.split_ratio.split(":"))
        return a, b, c


@lru_cache
def get_settings() -> Settings:
    return Settings()
