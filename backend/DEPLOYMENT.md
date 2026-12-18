# Deployment Backend Express.js ke Railway (Backup: Render)

Backend utama Sumoyaki (`backend/`) dideploy aktif di **Railway** sebagai layanan web terpisah dari Internal AI Service (FastAPI):
- **Health Check Produksi:** `https://sumoyaki-backend-production.up.railway.app/api/v1/health`
- **Swagger UI Produksi:** `https://sumoyaki-backend-production.up.railway.app/api/v1/docs`

## Perintah Build & Start
- **Root Directory:** `backend`
- **Build Command:** `npm ci --include=dev && npm run build` (menjalankan `prisma generate` dan verifikasi konfigurasi `env` + `prisma`)
- **Start Command:** `npm start` (`node src/server.js`)
- **Health Check Path:** `/api/v1/health` (mengembalikan `200 OK` dengan `{ "data": { "status": "ok" } }`)

## Variabel Environment Wajib (Railway Variables)
- `NODE_ENV=production`
- `CORS_ORIGIN=https://sumoyaki-capstone.netlify.app` (URL frontend Netlify produksi)
- `DATABASE_URL` — Connection string PostgreSQL Supabase `ap-southeast-1` (`?sslmode=require`)
- `SESSION_SECRET` — Minimal 32 karakter acak untuk penandatanganan cookie sesi Admin (`HttpOnly`, `Secure`)
- `SESSION_COOKIE_SECURE=true`
- `INTERNAL_AI_SERVICE_URL` — URL layanan FastAPI di Railway (mis. `https://sumoyaki-ai-service-production.up.railway.app` atau private networking Railway)
- `INTERNAL_AI_SERVICE_SECRET` — Shared secret antarlayanan (Express ↔ FastAPI, min 16 karakter)
- `AI_REQUEST_TIMEOUT_MS=75000`
- `RAW_TEXT_RETENTION_DAYS=30`

## Catatan Operasional & Backup Render
- **Filesystem Ephemeral:** Penyimpanan lokal container tidak persisten dan direset saat redeploy/restart. **Dilarang** menyimpan file upload, SQLite, atau session file di disk lokal — seluruh data persisten disimpan di Supabase PostgreSQL.
- **Konfigurasi Backup (Render):** Blueprint [render.yaml](../render.yaml) tetap dipertahankan sebagai alternatif deployment apabila diperlukan migrasi/cadangan (catatan paket Free Render: kuota 750 instance hours/bulan, *sleep* ~15 menit, *cold start* ±1 menit; gunakan `npm run check:cold-start` sesuai [Panduan & Catatan Cold Start](../docs/RENDER_COLD_START.md)).
