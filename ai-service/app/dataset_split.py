"""Dataset splitting utility for Sumoyaki GenAI evaluation (AI-16, AI-17, Q-33).

IMPORTANT:
- Single source of truth: docs/DATA_REVISI_2.0.xlsx (sheet: Data_Pesanan).
- Split unit: `kode_pesanan` (354 unique codes across 371 rows), NOT individual rows,
  so the 17 multi-row orders never leak across splits.
- Split ratio 70:15:15 is USULAN (Q-33) and must be validated by the Data Science team,
  read from environment variable `AI_DATASET_SPLIT_RATIOS` (not hardcoded as final).
"""

from __future__ import annotations

import datetime as dt
import json
import os
import pathlib
import random
import zipfile
from collections import defaultdict
from dataclasses import dataclass
from typing import Any
from xml.etree import ElementTree as ET

SPREADSHEET_NS = {"main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
DATE_COLUMNS = {"tanggal_pesanan", "tanggal_pengantaran"}
INT_COLUMNS = {"isi_per_box", "jumlah_box", "qty_pcs"}

DEFAULT_SPLIT_RATIOS = "70:15:15"
DEFAULT_SPLIT_SEED = 42


@dataclass(frozen=True)
class SplitConfig:
    ratios_raw: str
    dev_ratio: float
    val_ratio: float
    test_ratio: float
    seed: int
    ratio_status: str = "USULAN (Q-33) — wajib divalidasi tim Data Science, bukan keputusan final"


def load_split_config() -> SplitConfig:
    ratios_raw = os.getenv("AI_DATASET_SPLIT_RATIOS", DEFAULT_SPLIT_RATIOS).strip() or DEFAULT_SPLIT_RATIOS
    parts = [p.strip() for p in ratios_raw.split(":")]
    if len(parts) != 3:
        raise ValueError(f"AI_DATASET_SPLIT_RATIOS must have 3 colon-separated numbers, got: {ratios_raw!r}")
    weights = [float(p) for p in parts]
    if any(w <= 0 for w in weights):
        raise ValueError(f"AI_DATASET_SPLIT_RATIOS values must be > 0, got: {ratios_raw!r}")
    total = sum(weights)
    seed = int(os.getenv("AI_DATASET_SPLIT_SEED", str(DEFAULT_SPLIT_SEED)))
    return SplitConfig(
        ratios_raw=ratios_raw,
        dev_ratio=weights[0] / total,
        val_ratio=weights[1] / total,
        test_ratio=weights[2] / total,
        seed=seed,
    )


def _excel_serial_to_iso(serial_value: str) -> str:
    days = int(float(serial_value))
    base = dt.date(1899, 12, 30)
    return (base + dt.timedelta(days=days)).isoformat()


def _col_letters_to_index(cell_ref: str) -> int:
    letters = "".join(ch for ch in cell_ref if ch.isalpha())
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch.upper()) - ord("A") + 1)
    return idx - 1


