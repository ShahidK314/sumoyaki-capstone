"""Tes GEN-01 POST /internal/v1/extractions — Gemini di-mock, semua data sintetis."""

from datetime import datetime, timezone

import pytest
from fastapi.testclient import TestClient

from app import extraction
from app.config import Settings, get_settings
from app.errors import AITimeout
from app.gemini_client import StructuredResult
from app.main import API_PREFIX, app
from app.prompts import build_prompt, load_few_shot
from app.schemas import LLMExtraction

URL = f"{API_PREFIX}/extractions"
SECRET = "test-secret"
HEADERS = {"X-Internal-API-Key": SECRET}


def _settings(**overrides) -> Settings:
    values = {
        "internal_ai_service_secret": SECRET,
        "gemini_model": "env-model",
        "gemini_model_candidates": "gemini-3.8-flash,gemini-3.5-flash-lite",
        "max_raw_text_chars": 2000,
        "prompt_version": "v1",
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)


@pytest.fixture
def client():
    # Lambda tanpa parameter: FastAPI membaca signature override sebagai parameter request.
    app.dependency_overrides[get_settings] = lambda: _settings()
    yield TestClient(app)
    app.dependency_overrides.clear()


class FakeGemini:
    def __init__(self, output: dict | None = None, error: Exception | None = None) -> None:
        self.output = output
        self.error = error
        self.calls: list[dict] = []

    def __call__(self, prompt, schema, model=None):
        self.calls.append({"prompt": prompt, "schema": schema, "model": model})
        if self.error:
            raise self.error
        return StructuredResult(data=schema.model_validate(self.output), model=model or "mock-model", latency_ms=5)


@pytest.fixture
def gemini(monkeypatch):
    def install(output: dict | None = None, error: Exception | None = None) -> FakeGemini:
        fake = FakeGemini(output, error)
        monkeypatch.setattr(extraction.gemini_client, "generate_structured", fake)
        return fake

    return install


def _llm(items, **kw) -> dict:
    base = {
        "customer_name": "Sari Contoh",
        "customer_whatsapp": "081200000009",
        "fulfillment_date": "2026-03-03",
        "items": items,
        "time_mentioned": False,
        "date_from_weekday_only": False,
        "uncertain_fields": [],
        "warnings": [],
    }
    base.update(kw)
    return base


def _item(product="TAKOYAKI", qty=2, pieces=10, topping="CAMPUR") -> dict:
    return {"product_type": product, "box_quantity": qty, "pieces_per_box": pieces, "topping_option": topping}


def _post(client, raw_text, headers=HEADERS, **extra):
    body = {"request_id": "req-1", "raw_text": raw_text, **extra}
    return client.post(URL, json=body, headers=headers)


# --- sukses & penanda -----------------------------------------------------------


def test_campur_chat_success(client, gemini):
    fake = gemini(_llm([_item(topping="Campur")]))
    resp = _post(client, "pesan takoyaki 2 box isi 10 campur, ambil 3/3 ya")

    assert resp.status_code == 200
    body = resp.json()
    assert set(body) == {"extraction", "uncertain_fields", "missing_fields", "warnings", "model_info", "latency_ms"}
    assert body["extraction"]["items"] == [
        {"product_type": "TAKOYAKI", "box_quantity": 2, "pieces_per_box": 10, "topping_option": "CAMPUR"}
    ]
    assert body["extraction"]["fulfillment_date"] == "2026-03-03"
    assert body["model_info"] == {
        "provider": "google-gemini-developer-api",
        "model": "mock-model",
        "prompt_version": "v1",
    }
    assert isinstance(body["latency_ms"], int)
    assert body["missing_fields"] == []
    assert "fulfillment_date.waktu" not in body["uncertain_fields"]
    assert fake.calls[0]["schema"] is LLMExtraction
    assert fake.calls[0]["model"] is None  # pakai GEMINI_MODEL


def test_time_mentioned_flagged(client, gemini):
    gemini(_llm([_item()], time_mentioned=False))  # regex Python tetap menangkap
    resp = _post(client, "takoyaki 2 box isi 10 campur, besok jam 4 sore ya")

    body = resp.json()
    assert resp.status_code == 200
    assert "fulfillment_date.waktu" in body["uncertain_fields"]
    assert body["extraction"]["fulfillment_date"] == "2026-03-03"  # tanggal saja
    assert any("jam" in w.lower() for w in body["warnings"])


