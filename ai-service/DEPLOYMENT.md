# Deployment Internal AI Service (FastAPI) ke Render

Layanan ini berjalan sebagai web/private service terpisah dari backend Express.js dan **tidak boleh** dipanggil langsung oleh frontend maupun menulis ke database PostgreSQL.

## Perintah Build & Start
- **Root Directory:** `ai-service`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/internal/v1/health`

## Variabel Environment Wajib (Render Dashboard)
- `GEMINI_API_KEY` — API key Google Gemini Developer API (Google AI Studio)
- `GEMINI_MODEL` — Kandidat model Gemini (mis. `gemini-2.5-flash` / `gemini-3.8-flash`)
- `INTERNAL_AI_SERVICE_SECRET` — Shared secret yang sama dengan `INTERNAL_AI_SERVICE_SECRET` pada layanan `sumoyaki-backend` (header `X-Internal-Secret`)
- `AI_REQUEST_TIMEOUT_SECONDS` — Batas waktu panggilan Gemini (default `60`)

## Integrasi dengan Backend Express.js
- Backend Express.js memanggil layanan ini melalui `INTERNAL_AI_SERVICE_URL` (pada Render Blueprint menggunakan URL internal/host layanan `sumoyaki-ai-service`).
- Tidak ada konfigurasi CORS browser pada FastAPI agar tidak dapat dipanggil langsung dari frontend.
- Tidak ada driver database atau penyimpanan lokal persisten; seluruh persistensi draft dan pesanan dikelola oleh backend Express.js.
- Dokumentasi API internal yang terpisah dari API utama Express.js tersedia di [INTERNAL_API.md](./INTERNAL_API.md) serta Swagger UI (`/docs`) dan skema OpenAPI (`/openapi.json`).
- Prosedur pengukuran *cold start* Render Free untuk FastAPI dan Express.js tersedia di [Panduan & Catatan Cold Start](../docs/RENDER_COLD_START.md).
