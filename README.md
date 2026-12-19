# Aplikasi Pesanan Sumoyaki (A26-CS270)

Aplikasi web responsif untuk memusatkan pencatatan, pengelolaan status, pelacakan pelanggan, ekstraksi chat WhatsApp berbasis Generative AI, dan analisis deskriptif pesanan untuk UMKM **Sumoyaki** (**Takoyaki** & **Okonomiyaki**).

---

## 1. Ringkasan Proyek

- **Masalah yang Diselesaikan:** Pesanan Sumoyaki sebelumnya tersebar di percakapan WhatsApp, Excel, dan catatan manual sehingga detail produk, ukuran box, pilihan topping (`OCTOPUS`, `KEJU`, `CAMPUR`), serta jadwal pengantaran rawan terlewat dan sulit direkap.
- **Dua Peran Pengguna:**
  - **Admin / Pemilik Usaha:** Login memakai server-side session (`HttpOnly` & `Secure` cookie) untuk mencatat pesanan manual, mengonfirmasi draf ekstraksi chat AI, mengelola status pesanan & pembayaran, dan memantau Dashboard Analisis.
  - **Pelanggan (Customer Viewer):** Tanpa akun/registrasi; mengakses pelacakan baca-saja dengan memverifikasi **kode pesanan** dan **nomor WhatsApp**.
- **Batasan Ruang Lingkup MVP:** Tidak ada fitur harga (`price_per_box`, `total_price`), tidak ada rincian komponen topping pada `CAMPUR` (dan tanpa pilihan `Polos`/`Sosis`), serta tidak ada payment gateway, chatbot, manajemen stok, forecasting, RAG, atau klasifikasi intent.

---

## 2. Arsitektur & Tech Stack

```text
[Pelanggan / Admin Browser]
          │ HTTPS + Axios (withCredentials: true)
          ▼
[Frontend: React 19 + Vite + Tailwind CSS + Recharts]  ──(Netlify)
          │ REST API /api/v1/* (API-01..API-19)
          ▼
[Backend: Node.js + Express.js + Joi + Prisma ORM 7]   ──(Railway)
   ├──▶ PostgreSQL terkelola (Supabase ap-southeast-1, via @prisma/adapter-pg + pg)
   └──▶ HTTP Internal (X-Internal-Secret, /internal/v1/*)
           ▼
        [Internal AI Service: Python + FastAPI]        ──(Railway)
           └──▶ Google Gemini Developer API (gemini-3.5-flash-lite)

[Data Science: Python + Pandas + NumPy] ──(baca-saja PostgreSQL)──▶ [DATA_FINAL.xlsx / Cleaning & Analisis]
```

| Lapisan | Teknologi Utama | Keterangan |
|---|---|---|
| **Frontend** | React 19, Vite 6, Tailwind CSS 4, Axios, Recharts | SPA responsif, satu modul client terpusat (`frontend/src/api/apiClient.js`), tanpa kredensial AI/DB. |
| **Backend Utama** | Node.js >= 20, Express.js, Joi, Prisma ORM 7.x (`@prisma/adapter-pg` + `pg`) | Satu-satunya jalur penulisan database (`orderService.createOrder`), server-side session, rate limiter. |
| **Database** | PostgreSQL (Supabase) | Managed PostgreSQL; kredensial baca-saja terpisah untuk Data Science. |
| **Internal AI Service** | Python >= 3.11, FastAPI, Google GenAI SDK (`google-genai`) | Layanan terpisah untuk kontrak internal `GEN-01..GEN-03`; tidak terhubung ke DB. |
| **Data Science** | Python, Pandas, NumPy, OpenPyXL | Pipeline pembersihan & validasi `docs/DATA_FINAL.xlsx` (`SMY-001..SMY-948`), notebook EDA [ANALISIS_SUMOYAKI.ipynb](data-science/notebook/ANALISIS_SUMOYAKI.ipynb), dan [DATA_DICTIONARY_DS.md](data-science/DATA_DICTIONARY_DS.md). |
| **Testing** | Vitest, React Testing Library, Supertest, Pytest, Playwright | Laporan pemetaan skenario `TS-01..TS-27` tersedia di [docs/TEST_REPORT.md](docs/TEST_REPORT.md). |

### Tautan Produksi Aktif & Dokumentasi API