def test_greeting_is_not_time(client, gemini):
    gemini(_llm([_item()], time_mentioned=False))
    resp = _post(client, "Selamat malam kak, pesan takoyaki 2 box")
    assert resp.status_code == 200
    assert "fulfillment_date.waktu" not in resp.json()["uncertain_fields"]


def test_weekday_only_date_is_tentative(client, gemini):
    gemini(_llm([_item()], fulfillment_date="2026-03-07"))
    resp = _post(client, "takoyaki 2 box isi 10 campur buat Sabtu ya")

    body = resp.json()
    assert resp.status_code == 200
    assert body["extraction"]["fulfillment_date"] == "2026-03-07"
    assert "fulfillment_date" in body["uncertain_fields"]
    assert "fulfillment_date" not in body["missing_fields"]
    assert extraction.WARN_WEEKDAY in body["warnings"]


def test_besok_is_not_uncertain(client, gemini):
    gemini(_llm([_item()]))
    resp = _post(client, "takoyaki 2 box isi 10 campur buat besok ya")
    body = resp.json()
    assert resp.status_code == 200
    assert "fulfillment_date" not in body["uncertain_fields"]
    assert extraction.WARN_WEEKDAY not in body["warnings"]


def test_missing_topping_and_customer(client, gemini):
    gemini(
        _llm(
            [_item(topping=None), _item(product="OKONOMIYAKI", qty=1, pieces=None, topping="KEJU")],
            customer_name=None,
            customer_whatsapp=None,
        )
    )
    resp = _post(client, "takoyaki 2 box isi 10 sama okonomiyaki 1 keju")

    body = resp.json()
    assert resp.status_code == 200
    assert "items[0].topping_option" in body["uncertain_fields"]
    assert "items[0].topping_option" in body["missing_fields"]
    assert {"customer_name", "customer_whatsapp"} <= set(body["missing_fields"])
    # Okonomiyaki tanpa ukuran -> 1 (satu-satunya nilai sah), tidak ditandai.
    assert body["extraction"]["items"][1]["pieces_per_box"] == 1
    assert "items[1].pieces_per_box" not in body["uncertain_fields"]
    assert body["warnings"] == [extraction.WARN_TOPPING_MISSING.format(items="1")]


def test_missing_takoyaki_size_flagged(client, gemini):
    gemini(_llm([_item(pieces=None)]))
    body = _post(client, "takoyaki 2 box campur").json()
    assert "items[0].pieces_per_box" in body["uncertain_fields"]
    assert "items[0].pieces_per_box" in body["missing_fields"]


def test_complete_chat_has_no_warnings(client, gemini):
    gemini(_llm([_item()]))
    body = _post(client, "takoyaki 2 box isi 10 campur, ambil 3/3 ya").json()
    assert body["warnings"] == []


def test_llm_warnings_are_ignored(client, gemini):
    gemini(_llm([_item()], warnings=["RAHASIA teks bebas dari model", "Topping belum disebut."]))
    body = _post(client, "takoyaki 2 box isi 10 campur, ambil 3/3 ya").json()
    assert body["warnings"] == []


def test_llm_warning_not_duplicated_with_python_warning(client, gemini):
    gemini(_llm([_item()], time_mentioned=True, warnings=["Chat menyebut waktu (sore); periksa jadwal."]))
    body = _post(client, "takoyaki 2 box isi 10 campur, ambil 3/3 sore ya").json()
    assert body["warnings"] == [extraction.WARN_TIME]


def test_missing_date_warning(client, gemini):
    gemini(_llm([_item()], fulfillment_date=None))
    body = _post(client, "takoyaki 2 box isi 10 campur").json()
    assert body["warnings"] == [extraction.WARN_DATE_MISSING]
    assert "fulfillment_date" in body["missing_fields"]


def test_missing_item_fields_warnings(client, gemini):
    gemini(
        _llm(
            [
                _item(topping=None),
                _item(pieces=None, qty=None),
                _item(topping=None, pieces=None),
                _item(product="OKONOMIYAKI", qty=1, pieces=None, topping="KEJU"),
            ]
        )
    )
    body = _post(client, "pesanan sintetis, ambil 3/3").json()
    assert body["warnings"] == [
        extraction.WARN_TOPPING_MISSING.format(items="1, 3"),
        extraction.WARN_SIZE_MISSING.format(items="2, 3"),
        extraction.WARN_QTY_MISSING.format(items="2"),
    ]


