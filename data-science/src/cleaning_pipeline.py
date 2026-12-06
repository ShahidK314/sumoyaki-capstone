"""Pipeline pembersihan data dan pemetaan kategori topping untuk dataset Sumoyaki.

Acuan:
- DS-02, DS-03, DS-04, BR-09, Q-35
- Dataset tunggal: docs/DATA_REVISI_2.0.xlsx (sheet Data_Pesanan)
- Campur dicatat sebagai satu kategori pilihan utuh (CAMPUR), tidak dipecah menjadi komponen.
- Tidak ada pemetaan untuk Polos atau Sosis, dan tidak ada kolom nominal harga.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

PRODUCT_MAP: dict[str, str] = {
    "takoyaki": "TAKOYAKI",
    "okonomiyaki": "OKONOMIYAKI",
}

TOPPING_MAP: dict[str, str] = {
    "octopus": "OCTOPUS",
    "keju": "KEJU",
    "campur": "CAMPUR",
}

ALLOWED_PRODUCTS = ("TAKOYAKI", "OKONOMIYAKI")
ALLOWED_TOPPINGS = ("OCTOPUS", "KEJU", "CAMPUR")

CAMPUR_NOTE = (
    "Campur adalah satu label kategori utuh (CAMPUR) dan tidak dipecah menjadi "
    "komponen Octopus/Keju maupun dihitung kebutuhan bahan bakunya (Q-35, BR-09)."
)

REQUIRED_COLUMNS = (
    "kode_pesanan",
    "tanggal_pesanan",
    "tanggal_pengantaran",
    "jenis_produk",
    "isi_per_box",
    "jumlah_box",
    "qty_pcs",
    "topping",
    "status_pesanan",
    "status_pembayaran",
)


def normalize_product_type(value: Any) -> str | None:
    """Seragamkan penulisan nama produk ke TAKOYAKI atau OKONOMIYAKI."""
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return None
    cleaned = " ".join(str(value).strip().lower().split())
    return PRODUCT_MAP.get(cleaned)


def map_topping_option(value: Any) -> str | None:
    """Petakan label topping historis ke OCTOPUS, KEJU, atau CAMPUR.

    Polos dan Sosis sengaja tidak dipetakan karena bukan pilihan operasional.
    """
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return None
    cleaned = " ".join(str(value).strip().lower().split())
    return TOPPING_MAP.get(cleaned)


def normalize_whatsapp(value: Any) -> str:
    """Normalisasi nomor WhatsApp menjadi string digit yang konsisten."""
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return ""
    raw = str(value).strip()
    if raw.endswith(".0"):
        raw = raw[:-2]
    digits = "".join(ch for ch in raw if ch.isdigit())
    return digits


def _format_date_series(series: pd.Series) -> tuple[pd.Series, int]:
    """Konversi kolom tanggal ke string ISO YYYY-MM-DD dan hitung nilai tidak valid."""
    parsed = pd.to_datetime(series, errors="coerce")
    invalid_count = int(parsed.isna().sum())
    formatted = parsed.dt.strftime("%Y-%m-%d")
    return formatted, invalid_count


def clean_orders_dataframe(df: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Bersihkan DataFrame pesanan dan hasilkan laporan pemetaan terstruktur."""
    missing_cols = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Kolom wajib tidak ditemukan pada dataset: {missing_cols}")

    source_rows = int(len(df))
    cleaned = df.copy()

    # Hapus duplikasi baris identik tanpa mengubah nilai baris historis yang sah
    before_dedup = len(cleaned)
    cleaned = cleaned.drop_duplicates().reset_index(drop=True)
    duplicates_removed = int(before_dedup - len(cleaned))

    # Normalisasi format tanggal tanpa membuang baris historis
    cleaned["tanggal_pesanan_iso"], invalid_order_dates = _format_date_series(
        cleaned["tanggal_pesanan"]
    )
    cleaned["tanggal_pengantaran_iso"], invalid_fulfillment_dates = _format_date_series(
        cleaned["tanggal_pengantaran"]
    )

    if "nomor_wa_dummy" in cleaned.columns:
        cleaned["nomor_wa_normalized"] = cleaned["nomor_wa_dummy"].apply(normalize_whatsapp)

    # Normalisasi produk dan topping ke enum kanonik (tanpa memecah Campur)
    cleaned["product_type"] = cleaned["jenis_produk"].apply(normalize_product_type)
    cleaned["topping_option"] = cleaned["topping"].apply(map_topping_option)

    unknown_products = sorted(
        {
            str(val)
            for val, mapped in zip(cleaned["jenis_produk"], cleaned["product_type"])
            if mapped is None
        }
    )
    unknown_toppings = sorted(
        {
            str(val)
            for val, mapped in zip(cleaned["topping"], cleaned["topping_option"])
            if mapped is None
        }
    )

    # Pastikan nilai numerik qty konsisten sebagai bilangan bulat
    for num_col in ("isi_per_box", "jumlah_box", "qty_pcs"):
        cleaned[num_col] = pd.to_numeric(cleaned[num_col], errors="coerce").astype("Int64")

    qty_mismatch_rows = int(
        (cleaned["jumlah_box"] * cleaned["isi_per_box"] != cleaned["qty_pcs"]).fillna(True).sum()
    )

    missing_values = {
        str(col): int(count)
        for col, count in cleaned.isna().sum().items()
        if int(count) > 0
    }

    product_counts = {
        prod: int((cleaned["product_type"] == prod).sum()) for prod in ALLOWED_PRODUCTS
    }
    topping_counts = {
        top: int((cleaned["topping_option"] == top).sum()) for top in ALLOWED_TOPPINGS
    }

    report: dict[str, Any] = {
        "source_rows": source_rows,
        "cleaned_rows": int(len(cleaned)),
        "duplicates_removed": duplicates_removed,
        "invalid_dates": {
            "tanggal_pesanan": invalid_order_dates,
            "tanggal_pengantaran": invalid_fulfillment_dates,
        },
        "qty_mismatch_rows": qty_mismatch_rows,
        "missing_values": missing_values,
        "product_counts": product_counts,
        "topping_counts": topping_counts,
        "unknown_products": unknown_products,
        "unknown_toppings": unknown_toppings,
        "campur_is_single_category": True,
        "notes": CAMPUR_NOTE,
    }

    return cleaned, report


