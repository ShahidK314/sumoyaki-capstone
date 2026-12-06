# AGENTS.md — Panduan Pengembangan Aplikasi Pesanan Sumoyaki (A26-CS270)

## 1. Sumber Kebenaran (Single Source of Truth)

- Ikuti spesifikasi teknis pada `docs/PRD.md` (Baseline v19) dan `docs/features/*.md`.
- Ikuti urutan pengerjaan bertahap pada `docs/EXECUTION_ORDER.md` (Gelombang 1 sampai 7) tanpa mengubah struktur fase Roadmap atau menambah/menghapus dari 116 task.
- Gunakan `docs/DATA_REVISI_2.0.xlsx` sebagai satu-satunya rujukan dataset historis dan sintetis.

## 2. Larangan Keras (Out of Scope MVP)

- **DILARANG** membuat kolom, field API, atau perhitungan harga (`price_per_box`, `total_price`).
- **DILARANG** membuat tabel `order_item_toppings` atau rincian jumlah per komponen topping.
- **DILARANG** menambahkan pilihan topping `Polos` atau `Sosis`.
- **DILARANG** membuat registrasi/akun pelanggan, integrasi WhatsApp otomatis, chatbot, payment gateway, manajemen stok, forecasting/prediksi, RAG, atau sistem klasifikasi intent.

## 3. Aturan Domain & Data Wajib

- **Produk & Ukuran Box (`BR-10`):** `TAKOYAKI` hanya menerima `pieces_per_box` = `5`, `10`, atau `15`; `OKONOMIYAKI` hanya menerima `1`. `qty_pcs` adalah nilai turunan (`box_quantity * pieces_per_box`), bukan input terpisah.
- **Topping (`BR-09`, `Q-35`):** Satu pilihan per baris `order_items` pada kolom `topping_option` dengan enum `OCTOPUS | KEJU | CAMPUR`. `CAMPUR` dicatat sebagai satu kategori utuh.
- **Jadwal (`Q-34`):** `fulfillment_date` hanya menyimpan tanggal (`DATE`). Penyebutan jam dari teks chat ditandai pada `uncertain_fields` tanpa disimpan ke database.
- **Kode Pesanan (`BR-03`):** Pesanan baru memakai format `SMY-YYYYMMDD-XXXXXX` (unique constraint DB). Kode historis `SMY-001`..`SMY-354` tetap didukung untuk seeding/pengujian.
- **Status (`BR-04`, `BR-05`, `BR-17`, `Q-36`):**
  - `status`: `DIPROSES | SELESAI | DIBATALKAN` (status awal pesanan baru adalah `DIPROSES`; transisi yang sah hanya `DIPROSES -> SELESAI` atau `DIPROSES -> DIBATALKAN`; `SELESAI` dan `DIBATALKAN` bersifat terminal).
  - `payment_status`: `BELUM_DIBAYAR | LUNAS` (terpisah dari `status`).
  - Pesanan `DIBATALKAN` **dikecualikan** dari semua metrik permintaan (`total_orders`, rekap produk, ukuran porsi Takoyaki, kartu Okonomiyaki, topping, tren mingguan), tetapi **tetap dihitung** pada `by_payment_status`.