def read_data_revisi_xlsx(xlsx_path: pathlib.Path) -> list[dict[str, Any]]:
    """Read Data_Pesanan rows from DATA_REVISI_2.0.xlsx without modifying the source file."""
    with zipfile.ZipFile(xlsx_path, "r") as zf:
        shared_strings: list[str] = []
        if "xl/sharedStrings.xml" in zf.namelist():
            sst_root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
            for si in sst_root.findall("main:si", SPREADSHEET_NS):
                text_parts = [t.text or "" for t in si.findall(".//main:t", SPREADSHEET_NS)]
                shared_strings.append("".join(text_parts))

        sheet_root = ET.fromstring(zf.read("xl/worksheets/sheet1.xml"))
        raw_rows: list[list[str]] = []
        for row_el in sheet_root.findall(".//main:sheetData/main:row", SPREADSHEET_NS):
            cells: dict[int, str] = {}
            max_idx = -1
            for cell_el in row_el.findall("main:c", SPREADSHEET_NS):
                ref = cell_el.attrib.get("r", "")
                col_idx = _col_letters_to_index(ref) if ref else (max_idx + 1)
                max_idx = max(max_idx, col_idx)
                cell_type = cell_el.attrib.get("t")
                v_el = cell_el.find("main:v", SPREADSHEET_NS)
                if v_el is None or v_el.text is None:
                    cells[col_idx] = ""
                elif cell_type == "s":
                    cells[col_idx] = shared_strings[int(v_el.text)]
                else:
                    cells[col_idx] = v_el.text
            if max_idx >= 0:
                raw_rows.append([cells.get(i, "") for i in range(max_idx + 1)])

    if not raw_rows:
        raise ValueError(f"Empty worksheet in {xlsx_path}")

    headers = [h.strip() for h in raw_rows[0]]
    records: list[dict[str, Any]] = []
    for row_vals in raw_rows[1:]:
        if not any(v.strip() for v in row_vals):
            continue
        record: dict[str, Any] = {}
        for idx, header in enumerate(headers):
            val = row_vals[idx].strip() if idx < len(row_vals) else ""
            if header in DATE_COLUMNS and val and val.replace(".", "", 1).isdigit():
                record[header] = _excel_serial_to_iso(val)
            elif header in INT_COLUMNS and val != "":
                record[header] = int(float(val))
            else:
                record[header] = val
        records.append(record)
    return records


def split_dataset_by_order_code(
    records: list[dict[str, Any]],
    config: SplitConfig,
) -> tuple[dict[str, list[dict[str, Any]]], dict[str, Any]]:
    """Group rows by `kode_pesanan` and split deterministically without data leakage."""
    grouped: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for row in records:
        code = str(row["kode_pesanan"]).strip()
        grouped[code].append(row)

    unique_codes = sorted(grouped.keys())
    rng = random.Random(config.seed)
    rng.shuffle(unique_codes)

    total_codes = len(unique_codes)
    dev_count = round(total_codes * config.dev_ratio)
    val_count = round(total_codes * config.val_ratio)
    test_count = total_codes - dev_count - val_count
    if test_count <= 0 and total_codes >= 3:
        dev_count -= 1
        test_count += 1

    role_codes = {
        "development": unique_codes[:dev_count],
        "validation": unique_codes[dev_count : dev_count + val_count],
        "held_out_test": unique_codes[dev_count + val_count :],
    }

    splits: dict[str, list[dict[str, Any]]] = {}
    role_stats: dict[str, dict[str, int]] = {}
    role_code_sets: dict[str, set[str]] = {}

    for role, codes in role_codes.items():
        code_set = set(codes)
        role_code_sets[role] = code_set
        role_rows: list[dict[str, Any]] = []
        multi_row_codes = 0
        for code in sorted(codes):
            rows_for_code = grouped[code]
            if len(rows_for_code) > 1:
                multi_row_codes += 1
            role_rows.extend(rows_for_code)
        splits[role] = role_rows
        role_stats[role] = {
            "unique_order_codes": len(codes),
            "row_count": len(role_rows),
            "multi_row_order_codes": multi_row_codes,
        }

    dev_val_overlap = sorted(role_code_sets["development"] & role_code_sets["validation"])
    dev_test_overlap = sorted(role_code_sets["development"] & role_code_sets["held_out_test"])
    val_test_overlap = sorted(role_code_sets["validation"] & role_code_sets["held_out_test"])
    all_overlaps = sorted(set(dev_val_overlap) | set(dev_test_overlap) | set(val_test_overlap))

    multi_row_total = sum(1 for rows in grouped.values() if len(rows) > 1)

    report = {
        "source_dataset": "docs/DATA_REVISI_2.0.xlsx",
        "source_sheet": "Data_Pesanan",
        "split_key": "kode_pesanan",
        "ratio_configured": config.ratios_raw,
        "ratio_status": config.ratio_status,
        "seed": config.seed,
        "totals": {
            "total_rows": len(records),
            "total_unique_order_codes": total_codes,
            "multi_row_order_codes": multi_row_total,
        },
        "roles": role_stats,
        "leakage_check": {
            "overlapping_codes_across_roles": all_overlaps,
            "validation_vs_held_out_overlap": val_test_overlap,
            "leakage_free": len(all_overlaps) == 0,
        },
        "protocol_notes": [
            "Rasio 70:15:15 adalah USULAN (Q-33) dan wajib divalidasi tim Data Science sebelum final.",
            "Pemisahan dilakukan berbasis kode_pesanan agar 17 pesanan 2-baris tidak bocor antar-split.",
            "held_out_test tidak boleh dipakai untuk tuning prompt, pemilihan few-shot, atau eksperimen berulang (C-16, AI-16).",
        ],
    }
    return splits, report


