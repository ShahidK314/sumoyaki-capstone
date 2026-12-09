import json
import os
import pathlib
import unittest
from unittest.mock import patch

from app.config import Settings
from app.model_evaluation import (
    build_held_out_cases,
    compare_models,
    generate_evaluation_report_markdown,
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
            gemini_model="gemini-3.5-flash-lite",
            internal_shared_secret="test-secret-1234",
            request_timeout_seconds=60,
            provider_timeout_seconds=45,
            prompt_version="v1.0.0-test",
        )

    def test_build_held_out_cases_groups_by_kode_pesanan(self):
        records = json.loads(HELD_OUT_PATH.read_text(encoding="utf-8"))
        cases = build_held_out_cases(records)
        self.assertEqual(len(cases), 142)
        self.assertTrue(all("[PELANGGAN_" in c["raw_text"] for c in cases))

    def test_compare_models_requires_at_least_two_models(self):
        with self.assertRaises(ValueError):
            compare_models(HELD_OUT_PATH, ["gemini-3.5-flash-lite"], settings=self.settings)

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

    def test_generates_markdown_report_and_links_in_readme(self):
        sample_summary = {
            "dataset": "ai-service/data/splits/held_out_test.json",
            "total_cases": 53,
            "models_compared": ["gemini-3.5-flash-lite", "gemini-2.5-flash-lite"],
            "recommended_model": "gemini-3.5-flash-lite",
            "results": [
                {
                    "model": "gemini-3.5-flash-lite",
                    "prompt_version": "v1.0.0",
                    "metrics": {
                        "json_validity_rate": 1.0,
                        "order_exact_match": 0.95,
                        "fulfillment_date_exact_match": 1.0,
                        "item_precision": 0.98,
                        "item_recall": 0.98,
                        "item_f1": 0.98,
                        "field_completeness": 1.0,
                        "hallucination_rate": 0.0,
                        "avg_latency_ms": 820.5,
                        "p95_latency_ms": 1100,
                    },
                    "error_examples": [],
                },
                {
                    "model": "gemini-2.5-flash-lite",
                    "prompt_version": "v1.0.0",
                    "metrics": {
                        "json_validity_rate": 0.96,
                        "order_exact_match": 0.85,
                        "fulfillment_date_exact_match": 0.95,
                        "item_precision": 0.9,
                        "item_recall": 0.88,
                        "item_f1": 0.89,
                        "field_completeness": 0.95,
                        "hallucination_rate": 0.04,
                        "avg_latency_ms": 540.0,
                        "p95_latency_ms": 800,
                    },
                    "error_examples": [{"kode_pesanan": "SMY-001", "error_type": "EXTRACTION_MISMATCH"}],
                },
            ],
        }
        md = generate_evaluation_report_markdown(sample_summary)
        self.assertIn("| `gemini-3.5-flash-lite` |", md)
        self.assertIn("EXTRACTION_MISMATCH", md)
        self.assertIn("GEMINI_MODEL", md)

        report_doc = (AI_SERVICE_ROOT / "EVALUATION_REPORT.md").read_text(encoding="utf-8")
        readme = (AI_SERVICE_ROOT.parent / "README.md").read_text(encoding="utf-8")
        self.assertIn("held_out_test.json", report_doc)
        self.assertIn("EVALUATION_REPORT.md", readme)


if __name__ == "__main__":
    unittest.main()
