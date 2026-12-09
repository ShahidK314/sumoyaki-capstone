import json
import os
import pathlib
import tempfile
import unittest
from unittest.mock import patch

from app.dataset_split import (
    load_split_config,
    read_data_revisi_xlsx,
    split_dataset_by_order_code,
    write_split_outputs,
)

AI_SERVICE_ROOT = pathlib.Path(__file__).resolve().parents[1]
REPO_ROOT = AI_SERVICE_ROOT.parent
XLSX_PATH = REPO_ROOT / "docs" / "DATA_FINAL.xlsx"
SPLITS_DIR = AI_SERVICE_ROOT / "data" / "splits"


class TestDatasetSplit(unittest.TestCase):
    def test_reads_exact_997_rows_and_948_unique_codes_from_data_final(self):
        records = read_data_revisi_xlsx(XLSX_PATH)
        self.assertEqual(len(records), 997)
        unique_codes = {row["kode_pesanan"] for row in records}
        self.assertEqual(len(unique_codes), 948)

    def test_split_by_order_code_has_zero_leakage_and_is_reproducible(self):
        records = read_data_revisi_xlsx(XLSX_PATH)
        cfg = load_split_config()
        splits_a, report_a = split_dataset_by_order_code(records, cfg)
        splits_b, report_b = split_dataset_by_order_code(records, cfg)

        self.assertEqual(report_a, report_b)
        self.assertTrue(report_a["leakage_check"]["leakage_free"])
        self.assertEqual(report_a["leakage_check"]["overlapping_codes_across_roles"], [])
        self.assertEqual(report_a["leakage_check"]["validation_vs_held_out_overlap"], [])
        self.assertEqual(report_a["totals"]["multi_row_order_codes"], 49)

        dev_codes = {r["kode_pesanan"] for r in splits_a["development"]}
        val_codes = {r["kode_pesanan"] for r in splits_a["validation"]}
        test_codes = {r["kode_pesanan"] for r in splits_a["held_out_test"]}

        self.assertEqual(len(dev_codes & val_codes), 0)
        self.assertEqual(len(dev_codes & test_codes), 0)
        self.assertEqual(len(val_codes & test_codes), 0)
        self.assertEqual(len(dev_codes) + len(val_codes) + len(test_codes), 948)
        self.assertEqual(
            len(splits_a["development"]) + len(splits_a["validation"]) + len(splits_a["held_out_test"]),
            997,
        )

    def test_split_ratios_and_seed_read_from_environment(self):
        with patch.dict(
            os.environ,
            {"AI_DATASET_SPLIT_RATIOS": "60:20:20", "AI_DATASET_SPLIT_SEED": "99"},
        ):
            cfg = load_split_config()
            self.assertEqual(cfg.ratios_raw, "60:20:20")
            self.assertEqual(cfg.seed, 99)
            self.assertIn("USULAN (Q-33)", cfg.ratio_status)

            with tempfile.TemporaryDirectory() as tmpdir:
                report = write_split_outputs(XLSX_PATH, pathlib.Path(tmpdir), cfg)
                self.assertEqual(report["ratio_configured"], "60:20:20")
                self.assertEqual(report["seed"], 99)
                self.assertTrue(report["leakage_check"]["leakage_free"])

    def test_committed_split_artifacts_and_report_match_source(self):
        report_path = SPLITS_DIR / "split_report.json"
        md_path = SPLITS_DIR / "SPLIT_REPORT.md"
        self.assertTrue(report_path.is_file())
        self.assertTrue(md_path.is_file())

        report = json.loads(report_path.read_text(encoding="utf-8"))
        self.assertTrue(report["leakage_check"]["leakage_free"])
        self.assertEqual(report["totals"]["total_rows"], 997)
        self.assertEqual(report["totals"]["total_unique_order_codes"], 948)
        self.assertIn("USULAN (Q-33)", md_path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
