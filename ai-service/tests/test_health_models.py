"""Tes GEN-02 GET /internal/v1/health dan GEN-03 GET /internal/v1/models — Gemini di-mock."""

import pytest
from fastapi.testclient import TestClient

from app import main
from app.config import Settings, get_settings
from app.errors import AITimeout, AIUnavailable, ProviderError, QuotaExceeded
from app.main import API_PREFIX, app

HEALTH = f"{API_PREFIX}/health"
MODELS = f"{API_PREFIX}/models"
SECRET = "test-secret-health"
API_KEY = "dummy-gemini-key-xyz"
HEADERS = {"X-Internal-API-Key": SECRET}


def _settings(**overrides) -> Settings:
    values = {
        "internal_ai_service_secret": SECRET,
        "gemini_api_key": API_KEY,
        "gemini_model": "gemini-3.8-flash",
        "gemini_model_candidates": "gemini-3.8-flash,gemini-3.5-flash-lite",
        "prompt_version": "v1",
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)


@pytest.fixture
def use_settings():
    def install(**overrides) -> None:
        settings = _settings(**overrides)
        app.dependency_overrides[get_settings] = lambda: settings

    install()
    yield install
    app.dependency_overrides.clear()


@pytest.fixture
def client(use_settings):
    return TestClient(app)


@pytest.fixture
def ping(monkeypatch):
    calls = []

    def install(result=42, error: Exception | None = None):
        def fake_ping(model=None):
            calls.append(model)
            if error:
                raise error
            return result

        monkeypatch.setattr(main.gemini_client, "ping", fake_ping)
        return calls

    return install


# --- GEN-02 health ------------------------------------------------------------


def test_health_ok_without_deep(client, ping):
    calls = ping()
    resp = client.get(HEALTH, headers=HEADERS)
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["service"] == main.SERVICE_NAME
    assert body["version"] == main.SERVICE_VERSION
    assert body["config"] == {
        "gemini_api_key_configured": True,
        "gemini_model_configured": True,
        "internal_secret_configured": True,
    }
    assert body["provider_check"] is None
    assert calls == []  # tanpa deep tidak memanggil Gemini


def test_health_never_exposes_secret_values(client, ping):
    ping()
    resp = client.get(HEALTH, params={"deep": "true"}, headers=HEADERS)
    assert SECRET not in resp.text
    assert API_KEY not in resp.text


@pytest.mark.parametrize(
    ("override", "flag"),
    [
        ({"gemini_api_key": None}, "gemini_api_key_configured"),
        ({"gemini_model": None}, "gemini_model_configured"),
    ],
)
def test_health_degraded_when_config_missing(client, use_settings, ping, override, flag):
    ping()
    use_settings(**override)
    body = client.get(HEALTH, headers=HEADERS).json()
    assert body["status"] == "degraded"
    assert body["config"][flag] is False


def test_health_deep_ok(client, ping):
    calls = ping(result=123)
    resp = client.get(HEALTH, params={"deep": "true"}, headers=HEADERS)
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["provider_check"] == {"ok": True, "error_code": None, "latency_ms": 123}
    assert len(calls) == 1


@pytest.mark.parametrize(
    ("error", "code"),
    [
        (QuotaExceeded(), "QUOTA_EXCEEDED"),
        (AITimeout(), "AI_TIMEOUT"),
        (AIUnavailable(), "AI_UNAVAILABLE"),
        (ProviderError(), "PROVIDER_ERROR"),
        (RuntimeError("detail mentah RAHASIA"), "INTERNAL_ERROR"),
    ],
)
def test_health_deep_failure_reports_code(client, ping, error, code):
    ping(error=error)
    resp = client.get(HEALTH, params={"deep": "true"}, headers=HEADERS)
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "degraded"
    assert body["provider_check"] == {"ok": False, "error_code": code, "latency_ms": None}
    assert "RAHASIA" not in resp.text


# --- GEN-03 models ------------------------------------------------------------


def test_models_lists_config(client):
    resp = client.get(MODELS, headers=HEADERS)
    assert resp.status_code == 200
    assert resp.json() == {
        "provider": "google-gemini-developer-api",
        "active_model": "gemini-3.8-flash",
        "model_candidates": ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
        "active_prompt_version": "v1",
        "available_prompt_versions": ["v1"],
    }


def test_models_without_active_model(client, use_settings):
    use_settings(gemini_model=None, prompt_version="v2")
    body = client.get(MODELS, headers=HEADERS).json()
    assert body["active_model"] is None
    assert body["active_prompt_version"] == "v2"


# --- autentikasi (verify_internal_key yang sama dengan GEN-01) ----------------


@pytest.mark.parametrize("url", [HEALTH, MODELS])
@pytest.mark.parametrize("headers", [{"X-Internal-API-Key": "kunci-salah"}, {}])
def test_wrong_or_missing_key_is_401(client, ping, url, headers):
    calls = ping()
    resp = client.get(url, params={"deep": "true"}, headers=headers)
    assert resp.status_code == 401
    assert resp.json()["error"]["code"] == "UNAUTHORIZED"
    assert calls == []


@pytest.mark.parametrize("url", [HEALTH, MODELS])
def test_secret_not_set_is_503(client, use_settings, ping, url):
    calls = ping()
    use_settings(internal_ai_service_secret=None)
    resp = client.get(url, headers=HEADERS)
    assert resp.status_code == 503
    assert resp.json()["error"]["code"] == "AI_UNAVAILABLE"
    assert calls == []