def run_cleaning_pipeline(
    input_path: str | Path = Path("docs/DATA_REVISI_2.0.xlsx"),
    output_csv_path: str | Path = Path("data-science/output/cleaned_orders.csv"),
    report_json_path: str | Path = Path("data-science/output/cleaning_report.json"),
    sheet_name: str = "Data_Pesanan",
) -> dict[str, Any]:
    """Jalankan pipeline pembersihan dari berkas sumber ke berkas output terpisah."""
    src = Path(input_path)
    out_csv = Path(output_csv_path)
    out_report = Path(report_json_path)

    if src.resolve() == out_csv.resolve():
        raise ValueError("Berkas output tidak boleh menimpa berkas sumber.")

    if src.suffix.lower() in {".xlsx", ".xls"}:
        raw_df = pd.read_excel(src, sheet_name=sheet_name)
    else:
        raw_df = pd.read_csv(src)

    cleaned_df, report = clean_orders_dataframe(raw_df)

    out_csv.parent.mkdir(parents=True, exist_ok=True)
    out_report.parent.mkdir(parents=True, exist_ok=True)

    cleaned_df.to_csv(out_csv, index=False)
    out_report.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    return report


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Pipeline pembersihan dan pemetaan kategori topping Sumoyaki."
    )
    parser.add_argument(
        "--input",
        default="docs/DATA_REVISI_2.0.xlsx",
        help="Path dataset sumber (tidak akan ditimpa).",
    )
    parser.add_argument(
        "--output-csv",
        default="data-science/output/cleaned_orders.csv",
        help="Path berkas CSV hasil pembersihan.",
    )
    parser.add_argument(
        "--output-report",
        default="data-science/output/cleaning_report.json",
        help="Path berkas JSON laporan pemetaan.",
    )
    args = parser.parse_args()

    report = run_cleaning_pipeline(
        input_path=args.input,
        output_csv_path=args.output_csv,
        report_json_path=args.output_report,
    )
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