| Layanan | Platform / Region | Tautan Aktif |
|---|---|---|
| **Frontend Web App** | Netlify | https://sumoyaki-capstone.netlify.app |
| **Backend Utama (Health)** | Railway | https://sumoyaki-backend-production.up.railway.app/api/v1/health |
| **Swagger API Utama (`API-01..19`)** | Railway | https://sumoyaki-backend-production.up.railway.app/api/v1/docs (skema: `/api/v1/docs/openapi.json`) |
| **Internal AI Service (Health)** | Railway | https://sumoyaki-ai-service-production.up.railway.app/internal/v1/health |
| **Swagger Internal AI (`GEN-01..03`)** | Railway | https://sumoyaki-ai-service-production.up.railway.app/docs (skema: `/openapi.json`) |
| **Database PostgreSQL** | Supabase (`ap-southeast-1`) | Terkelola privat; akses aplikasi via `DATABASE_URL` |
| **Model Generative AI Aktif** | Google Gemini Developer API | `gemini-3.5-flash-lite` (dikonfigurasi via `GEMINI_MODEL`) |

> **Catatan Deployment Backup:** Produksi aktif backend & AI service berjalan di **Railway**, sedangkan `render.yaml` dan [docs/RENDER_COLD_START.md](docs/RENDER_COLD_START.md) dipertahankan sebagai konfigurasi *backup*/alternatif sesuai mitigasi `R-03`/`R-18`.

---

## 3. Struktur Folder

```text
sumoyaki-capstone/
├── frontend/                  # Aplikasi React + Vite + Tailwind + Recharts (Netlify)
│   ├── src/api/               # Klien Axios terpusat & helper API
│   ├── src/pages/             # Halaman Publik (Landing, Login, Tracking) & Admin
│   ├── src/__tests__/         # Unit & component tests (Vitest + RTL)
│   ├── e2e/                   # Uji browser end-to-end (Playwright)
│   └── DEPLOYMENT.md          # Panduan deploy Netlify
├── backend/                   # REST API Express.js + Joi + Prisma ORM 7 (Railway; backup Render)
│   ├── prisma/                # schema.prisma, migrations/, seed.js, sql/
│   ├── scripts/               # export-openapi.mjs & measure-cold-start.mjs
│   ├── src/                   # config, db, docs, middleware, routes, services, utils, validators
│   ├── openapi.json           # Snapshot OpenAPI 3.0.3 API Utama (API-01..API-19)
│   ├── DEPLOYMENT.md          # Panduan deploy Railway (& backup Render)
│   └── SUPABASE_SETUP.md      # Setup Supabase & prosedur backup manual
├── ai-service/                # Internal AI Service FastAPI + Gemini (Railway terpisah; backup Render)
│   ├── app/                   # main.py, config.py, schemas.py, gemini_service.py, evaluasi & split
│   ├── data/splits/           # Split 70:15:15 bebas leakage (development, validation, held_out_test)
│   ├── openapi.json           # Snapshot OpenAPI layanan AI internal (GEN-01..GEN-03)
│   ├── README.md              # Ringkasan layanan AI & tautan laporan evaluasi
│   ├── INTERNAL_API.md        # Kontrak API internal Express <-> FastAPI
│   ├── EVALUATION_REPORT.md   # Protokol & laporan evaluasi model (Q-08, Q-18)
│   └── DEPLOYMENT.md          # Panduan deploy Railway ai-service (& backup Render)
├── data-science/              # Pipeline cleaning, EDA & validasi deskriptif Pandas/NumPy
│   ├── README.md              # Ringkasan pipeline Data Science & dataset master
│   ├── DATA_DICTIONARY_DS.md  # Kamus data DS, ringkasan temuan & alasan tanpa forecasting
│   ├── notebook/              # ANALISIS_SUMOYAKI.ipynb (55 sel EDA & validasi DATA_FINAL.xlsx)
│   ├── src/                   # cleaning_pipeline.py
│   ├── output/                # Hasil CSV (gitignored) & report JSON pembersihan
│   └── tests/                 # Pytest cleaning pipeline
├── design/                    # Desain UI FigCraft (design/sumoyaki-ui.figcraft)
├── docs/                      # Dokumentasi proyek & deliverables
│   ├── PRD.md                 # Project Requirements Document (Baseline)
│   ├── DATA_FINAL.xlsx        # Dataset tunggal 997 baris / 948 kode pesanan (SMY-001..SMY-948)
│   ├── DATA_DICTIONARY.md     # Kamus data & definisi metrik
│   ├── TEST_REPORT.md         # Laporan pengujian aktual TS-01..TS-27 (DEL-09)
│   ├── RENDER_COLD_START.md   # Catatan uji cold start (backup Render)
│   ├── architecture/          # ARCHITECTURE.md & dependency graph
│   ├── features/              # Spesifikasi detail per fase (01..07)
│   └── screenshots/           # Tangkapan layar aplikasi untuk Panduan Penggunaan
├── render.yaml                # Blueprint backup/alternatif deployment Render
└── README.md                  # Dokumentasi utama proyek (DEL-10 & DEL-11)
```

