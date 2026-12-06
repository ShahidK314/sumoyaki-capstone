# ai-service

Service internal FastAPI untuk ekstraksi pesanan dari teks chat (GEN-01) memakai Google Gemini.
Hanya dipanggil oleh backend Express lewat `/internal/v1/*`.

## Endpoint

| ID | Method | Path | Status |
|---|---|---|---|
| GEN-01 | POST | `/internal/v1/extractions` | Tersedia |
| GEN-02 | GET | `/internal/v1/health` | Tersedia |
| GEN-03 | GET | `/internal/v1/models` | Tersedia |

Autentikasi (ketiga endpoint): header `X-Internal-API-Key` harus sama dengan `INTERNAL_AI_SERVICE_SECRET`
(salah/kosong → 401, secret belum diset → 503).

- **GEN-02 health**: `status` (`ok`/`degraded`) dan `config` berisi true/false apakah API key, model, dan
  secret terkonfigurasi (nilainya tidak pernah dikembalikan). `?deep=true` melakukan panggilan ringan ke
  Gemini (metadata model, tanpa generasi) dan mengisi `provider_check` (`ok`, `error_code`, `latency_ms`).
  Selalu HTTP 200 bila autentikasi lolos.
- **GEN-03 models**: `active_model` (`GEMINI_MODEL`), `model_candidates` (`GEMINI_MODEL_CANDIDATES`),
  `active_prompt_version`, `available_prompt_versions`.
- **warnings** pada GEN-01 dibuat deterministik di Python (jam disebut, tanggal dari nama hari, tanggal
  tidak ada, topping/ukuran/jumlah box tidak disebut); warnings dari model diabaikan.

Contoh (data sintetis):

```bash
curl -X POST http://localhost:8000/internal/v1/extractions \
  -H "Content-Type: application/json" -H "X-Internal-API-Key: $INTERNAL_AI_SERVICE_SECRET" \
  -d '{"request_id":"req-1","raw_text":"pesan takoyaki 2 box isi 10 campur, besok sore","privacy_mode":"MASKED"}'

curl "http://localhost:8000/internal/v1/health?deep=true" -H "X-Internal-API-Key: $INTERNAL_AI_SERVICE_SECRET"
curl http://localhost:8000/internal/v1/models -H "X-Internal-API-Key: $INTERNAL_AI_SERVICE_SECRET"
```

Error memakai bentuk `{"error": {"code", "message"}}`: 422 `GEN_VALIDATION_ERROR`, 429 `QUOTA_EXCEEDED`,
502 `PROVIDER_ERROR` (termasuk keluaran model yang melanggar aturan bisnis), 503 `AI_UNAVAILABLE`,
504 `AI_TIMEOUT`, 500 `INTERNAL_ERROR`.

Environment terkait: `MAX_RAW_TEXT_CHARS`, `PROMPT_VERSION` (prompt di `app/prompts/template_<versi>.md` +
`few_shot_<versi>.json`), `GEMINI_MODEL`, `GEMINI_MODEL_CANDIDATES` (nilai yang boleh dipakai di `model_config_id`).

## Setup (Windows, Python 3.12)

```powershell
cd ai-service
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env   # lalu isi nilainya; jangan commit .env
```

## Menjalankan

```powershell
uvicorn app.main:app --reload --port 8000
```

Swagger UI: http://localhost:8000/docs (terpisah dari dokumentasi API utama Express).

Ekspor spesifikasi ke `openapi.json` setiap kontrak berubah (tes `test_openapi.py` gagal bila file basi):

```powershell
python scripts/export_openapi.py
```

## Test

```powershell
pytest
```
