"""Tes adapter Gemini dengan mock — tanpa jaringan, tanpa data pelanggan asli."""

from unittest.mock import MagicMock

import httpx
import pytest
from google.genai import errors as genai_errors
from pydantic import BaseModel

from app import gemini_client as gc
from app.config import Settings, get_settings
from app.errors import AITimeout, AIUnavailable, ProviderError, QuotaExceeded

PROMPT = "teks sintetis untuk tes"


class DummySchema(BaseModel):
    product_type: str
    box_quantity: int


def _ok_response(payload='{"product_type": "TAKOYAKI", "box_quantity": 2}', parsed=None):
    resp = MagicMock()
    resp.parsed = parsed
    resp.text = payload
    return resp


def _api_error(cls, code, status="ERR"):
    return cls(code, {"error": {"code": code, "status": status, "message": "dummy"}})


@pytest.fixture
def env(monkeypatch):
    for key in ("GEMINI_API_KEY", "GEMINI_MODEL", "GEMINI_TIMEOUT_S", "SERVICE_TIMEOUT_S"):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-key")
    monkeypatch.setenv("GEMINI_MODEL", "model-from-env")
    monkeypatch.setenv("GEMINI_TIMEOUT_S", "12")
    monkeypatch.setenv("SERVICE_TIMEOUT_S", "60")
    monkeypatch.setattr(gc, "RETRY_DELAY_S", 0)
    # Cegah .env lokal ikut terbaca.
    monkeypatch.setattr(gc, "get_settings", lambda: Settings(_env_file=None))
    get_settings.cache_clear()
    gc.get_gemini_client.cache_clear()
    yield monkeypatch
    gc.get_gemini_client.cache_clear()


@pytest.fixture
def fake_sdk(env):
    """Ganti genai.Client dengan fake; kembalikan (factory_mock, generate_content_mock)."""
    generate = MagicMock(return_value=_ok_response())
    instance = MagicMock()
    instance.models.generate_content = generate
    factory = MagicMock(return_value=instance)
    env.setattr(gc.genai, "Client", factory)
    return factory, generate


# --- konfigurasi & model ---------------------------------------------------


def test_uses_model_and_timeout_from_env(fake_sdk):
    factory, generate = fake_sdk
    result = gc.generate_structured(PROMPT, DummySchema)

    assert result.data == DummySchema(product_type="TAKOYAKI", box_quantity=2)
    assert result.model == "model-from-env"
    assert generate.call_args.kwargs["model"] == "model-from-env"

    http_options = factory.call_args.kwargs["http_options"]
    assert http_options.timeout == 12_000  # detik -> milidetik
    assert http_options.retry_options.attempts == 1  # retry bawaan SDK dimatikan
    assert factory.call_args.kwargs["api_key"] == "dummy-key"


def test_switch_model_via_env_without_code_change(fake_sdk, env):
    _, generate = fake_sdk
    gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_args.kwargs["model"] == "model-from-env"

    # Kode sama, hanya env berubah (setara restart proses dengan .env baru).
    env.setenv("GEMINI_MODEL", "model-lain")
    gc.get_gemini_client.cache_clear()
    result = gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_args.kwargs["model"] == "model-lain"
    assert result.model == "model-lain"


def test_model_override_per_call(fake_sdk):
    _, generate = fake_sdk
    result = gc.generate_structured(PROMPT, DummySchema, model="override-model")
    assert generate.call_args.kwargs["model"] == "override-model"
    assert result.model == "override-model"


def test_structured_output_config_without_sampling_params(fake_sdk):
    _, generate = fake_sdk
    gc.generate_structured(PROMPT, DummySchema)
    config = generate.call_args.kwargs["config"]
    assert config.response_mime_type == "application/json"
    assert config.response_schema is DummySchema
    assert config.temperature is None
    assert config.top_p is None
    assert config.top_k is None


def test_prefers_sdk_parsed_object(fake_sdk):
    _, generate = fake_sdk
    parsed = DummySchema(product_type="OKONOMIYAKI", box_quantity=1)
    generate.return_value = _ok_response(payload="tidak dipakai", parsed=parsed)
    assert gc.generate_structured(PROMPT, DummySchema).data is parsed


# --- konfigurasi belum diset -> 503 ----------------------------------------


def test_missing_api_key_is_unavailable(fake_sdk, env):
    factory, _ = fake_sdk
    env.delenv("GEMINI_API_KEY")
    with pytest.raises(AIUnavailable):
        gc.generate_structured(PROMPT, DummySchema)
    factory.assert_not_called()


def test_missing_model_is_unavailable(fake_sdk, env):
    _, generate = fake_sdk
    env.setenv("GEMINI_MODEL", "")
    with pytest.raises(AIUnavailable):
        gc.generate_structured(PROMPT, DummySchema)
    generate.assert_not_called()