def write_split_outputs(
    xlsx_path: pathlib.Path,
    output_dir: pathlib.Path,
    config: SplitConfig | None = None,
) -> dict[str, Any]:
    cfg = config or load_split_config()
    records = read_data_revisi_xlsx(xlsx_path)
    splits, report = split_dataset_by_order_code(records, cfg)

    output_dir.mkdir(parents=True, exist_ok=True)
    for role, rows in splits.items():
        (output_dir / f"{role}.json").write_text(
            json.dumps(rows, indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
        )

    (output_dir / "split_report.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    md_lines = [
        "# Laporan Pemisahan Dataset GenAI Sumoyaki (AI-16 / AI-17 / Q-33)",
        "",
        f"- **Sumber Data:** `{report['source_dataset']}` (sheet `{report['source_sheet']}`, tidak dimodifikasi)",
        f"- **Kunci Pemisahan:** `{report['split_key']}`",
        f"- **Rasio Konfigurasi (`AI_DATASET_SPLIT_RATIOS`):** `{report['ratio_configured']}`",
        f"- **Status Rasio:** {report['ratio_status']}",
        f"- **Seed (`AI_DATASET_SPLIT_SEED`):** `{report['seed']}`",
        "",
        "## Ringkasan Total Sumber",
        f"- Total baris: **{report['totals']['total_rows']}**",
        f"- Total kode pesanan unik: **{report['totals']['total_unique_order_codes']}**",
        f"- Kode pesanan dengan >1 baris: **{report['totals']['multi_row_order_codes']}**",
        "",
        "## Distribusi per Peran",
        "| Peran | Kode Pesanan Unik | Jumlah Baris | Kode Multi-Baris |",
        "|---|---:|---:|---:|",
    ]
    for role in ("development", "validation", "held_out_test"):
        st = report["roles"][role]
        md_lines.append(
            f"| `{role}` | {st['unique_order_codes']} | {st['row_count']} | {st['multi_row_order_codes']} |"
        )
    md_lines.extend(
        [
            "",
            "## Bukti Pencegahan Data Leakage",
            f"- `overlapping_codes_across_roles`: `{report['leakage_check']['overlapping_codes_across_roles']}`",
            f"- `validation_vs_held_out_overlap`: `{report['leakage_check']['validation_vs_held_out_overlap']}`",
            f"- `leakage_free`: `{report['leakage_check']['leakage_free']}`",
            "",
            "## Catatan Protokol",
            *[f"- {note}" for note in report["protocol_notes"]],
            "",
        ]
    )
    (output_dir / "SPLIT_REPORT.md").write_text("\n".join(md_lines), encoding="utf-8")
    return report


if __name__ == "__main__":
    repo_root = pathlib.Path(__file__).resolve().parents[2]
    src_xlsx = repo_root / "docs" / "DATA_REVISI_2.0.xlsx"
    out_dir = repo_root / "ai-service" / "data" / "splits"
    result = write_split_outputs(src_xlsx, out_dir)
    print(json.dumps(result, indent=2, ensure_ascii=False))
