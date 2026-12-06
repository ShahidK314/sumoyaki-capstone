# Deployment Backend Express.js ke Render

Backend utama Sumoyaki (`backend/`) dideploy ke Render sebagai layanan web terpisah dari Internal AI Service (FastAPI).

## Perintah Build & Start
- **Root Directory:** `backend`
- **Build Command:** `npm ci && npm run build` (menjalankan `prisma generate` dan verifikasi konfigurasi `env` + `prisma`)
- **Start Command:** `npm start` (`node src/server.js`)
- **Health Check Path:** `/api/v1/health` (mengembalikan `200 OK` dengan `{ "data": { "status": "ok" } }`)

## Variabel Environment Wajib (Render Dashboard)
- `NODE_ENV=production`
- `CORS_ORIGIN` — URL frontend Netlify (mis. `https://sumoyaki.netlify.app`)
- `DATABASE_URL` — Connection string PostgreSQL Supabase (`?sslmode=require`)
- `SESSION_SECRET` — Minimal 32 karakter acak untuk penandatanganan cookie sesi Admin (`HttpOnly`, `Secure`)
- `SESSION_COOKIE_SECURE=true`
- `INTERNAL_AI_SERVICE_URL` — URL internal/private layanan FastAPI di Render
- `INTERNAL_AI_SERVICE_SECRET` — Shared secret antarlayanan (Express ↔ FastAPI, min 16 karakter)
- `AI_REQUEST_TIMEOUT_MS=75000`
- `RAW_TEXT_RETENTION_DAYS=30`

## Batasan Paket Free Render
- **Kuota:** 750 instance hours per workspace per bulan.
- **Sleep & Cold Start:** Layanan tidur setelah ~15 menit tidak aktif; cold start membutuhkan ±1 menit. Uji cold start sebelum demo menggunakan `npm run check:cold-start` (lihat [Panduan & Catatan Cold Start](../docs/RENDER_COLD_START.md)).
- **Filesystem Ephemeral:** Penyimpanan lokal Render tidak persisten dan direset saat redeploy/restart. **Dilarang** menyimpan file upload, SQLite, atau session file di disk lokal — seluruh data persisten disimpan di Supabase PostgreSQL.
