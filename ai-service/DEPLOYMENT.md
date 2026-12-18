# Deployment Internal AI Service (FastAPI) ke Railway (Backup: Render)

Layanan ini berjalan aktif di **Railway** sebagai layanan terpisah dari backend Express.js dan **tidak boleh** dipanggil langsung oleh frontend maupun menulis ke database PostgreSQL:
- **Health Check Produksi:** `https://sumoyaki-ai-service-production.up.railway.app/internal/v1/health`
- **Swagger UI Produksi:** `https://sumoyaki-ai-service-production.up.railway.app/docs`

## Perintah Build & Start
- **Root Directory:** `ai-service`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/internal/v1/health`

## Variabel Environment Wajib (Railway Variables)
- `GEMINI_API_KEY` — API key Google Gemini Developer API (Google AI Studio)
- `GEMINI_MODEL` — Model Gemini aktif (default `gemini-3.5-flash-lite`)
- `INTERNAL_AI_SERVICE_SECRET` — Shared secret yang sama dengan `INTERNAL_AI_SERVICE_SECRET` pada layanan `sumoyaki-backend` (header `X-Internal-Secret`)
- `AI_REQUEST_TIMEOUT_SECONDS` — Batas waktu panggilan FastAPI (default `60`)
- `GEMINI_PROVIDER_TIMEOUT_SECONDS` — Batas waktu panggilan ke Gemini API (default `45`)

## Integrasi dengan Backend Express.js & Backup Render
- Backend Express.js memanggil layanan ini melalui `INTERNAL_AI_SERVICE_URL` (`https://sumoyaki-ai-service-production.up.railway.app` atau private networking Railway).
- Tidak ada konfigurasi CORS browser pada FastAPI agar tidak dapat dipanggil langsung dari frontend.
- Tidak ada driver database atau penyimpanan lokal persisten; seluruh persistensi draft dan pesanan dikelola oleh backend Express.js.
- Dokumentasi API internal yang terpisah dari API utama Express.js tersedia di [INTERNAL_API.md](./INTERNAL_API.md) serta Swagger UI (`/docs`) dan skema OpenAPI (`/openapi.json`).
- **Konfigurasi Backup (Render):** Blueprint [render.yaml](../render.yaml) dan prosedur pengukuran *cold start* Render Free tetap disimpan di [Panduan & Catatan Cold Start](../docs/RENDER_COLD_START.md) sebagai alternatif deployment.
