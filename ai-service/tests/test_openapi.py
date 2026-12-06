"""Tes dokumentasi Swagger/OpenAPI (AI-18) dan skrip ekspor openapi.json."""

import importlib.util
import json
from pathlib import Path

import pytest

from app.main import API_PREFIX, app

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "export_openapi.py"

ENDPOINTS = {
    ("post", f"{API_PREFIX}/extractions"): {"401", "422", "429", "502", "503", "504", "500"},
    ("get", f"{API_PREFIX}/health"): {"401", "503", "500"},
    ("get", f"{API_PREFIX}/models"): {"401", "503", "500"},
}


def _load_script():
    spec = importlib.util.spec_from_file_location("export_openapi", SCRIPT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture(scope="module")
def spec() -> dict:
    return app.openapi()


@pytest.mark.parametrize(("method", "path"), list(ENDPOINTS))
def test_endpoint_documented_with_examples(spec, method, path):
    op = spec["paths"][path][method]
    assert op["summary"]
    responses = op["responses"]
    assert ENDPOINTS[(method, path)] <= set(responses)
    for code in ENDPOINTS[(method, path)]:
        example = responses[code]["content"]["application/json"]["example"]
        assert set(example["error"]) == {"code", "message"}
    # Contoh respons 200 diambil dari examples pada skema model.
    ref = responses["200"]["content"]["application/json"]["schema"]["$ref"].rsplit("/", 1)[-1]
    assert spec["components"]["schemas"][ref]["examples"]


def test_error_example_codes_match_status(spec):
    responses = spec["paths"][f"{API_PREFIX}/extractions"]["post"]["responses"]
    expected = {
        "401": "UNAUTHORIZED",
        "422": "GEN_VALIDATION_ERROR",
        "429": "QUOTA_EXCEEDED",
        "502": "PROVIDER_ERROR",
        "503": "AI_UNAVAILABLE",
        "504": "AI_TIMEOUT",
        "500": "INTERNAL_ERROR",
    }
    for status, code in expected.items():
        assert responses[status]["content"]["application/json"]["example"]["error"]["code"] == code


def test_gen01_request_examples_have_no_model_config_id(spec):
    op = spec["paths"][f"{API_PREFIX}/extractions"]["post"]
    examples = op["requestBody"]["content"]["application/json"]["examples"]
    assert examples
    for ex in examples.values():
        assert "model_config_id" not in ex["value"]
    schema_examples = spec["components"]["schemas"]["ExtractionRequest"].get("examples", [])
    assert all("model_config_id" not in ex for ex in schema_examples)
    # Field tetap didukung, hanya tidak ada di contoh.
    assert "model_config_id" in spec["components"]["schemas"]["ExtractionRequest"]["properties"]


def test_health_documents_deep_param(spec):
    params = spec["paths"][f"{API_PREFIX}/health"]["get"]["parameters"]
    deep = next(p for p in params if p["name"] == "deep")
    assert deep["in"] == "query"
    assert deep["schema"]["default"] is False


def test_export_writes_valid_json(tmp_path):
    out = _load_script().export(tmp_path / "openapi.json")
    assert json.loads(out.read_text(encoding="utf-8")) == app.openapi()


def test_committed_openapi_json_is_up_to_date():
    path = ROOT / "openapi.json"
    assert path.is_file(), "Jalankan: python scripts/export_openapi.py"
    assert json.loads(path.read_text(encoding="utf-8")) == app.openapi(), (
        "openapi.json basi; jalankan: python scripts/export_openapi.py"
    )
