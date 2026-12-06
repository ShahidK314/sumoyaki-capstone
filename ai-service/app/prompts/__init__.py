"""Template prompt + few-shot per versi (PROMPT_VERSION).

File: template_<versi>.md dan few_shot_<versi>.json di folder ini.
Placeholder diisi dengan str.replace (bukan str.format) karena template memuat kurung kurawal JSON.
"""

from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

from app.errors import GenValidationError

PROMPT_DIR = Path(__file__).parent
_VERSION_RE = re.compile(r"^v\d+$")

PRIVACY_NOTES = {
    "MASKED": (
        "Data pribadi pada chat sudah disamarkan dengan placeholder seperti [NAMA] atau [NOMOR]. "
        "Salin placeholder itu apa adanya ke field yang sesuai; jangan menebak nilai aslinya."
    ),
    "AS_IS": "Nama dan nomor pelanggan disalin persis seperti tertulis di chat; jangan menebak yang tidak tertulis.",
}


@lru_cache
def _load_files(version: str) -> tuple[str, tuple[dict[str, Any], ...]]:
    if not _VERSION_RE.match(version):
        raise GenValidationError("prompt_version tidak dikenal.")
    template_path = PROMPT_DIR / f"template_{version}.md"
    few_shot_path = PROMPT_DIR / f"few_shot_{version}.json"
    if not template_path.is_file() or not few_shot_path.is_file():
        raise GenValidationError("prompt_version tidak dikenal.")
    template = template_path.read_text(encoding="utf-8")
    few_shot = json.loads(few_shot_path.read_text(encoding="utf-8"))
    return template, tuple(few_shot)


def available_versions() -> list[str]:
    """Versi prompt yang punya pasangan template + few-shot lengkap, urut numerik (GEN-03)."""
    versions = []
    for path in PROMPT_DIR.glob("template_v*.md"):
        version = path.stem.removeprefix("template_")
        if _VERSION_RE.match(version) and (PROMPT_DIR / f"few_shot_{version}.json").is_file():
            versions.append(version)
    return sorted(versions, key=lambda v: int(v[1:]))


def load_few_shot(version: str) -> list[dict[str, Any]]:
    return list(_load_files(version)[1])


def _render_few_shot(examples: list[dict[str, Any]]) -> str:
    blocks = []
    for i, ex in enumerate(examples, start=1):
        blocks.append(
            f"## Contoh {i}\n"
            f"Hari ini: {ex['today']}\n"
            f"<chat>\n{ex['chat']}\n</chat>\n"
            f"Output:\n{json.dumps(ex['output'], ensure_ascii=False)}"
        )
    return "\n\n".join(blocks)


def build_prompt(version: str, *, today: str, raw_text: str, privacy_mode: str) -> str:
    template, few_shot = _load_files(version)
    # RAW_TEXT diisi terakhir agar placeholder di dalam chat tidak ikut diganti.
    return (
        template.replace("{{PRIVACY_NOTE}}", PRIVACY_NOTES[privacy_mode])
        .replace("{{FEW_SHOT}}", _render_few_shot(list(few_shot)))
        .replace("{{TODAY}}", today)
        .replace("{{RAW_TEXT}}", raw_text)
    )