---

## 4. Variabel Environment Tiap Layanan

**Jangan pernah commit file `.env`** atau menuliskan nilai rahasia asli ke repositori. Salin masing-masing `.env.example` menjadi `.env`:

### A. `frontend/.env` (dari `frontend/.env.example`)
| Variabel | Contoh / Default | Kegunaan |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000/api/v1` | Base URL backend Express API |
| `VITE_API_TIMEOUT_MS` | `90000` | Batas timeout klien Axios (ms, usulan `Q-28`) |

> **Catatan keamanan:** Dilarang menaruh `DATABASE_URL`, `SESSION_SECRET`, `INTERNAL_AI_SERVICE_SECRET`, atau `GEMINI_API_KEY` di `frontend/`.

### B. `backend/.env` (dari `backend/.env.example`)
| Variabel | Contoh / Default | Kegunaan |
|---|---|---|
| `NODE_ENV` | `development` | Mode runtime (`development \| test \| production`) |
| `PORT` | `3000` | Port HTTP server Express.js |
| `CORS_ORIGIN` | `http://localhost:5173` | Origin frontend yang diizinkan |
| `DATABASE_URL` | `postgresql://postgres:...@db.<ref>.supabase.co:5432/postgres?sslmode=require` | Connection string PostgreSQL Supabase |
| `SESSION_SECRET` | *(min. 32 karakter acak di produksi)* | Secret penandatanganan sesi Admin |
| `SESSION_TTL_HOURS` | `12` | Masa berlaku sesi Admin (jam) |
| `SESSION_COOKIE_SECURE` | `false` (`true` di `production`) | Flag cookie `Secure` (`HttpOnly` selalu aktif) |
| `INTERNAL_AI_SERVICE_URL` | `http://localhost:8000` | URL internal layanan FastAPI |
| `INTERNAL_AI_SERVICE_SECRET` | *(min. 16 karakter acak)* | Shared secret header `X-Internal-Secret` (`Q-29`) |
| `AI_REQUEST_TIMEOUT_MS` | `75000` | Timeout pemanggilan Express ke FastAPI (`Q-28`) |
| `RAW_TEXT_RETENTION_DAYS` | `30` | Masa retensi `raw_text` draft AI dalam hari (`Q-12`/`Q-22`) |
| `TRACKING_RATE_LIMIT_MAX_PER_CODE` | `5` | Batas percobaan gagal pelacakan per kode pesanan (`Q-30`) |
| `TRACKING_RATE_LIMIT_MAX_PER_IP` | `20` | Batas percobaan gagal pelacakan per IP (`Q-30`) |
| `TRACKING_RATE_LIMIT_WINDOW_MINUTES` | `15` | Jendela waktu rate limiting pelacakan dalam menit (`Q-30`) |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | *(opsional untuk seeding)* | Kredensial akun Admin awal saat menjalankan seed |

### C. `ai-service/.env` (dari `ai-service/.env.example`)
| Variabel | Contoh / Default | Kegunaan |
|---|---|---|
| `PORT` | `8000` | Port layanan FastAPI |
| `GEMINI_API_KEY` | *(API key Google AI Studio)* | Kredensial Google Gemini Developer API (hanya sisi server) |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model Gemini aktif (`Q-08`) |
| `INTERNAL_AI_SERVICE_SECRET` | *(harus sama dengan `backend/`)* | Validasi header `X-Internal-Secret` (`Q-29`) |
| `AI_REQUEST_TIMEOUT_SECONDS` | `60` | Batas waktu proses FastAPI (`Q-28`) |
| `GEMINI_PROVIDER_TIMEOUT_SECONDS` | `45` | Timeout panggilan ke Gemini API (`Q-28`) |
| `AI_PROMPT_VERSION` | `v1.0.0-mvp` | Versi prompt template aktif untuk audit (`GEN-03`) |
| `AI_DATASET_SPLIT_RATIOS` | `70:15:15` | Proporsi split dataset GenAI (`Q-33`) |
| `AI_DATASET_SPLIT_SEED` | `42` | Seed deterministik pemisahan dataset |

