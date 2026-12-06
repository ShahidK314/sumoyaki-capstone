# Aplikasi Pesanan Sumoyaki (A26-CS270)

Aplikasi web pencatatan, pengelolaan, pelacakan, dan analisis pesanan untuk UMKM **Sumoyaki** (Takoyaki & Okonomiyaki).

## Struktur Direktori

- `frontend/` — React + Vite + Tailwind CSS + Axios + Recharts
- `backend/` — Node.js + Express.js + Joi + Prisma ORM 7.x (`@prisma/adapter-pg` + `pg`) ([Panduan Supabase, Role Baca-Saja, & Backup Manual](backend/SUPABASE_SETUP.md))
- `ai-service/` — Python + FastAPI + Google Gemini Developer API ([Dokumentasi API Internal](ai-service/INTERNAL_API.md), Swagger UI `/docs`, & [Laporan Evaluasi Model](ai-service/EVALUATION_REPORT.md))
- `docs/` — PRD Baseline (`docs/PRD.md`), spesifikasi fitur (`docs/features/*.md`), dan urutan eksekusi
- `design/` — Token dan rancangan UI FigCraft (`design/sumoyaki-ui.figcraft`)

## Pengelolaan Rahasia & Konfigurasi Environment

Untuk menjaga keamanan kredensial (PRD Bagian 5, NFR-22, DP-09):

1. **Jangan pernah commit file `.env`** ke repository. File `.gitignore` mengecualikan `.env` dan `.env.*` (kecuali `*.env.example`).
2. **Pemisahan kredensial per layanan:**
   - `frontend/` hanya boleh menggunakan variabel berawalan `VITE_` (mis. `VITE_API_BASE_URL`, `VITE_API_TIMEOUT_MS`). **Dilarang keras** menaruh `DATABASE_URL`, `SESSION_SECRET`, `INTERNAL_AI_SERVICE_SECRET`, atau `GEMINI_API_KEY` di frontend.
   - `backend/` menyimpan `DATABASE_URL` (Supabase PostgreSQL), `SESSION_SECRET`, `INTERNAL_AI_SERVICE_URL`, dan `INTERNAL_AI_SERVICE_SECRET` pada environment server.
   - `ai-service/` (FastAPI) menyimpan `GEMINI_API_KEY` dan `GEMINI_MODEL` secara terpisah di sisi server.
3. **Parameter `[TBD]` / `USULAN`:** Nilai timeout (`Q-28`), shared secret (`Q-29`), retensi teks chat (`Q-12/Q-22`), dan threshold rate limiting (`Q-30`) dibaca melalui environment variable di `backend/src/config/env.js`.
   - **Hirarki Timeout AI (`Q-28` — masih berstatus `USULAN`, bukan keputusan final dan wajib diuji beban):**
     - Frontend Axios (`VITE_API_TIMEOUT_MS`): `90000` ms (90 detik)
     - Backend Express (`AI_REQUEST_TIMEOUT_MS`): `75000` ms (75 detik)
     - Internal AI Service FastAPI (`AI_SERVICE_TIMEOUT_SECONDS`): `60` detik
     - Provider Gemini Developer API (`GEMINI_PROVIDER_TIMEOUT_SECONDS`): `45` detik
4. **Privasi Log:** Jangan mencatat `customer_name`, `customer_whatsapp`, `raw_text`, password database, atau secret ke log aplikasi maupun pesan error.

## Menjalankan Pengujian Lokal

```powershell
# Frontend
npm --prefix frontend test
npm --prefix frontend run build

# Backend
npm --prefix backend test
```
