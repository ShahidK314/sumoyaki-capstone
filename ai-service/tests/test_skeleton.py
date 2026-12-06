import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.config import Settings
from app.main import API_PREFIX, app

ENV_KEYS = [
    "GEMINI_API_KEY",
    "GEMINI_MODEL",
    "GEMINI_MODEL_CANDIDATES",
    "GEMINI_TIMEOUT_S",
    "SERVICE_TIMEOUT_S",
    "INTERNAL_AI_SERVICE_SECRET",
    "MAX_RAW_TEXT_CHARS",
    "PROMPT_VERSION",
    "SPLIT_RATIO",
    "LOG_LEVEL",
]


@pytest.fixture
def clean_env(monkeypatch):
    for key in ENV_KEYS:
        monkeypatch.delenv(key, raising=False)
    return monkeypatch


def test_app_boots_and_serves_openapi():
    client = TestClient(app)
    assert client.get("/openapi.json").status_code == 200
    assert API_PREFIX == "/internal/v1"


def test_settings_defaults(clean_env):
    s = Settings(_env_file=None)
    assert s.gemini_api_key is None
    assert s.gemini_model is None
    assert s.model_candidates == ["gemini-3.8-flash", "gemini-3.5-flash-lite"]
    assert s.gemini_timeout_s == 45
    assert s.service_timeout_s == 60
    assert s.internal_ai_service_secret is None
    assert s.max_raw_text_chars == 2000
    assert s.prompt_version == "v1"
    assert s.split_ratio_tuple == (70, 15, 15)
    assert s.log_level == "INFO"


def test_settings_reads_env(clean_env):
    clean_env.setenv("GEMINI_API_KEY", "dummy-key")
    clean_env.setenv("GEMINI_MODEL", "dummy-model")
    clean_env.setenv("GEMINI_MODEL_CANDIDATES", " model-a , ,model-b ")
    clean_env.setenv("GEMINI_TIMEOUT_S", "10")
    clean_env.setenv("SERVICE_TIMEOUT_S", "20")
    clean_env.setenv("INTERNAL_AI_SERVICE_SECRET", "dummy-secret")
    clean_env.setenv("MAX_RAW_TEXT_CHARS", "500")
    clean_env.setenv("PROMPT_VERSION", "v2")
    clean_env.setenv("SPLIT_RATIO", "80:10:10")
    clean_env.setenv("LOG_LEVEL", "debug")

    s = Settings(_env_file=None)
    assert s.gemini_api_key.get_secret_value() == "dummy-key"
    assert "dummy-key" not in repr(s)
    assert s.gemini_model == "dummy-model"
    assert s.model_candidates == ["model-a", "model-b"]
    assert s.gemini_timeout_s == 10
    assert s.service_timeout_s == 20
    assert s.internal_ai_service_secret.get_secret_value() == "dummy-secret"
    assert s.max_raw_text_chars == 500
    assert s.prompt_version == "v2"
    assert s.split_ratio_tuple == (80, 10, 10)
    assert s.log_level == "DEBUG"


def test_empty_secret_becomes_none(clean_env):
    clean_env.setenv("GEMINI_API_KEY", "")
    assert Settings(_env_file=None).gemini_api_key is None


@pytest.mark.parametrize("bad", ["70:15", "70:15:10", "a:b:c"])
def test_invalid_split_ratio(clean_env, bad):
    clean_env.setenv("SPLIT_RATIO", bad)
    with pytest.raises(ValidationError):
        Settings(_env_file=None)


def test_invalid_timeout(clean_env):
    clean_env.setenv("GEMINI_TIMEOUT_S", "0")
    with pytest.raises(ValidationError):
        Settings(_env_file=None)