def test_warning_order_is_deterministic(client, gemini):
    gemini(_llm([_item(topping=None)], fulfillment_date="2026-03-07"))
    body = _post(client, "takoyaki 2 box isi 10 buat Sabtu jam 4").json()
    assert body["warnings"] == [
        extraction.WARN_TIME,
        extraction.WARN_WEEKDAY,
        extraction.WARN_TOPPING_MISSING.format(items="1"),
    ]


def test_llm_uncertain_paths_filtered(client, gemini):
    gemini(_llm([_item()], uncertain_fields=["items[0].box_quantity", "items[5].topping_option", "harga", "x"]))
    body = _post(client, "takoyaki 2 box isi 10 campur").json()
    assert body["uncertain_fields"] == ["items[0].box_quantity"]


def test_valid_model_config_id_passed(client, gemini):
    fake = gemini(_llm([_item()]))
    resp = _post(client, "takoyaki 2 box isi 10 campur", model_config_id="gemini-3.5-flash-lite")
    assert resp.status_code == 200
    assert fake.calls[0]["model"] == "gemini-3.5-flash-lite"
    assert resp.json()["model_info"]["model"] == "gemini-3.5-flash-lite"


# --- autentikasi ----------------------------------------------------------------


@pytest.mark.parametrize("headers", [{"X-Internal-API-Key": "kunci-salah"}, {"X-Internal-API-Key": ""}, {}])
def test_wrong_or_missing_key_is_401(client, gemini, headers):
    fake = gemini(_llm([_item()]))
    resp = _post(client, "takoyaki 2 box", headers=headers)
    assert resp.status_code == 401
    assert resp.json()["error"]["code"] == "UNAUTHORIZED"
    assert fake.calls == []


def test_secret_not_set_is_503(client, gemini):
    app.dependency_overrides[get_settings] = lambda: _settings(internal_ai_service_secret=None)
    fake = gemini(_llm([_item()]))
    resp = _post(client, "takoyaki 2 box")
    assert resp.status_code == 503
    assert resp.json()["error"]["code"] == "AI_UNAVAILABLE"
    assert fake.calls == []


# --- validasi input (422) ----------------------------------------------------------


def test_text_too_long_is_422(client, gemini):
    fake = gemini(_llm([_item()]))
    raw = "Q" * 2001
    resp = _post(client, raw)
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "GEN_VALIDATION_ERROR"
    assert raw not in resp.text
    assert fake.calls == []


def test_text_at_limit_is_accepted(client, gemini):
    gemini(_llm([_item()]))
    assert _post(client, "a" * 2000).status_code == 200


@pytest.mark.parametrize("raw", ["", "   \n "])
def test_empty_text_is_422(client, gemini, raw):
    fake = gemini(_llm([_item()]))
    resp = _post(client, raw)
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "GEN_VALIDATION_ERROR"
    assert fake.calls == []


def test_schema_error_does_not_echo_input(client, gemini):
    gemini(_llm([_item()]))
    resp = client.post(URL, json={"raw_text": "RAHASIA-Sari-Contoh"}, headers=HEADERS)  # request_id hilang
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "GEN_VALIDATION_ERROR"
    assert "RAHASIA" not in resp.text


def test_invalid_privacy_mode_is_422(client, gemini):
    gemini(_llm([_item()]))
    resp = _post(client, "takoyaki", privacy_mode="BEBAS")
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "GEN_VALIDATION_ERROR"


def test_unknown_model_config_id_is_422(client, gemini):
    fake = gemini(_llm([_item()]))
    resp = _post(client, "takoyaki 2 box", model_config_id="model-liar")
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "GEN_VALIDATION_ERROR"
    assert fake.calls == []


@pytest.mark.parametrize("version", ["v99", "../etc", "V1 "])
def test_unknown_prompt_version_is_422(client, gemini, version):
    fake = gemini(_llm([_item()]))
    resp = _post(client, "takoyaki 2 box", prompt_version=version)
    assert resp.status_code == 422
    assert resp.json()["error"]["code"] == "GEN_VALIDATION_ERROR"
    assert fake.calls == []


