"""Reproducible model comparison & evaluation script for Sumoyaki GenAI (AI-20, Q-18).

Evaluates >= 2 Gemini model/configuration candidates on the exact same held-out test set
(`ai-service/data/splits/held_out_test.json`) using identical Q-18 metrics:
- JSON validity rate
- Field-level exact match (fulfillment_date, product_type, box_quantity, pieces_per_box, topping_option)
- Order-level exact match
- Item-level precision, recall, and F1
- Field completeness
- Hallucination rate (unsupported values not present in the masked input)
- Latency (average & p95 ms)
"""

from __future__ import annotations

import argparse
import json
import math
import os
import pathlib
import time
from collections import Counter, defaultdict
from dataclasses import replace
from typing import Any, Callable

from .config import Settings, load_settings
from .gemini_service import AiServiceError, extract_order_with_gemini
from .schemas import ExtractionRequest, ExtractionResponse

DEFAULT_EVAL_MODELS = ("gemini-3.5-flash-lite", "gemini-2.5-flash-lite")

PredictorFn = Callable[[ExtractionRequest, Settings], ExtractionResponse]


def load_eval_models_from_env() -> list[str]:
    raw = os.getenv("AI_EVAL_MODELS", "").strip()
    if not raw:
        return list(DEFAULT_EVAL_MODELS)
    models = [m.strip() for m in raw.split(",") if m.strip()]
    if len(models) < 2:
        raise ValueError("AI_EVAL_MODELS must list at least 2 comma-separated model names.")
    return models


def _normalize_product_type(value: str) -> str:
    return value.strip().upper()


def _normalize_topping(value: str | None) -> str | None:
    if value is None:
        return None
    return value.strip().upper()


