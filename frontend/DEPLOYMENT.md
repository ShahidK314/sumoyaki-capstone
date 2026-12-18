# Panduan Deployment Frontend (Netlify)

## 1. Pengaturan Build Netlify

- **Base directory:** `frontend`
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **SPA Routing:** Disediakan melalui `frontend/netlify.toml` dan `frontend/public/_redirects` (`/* /index.html 200`) agar rute seperti `/login`, `/lacak`, dan `/admin/*` tidak mengembalikan 404 saat di-refresh.

## 2. Environment Variables (Netlify Site Settings)

Set variabel berikut pada **Site configuration -> Environment variables**:

- `VITE_API_BASE_URL`: URL penuh backend Railway aktif, yaitu `https://sumoyaki-backend-production.up.railway.app/api/v1` (untuk backup Render: `https://<service>.onrender.com/api/v1`)
- `VITE_API_TIMEOUT_MS`: `90000` (90 detik, sesuai usulan `Q-28`)

> **Keamanan Bundle:** Jangan pernah menambahkan `GEMINI_API_KEY`, `DATABASE_URL`, `SESSION_SECRET`, atau `INTERNAL_AI_SERVICE_SECRET` ke variabel `VITE_*`.

## 3. Penyelarasan Backend (Railway & Backup Render)

Pastikan backend produksi di Railway (atau backup di Render) mengatur:
- `CORS_ORIGIN=https://sumoyaki-capstone.netlify.app`
- `SESSION_COOKIE_SECURE=true` (wajib HTTPS agar cookie sesi `HttpOnly; Secure; SameSite=None` dikirim lintas origin).
