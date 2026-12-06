import json
import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app


class FakeModels:
    def __init__(self, response_text=None, error=None):
        self.response_text = response_text
        self.error = error
        self.last_call = None

    def generate_content(self, **kwargs):
        self.last_call = kwargs
        if self.error is not None:
            raise self.error
        return SimpleNamespace(text=self.response_text)


class FakeGeminiClient:
    def __init__(self, response_text=None, error=None):
        self.models = FakeModels(response_text=response_text, error=error)


class TestGeminiExtractionEndpoint(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)
        self.env_patch = patch.dict(
            os.environ,
            {
                "INTERNAL_AI_SERVICE_SECRET": "test-shared-secret-1234",
                "GEMINI_API_KEY": "fake-gemini-key",
                "GEMINI_MODEL": "gemini-2.5-flash",
                "AI_PROMPT_VERSION": "v1.0.0-test",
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
        self.assertEqual(body["model_info"]["model"], "gemini-2.5-flash")
        self.assertEqual(body["model_info"]["prompt_version"], "v1.0.0-test")
        self.assertIn("customer_whatsapp", body["uncertain_fields"])
        self.assertIn("fulfillment_time", body["uncertain_fields"])
        system_prompt = fake_client.models.last_call["config"].system_instruction
        self.assertIn("CONTOH FEW-SHOT", system_prompt)
        self.assertIn("CAMPUR", system_prompt)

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

        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
            res_unavail = self.client.post(
                "/internal/v1/extractions",
                headers={"X-Internal-Secret": "test-shared-secret-1234"},
                json={"raw_text": "Pesan takoyaki 1 box isi 5 keju"},
            )
        self.assertEqual(res_unavail.status_code, 503)
        self.assertEqual(res_unavail.json()["error"]["code"], "AI_UNAVAILABLE")

    def test_models_endpoint_returns_active_config(self):
        res = self.client.get(
            "/internal/v1/models",
            headers={"X-Internal-Secret": "test-shared-secret-1234"},
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["data"]["active_model"]["model"], "gemini-2.5-flash")


if __name__ == "__main__":
    unittest.main()
