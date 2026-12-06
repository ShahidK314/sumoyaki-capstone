"""Pengujian unit dan integrasi untuk pipeline pembersihan & pemetaan topping."""

from pathlib import Path
import sys

import pandas as pd
import pytest

DATA_SCIENCE_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = DATA_SCIENCE_DIR.parent
if str(DATA_SCIENCE_DIR) not in sys.path:
    sys.path.insert(0, str(DATA_SCIENCE_DIR))

from src.cleaning_pipeline import (  # noqa: E402
    clean_orders_dataframe,
    map_topping_option,
    normalize_product_type,
    run_cleaning_pipeline,
)


def _sample_dataframe() -> pd.DataFrame:
    return pd.DataFrame(
        [
            {
                "kode_pesanan": "SMY-001",
                "nomor_wa_dummy": 85300001107,
                "tanggal_pesanan": "2026-01-02",
                "tanggal_pengantaran": "2026-01-03",
                "jenis_produk": " takoyaki ",
                "isi_per_box": 10,
                "jumlah_box": 2,
                "qty_pcs": 20,
                "topping": "Campur",
                "status_pesanan": "Selesai",
                "status_pembayaran": "Lunas",
            },
            {
                "kode_pesanan": "SMY-001",
                "nomor_wa_dummy": 85300001107,
                "tanggal_pesanan": "2026-01-02",
                "tanggal_pengantaran": "2026-01-03",
                "jenis_produk": " takoyaki ",
                "isi_per_box": 10,
                "jumlah_box": 2,
                "qty_pcs": 20,
                "topping": "Campur",
                "status_pesanan": "Selesai",
                "status_pembayaran": "Lunas",
            },
            {
                "kode_pesanan": "SMY-002",
                "nomor_wa_dummy": 85200001016,
                "tanggal_pesanan": "2026-01-04",
                "tanggal_pengantaran": "2026-01-05",
                "jenis_produk": "Okonomiyaki",
                "isi_per_box": 1,
                "jumlah_box": 1,
                "qty_pcs": 1,
                "topping": " octopus ",
                "status_pesanan": "Dibatalkan",
                "status_pembayaran": "Belum Dibayar",
            },
            {
                "kode_pesanan": "SMY-003",
                "nomor_wa_dummy": 82100001123,
                "tanggal_pesanan": "2026-01-06",
                "tanggal_pengantaran": "2026-01-07",
                "jenis_produk": "TAKOYAKI",
                "isi_per_box": 5,
                "jumlah_box": 1,
                "qty_pcs": 5,
                "topping": "keju",
                "status_pesanan": "Selesai",
                "status_pembayaran": "Lunas",
            },
        ]
    )


def test_normalize_product_type_and_reject_unknown():
    assert normalize_product_type("Takoyaki") == "TAKOYAKI"
    assert normalize_product_type("  okonomiyaki ") == "OKONOMIYAKI"
    assert normalize_product_type("Dimsum") is None


def test_map_topping_option_excludes_polos_and_sosis():
    assert map_topping_option("Octopus") == "OCTOPUS"
    assert map_topping_option("  keju ") == "KEJU"
    assert map_topping_option("CAMPUR") == "CAMPUR"
    assert map_topping_option("Polos") is None
    assert map_topping_option("Sosis") is None


def test_clean_orders_dataframe_deduplicates_and_keeps_campur_intact():
    cleaned, report = clean_orders_dataframe(_sample_dataframe())

    assert report["source_rows"] == 4
    assert report["duplicates_removed"] == 1
    assert report["cleaned_rows"] == 3
    assert report["unknown_products"] == []
    assert report["unknown_toppings"] == []
    assert report["topping_counts"] == {"OCTOPUS": 1, "KEJU": 1, "CAMPUR": 1}
    assert report["product_counts"] == {"TAKOYAKI": 2, "OKONOMIYAKI": 1}
    assert report["campur_is_single_category"] is True

    # Pastikan tidak ada kolom pemecahan komponen atau harga
    forbidden_cols = {"octopus_count", "keju_count", "price_per_box", "total_price"}
    assert forbidden_cols.isdisjoint(set(cleaned.columns))


def test_clean_orders_flags_polos_or_sosis_as_unknown():
    df = _sample_dataframe().iloc[[0]].copy()
    df["topping"] = "Polos"
    _, report = clean_orders_dataframe(df)
    assert report["unknown_toppings"] == ["Polos"]


def test_pipeline_on_data_revisi_2_0_if_present(tmp_path: Path):
    source_xlsx = REPO_ROOT / "docs" / "DATA_REVISI_2.0.xlsx"
    if not source_xlsx.exists():
        pytest.skip("docs/DATA_REVISI_2.0.xlsx tidak tersedia di workspace")

    out_csv = tmp_path / "cleaned_orders.csv"
    out_report = tmp_path / "cleaning_report.json"

    report = run_cleaning_pipeline(
        input_path=source_xlsx,
        output_csv_path=out_csv,
        report_json_path=out_report,
    )

    assert out_csv.exists()
    assert out_report.exists()
    assert report["cleaned_rows"] == 371
    assert report["unknown_products"] == []
    assert report["unknown_toppings"] == []
    assert report["qty_mismatch_rows"] == 0
    assert report["product_counts"] == {"TAKOYAKI": 277, "OKONOMIYAKI": 94}
    assert report["topping_counts"] == {"CAMPUR": 173, "KEJU": 132, "OCTOPUS": 66}
