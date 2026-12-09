# Aplikasi Pesanan Sumoyaki (A26-CS270)

Aplikasi web pencatatan, pengelolaan, pelacakan, dan analisis pesanan untuk UMKM **Sumoyaki** (Takoyaki & Okonomiyaki).

## Prasyarat

- **Node.js** `>= 20.x` dan **npm** (untuk `frontend/` dan `backend/`)
- **Python** `>= 3.11` dan **pip** / virtualenv (untuk `ai-service/` dan `data-science/`)
- **PostgreSQL** via **Supabase** (untuk database utama `backend/`)
- **Google Gemini Developer API Key** (Google AI Studio, untuk `ai-service/`)
- Akun **Netlify** (frontend) dan **Render** (backend Express + Internal AI Service FastAPI) untuk deployment

## Struktur Direktori

- `frontend/` — React + Vite + Tailwind CSS + Axios + Recharts ([Panduan Deployment Netlify](frontend/DEPLOYMENT.md))
- `backend/` — Node.js + Express.js + Joi + Prisma ORM 7.x (`@prisma/adapter-pg` + `pg`) ([Panduan Deployment Render](backend/DEPLOYMENT.md) & [Panduan Supabase + Backup Manual](backend/SUPABASE_SETUP.md))
- `ai-service/` — Python + FastAPI + Google Gemini Developer API ([Dokumentasi API Internal](ai-service/INTERNAL_API.md), [Panduan Deployment Render](ai-service/DEPLOYMENT.md), & [Laporan Evaluasi Model](ai-service/EVALUATION_REPORT.md))
- `data-science/` — Python + Pandas + NumPy (akses database baca-saja & evaluasi split 70:15:15)
- `docs/` — PRD Baseline (`docs/PRD.md`), spesifikasi fitur (`docs/features/*.md`), peta arsitektur & graf dependensi (`docs/architecture/ARCHITECTURE.md`), dan catatan cold start (`docs/RENDER_COLD_START.md`)
- `design/` — Token dan rancangan UI FigCraft (`design/sumoyaki-ui.figcraft`)

## Pengelolaan Rahasia & Konfigurasi Environment

1. **Jangan pernah commit file `.env`** ke repository. File `.gitignore` mengecualikan `.env` dan `.env.*` (kecuali `*.env.example`).
2. Salin masing-masing `.env.example` menjadi `.env` di setiap layanan:
   - `frontend/.env.example` → `frontend/.env`
     - `VITE_API_BASE_URL=http://localhost:3000/api/v1` (atau URL Render di Netlify)
     - `VITE_API_TIMEOUT_MS=90000`
     - **Dilarang keras** menaruh `DATABASE_URL`, `SESSION_SECRET`, `INTERNAL_AI_SERVICE_SECRET`, atau `GEMINI_API_KEY` di frontend.
   - `backend/.env.example` → `backend/.env`
     - `DATABASE_URL` (connection string PostgreSQL Supabase dengan `?sslmode=require`)
     - `SESSION_SECRET` (minimal 32 karakter acak untuk cookie sesi Admin `HttpOnly` & `Secure`)
     - `CORS_ORIGIN` (`http://localhost:5173` saat lokal atau domain Netlify saat produksi)
     - `INTERNAL_AI_SERVICE_URL` (`http://localhost:8000` saat lokal atau URL internal Render)
     - `INTERNAL_AI_SERVICE_SECRET` (shared secret antarlayanan Express ↔ FastAPI)
     - `AI_REQUEST_TIMEOUT_MS=75000`, `RAW_TEXT_RETENTION_DAYS=30`
   - `ai-service/.env.example` → `ai-service/.env`
     - `GEMINI_API_KEY` (dari Google AI Studio)
     - `GEMINI_MODEL` (default `gemini-3.5-flash-lite`)
     - `INTERNAL_AI_SERVICE_SECRET` (harus sama dengan milik `backend/`)
     - `AI_REQUEST_TIMEOUT_SECONDS=60`
3. **Privasi Log:** Jangan mencatat `customer_name`, `customer_whatsapp`, `raw_text`, password database, atau secret ke log aplikasi maupun pesan error.

## Perintah Migrasi Prisma (Database Supabase)

Jalankan dari direktori `backend/` setelah `DATABASE_URL` terisi:

```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
```

Untuk pengembangan skema lokal:

```powershell
npx prisma migrate dev
```

## Cara Menjalankan Aplikasi Secara Lokal

Jalankan tiga terminal terpisah untuk ketiga layanan:

1. **Internal AI Service (`ai-service/`, port `8000`):**
   ```powershell
   cd ai-service
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```
2. **Backend Express.js (`backend/`, port `3000`):**
   ```powershell
   cd backend
   npm install
   npm run build
   npm start
   ```
3. **Frontend React + Vite (`frontend/`, port `5173`):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

## Tautan Dokumentasi API (Terpisah)

Sesuai `FS-17` & `AI-18`, dokumentasi API dipisahkan menjadi dua portal Swagger/OpenAPI:

1. **API Utama Express.js (`API-01..API-19`):**
   - Swagger UI: `http://localhost:3000/api/v1/docs` (atau `<BACKEND_URL>/api/v1/docs`)
   - OpenAPI JSON: `http://localhost:3000/api/v1/docs/openapi.json`
2. **API Internal Layanan GenAI FastAPI (`GEN-01..GEN-03`):**
   - Swagger UI: `http://localhost:8000/docs` (atau `<AI_SERVICE_URL>/docs`)
   - OpenAPI JSON: `http://localhost:8000/openapi.json`
   - Kontrak tertulis: [ai-service/INTERNAL_API.md](ai-service/INTERNAL_API.md)

## Langkah Uji Cepat

```powershell
# 1. Uji & build Backend
cd backend
npm test
npm run build

# 2. Uji & build Frontend
cd ..\frontend
npm test
npm run build

# 3. Uji Internal AI Service
cd ..\ai-service
pytest
```

Setelah layanan berjalan lokal, verifikasi health endpoint:
- Backend: `GET http://localhost:3000/api/v1/health` → `200 {"data":{"status":"ok"}}`
- AI Service: `GET http://localhost:8000/internal/v1/health` → `200`

## Batasan Paket Free & Prosedur Backup Manual

- **Supabase Free Plan:** Kapasitas database maks **500 MB**, **5 GB** egress/bulan, hingga **2 proyek aktif**, dan proyek dapat **terjeda (paused)** setelah tidak aktif selama **7 hari**. Karena paket Free tidak menyediakan backup otomatis terjadwal, lakukan **backup manual rutin** menggunakan `pg_dump` sebelum perubahan skema atau demo (detail lengkap di [backend/SUPABASE_SETUP.md](backend/SUPABASE_SETUP.md)).
- **Render Free Plan:** Kuota **750 instance hours/bulan**, layanan tidur setelah **~15 menit** tidak aktif dengan *cold start* **±1 menit**, serta **filesystem ephemeral** (dilarang menyimpan state/session file di disk lokal). Gunakan `npm run check:cold-start` di `backend/` sebelum demo (lihat [docs/RENDER_COLD_START.md](docs/RENDER_COLD_START.md)).
