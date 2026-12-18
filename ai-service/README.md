# Sumoyaki Internal AI Service (`ai-service`)

Layanan internal berbasis **Python + FastAPI** untuk mengekstrak teks percakapan WhatsApp pesanan menjadi draf terstruktur menggunakan **Google Gemini Developer API** (model default `gemini-3.5-flash-lite` melalui `GEMINI_MODEL`).

Layanan ini berdiri terpisah dari backend Express.js, tidak memiliki akses database maupun CORS browser, dan hanya dipanggil backend melalui header `X-Internal-Secret`.

## Endpoint Internal (`GEN-01..GEN-03`)

- `GET /internal/v1/health` — Pemeriksaan kesiapan layanan dan status konfigurasi `GEMINI_API_KEY` (`GEN-02`).
- `GET /internal/v1/models` — Konfigurasi model Gemini dan versi prompt aktif (`GEN-03`, wajib `X-Internal-Secret`).
- `POST /internal/v1/extractions` — Ekstraksi chat WhatsApp menjadi draf pesanan tervalidasi skema Sumoyaki beserta `uncertain_fields` dan `warnings` (`GEN-01`, wajib `X-Internal-Secret`).

Produksi aktif (Railway):
- Health: https://sumoyaki-ai-service-production.up.railway.app/internal/v1/health
- Swagger UI: https://sumoyaki-ai-service-production.up.railway.app/docs

## Menjalankan Lokal & Pengujian

Salin `.env.example` menjadi `.env` lalu isi `GEMINI_API_KEY` dan `INTERNAL_AI_SERVICE_SECRET` (jangan commit `.env`).

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Jalankan server lokal (port 8000)
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Jalankan seluruh unit test (5 file / 29 test)
pytest -v
```

## Dokumen & Artefak Terkait

- [INTERNAL_API.md](./INTERNAL_API.md) — Kontrak lengkap request/response dan pemetaan kode error.
- [openapi.json](./openapi.json) — Snapshot statis skema OpenAPI FastAPI (terpisah dari backend Express).
- [EVALUATION_REPORT.md](./EVALUATION_REPORT.md) — Protokol evaluasi perbandingan model (`Q-08`, `Q-18`) pada 142 kasus *held-out*.
- [data/splits/SPLIT_REPORT.md](./data/splits/SPLIT_REPORT.md) — Laporan pemisahan dataset 70:15:15 berbasis `kode_pesanan` bebas *data leakage*.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Panduan deployment Railway (serta konfigurasi backup Render).