### D. `data-science/.env` (dari `data-science/.env.example`)
| Variabel | Contoh / Default | Kegunaan |
|---|---|---|
| `DATA_SCIENCE_DATABASE_URL` | `postgresql://sumoyaki_ds_readonly:...@.../postgres?sslmode=require` | Koneksi PostgreSQL khusus **baca-saja** (`backend/prisma/sql/data_science_readonly.sql`) |

---

## 5. Prasyarat, Migrasi & Seeding Database, serta Menjalankan Lokal

### Prasyarat
- **Node.js** `>= 20.x` dan **npm**
- **Python** `>= 3.11` dan **pip** / virtualenv
- **PostgreSQL** terkelola via **Supabase** & **Google Gemini Developer API Key**

### Langkah Migrasi Prisma & Seeding (`docs/DATA_FINAL.xlsx`)
Jalankan dari folder `backend/` setelah `DATABASE_URL` (dan `ADMIN_*` jika ingin menyemai akun Admin) terisi di `backend/.env`:

```powershell
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

Perintah `npm run db:seed` menjalankan `node prisma/seed.js` secara idempoten (upsert) terhadap 948 transaksi / 997 baris item dari `docs/DATA_FINAL.xlsx` (`SMY-001..SMY-948`).

### Menjalankan Ketiga Layanan Secara Lokal
Buka tiga terminal terpisah:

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

---

## 6. Tautan Dokumentasi OpenAPI (Terpisah)

Sesuai `FS-17`, `AI-18`, dan `INT-10`, sistem menyediakan **dua** dokumentasi Swagger/OpenAPI yang terpisah:

1. **API Utama Express.js (`API-01..API-19`):**
   - Swagger UI Produksi (Railway): https://sumoyaki-backend-production.up.railway.app/api/v1/docs
   - OpenAPI 3.0.3 JSON Produksi: https://sumoyaki-backend-production.up.railway.app/api/v1/docs/openapi.json
   - Lokal: `http://localhost:3000/api/v1/docs` dan `http://localhost:3000/api/v1/docs/openapi.json`
   - Snapshot statis OpenAPI: [backend/openapi.json](backend/openapi.json)
2. **API Internal Layanan GenAI FastAPI (`GEN-01..GEN-03`):**
   - Swagger UI Produksi (Railway): https://sumoyaki-ai-service-production.up.railway.app/docs
   - OpenAPI JSON Produksi: https://sumoyaki-ai-service-production.up.railway.app/openapi.json
   - Lokal: `http://localhost:8000/docs`, `http://localhost:8000/redoc`, `http://localhost:8000/openapi.json`
   - Snapshot statis OpenAPI: [ai-service/openapi.json](ai-service/openapi.json)
   - Kontrak tertulis: [ai-service/INTERNAL_API.md](ai-service/INTERNAL_API.md)

---

## Panduan Penggunaan

Panduan berikut menjelaskan alur penggunaan aplikasi **Sumoyaki** bagi **Pelanggan (Customer Viewer)** dan **Admin / Pemilik Usaha** (`DEL-11`).

### A. Halaman Utama & Pelacakan Pelanggan (Customer Viewer)

1. **Buka Halaman Utama (`/`):**
   - Pelanggan dapat langsung menekan tombol **Masuk sebagai Pelanggan** atau **Lacak Pesanan** tanpa perlu membuat akun.
   - Admin dapat menekan tombol **Login Admin** untuk masuk ke area pengelolaan pesanan.

   ![Halaman Utama Aplikasi Sumoyaki (Desktop 1440x900)](docs/screenshots/01-landing-desktop.png)

2. **Lacak Status Pesanan (`/lacak`):**
   - Masukkan **Kode Pesanan** (contoh: `SMY-20261211-RA4J2J` atau `SMY-001`) dan **Nomor WhatsApp** yang terdaftar (`08...`, `+628...`, atau `628...`), lalu klik **Lacak Pesanan**.
   - Jika cocok, sistem menampilkan detail pesanan secara **baca-saja** (nama pemesan tersamarkan, jadwal pemenuhan, rincian item & topping, status pesanan, serta status pembayaran).
   - Demi keamanan (`NFR-23`), percobaan gagal yang melebihi batas dalam satu jendela waktu akan ditolak sementara (`429`) dengan pesan generik tanpa membocorkan data pesanan.

   ![Hasil Pelacakan Pesanan Pelanggan (Desktop 1440x900)](docs/screenshots/02-lacak-pesanan-hasil.png)

   Tampilan pelacakan juga responsif pada layar ponsel (`390x844`):

   ![Hasil Pelacakan Pesanan Pelanggan (Mobile 390x844)](docs/screenshots/03-lacak-pesanan-mobile.png)