# --- keluaran model melanggar aturan (502) -------------------------------------------


@pytest.mark.parametrize(
    "item",
    [
        _item(topping="POLOS"),
        _item(product="TAKOYAKI", pieces=7),
        _item(product="OKONOMIYAKI", pieces=2, topping="KEJU"),
        _item(product="PIZZA"),
        _item(qty=0),
    ],
    ids=["topping-polos", "takoyaki-7", "okonomiyaki-2", "produk-asing", "qty-0"],
)
def test_business_rule_violation_is_502(client, gemini, item):
    gemini(_llm([item]))
    resp = _post(client, "takoyaki 2 box")
    assert resp.status_code == 502
    assert resp.json()["error"]["code"] == "PROVIDER_ERROR"


def test_invalid_date_is_502(client, gemini):
    gemini(_llm([_item()], fulfillment_date="besok sore"))
    resp = _post(client, "takoyaki 2 box")
    assert resp.status_code == 502
    assert resp.json()["error"]["code"] == "PROVIDER_ERROR"


def test_provider_errors_pass_through(client, gemini):
    gemini(error=AITimeout())
    resp = _post(client, "takoyaki 2 box")
    assert resp.status_code == 504
    assert resp.json() == {"error": {"code": "AI_TIMEOUT", "message": AITimeout.default_message}}


# --- error tak terduga & privasi ---------------------------------------------------------


def test_unexpected_error_is_500_without_pii(client, gemini, caplog):
    gemini(error=RuntimeError("gagal untuk Sari Contoh 081200000009"))
    with caplog.at_level("DEBUG"):
        resp = _post(client, "RAHASIA chat Sari Contoh 081200000009")
    assert resp.status_code == 500
    assert resp.json()["error"]["code"] == "INTERNAL_ERROR"
    logged = " ".join(f"{r.getMessage()} {r.__dict__} {r.exc_text or ''}" for r in caplog.records)
    assert caplog.records
    for secret in ("Sari Contoh", "081200000009", "RAHASIA"):
        assert secret not in resp.text
        assert secret not in logged


def test_success_logs_no_pii(client, gemini, caplog):
    gemini(_llm([_item()]))
    with caplog.at_level("DEBUG"):
        _post(client, "RAHASIA chat dari Sari Contoh")
    logged = " ".join(f"{r.getMessage()} {r.__dict__}" for r in caplog.records)
    assert "RAHASIA" not in logged
    assert "Sari Contoh" not in logged


# --- prompt & few-shot ---------------------------------------------------------------


def test_prompt_contains_today_and_chat(client, gemini, monkeypatch):
    fake = gemini(_llm([_item()]))
    monkeypatch.setattr(extraction, "today_label", lambda: "2026-03-02 (Senin)")
    _post(client, "chat sintetis xyz")
    prompt = fake.calls[0]["prompt"]
    assert "Hari ini: 2026-03-02 (Senin)" in prompt
    assert "<chat>\nchat sintetis xyz\n</chat>" in prompt
    assert "{{" not in prompt


def test_today_label_uses_jakarta():
    # 2026-03-01 18:00 UTC = 2026-03-02 01:00 WIB (Senin)
    assert extraction.today_label(datetime(2026, 3, 1, 18, 0, tzinfo=timezone.utc)) == "2026-03-02 (Senin)"


def test_raw_text_placeholders_not_substituted():
    prompt = build_prompt("v1", today="2026-03-02 (Senin)", raw_text="isi {{TODAY}} [NAMA]", privacy_mode="MASKED")
    assert "isi {{TODAY}} [NAMA]" in prompt


def test_few_shot_is_valid_and_has_no_15_pcs():
    examples = load_few_shot("v1")
    assert len(examples) == 4
    for ex in examples:
        llm = LLMExtraction.model_validate(ex["output"])
        normalized = extraction.validate_and_normalize(llm)
        assert all(item.pieces_per_box != 15 for item in normalized.items)
    sabtu = examples[1]
    assert sabtu["output"]["date_from_weekday_only"] is True
    assert "fulfillment_date" in sabtu["output"]["uncertain_fields"]