# --- pemetaan error ---------------------------------------------------------


@pytest.mark.parametrize(
    ("error", "expected", "expected_calls"),
    [
        (_api_error(genai_errors.ClientError, 429, "RESOURCE_EXHAUSTED"), QuotaExceeded, 1),
        (_api_error(genai_errors.ClientError, 400, "INVALID_ARGUMENT"), ProviderError, 1),
        (_api_error(genai_errors.ClientError, 401, "UNAUTHENTICATED"), AIUnavailable, 1),
        (_api_error(genai_errors.ClientError, 403, "PERMISSION_DENIED"), AIUnavailable, 1),
        (_api_error(genai_errors.ClientError, 404, "NOT_FOUND"), AIUnavailable, 1),
        (_api_error(genai_errors.ServerError, 500, "INTERNAL"), ProviderError, 2),
        (_api_error(genai_errors.ServerError, 503, "UNAVAILABLE"), AIUnavailable, 2),
        (_api_error(genai_errors.ServerError, 504, "DEADLINE_EXCEEDED"), AITimeout, 2),
        (httpx.ReadTimeout("timeout"), AITimeout, 1),
        (httpx.ConnectTimeout("timeout"), AITimeout, 1),
        (httpx.ConnectError("conn refused"), AIUnavailable, 2),
    ],
)
def test_error_mapping(fake_sdk, error, expected, expected_calls):
    _, generate = fake_sdk
    generate.side_effect = error
    with pytest.raises(expected) as info:
        gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_count == expected_calls
    assert info.value.__cause__ is None  # detail SDK tidak ikut terbawa


def test_error_status_codes():
    assert (QuotaExceeded.status_code, QuotaExceeded.code) == (429, "QUOTA_EXCEEDED")
    assert (ProviderError.status_code, ProviderError.code) == (502, "PROVIDER_ERROR")
    assert (AIUnavailable.status_code, AIUnavailable.code) == (503, "AI_UNAVAILABLE")
    assert (AITimeout.status_code, AITimeout.code) == (504, "AI_TIMEOUT")


def test_429_is_not_retried(fake_sdk):
    _, generate = fake_sdk
    generate.side_effect = [_api_error(genai_errors.ClientError, 429), _ok_response()]
    with pytest.raises(QuotaExceeded):
        gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_count == 1


def test_5xx_retried_once_then_succeeds(fake_sdk):
    _, generate = fake_sdk
    generate.side_effect = [_api_error(genai_errors.ServerError, 500), _ok_response()]
    result = gc.generate_structured(PROMPT, DummySchema)
    assert result.data.box_quantity == 2
    assert generate.call_count == 2


def test_5xx_retried_only_once(fake_sdk):
    _, generate = fake_sdk
    generate.side_effect = [_api_error(genai_errors.ServerError, 500)] * 3
    with pytest.raises(ProviderError):
        gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_count == 2


def test_connection_error_retried_once_then_succeeds(fake_sdk):
    _, generate = fake_sdk
    generate.side_effect = [httpx.ConnectError("x"), _ok_response()]
    assert gc.generate_structured(PROMPT, DummySchema).data.product_type == "TAKOYAKI"
    assert generate.call_count == 2


@pytest.mark.parametrize("payload", ["", "bukan json", '{"product_type": "TAKOYAKI"}'])
def test_invalid_or_empty_output_is_provider_error(fake_sdk, payload):
    _, generate = fake_sdk
    generate.return_value = _ok_response(payload=payload)
    with pytest.raises(ProviderError):
        gc.generate_structured(PROMPT, DummySchema)


# --- privasi ----------------------------------------------------------------


def test_prompt_and_response_not_logged(fake_sdk, caplog):
    _, generate = fake_sdk
    secret_prompt = "PROMPT-RAHASIA-123"
    generate.side_effect = [
        _api_error(genai_errors.ServerError, 500),
        _ok_response(payload='{"product_type": "RESPON-RAHASIA", "box_quantity": 1}'),
    ]
    with caplog.at_level("DEBUG", logger=gc.logger.name):
        gc.generate_structured(secret_prompt, DummySchema)
    logged = " ".join(f"{r.getMessage()} {r.__dict__}" for r in caplog.records)
    assert caplog.records
    assert secret_prompt not in logged
    assert "RESPON-RAHASIA" not in logged


# --- anggaran waktu retry (SERVICE_TIMEOUT_S) -------------------------------


@pytest.fixture
def fake_clock(env):
    """Jam palsu untuk time.perf_counter di gemini_client; tiap panggilan SDK memajukan jam."""
    clock = {"now": 1000.0}
    env.setattr(gc.time, "perf_counter", lambda: clock["now"])
    return clock


def _failing_then_ok(clock, call_duration_s, first_error):
    calls = iter([first_error, _ok_response()])

    def side_effect(**_kwargs):
        clock["now"] += call_duration_s
        item = next(calls)
        if isinstance(item, Exception):
            raise item
        return item

    return side_effect


