# ai-service

Service internal FastAPI untuk ekstraksi pesanan dari teks chat (GEN-01) memakai Google Gemini.
Hanya dipanggil oleh backend Express lewat `/internal/v1/*`.

## Endpoint

| ID | Method | Path | Status |
|---|---|---|---|
| GEN-01 | POST | `/internal/v1/extractions` | Tersedia |
| GEN-02 | GET | `/internal/v1/health` | Belum |
| GEN-03 | GET | `/internal/v1/models` | Belum |

Autentikasi: header `X-Internal-API-Key` harus sama dengan `INTERNAL_AI_SERVICE_SECRET`
(salah/kosong → 401, secret belum diset → 503).

Contoh (data sintetis):

```bash
curl -X POST http://localhost:8000/internal/v1/extractions \
  -H "Content-Type: application/json" -H "X-Internal-API-Key: $INTERNAL_AI_SERVICE_SECRET" \
  -d '{"request_id":"req-1","raw_text":"pesan takoyaki 2 box isi 10 campur, besok sore","privacy_mode":"MASKED"}'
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

Swagger UI: http://localhost:8000/docs

## Test

```powershell
pytest
```
