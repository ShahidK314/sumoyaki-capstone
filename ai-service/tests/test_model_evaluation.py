import json
import os
import pathlib
import unittest
from unittest.mock import patch

from app.config import Settings
from app.model_evaluation import (
    build_held_out_cases,
    compare_models,
    load_eval_models_from_env,
)
from app.schemas import (
    ExtractedOrderItem,
    ExtractionData,
    ExtractionRequest,
    ExtractionResponse,
    ModelInfo,
)

AI_SERVICE_ROOT = pathlib.Path(__file__).resolve().parents[1]
HELD_OUT_PATH = AI_SERVICE_ROOT / "data" / "splits" / "held_out_test.json"


class TestModelEvaluation(unittest.TestCase):
    def setUp(self):
        self.settings = Settings(
            port=8000,
            gemini_api_key="fake-key",
            gemini_model="gemini-2.5-flash",
            internal_shared_secret="test-secret-1234",
            request_timeout_seconds=60,
            provider_timeout_seconds=45,
            prompt_version="v1.0.0-test",
        )

    def test_build_held_out_cases_groups_by_kode_pesanan(self):
        records = json.loads(HELD_OUT_PATH.read_text(encoding="utf-8"))
        cases = build_held_out_cases(records)
        self.assertEqual(len(cases), 53)
        self.assertTrue(all("[PELANGGAN_" in c["raw_text"] for c in cases))

    def test_compare_models_requires_at_least_two_models(self):
        with self.assertRaises(ValueError):
            compare_models(HELD_OUT_PATH, ["gemini-2.5-flash"], settings=self.settings)

    def test_compare_models_computes_q18_metrics_and_ranks_candidates(self):
        records = json.loads(HELD_OUT_PATH.read_text(encoding="utf-8"))
        gt_by_code = {c["kode_pesanan"]: c["ground_truth"] for c in build_held_out_cases(records)}

        def fake_predictor(req: ExtractionRequest, cfg: Settings) -> ExtractionResponse:
            code = req.request_id.split("-")[-1]
            # Handle multi-part kode_pesanan like SMY-001
            code = req.request_id.replace(f"eval-{cfg.gemini_model}-", "")
            gt = gt_by_code[code]

            if cfg.gemini_model == "model-a":
                items = [
                    ExtractedOrderItem(
                        product_type=i["product_type"],
                        box_quantity=i["box_quantity"],
                        pieces_per_box=i["pieces_per_box"],
                        qty_pcs=i["box_quantity"] * i["pieces_per_box"],
                        topping_option=i["topping_option"],
                    )
                    for i in gt["items"]
                ]
                return ExtractionResponse(
                    extraction=ExtractionData(
                        customer_name=None,
                        customer_whatsapp=None,
                        fulfillment_date=gt["fulfillment_date"],
                        notes="",
                        items=items,
                    ),
                    uncertain_fields=[],
                    missing_fields=[],
                    model_info=ModelInfo(model=cfg.gemini_model, prompt_version=cfg.prompt_version),
                    warnings=[],
                    latency_ms=120,
                )

            # model-b: intentionally hallucinates customer_name and mismatches topping on 1st item
            items = [
                ExtractedOrderItem(
                    product_type=i["product_type"],
                    box_quantity=i["box_quantity"],
                    pieces_per_box=i["pieces_per_box"],
                    qty_pcs=i["box_quantity"] * i["pieces_per_box"],
                    topping_option="KEJU" if i["topping_option"] != "KEJU" else "OCTOPUS",
                )
                for i in gt["items"]
            ]
            return ExtractionResponse(
                extraction=ExtractionData(
                    customer_name="Karangan",
                    customer_whatsapp=None,
                    fulfillment_date=gt["fulfillment_date"],
                    notes="",
                    items=items,
                ),
                uncertain_fields=[],
                missing_fields=[],
                model_info=ModelInfo(model=cfg.gemini_model, prompt_version=cfg.prompt_version),
                warnings=[],
                latency_ms=80,
            )

        summary = compare_models(
            HELD_OUT_PATH,
            ["model-a", "model-b"],
            settings=self.settings,
            predictor=fake_predictor,
            limit=10,
        )
        self.assertEqual(summary["total_cases"], 10)
        self.assertEqual(summary["recommended_model"], "model-a")

        res_a, res_b = summary["results"]
        self.assertEqual(res_a["metrics"]["order_exact_match"], 1.0)
        self.assertEqual(res_a["metrics"]["item_f1"], 1.0)
        self.assertEqual(res_a["metrics"]["hallucination_rate"], 0.0)
        self.assertEqual(res_a["metrics"]["json_validity_rate"], 1.0)

        self.assertEqual(res_b["metrics"]["order_exact_match"], 0.0)
        self.assertEqual(res_b["metrics"]["hallucination_rate"], 1.0)
        self.assertGreater(len(res_b["error_examples"]), 0)

    def test_load_eval_models_from_env(self):
        with patch.dict(os.environ, {"AI_EVAL_MODELS": "gemini-3.8-flash,gemini-3.5-flash-lite"}):
            self.assertEqual(
                load_eval_models_from_env(),
                ["gemini-3.8-flash", "gemini-3.5-flash-lite"],
            )


if __name__ == "__main__":
    unittest.main()
