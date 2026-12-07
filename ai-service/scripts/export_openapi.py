"""Ekspor spesifikasi OpenAPI ai-service ke ai-service/openapi.json (AI-18, FS-17).

Pemakaian (dari folder ai-service/):
    .venv/Scripts/python.exe scripts/export_openapi.py [path-keluaran]

Tidak membutuhkan .env maupun koneksi ke Gemini: hanya membaca definisi route.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "openapi.json"

if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def render() -> str:
    from app.main import app

    return json.dumps(app.openapi(), indent=2, ensure_ascii=False) + "\n"


def export(path: Path = DEFAULT_OUTPUT) -> Path:
    path = Path(path)
    path.write_text(render(), encoding="utf-8", newline="\n")
    return path


if __name__ == "__main__":
    out = export(Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUTPUT)
    print(f"OpenAPI ditulis ke {out}")