def build_held_out_cases(split_records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Group split rows by `kode_pesanan` into anonymized evaluation cases with ground truth."""
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in split_records:
        grouped[str(row["kode_pesanan"]).strip()].append(row)

    cases: list[dict[str, Any]] = []
    for order_code in sorted(grouped.keys()):
        rows = grouped[order_code]
        fulfillment_date = str(rows[0]["tanggal_pengantaran"]).strip()
        gt_items = []
        item_phrases = []
        for row in rows:
            product_type = _normalize_product_type(str(row["jenis_produk"]))
            box_quantity = int(row["jumlah_box"])
            pieces_per_box = int(row["isi_per_box"])
            topping_option = _normalize_topping(str(row["topping"]))
            gt_items.append(
                {
                    "product_type": product_type,
                    "box_quantity": box_quantity,
                    "pieces_per_box": pieces_per_box,
                    "topping_option": topping_option,
                }
            )
            product_label = "takoyaki" if product_type == "TAKOYAKI" else "okonomiyaki"
            topping_label = (topping_option or "").lower()
            if product_type == "TAKOYAKI":
                item_phrases.append(
                    f"{box_quantity} box {product_label} isi {pieces_per_box} topping {topping_label}"
                )
            else:
                item_phrases.append(
                    f"{box_quantity} box {product_label} isi {pieces_per_box} topping {topping_label}"
                )

        raw_text = (
            f"Halo kak, saya [PELANGGAN_{order_code}] mau pesan "
            + " dan ".join(item_phrases)
            + f" untuk tanggal {fulfillment_date}."
        )
        cases.append(
            {
                "kode_pesanan": order_code,
                "raw_text": raw_text,
                "ground_truth": {
                    "fulfillment_date": fulfillment_date,
                    "items": gt_items,
                },
            }
        )
    return cases


def _item_tuple(item: dict[str, Any]) -> tuple[str, int, int, str | None]:
    return (
        _normalize_product_type(str(item["product_type"])),
        int(item["box_quantity"]),
        int(item["pieces_per_box"]),
        _normalize_topping(item.get("topping_option")),
    )


def _compute_item_prf(
    gt_items: list[dict[str, Any]],
    pred_items: list[dict[str, Any]],
) -> tuple[int, int, int]:
    gt_counter = Counter(_item_tuple(i) for i in gt_items)
    pred_counter = Counter(_item_tuple(i) for i in pred_items)
    tp = sum((gt_counter & pred_counter).values())
    fp = sum((pred_counter - gt_counter).values())
    fn = sum((gt_counter - pred_counter).values())
    return tp, fp, fn


def _detect_hallucination(pred_dict: dict[str, Any], gt: dict[str, Any]) -> list[str]:
    """Flag values invented by the model that are unsupported by the masked input."""
    reasons: list[str] = []
    if pred_dict.get("customer_name"):
        reasons.append("invented_customer_name")
    if pred_dict.get("customer_whatsapp"):
        reasons.append("invented_customer_whatsapp")
    pred_items = pred_dict.get("items") or []
    if len(pred_items) > len(gt["items"]):
        reasons.append("extra_fabricated_items")
    return reasons


def evaluate_model_on_cases(
    model_name: str,
    cases: list[dict[str, Any]],
    settings: Settings,
    predictor: PredictorFn = extract_order_with_gemini,
) -> dict[str, Any]:
    """Run one model candidate on all evaluation cases and compute Q-18 metrics."""
    model_settings = replace(settings, gemini_model=model_name)

    total_cases = len(cases)
    valid_json_count = 0
    order_exact_matches = 0
    date_exact_matches = 0
    hallucinated_cases = 0

    field_matches = {"product_type": 0, "box_quantity": 0, "pieces_per_box": 0, "topping_option": 0}
    total_gt_items = 0
    total_tp = 0
    total_fp = 0
    total_fn = 0

    expected_non_null_fields = 0
    populated_non_null_fields = 0
    latencies: list[int] = []
    error_examples: list[dict[str, Any]] = []

    for case in cases:
        gt = case["ground_truth"]
        gt_items = gt["items"]
        total_gt_items += len(gt_items)
        # Ground-truth non-null fields: fulfillment_date + 4 fields per item
        expected_non_null_fields += 1 + (4 * len(gt_items))

        req = ExtractionRequest(
            request_id=f"eval-{model_name}-{case['kode_pesanan']}",
            raw_text=case["raw_text"],
            privacy_mode="MASKED",
            prompt_version=model_settings.prompt_version,
            model_config_id=model_name,
            locale="id-ID",
        )

        start = time.perf_counter()
        try:
            resp = predictor(req, model_settings)
            valid_json_count += 1
        except (AiServiceError, Exception) as exc:
            elapsed_ms = int((time.perf_counter() - start) * 1000)
            latencies.append(elapsed_ms)
            total_fn += len(gt_items)
            if len(error_examples) < 5:
                error_examples.append(
                    {
                        "kode_pesanan": case["kode_pesanan"],
                        "error_type": getattr(exc, "code", type(exc).__name__),
                        "detail": str(exc),
                    }
                )
            continue

        latencies.append(resp.latency_ms)
        pred_data = resp.extraction.model_dump()
        pred_items = pred_data.get("items", [])

        if pred_data.get("fulfillment_date") is not None:
            populated_non_null_fields += 1
        if pred_data.get("fulfillment_date") == gt["fulfillment_date"]:
            date_exact_matches += 1

        for idx, gt_item in enumerate(gt_items):
            if idx < len(pred_items):
                p_item = pred_items[idx]
                for key in ("product_type", "box_quantity", "pieces_per_box", "topping_option"):
                    if p_item.get(key) is not None:
                        populated_non_null_fields += 1
                    if p_item.get(key) == gt_item.get(key):
                        field_matches[key] += 1

        tp, fp, fn = _compute_item_prf(gt_items, pred_items)
        total_tp += tp
        total_fp += fp
        total_fn += fn

        hallucinations = _detect_hallucination(pred_data, gt)
        if hallucinations:
            hallucinated_cases += 1

        is_order_exact = (
            pred_data.get("fulfillment_date") == gt["fulfillment_date"]
            and Counter(_item_tuple(i) for i in gt_items)
            == Counter(_item_tuple(i) for i in pred_items)
        )
        if is_order_exact:
            order_exact_matches += 1
        elif len(error_examples) < 5:
            error_examples.append(
                {
                    "kode_pesanan": case["kode_pesanan"],
                    "error_type": "EXTRACTION_MISMATCH",
                    "expected": gt,
                    "predicted": {
                        "fulfillment_date": pred_data.get("fulfillment_date"),
                        "items": pred_items,
                    },
                    "hallucinations": hallucinations,
                }
            )

    precision = total_tp / (total_tp + total_fp) if (total_tp + total_fp) else 0.0
    recall = total_tp / (total_tp + total_fn) if (total_tp + total_fn) else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    sorted_lat = sorted(latencies)
    p95_idx = max(0, math.ceil(0.95 * len(sorted_lat)) - 1) if sorted_lat else 0

    return {
        "model": model_name,
        "prompt_version": model_settings.prompt_version,
        "cases_evaluated": total_cases,
        "metrics": {
            "json_validity_rate": round(valid_json_count / total_cases, 4) if total_cases else 0.0,
            "order_exact_match": round(order_exact_matches / total_cases, 4) if total_cases else 0.0,
            "fulfillment_date_exact_match": round(date_exact_matches / total_cases, 4) if total_cases else 0.0,
            "item_field_exact_match": {
                k: round(v / total_gt_items, 4) if total_gt_items else 0.0
                for k, v in field_matches.items()
            },
            "item_precision": round(precision, 4),
            "item_recall": round(recall, 4),
            "item_f1": round(f1, 4),
            "field_completeness": (
                round(populated_non_null_fields / expected_non_null_fields, 4)
                if expected_non_null_fields
                else 0.0
            ),
            "hallucination_rate": round(hallucinated_cases / total_cases, 4) if total_cases else 0.0,
            "avg_latency_ms": round(sum(latencies) / len(latencies), 2) if latencies else 0.0,
            "p95_latency_ms": sorted_lat[p95_idx] if sorted_lat else 0,
        },
        "error_examples": error_examples,
    }


def compare_models(
    split_path: pathlib.Path,
    models: list[str],
    settings: Settings | None = None,
    predictor: PredictorFn = extract_order_with_gemini,
    limit: int | None = None,
) -> dict[str, Any]:
    """Evaluate all candidate models on the same split dataset with identical metrics."""
    if len(models) < 2:
        raise ValueError("Minimal dua model/konfigurasi harus dibandingkan (AI-02, AC-32).")

    cfg = settings or load_settings()
    split_records = json.loads(split_path.read_text(encoding="utf-8"))
    cases = build_held_out_cases(split_records)
    if limit is not None and limit > 0:
        cases = cases[:limit]

    results = [evaluate_model_on_cases(model, cases, cfg, predictor=predictor) for model in models]
    ranked = sorted(
        results,
        key=lambda r: (
            r["metrics"]["item_f1"],
            r["metrics"]["order_exact_match"],
            -r["metrics"]["hallucination_rate"],
            -r["metrics"]["avg_latency_ms"],
        ),
        reverse=True,
    )
    return {
        "dataset": str(split_path.as_posix()),
        "total_cases": len(cases),
        "models_compared": models,
        "recommended_model": ranked[0]["model"] if ranked else None,
        "results": results,
    }


def generate_evaluation_report_markdown(summary: dict[str, Any]) -> str:
    """Render a structured Markdown evaluation report from compare_models() output."""
    lines = [
        "# Laporan Evaluasi & Keputusan Model GenAI Sumoyaki (AI-21 / Q-08 / Q-18)",
        "",
        f"- **Dataset Held-Out:** `{summary['dataset']}` ({summary['total_cases']} kasus pesanan unik)",
        f"- **Model Dibandingkan:** {', '.join(f'`{m}`' for m in summary['models_compared'])}",
        f"- **Model Terpilih (Rekomendasi):** `{summary['recommended_model']}`",
        "",
        "## Tabel Perbandingan Metrik (Q-18)",
        "",
        "| Model | Prompt | JSON Validity | Order Exact Match | Date Exact Match | Item Precision | Item Recall | Item F1 | Completeness | Hallucination Rate | Avg Latency (ms) | P95 Latency (ms) |",
        "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for res in summary["results"]:
        m = res["metrics"]
        lines.append(
            f"| `{res['model']}` | `{res['prompt_version']}` | {m['json_validity_rate']:.4f} | "
            f"{m['order_exact_match']:.4f} | {m['fulfillment_date_exact_match']:.4f} | "
            f"{m['item_precision']:.4f} | {m['item_recall']:.4f} | {m['item_f1']:.4f} | "
            f"{m['field_completeness']:.4f} | {m['hallucination_rate']:.4f} | "
            f"{m['avg_latency_ms']:.2f} | {m['p95_latency_ms']} |"
        )

    lines.extend(["", "## Analisis Contoh Kesalahan Ekstraksi", ""])
    for res in summary["results"]:
        lines.append(f"### `{res['model']}`")
        examples = res.get("error_examples") or []
        if not examples:
            lines.append("- Tidak ditemukan kesalahan ekstraksi pada sampel evaluasi.")
        else:
            for ex in examples:
                lines.append(
                    f"- `{ex.get('kode_pesanan')}` — `{ex.get('error_type')}`: `{json.dumps(ex, ensure_ascii=False)}`"
                )
        lines.append("")

    lines.extend(
        [
            "## Keputusan & Alasan Pemilihan Model (Q-08)",
            "",
            f"- Model **`{summary['recommended_model']}`** dipilih berdasarkan urutan prioritas metrik Q-18: "
            "`item_f1` tertinggi, `order_exact_match` tertinggi, `hallucination_rate` terendah, dan `avg_latency_ms` terendah.",
            "- Konfigurasi model dibaca dari environment variable `GEMINI_MODEL` sehingga dapat diganti tanpa mengubah kode.",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="Compare >= 2 Gemini models on Sumoyaki held-out dataset.")
    parser.add_argument(
        "--split-file",
        default=str(pathlib.Path(__file__).resolve().parents[1] / "data" / "splits" / "held_out_test.json"),
    )
    parser.add_argument("--models", default="", help="Comma-separated model names (defaults to AI_EVAL_MODELS).")
    parser.add_argument("--limit", type=int, default=0, help="Optional cap on number of cases.")
    parser.add_argument("--output-json", default="", help="Optional path to save evaluation JSON.")
    parser.add_argument("--output-md", default="", help="Optional path to save Markdown evaluation report.")
    args = parser.parse_args()

    models = [m.strip() for m in args.models.split(",") if m.strip()] if args.models else load_eval_models_from_env()
    summary = compare_models(
        split_path=pathlib.Path(args.split_file),
        models=models,
        limit=args.limit or None,
    )
    output_text = json.dumps(summary, indent=2, ensure_ascii=False)
    if args.output_json:
        out_path = pathlib.Path(args.output_json)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(output_text + "\n", encoding="utf-8")
    if args.output_md:
        md_path = pathlib.Path(args.output_md)
        md_path.parent.mkdir(parents=True, exist_ok=True)
        md_path.write_text(generate_evaluation_report_markdown(summary), encoding="utf-8")
    print(output_text)


if __name__ == "__main__":
    main()