### B. Panduan untuk Admin / Pemilik Usaha

1. **Masuk ke Area Admin (`/login`):**
   - Buka halaman **Login Admin** (`/login` atau `/admin/login`), masukkan email dan kata sandi Admin, lalu klik **Masuk ke Area Admin**.
   - Autentikasi menggunakan *server-side session* dengan cookie `HttpOnly` & `Secure` (tanpa menyimpan token di `localStorage`).

   ![Halaman Login Admin Sumoyaki](docs/screenshots/04-admin-login.png)

2. **Pantau Dashboard Operasional (`/admin/dashboard`):**
   - Gunakan filter **Bulan** dan **Tahun** (beserta tombol **Reset**) untuk meninjau **Rekap Permintaan** (total pesanan aktif, status `Diproses`/`Selesai`/`Dibatalkan`, serta ringkasan Produk & Topping), **Status Pembayaran** (`Lunas` vs `Belum Dibayar`, termasuk pesanan `Dibatalkan`), serta **Ringkasan Produksi & Pintasan Cepat** (total box & pcs produksi aktif, varian ukuran terlaris, topping terlaris, dan tombol pintasan ke Daftar Pesanan, Catat Pesanan, Input Cepat Chat AI, serta Analisis Lengkap).
   - Pesanan berstatus `DIBATALKAN` dikecualikan dari seluruh metrik permintaan namun tetap dihitung pada ringkasan `Status Pembayaran`.

   ![Dashboard Operasional & Status Pesanan Admin Sumoyaki](docs/screenshots/05-admin-dashboard.png)

3. **Tinjau Analisis Permintaan, Ukuran Box, Topping & Tren Mingguan (`/admin/analytics`):**
   - Amati grafik **Tren Permintaan Mingguan** berbasis Recharts secara lebar penuh lengkap dengan ringkasan metrik tren (jumlah minggu pengantaran, rata-rata pesanan/minggu, dan pekan puncak), 3 kartu rincian ukuran box Takoyaki (`Kecil` 5 pcs/box, `Sedang` 10 pcs/box, `Besar` 15 pcs/box), kartu khusus **Okonomiyaki** (`1 pcs / box`), serta kartu **Proporsi Topping & Rekomendasi Stok** (`Campur`, `Keju`, `Octopus` beserta prioritas persiapan bahan baku).

   ![Halaman Analisis Permintaan: Tren Mingguan, Ukuran Box, Okonomiyaki, dan Rekomendasi Stok](docs/screenshots/06-admin-analytics.png)

4. **Kelola Daftar, Edit, Status Pesanan & Pembayaran (`/admin/orders`, `/admin/orders/:orderCode`, & `/admin/orders/:orderCode/edit`):**
   - Cari pesanan berdasarkan nama pelanggan, kode pesanan, atau nomor WhatsApp, serta saring berdasarkan status pesanan, status pembayaran, dan rentang tanggal.
   - Ubah status pesanan (`DIPROSES → SELESAI` atau `DIPROSES → DIBATALKAN`). Pesanan berstatus `SELESAI` atau `DIBATALKAN` bersifat terminal, dan pesanan `DIBATALKAN` tidak dapat diedit detailnya (`409 ORDER_LOCKED`).
   - Status pembayaran (`BELUM_DIBAYAR` ↔ `LUNAS`) berdiri sendiri dan tetap dapat diperbarui termasuk pada pesanan `DIBATALKAN`.

   ![Daftar Pesanan Supabase di Area Admin](docs/screenshots/07-admin-orders-list.png)

   - Untuk memperbaiki identitas pelanggan, jadwal pemenuhan, atau rincian item pada pesanan aktif tanpa mengubah kode pesanan, buka halaman **Ubah Pesanan** (`/admin/orders/:orderCode/edit`):

   ![Halaman Ubah Pesanan Terisi Data Database](docs/screenshots/11-admin-order-edit.png)

   - Pada layar ponsel (`390x844`), tombol menu di bilah atas membuka **drawer sidebar admin** dengan urutan navigasi operasional yang sama (`Daftar Pesanan`, `Catat Pesanan`, `Dashboard`, `Input Cepat Chat AI`, `Analisis`) tanpa *horizontal overflow*:

   ![Drawer Sidebar Admin pada Mobile 390x844](docs/screenshots/12-admin-mobile-drawer.png)

