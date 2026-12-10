import json
import logging
import os
import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

from app.gemini_service import (
    RETRY_DELAY_S,
    WARN_TIME,
    WARN_WEEKDAY,
    _build_thinking_config,
    today_label,
)
from app.main import app


class FakeModels:
    def __init__(self, response_text=None, error=None, responses=None):
        self.response_text = response_text
        self.error = error
        self.responses = list(responses) if responses is not None else None
        self.last_call = None
        self.calls = []

    def generate_content(self, **kwargs):
        self.last_call = kwargs
        self.calls.append(kwargs)
        if self.responses is not None and self.responses:
            nxt = self.responses.pop(0)
            if isinstance(nxt, Exception):
                raise nxt
            return SimpleNamespace(text=nxt)
        if self.error is not None:
            raise self.error
        return SimpleNamespace(text=self.response_text)


class FakeGeminiClient:
    def __init__(self, response_text=None, error=None, responses=None):
        self.models = FakeModels(
            response_text=response_text,
            error=error,
            responses=responses,
        )


class FakeStatusError(Exception):
    def __init__(self, status_code: int, message: str = "provider error"):
        super().__init__(message)
        self.status_code = status_code


class TestGeminiExtractionEndpoint(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.env_patch = patch.dict(
            os.environ,
            {
                "INTERNAL_AI_SERVICE_SECRET": "test-shared-secret-1234",
                "GEMINI_API_KEY": "fake-gemini-key",
                "GEMINI_MODEL": "gemini-3.5-flash-lite",
                "AI_PROMPT_VERSION": "v1.0.0-test",
                "AI_REQUEST_TIMEOUT_SECONDS": "60",
                "GEMINI_PROVIDER_TIMEOUT_SECONDS": "45",
            },
        )
        self.env_patch.start()

    def tearDown(self):
        self.env_patch.stop()

    def test_requires_internal_secret(self):
        res = self.client.post(
            "/internal/v1/extractions",
            json={"raw_text": "Pesan takoyaki 2 box isi 10 campur"},
        )
        self.assertEqual(res.status_code, 401)
        self.assertEqual(res.json()["detail"]["code"], "INTERNAL_AUTH_FAILED")

    def test_rejects_empty_or_whitespace_raw_text(self):
        res = self.client.post(
            "/internal/v1/extractions",
            headers={"X-Internal-Secret": "test-shared-secret-1234"},
            json={"raw_text": "   "},
        )
        self.assertEqual(res.status_code, 422)
        self.assertEqual(res.json()["error"]["code"], "GEN_VALIDATION_ERROR")

    def test_extracts_valid_order_using_gemini_client(self):
        gemini_payload = {
            "customer_name": "Rina",
            "customer_whatsapp": None,
            "fulfillment_date": "2026-12-10",
            "notes": "",
            "items": [
                {
                    "product_type": "TAKOYAKI",
                    "box_quantity": 2,
                    "pieces_per_box": 10,
                    "topping_option": "CAMPUR",
                }
            ],
            "uncertain_fields": ["customer_whatsapp", "fulfillment_time"],
            "missing_fields": ["customer_whatsapp"],
            "warnings": ["Jam tidak disimpan; hanya tanggal yang dicatat."],
        }
        fake_client = FakeGeminiClient(response_text=json.dumps(gemini_payload))

        with patch("app.gemini_service.build_gemini_client", return_value=fake_client):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={
                    "request_id": "req-001",
                    "raw_text": "Pesan takoyaki 2 box isi 10 campur tanggal 2026-12-10 jam 4 sore",
                    "privacy_mode": "MASKED",
                },
            )

        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["extraction"]["customer_name"], "Rina")
        self.assertEqual(body["extraction"]["items"][0]["qty_pcs"], 20)
        self.assertEqual(body["model_info"]["provider"], "google-gemini-developer-api")
        self.assertEqual(body["model_info"]["model"], "gemini-3.5-flash-lite")
        self.assertEqual(body["model_info"]["prompt_version"], "v1.0.0-test")
        self.assertIn("customer_whatsapp", body["uncertain_fields"])
        self.assertIn("fulfillment_time", body["uncertain_fields"])
        system_prompt = fake_client.models.last_call["config"].system_instruction
        user_contents = fake_client.models.last_call["contents"]
        self.assertIn("CONTOH FEW-SHOT", system_prompt)
        self.assertIn("CAMPUR", system_prompt)
        self.assertIn("<chat>", user_contents)
        self.assertIn("Hari ini:", user_contents)
        self.assertIn("Asia/Jakarta", user_contents)

    def test_rejects_forbidden_price_or_component_fields_from_gemini(self):
        bad_payload = {
            "customer_name": "Budi",
            "items": [
                {
                    "product_type": "TAKOYAKI",
                    "box_quantity": 1,
                    "pieces_per_box": 10,
                    "topping_option": "CAMPUR",
                }
            ],
            "price_per_box": 25000,
        }
        fake_client = FakeGeminiClient(response_text=json.dumps(bad_payload))

        with patch("app.gemini_service.build_gemini_client", return_value=fake_client):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 10 campur"},
            )

        self.assertEqual(res.status_code, 502)
        self.assertEqual(res.json()["error"]["code"], "PROVIDER_ERROR")

    def test_rejects_invalid_calendar_date_and_forbidden_toppings(self):
        invalid_date_payload = {
            "customer_name": "Budi",
            "customer_whatsapp": "081200000001",
            "fulfillment_date": "2026-02-30",
            "items": [
                {
                    "product_type": "TAKOYAKI",
                    "box_quantity": 1,
                    "pieces_per_box": 10,
                    "topping_option": "CAMPUR",
                }
            ],
        }
        fake_client = FakeGeminiClient(response_text=json.dumps(invalid_date_payload))
        with patch("app.gemini_service.build_gemini_client", return_value=fake_client):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 10 campur"},
            )
        self.assertEqual(res.status_code, 502)
        self.assertEqual(res.json()["error"]["code"], "PROVIDER_ERROR")

        for forbidden_topping in ("POLOS", "SOSIS"):
            bad_topping_payload = {
                "customer_name": "Budi",
                "customer_whatsapp": "081200000001",
                "fulfillment_date": "2026-12-10",
                "items": [
                    {
                        "product_type": "TAKOYAKI",
                        "box_quantity": 1,
                        "pieces_per_box": 10,
                        "topping_option": forbidden_topping,
                    }
                ],
            }
            fake_bad = FakeGeminiClient(response_text=json.dumps(bad_topping_payload))
            with patch("app.gemini_service.build_gemini_client", return_value=fake_bad):
                res_bad = self.client.post(
                    "/internal/v1/extractions",
                    headers={"X-Internal-Secret": "test-shared-secret-1234"},
                    json={"raw_text": "Pesan takoyaki 1 box isi 10"},
                )
            self.assertEqual(res_bad.status_code, 502)
            self.assertEqual(res_bad.json()["error"]["code"], "PROVIDER_ERROR")

    def test_normalizes_casing_dedupes_warnings_and_flags_weekday_or_greeting(self):
        payload = {
            "customer_name": "  Sari Contoh  ",
            "customer_whatsapp": "081200000009",
            "fulfillment_date": "2026-03-07",
            "notes": "",
            "items": [
                {
                    "product_type": "takoyaki",
                    "box_quantity": 2,
                    "pieces_per_box": 10,
                    "topping_option": "Campur",
                }
            ],
            "uncertain_fields": ["fulfillment_date", "fulfillment_date"],
            "missing_fields": [],
            "warnings": ["Periksa jadwal", "  ", "Periksa jadwal"],
        }
        fake_client = FakeGeminiClient(response_text=json.dumps(payload))
        with patch("app.gemini_service.build_gemini_client", return_value=fake_client):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Selamat malam kak, pesan takoyaki 2 box isi 10 campur buat Sabtu ya"},
            )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertEqual(body["extraction"]["customer_name"], "Sari Contoh")
        self.assertEqual(body["extraction"]["items"][0]["product_type"], "TAKOYAKI")
        self.assertEqual(body["extraction"]["items"][0]["topping_option"], "CAMPUR")
        self.assertNotIn("fulfillment_time", body["uncertain_fields"])
        self.assertIn("fulfillment_date", body["uncertain_fields"])
        self.assertEqual(body["warnings"], ["Periksa jadwal", WARN_WEEKDAY])

    def test_detects_time_mention_and_avoids_duplicate_time_warning(self):
        payload = {
            "customer_name": "Rina",
            "customer_whatsapp": "081200000001",
            "fulfillment_date": "2026-12-10",
            "notes": "",
            "items": [
                {
                    "product_type": "OKONOMIYAKI",
                    "box_quantity": 1,
                    "pieces_per_box": 1,
                    "topping_option": "KEJU",
                }
            ],
            "uncertain_fields": [],
            "missing_fields": [],
            "warnings": [],
        }
        fake_client = FakeGeminiClient(response_text=json.dumps(payload))
        with patch("app.gemini_service.build_gemini_client", return_value=fake_client):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan okonomiyaki 1 keju buat tanggal 2026-12-10 jam 4 sore"},
            )
        self.assertEqual(res.status_code, 200)
        body = res.json()
        self.assertIn("fulfillment_time", body["uncertain_fields"])
        self.assertEqual(body["warnings"], [WARN_TIME])

    def test_today_label_uses_asia_jakarta_timezone(self):
        # 2026-03-01 18:00 UTC = 2026-03-02 01:00 WIB (Senin)
        self.assertEqual(
            today_label(datetime(2026, 3, 1, 18, 0, tzinfo=timezone.utc)),
            "2026-03-02 (Senin)",
        )

    def test_maps_quota_and_timeout_and_missing_key(self):
        fake_quota = FakeGeminiClient(error=Exception("429 RESOURCE_EXHAUSTED quota exceeded"))
        with patch("app.gemini_service.build_gemini_client", return_value=fake_quota):
            res_quota = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res_quota.status_code, 429)
        self.assertEqual(res_quota.json()["error"]["code"], "QUOTA_EXCEEDED")

        fake_timeout = FakeGeminiClient(error=TimeoutError("Request timed out"))
        with patch("app.gemini_service.build_gemini_client", return_value=fake_timeout):
            res_timeout = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res_timeout.status_code, 504)
        self.assertEqual(res_timeout.json()["error"]["code"], "AI_TIMEOUT")

        fake_misconfig = FakeGeminiClient(error=FakeStatusError(404, "model not found"))
        with patch("app.gemini_service.build_gemini_client", return_value=fake_misconfig):
            res_misconfig = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res_misconfig.status_code, 503)
        self.assertEqual(res_misconfig.json()["error"]["code"], "AI_UNAVAILABLE")

        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
            res_unavail = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res_unavail.status_code, 503)
        self.assertEqual(res_unavail.json()["error"]["code"], "AI_UNAVAILABLE")

    def test_retries_once_on_transient_connection_error_when_budget_allows(self):
        ok_payload = {
            "customer_name": "Rina",
            "customer_whatsapp": "081200000001",
            "fulfillment_date": "2026-12-10",
            "notes": "",
            "items": [
                {
                    "product_type": "TAKOYAKI",
                    "box_quantity": 1,
                    "pieces_per_box": 5,
                    "topping_option": "KEJU",
                }
            ],
            "uncertain_fields": [],
            "missing_fields": [],
            "warnings": [],
        }
        fake_retry = FakeGeminiClient(
            responses=[httpx.ConnectError("temporary reset"), json.dumps(ok_payload)]
        )
        with (
            patch("app.gemini_service.build_gemini_client", return_value=fake_retry),
            patch("app.gemini_service.time.sleep", return_value=None),
        ):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(fake_retry.models.calls), 2)

        # Tight request timeout (10s < provider 45s + RETRY_DELAY_S) -> no retry
        fake_no_retry = FakeGeminiClient(error=httpx.ConnectError("down"))
        with (
            patch.dict(os.environ, {"AI_REQUEST_TIMEOUT_SECONDS": "10"}),
            patch("app.gemini_service.build_gemini_client", return_value=fake_no_retry),
        ):
            res_no_retry = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res_no_retry.status_code, 503)
        self.assertEqual(res_no_retry.json()["error"]["code"], "AI_UNAVAILABLE")
        self.assertEqual(len(fake_no_retry.models.calls), 1)
        self.assertGreaterEqual(RETRY_DELAY_S, 0)

    def test_sanitizes_request_id_and_never_logs_pii_on_error(self):
        fake_err = FakeGeminiClient(error=RuntimeError("boom RAHASIA Sari Contoh 081200000009"))
        with (
            patch("app.gemini_service.build_gemini_client", return_value=fake_err),
            self.assertLogs("sumoyaki.ai_service", level=logging.WARNING) as cm,
        ):
            res = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={
                    "request_id": "req-1\nFAKE_LOG=1",
                    "raw_text": "RAHASIA chat Sari Contoh 081200000009",
                },
            )
        self.assertEqual(res.status_code, 502)
        joined_logs = "\n".join(cm.output)
        self.assertIn("request_id=req-1FAKE_LOG1", joined_logs)
        self.assertNotIn("\nFAKE_LOG=1", joined_logs)
        for pii in ("RAHASIA", "Sari Contoh", "081200000009"):
            self.assertNotIn(pii, res.text)
            self.assertNotIn(pii, joined_logs)

    def test_models_endpoint_returns_active_config(self):
        res = self.client.get(
            "/internal/v1/models",
            headers={"X-Internal-Secret": "test-shared-secret-1234"},
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"]["active_model"]["model"], "gemini-3.5-flash-lite")

    def test_thinking_config_minimizes_latency_by_model_family(self):
        tc_v3 = _build_thinking_config("gemini-3.5-flash-lite")
        self.assertIsNotNone(tc_v3)
        self.assertEqual(str(tc_v3.thinking_level).split(".")[-1], "MINIMAL")

        tc_v25 = _build_thinking_config("gemini-2.5-flash-lite")
        self.assertIsNotNone(tc_v25)
        self.assertEqual(tc_v25.thinking_budget, 0)


if __name__ == "__main__":
    unittest.main()