@pytest.mark.parametrize(
    "first_error",
    [_api_error(genai_errors.ServerError, 500), httpx.ConnectError("x")],
)
def test_no_retry_when_budget_exceeded_after_elapsed_time(fake_sdk, fake_clock, env, first_error):
    # 50 (berlalu) + 12 (timeout) + 0.5 (jeda) = 62.5 > 60 -> tidak retry.
    env.setattr(gc, "RETRY_DELAY_S", 0.5)
    env.setattr(gc.time, "sleep", lambda _s: None)
    _, generate = fake_sdk
    generate.side_effect = _failing_then_ok(fake_clock, 50, first_error)
    with pytest.raises((ProviderError, AIUnavailable)):
        gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_count == 1


def test_no_retry_when_service_timeout_too_small(fake_sdk, fake_clock, env):
    # Tanpa waktu berlalu pun 0 + 12 + 0 > 10 -> tidak retry.
    env.setenv("SERVICE_TIMEOUT_S", "10")
    _, generate = fake_sdk
    generate.side_effect = _failing_then_ok(fake_clock, 0, _api_error(genai_errors.ServerError, 503))
    with pytest.raises(AIUnavailable):
        gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_count == 1


def test_retry_allowed_at_exact_budget_boundary(fake_sdk, fake_clock, env):
    # 47.5 + 12 + 0.5 = 60 <= 60 -> retry diizinkan.
    env.setattr(gc, "RETRY_DELAY_S", 0.5)
    env.setattr(gc.time, "sleep", lambda _s: None)
    _, generate = fake_sdk
    generate.side_effect = _failing_then_ok(fake_clock, 47.5, _api_error(genai_errors.ServerError, 500))
    assert gc.generate_structured(PROMPT, DummySchema).data.box_quantity == 2
    assert generate.call_count == 2


def test_retry_delay_counts_toward_budget(fake_sdk, fake_clock, env):
    # 47.5 + 12 + 1 = 60.5 > 60 -> jeda retry membuat anggaran terlampaui.
    env.setattr(gc, "RETRY_DELAY_S", 1)
    _, generate = fake_sdk
    generate.side_effect = _failing_then_ok(fake_clock, 47.5, _api_error(genai_errors.ServerError, 500))
    with pytest.raises(ProviderError):
        gc.generate_structured(PROMPT, DummySchema)
    assert generate.call_count == 1


# --- log status code ----------------------------------------------------------


def test_api_error_log_includes_status_code_without_prompt(fake_sdk, caplog):
    _, generate = fake_sdk
    generate.side_effect = _api_error(genai_errors.ServerError, 503, "UNAVAILABLE")
    with caplog.at_level("DEBUG", logger=gc.logger.name), pytest.raises(AIUnavailable):
        gc.generate_structured(PROMPT, DummySchema)
    messages = [r.getMessage() for r in caplog.records]
    assert "Gemini API error 503" in messages
    logged = " ".join(f"{r.getMessage()} {r.__dict__}" for r in caplog.records)
    assert PROMPT not in logged
    assert "dummy" not in " ".join(messages)  # pesan error penyedia tidak ikut


# --- ping (GEN-02 deep) -----------------------------------------------------


def test_ping_calls_models_get_with_env_model(fake_sdk):
    factory, generate = fake_sdk
    get = factory.return_value.models.get
    latency = gc.ping()
    assert isinstance(latency, int) and latency >= 0
    get.assert_called_once_with(model="model-from-env")
    generate.assert_not_called()  # tanpa generasi token


@pytest.mark.parametrize(
    ("error", "expected"),
    [
        (_api_error(genai_errors.ClientError, 429, "RESOURCE_EXHAUSTED"), QuotaExceeded),
        (_api_error(genai_errors.ClientError, 404, "NOT_FOUND"), AIUnavailable),
        (_api_error(genai_errors.ServerError, 503, "UNAVAILABLE"), AIUnavailable),
        (_api_error(genai_errors.ServerError, 500, "INTERNAL"), ProviderError),
        (httpx.ReadTimeout("timeout"), AITimeout),
        (httpx.ConnectError("conn refused"), AIUnavailable),
    ],
)
def test_ping_error_mapping_without_retry(fake_sdk, error, expected):
    factory, _ = fake_sdk
    get = factory.return_value.models.get
    get.side_effect = error
    with pytest.raises(expected) as info:
        gc.ping()
    assert get.call_count == 1
    assert info.value.__cause__ is None


def test_ping_without_api_key_is_unavailable(fake_sdk, env):
    factory, _ = fake_sdk
    env.delenv("GEMINI_API_KEY")
    with pytest.raises(AIUnavailable):
        gc.ping()
    factory.assert_not_called()