5. **Catat Pesanan Manual (`/admin/orders/new`):**
   - Isi nama pelanggan, nomor WhatsApp (`08...` atau `+628...`), tanggal pemenuhan (`DATE`), serta minimal 1 baris item (`TAKOYAKI` isi `5`/`10`/`15` pcs atau `OKONOMIYAKI` isi `1` pcs; topping `OCTOPUS`, `KEJU`, atau `CAMPUR`).
   - Sistem otomatis menerbitkan kode unik `SMY-YYYYMMDD-XXXXXX` dengan status awal `DIPROSES`.

   ![Formulir Pencatatan Pesanan Manual](docs/screenshots/08-admin-order-form.png)

6. **Input Cepat Chat AI (`/admin/ai-extract`):**
   - Tempel percakapan WhatsApp pelanggan (atau pilih contoh chat yang tersedia) lalu klik **Ekstrak dengan AI**.
   - Sistem menampilkan draf terstruktur beserta daftar periksa *field* yang ditandai ragu (`uncertain_fields`, seperti penyebutan jam yang tidak disimpan ke database atau topping item yang belum disebut).

   ![Hasil Ekstraksi Draf Pesanan oleh AI](docs/screenshots/09-admin-ai-extract-draft.png)

   - Lengkapi atau koreksi draf melalui tombol **Lengkapi Draft** / **Koreksi Draft** jika diperlukan, lalu klik **Konfirmasi & Simpan Pesanan**. Sistem menyimpan pesanan ke database melalui jalur transaksi idempoten yang sama dengan input manual dan menampilkan notifikasi sukses beserta tautan ke detail pesanan.

   ![Notifikasi Sukses Setelah Konfirmasi Draf AI](docs/screenshots/10-admin-ai-extract-toast.png)

   - Jika layanan AI sedang gangguan/kuota habis atau input tidak valid, aplikasi menampilkan banner penanganan error yang jelas sekaligus mempertahankan teks percakapan agar Admin dapat klik **Coba Lagi** atau **Lanjut ke Formulir Manual**:

   ![Penanganan Error dan Fallback Manual pada Input Cepat Chat AI](docs/screenshots/13-admin-ai-extract-error.png)

7. **Dokumentasi Interaktif Layanan AI Internal (`/docs` pada FastAPI):**
   - Layanan `ai-service` (Python + FastAPI) menyediakan dokumentasi interaktif Swagger/OpenAPI terpisah pada `http://127.0.0.1:8000/docs` untuk kontrak internal `GEN-01..GEN-03` (`/internal/v1/health`, `/internal/v1/models`, `/internal/v1/extractions`).

   ![Dokumentasi Interaktif OpenAPI/Swagger Layanan AI Internal (FastAPI)](docs/screenshots/14-fastapi-swagger-docs.png)

8. **Keluar Akun:**
   - Klik tombol **Keluar Akun** di pojok kanan atas untuk menghapus sesi Admin pada server.

---

## 8. Verifikasi Pengujian & Catatan Operasional

```powershell
# Backend (Vitest + Prisma check)
cd backend; npm test; npm run build

# Frontend (Vitest + Vite build)
cd ..\frontend; npm test; npm run build

# Internal AI Service (Pytest)
cd ..\ai-service; .\.venv\Scripts\python.exe -m pytest

# Data Science (Pytest)
cd ..\data-science; py -3.13 -m pytest tests/test_cleaning_pipeline.py
```

- **Supabase Free Plan (`ap-southeast-1`):** Kapasitas database maks **500 MB**, **5 GB** egress/bulan, proyek dapat **terjeda (paused)** setelah **7 hari** tidak aktif, dan tanpa backup otomatis. Lakukan **backup manual** `pg_dump` secara berkala (lihat [backend/SUPABASE_SETUP.md](backend/SUPABASE_SETUP.md)).
- **Railway (Produksi Aktif) & Render Free (Backup):** Backend Express.js dan Internal AI Service FastAPI aktif berjalan di **Railway** dengan filesystem **ephemeral** (seluruh data persisten disimpan di Supabase PostgreSQL). Konfigurasi alternatif **Render Free** tetap disimpan pada `render.yaml` (catatan *sleep* ~15 menit, *cold start* ±1 menit, dan skrip `npm run check:cold-start` di [docs/RENDER_COLD_START.md](docs/RENDER_COLD_START.md)).