- **Dashboard Admin (`design/sumoyaki-ui.figcraft`, `Q-13`, `Q-23`, `DS-14..DS-16`):**
  - **Filter Dashboard:** Hanya menerima filter **Bulan** (`month`) dan **Tahun** (`year`) beserta tombol **Reset**; **dilarang** menambahkan filter dropdown `Produk` maupun `Topping` pada Dashboard.
  - **Kartu Okonomiyaki (menggantikan Kombinasi Topping):** Tampilkan kartu khusus produk **Okonomiyaki** (`1 pcs / box`) berisi total pesanan aktif, jumlah box, total pcs, porsi dari total produk, serta rincian bar topping (`Octopus`, `Keju`, `Campur`) yang sejajar dengan kartu ukuran porsi Takoyaki (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`).
  - **Grafik Tren Permintaan Mingguan (menggantikan Tren Bulanan):** Agregasi grafik tren dihitung **per minggu** (jumlah pesanan aktif per minggu dengan Recharts `AreaChart`) yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`.
  - **Token Warna Topping Octopus:** Warna aksen topping `Octopus` wajib menggunakan Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7` (berdampingan dengan `Keju` `#F4B63F` berlatar `#FFF1CC` dan `Campur` `#AE3024` berlatar `#FFE9D9`).

## 4. Arsitektur & Standar Teknologi

- `frontend/`: React + Vite + Tailwind CSS + Axios (satu modul client terpusat) + Recharts (tanpa Streamlit).
- `backend/`: Node.js + Express.js + Joi validation + Prisma ORM 7.x (`@prisma/adapter-pg` + `pg`) + PostgreSQL (Supabase).
  - Autentikasi Admin memakai **server-side session + cookie `HttpOnly` & `Secure`** (dilarang menyimpan token di `localStorage`/`sessionStorage`).
  - Pembuatan pesanan manual (`API-04`) dan konfirmasi draft AI (`API-14`) wajib memakai satu service internal yang sama (`orderService.createOrder`) dan bersifat idempoten.
- `ai-service/`: Python + FastAPI + Google Gemini Developer API (hanya diakses backend Express melalui kontrak internal `/internal/v1/*`, dilengkapi Swagger/OpenAPI terpisah dari Express).
- `data-science/`: Python + Pandas + NumPy (akses database baca-saja; pemisahan dataset 70:15:15 wajib berbasis `kode_pesanan` agar bebas data leakage).

## 5. Keamanan, Privasi & Konfigurasi [TBD]

- Jangan pernah mencatat data pribadi (`customer_name`, `customer_whatsapp`, `raw_text`) ke log aplikasi atau pesan error.
- Endpoint pelacakan publik (`POST /api/v1/public/order-tracking`) wajib mengembalikan error generik `401 TRACKING_VERIFICATION_FAILED` untuk semua kegagalan dan menerapkan rate limiting (`429`).
- Nilai yang berstatus `[TBD]` / `USULAN` (`Q-08` model Gemini, `Q-12/Q-22` retensi 30 hari, `Q-28` timeout, `Q-29` shared secret, `Q-30` threshold rate limit, `Q-33` rasio split) wajib dibaca dari environment variable, tidak di-hardcode.

## 6. Instruksi Alat & Skills Antigravity 2.0

- **Pengecualian Plugin:** JANGAN gunakan plugin **Firebase** (tidak memakai Firebase Auth, Firestore, atau Firebase Hosting). Seluruh persistensi menggunakan Supabase PostgreSQL + Prisma 7, dan autentikasi Admin menggunakan Express server-side session (`HttpOnly` + `Secure`).
- **Alur Desain UI:** Untuk eksplorasi mockup awal dari PRD gunakan **StitchMCP**, sedangkan untuk penyimpanan, pengeditan, dan sinkronisasi komponen desain lokal bersama PIC Frontend (Azim) gunakan **figcraft** (`/figcraft-cli`).
- **Kualitas Frontend:** Selalu terapkan prinsip `/design-taste-frontend`, `ui-ux-pro-max`, dan `Modern Web Guidance` saat membuat halaman React + Tailwind CSS (responsif desktop & mobile, kontras jelas, tanpa UI generik).
- **Kualitas & Keamanan Backend:** Terapkan `ponytail` / `simplify-codebase` agar service Express + Joi + Prisma 7 tetap modular dan tidak over-engineered. Jalankan `security-audit-skill` pada endpoint autentikasi (`API-01..03`), pelacakan publik (`API-10`), dan integrasi internal GenAI (`GEN-01`).
- **Navigasi, Debugging & Git:** Gunakan `/graphify` untuk memahami dependensi lintas folder (`frontend/`, `backend/`, `ai-service/`, `data-science/`), `/debugging-and-error-recovery` saat menyelesaikan error build/test, dan `/git-workflow-and-versioning` untuk menjaga riwayat commit tetap bersih per gelombang.
