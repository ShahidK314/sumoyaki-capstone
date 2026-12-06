"""Exception internal ai-service yang dipetakan ke kode error GEN-01.

Pesan error sengaja generik: jangan pernah menyisipkan isi chat, prompt,
respons model, nama pelanggan, atau nomor WhatsApp ke dalam pesan.
"""


class AIServiceError(Exception):
    """Basis semua error yang punya padanan HTTP pada kontrak GEN-01."""

    status_code: int = 500
    code: str = "INTERNAL_ERROR"
    default_message: str = "Terjadi kesalahan internal pada AI service."

    def __init__(self, message: str | None = None) -> None:
        self.message = message or self.default_message
        super().__init__(self.message)


class Unauthorized(AIServiceError):
    status_code = 401
    code = "UNAUTHORIZED"
    default_message = "Kredensial internal tidak valid."


class GenValidationError(AIServiceError):
    status_code = 422
    code = "GEN_VALIDATION_ERROR"
    default_message = "Request tidak valid."


class QuotaExceeded(AIServiceError):
    status_code = 429
    code = "QUOTA_EXCEEDED"
    default_message = "Kuota penyedia AI habis. Coba lagi nanti."


class ProviderError(AIServiceError):
    status_code = 502
    code = "PROVIDER_ERROR"
    default_message = "Penyedia AI mengembalikan error atau respons tidak valid."


class AIUnavailable(AIServiceError):
    status_code = 503
    code = "AI_UNAVAILABLE"
    default_message = "AI service tidak tersedia saat ini."


class AITimeout(AIServiceError):
    status_code = 504
    code = "AI_TIMEOUT"
    default_message = "Penyedia AI tidak merespons dalam batas waktu."
