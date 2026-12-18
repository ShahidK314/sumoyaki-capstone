# EXECUTION_ORDER.md

> **Arsip Historis:** Dokumen ini adalah **arsip baseline perencanaan v1.0** dari fase awal pengembangan (sebelum pembaruan dataset ke `docs/DATA_FINAL.xlsx`, penyederhanaan status pesanan 3 tahap, dan pemindahan deployment aktif ke Railway). Untuk status implementasi dan konfigurasi terkini, rujuk [README.md](../README.md), [docs/PRD.md](./PRD.md), dan [docs/TEST_REPORT.md](./TEST_REPORT.md).

**Proyek:** Aplikasi Pesanan Sumoyaki (Capstone Asah 2026 — A26-CS270)  
**Versi dokumen:** 1.0 (Baseline Final — selaras dengan PRD v19 dan 7 dokumen fitur terbaru)  
**Tujuan:** Menentukan urutan eksekusi 116 task berdasarkan dependensi teknis dan alur produk, tanpa mengubah fase induk, ID, status, prioritas, atau PIC resmi pada Task Board.

> **Catatan Pemetaan UUID Task Board:** Seluruh 116 task dari paket sumber (`PRD.md` v19 + 7 file `features/*.md`) tercantum tepat satu kali menggunakan referensi sumber lokal (mis. `LOG-08`, `CAT-01`) sebagai penunjuk urutan. Sebanyak **17 UUID lengkap** dan sebagian **prefix 8 karakter** dari laporan audit NgodingPakeAI telah dicantumkan pada task terkait. ID lainnya ditandai *Belum tercantum di ZIP* dan tidak ditebak hingga ekspor Task Board terbaru tersedia.

---

## 1. Prinsip Penggunaan Dokumen

1. **Fase Roadmap** mengikuti PRD Bagian 3: Fase 1 Login & Halaman Depan; Fase 2 Catat Pesanan; Fase 3 Daftar Pesanan; Fase 4 Kelola Status Pesanan; Fase 5 Lacak Pesanan Pelanggan; Fase 6 Input Cepat dari Chat; Fase 7 Dashboard & Analisis.
2. **Gelombang eksekusi** dalam dokumen ini adalah urutan teknis, bukan perubahan fase Roadmap. Task dapat dikerjakan lebih awal (*pull-forward*) atau ditunda untuk memenuhi dependensi, tetapi fitur induk dan fase Task Board tetap dipertahankan.
3. Referensi lokal `LOG-01`, `CAT-01`, `DAF-01`, `STA-01`, `TRA-01`, `AI-01`, dan `DASH-01` hanya menunjuk urutan task pada dokumen fitur sumber dan bukan ID baru pada Task Board.
4. Semua PIC yang ditulis adalah **usulan** berdasarkan pembagian peran di Project Plan A26-CS270. Pembagian spesifik dua anggota dengan peran yang sama dikonfirmasi bersama tim.
5. Kriteria selesai pada tabel di bawah adalah ringkasan eksekusi yang diturunkan dari deskripsi task dan PRD v19. *Definition of Done* lengkap tetap merujuk dokumen fitur dan *Acceptance Criteria* (`AC-01` s.d. `AC-37`) pada `PRD.md`.

---

## 2. Baseline dan Sebaran Task

| Fitur / Fase Roadmap PRD | Jumlah Task Sumber |
|---|---:|
| Fase 1 — Login & Halaman Depan | 16 |
| Fase 2 — Catat Pesanan | 19 |
| Fase 3 — Daftar Pesanan | 12 |
| Fase 4 — Kelola Status Pesanan | 15 |
| Fase 5 — Lacak Pesanan Pelanggan | 12 |
| Fase 6 — Input Cepat dari Chat | 22 |
| Fase 7 — Dashboard & Analisis | 20 |
| **Total** | **116** |

### Sebaran Berdasarkan Gelombang Eksekusi

| Gelombang Eksekusi | Fokus Teknis | Jumlah Task |
|---|---|---:|
| **Gelombang 1** | Fondasi aplikasi, database Prisma 7 + Supabase, autentikasi server-side session | 17 |
| **Gelombang 2** | Pencatatan pesanan manual, validasi Joi, kode unik, transaksi atomik | 15 |
| **Gelombang 3** | Daftar, pencarian, filter, detail, dan edit pesanan | 11 |
| **Gelombang 4** | Status pesanan, status pembayaran terpisah, pembatalan, dan riwayat audit | 12 |
| **Gelombang 5** | Customer Viewer baca-saja, verifikasi kode + WA, dan rate limiting wajib | 12 |
| **Gelombang 6** | Generative AI / Input Cepat (FastAPI + Gemini), draft review, idempotensi, & evaluasi model | 22 |
| **Gelombang 7** | Data Science (Pandas/NumPy), Dashboard Recharts, integrasi akhir, deployment, & rilis | 27 |
| **Total** |  | **116** |

*Catatan pergeseran lintas fase:* Gelombang 1 menarik 4 task fondasional lebih awal (`CAT-11` environment, `CAT-16` `GET /auth/me`, `CAT-17` Axios client, dan `DAF-07` Prisma Client 7.x). Gelombang 5 menjadwalkan `LOG-13` setelah endpoint Customer Viewer tersedia. Gelombang 7 menjadwalkan deployment (`STA-07`, `STA-08`, `LOG-15`), uji *cold start* (`TRA-08`), uji E2E penuh (`CAT-19`), dan dokumentasi akhir (`LOG-16`) setelah seluruh komponen terintegrasi.

---

## 3. Cara Membaca ID Task

- **UUID lengkap (17 task):** Tercantum dari hasil audit NgodingPakeAI (termasuk `DASH-20`: `ebaecc51-8044-47d9-ae8a-45a7040d676e`).
- **Prefix 8 karakter:** Diketahui dari laporan audit terdahulu; gunakan hanya sebagai pencocokan cepat di Task Board.
- **Belum tercantum di ZIP:** Task ada di dokumen fitur, namun UUID-nya belum diekspor dalam paket ZIP.

---

## 4. Urutan Eksekusi per Gelombang

### Gelombang 1 — Fondasi Aplikasi, Database, dan Autentikasi

Menyediakan kerangka frontend/backend, skema database Prisma 7 + Supabase, konfigurasi environment, autentikasi Admin (*server-side session* + cookie `HttpOnly`/`Secure`), serta modul Axios terpusat.

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `LOG-08` | `7f6d9f6a` (prefix) | Fase 1 — Login & Halaman Depan | Siapkan kerangka server Express dan middleware | Shahid | Tidak ada (paralel dengan `LOG-01` & `CAT-11`). | Struktur Express.js (`/api/v1`), health check, CORS, dan middleware dasar siap. |
| 2 | `LOG-01` | `820c4d61` (prefix) | Fase 1 — Login & Halaman Depan | Bangun layout utama dan routing aplikasi | Azim | Tidak ada (paralel dengan `LOG-08` & `CAT-11`). | Layout responsif React + Vite + Tailwind, routing publik/Admin, dan halaman 404/error siap. |
| 3 | `CAT-11` | `eca131cb` (prefix) | Fase 2 — Catat Pesanan | Siapkan konfigurasi environment dan pengamanan kredensial backend | Shahid | Paralel dengan `LOG-01`/`LOG-08`. | `.env.example` dan loader env siap; tidak ada secret di repo atau bundle frontend. |
| 4 | `LOG-09` | `d699ce1d-7825-4101-931e-2277a9614c48` | Fase 1 — Login & Halaman Depan | Rancang skema database & migrasi Prisma awal untuk seluruh tabel PRD | Shahid | `LOG-08` + `CAT-11`. | Skema Prisma 7 (`admin_users`, `orders`, `order_items`, `order_status_logs`, `ai_extraction_drafts`) tanpa kolom harga & tanpa `order_item_toppings`; migrasi sukses. |
| 5 | `DAF-07` | `d67084f6` (prefix) | Fase 3 — Daftar Pesanan | Konfigurasi Prisma Client 7.x dengan `@prisma/adapter-pg` dan `pg` ke Supabase | Shahid | `LOG-09` + `CAT-11`. | Prisma Client 7.x berjalan dengan `@prisma/adapter-pg` + `pg` ke PostgreSQL Supabase. |
| 6 | `LOG-10` | `505befb0` (prefix) | Fase 1 — Login & Halaman Depan | Buat validasi input dan penanganan error terpusat | Shahid | `LOG-08`. | Middleware validasi Joi dan error handler `{ error: { code, message, details } }` sesuai FS-13/FS-14. |
| 7 | `CAT-17` | `ade8843c` (prefix) | Fase 2 — Catat Pesanan | Buat modul API client Axios terpusat di frontend | Azim | `LOG-01` + `CAT-11`. | Satu instance Axios memakai `VITE_API_BASE_URL`, `withCredentials: true`, header JSON, dan interceptor error/401. |
| 8 | `LOG-11` | `cf55572d-6a50-4d21-b3bf-887038ebdc9c` | Fase 1 — Login & Halaman Depan | Implementasikan login, sesi, dan logout Admin (server-side session) | Shahid | `LOG-09` + `DAF-07` + `CAT-11` + `LOG-10`. | `POST /api/v1/auth/login` & `logout` memakai server-side session, cookie `HttpOnly` + `Secure` + `SameSite`, tanpa `localStorage`. |
| 9 | `CAT-16` | `2b033531` (prefix) | Fase 2 — Catat Pesanan | Buat endpoint cek sesi aktif Admin (`GET /auth/me`) | Shahid | `LOG-11`. | `GET /api/v1/auth/me` mengembalikan profil Admin saat sesi valid dan `401 UNAUTHENTICATED` saat tidak valid. |
| 10 | `LOG-12` | `f76bd2ca` (prefix) | Fase 1 — Login & Halaman Depan | Buat middleware penjagaan rute Admin | Shahid | `LOG-11` + `CAT-16`. | Seluruh endpoint Admin terlindungi sesi; permintaan tanpa sesi ditolak `401`. |
| 11 | `LOG-06` | `f3111433` (prefix) | Fase 1 — Login & Halaman Depan | Tambahkan penjagaan rute dan keluar akun | Azim | `LOG-01` + `CAT-17` + `CAT-16` + `LOG-11`. | Protected route mengarahkan pengguna tanpa sesi ke `/login`; tombol keluar akun menghapus sesi. |
| 12 | `LOG-02` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Buat halaman pengenalan Sumoyaki dua aksi | Azim | Paralel setelah `LOG-01`. | Landing Page menampilkan info aplikasi Sumoyaki serta tombol *Login Admin* dan *Masuk sebagai Pelanggan*. |
| 13 | `LOG-03` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Buat halaman login Admin dengan validasi | Azim | `LOG-01` + `CAT-17` + `LOG-11`. | Form login memvalidasi input, menampilkan error ramah pengguna tanpa detail teknis, dan redirect ke dashboard. |
| 14 | `LOG-05` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Bangun kerangka area Admin dan lima menu | Azim | `LOG-06`. | Sidebar/navbar Admin menampilkan 5 menu konsisten: Dashboard, Catat Pesanan, Daftar Pesanan, Input Cepat dari Chat, Analisis. |
| 15 | `LOG-04` | `d355257f` (prefix) | Fase 1 — Login & Halaman Depan | Tambahkan tautan Masuk sebagai Pelanggan dari halaman Login Admin | Azim | `LOG-03`. | Halaman Login Admin memiliki tautan langsung ke halaman pelacakan pelanggan tanpa duplikasi form. |
| 16 | `LOG-07` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Rapikan responsivitas dan pesan kesalahan UI | Azim | `LOG-02` s.d. `LOG-06`. | Tampilan desktop & mobile rapi; seluruh pesan error UI berbahasa Indonesia. |
| 17 | `LOG-14` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Susun dokumentasi API awal | Shahid | `LOG-10` + `LOG-11` + `CAT-16`. | Dokumentasi Swagger/OpenAPI utama Express.js tersedia di endpoint docs dengan skema awal. |

---

### Gelombang 2 — Pencatatan Pesanan Manual

Membangun alur input pesanan manual (multi-item, ukuran box per produk, topping tunggal `OCTOPUS | KEJU | CAMPUR`), validasi Joi, pembuatan kode unik `SMY-YYYYMMDD-XXXXXX`, dan penyimpanan transaksional melalui `orderService.createOrder`.

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `CAT-01` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Bangun halaman formulir catat pesanan | Azim | Gelombang 1 selesai (paralel dengan service backend). | Halaman formulir multi-item siap di area Admin. |
| 2 | `CAT-02` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Buat input nama dan WhatsApp pelanggan | Azim | `CAT-01`. | Input nama & nomor WhatsApp pelanggan dengan validasi format awal. |
| 3 | `CAT-03` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Buat pemilih produk dan jumlah box | Azim | `CAT-01`. | Takoyaki (5/10/15 pcs) & Okonomiyaki (1 pcs), `box_quantity > 0`, dan kalkulasi tampilan `qty_pcs`. |
| 4 | `CAT-04` | `a987a24c-d21a-4a2a-b45d-e3e5f8062a96` | Fase 2 — Catat Pesanan | Buat pemilih pilihan topping per item (Octopus/Keju/Campur) | Azim | `CAT-03`. | Pilihan tunggal `OCTOPUS`, `KEJU`, atau `CAMPUR` per baris item; tanpa Polos/Sosis dan tanpa input jumlah komponen. |
| 5 | `CAT-05` | `3b4057ae-db8b-4ff1-98e6-8f93aca990c0` | Fase 2 — Catat Pesanan | Buat input jadwal pemenuhan pesanan (tanggal) | Azim | `CAT-01`. | Date picker tanggal saja (`DD/MM/YYYY` tampilan, ISO ke API, zona `Asia/Jakarta`); peringatan jika AI mendeteksi jam. |
| 6 | `CAT-06` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Tampilkan validasi kolom dan pesan error | Azim | `CAT-02` s.d. `CAT-05`. | Error validasi frontend maupun 422 backend tampil per field. |
| 7 | `CAT-09` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Pertahankan isian form saat validasi gagal | Azim | `CAT-06`. | Isian form tidak hilang saat validasi atau request API gagal. |
| 8 | `CAT-07` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Simulasikan simpan pesanan dan kode mock | Azim | `CAT-06`. | Simulasi alur simpan & tampilkan kode pesanan sementara sebelum sambung API nyata. |
| 9 | `CAT-08` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Tampilkan ringkasan detail pesanan mock | Azim | `CAT-07`. | Ringkasan pesanan sebelum/sesudah simpan tampil jelas. |
| 10 | `CAT-10` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Rapikan tampilan responsif formulir pesanan | Azim | `CAT-08`. | Formulir multi-item nyaman dipakai di layar mobile maupun desktop. |
| 11 | `CAT-12` | `e607eeaf` (prefix) | Fase 2 — Catat Pesanan | Buat service kode pesanan unik | Shahid | `LOG-09` + `DAF-07`. | Generator kode `SMY-YYYYMMDD-XXXXXX` dengan retry saat terjadi bentrok constraint unik (`409 ORDER_CODE_CONFLICT`). |
| 12 | `CAT-13` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Buat validasi payload pesanan backend | Shahid | `LOG-10`. | Skema Joi memvalidasi normalisasi WA (`+62`), `pieces_per_box` sesuai `product_type`, `topping_option` enum, & `fulfillment_date`. |
| 13 | `CAT-14` | `cf7f47e5` (prefix) | Fase 2 — Catat Pesanan | Buat endpoint simpan pesanan transaksional | Shahid | `CAT-12` + `CAT-13` + `LOG-12`. | `POST /api/v1/orders` (API-04) memakai `orderService.createOrder`, set `source = MANUAL`, status awal `DIPROSES` & `BELUM_DIBAYAR`. |
| 14 | `CAT-15` | Belum tercantum di ZIP | Fase 2 — Catat Pesanan | Tangani rollback transaksi penyimpanan pesanan | Shahid | `CAT-14`. | Menggunakan `prisma.$transaction`; jika penyimpanan item/log gagal, seluruh transaksi dibatalkan tanpa sisa data parsial. |
| 15 | `CAT-18` | `ecdc1ceb` (prefix) | Fase 2 — Catat Pesanan | Uji integrasi penyimpanan pesanan transaksional | Shahid | `CAT-14` + `CAT-15`. | Pengujian Supertest/Vitest membuktikan atomisitas simpan dan rollback penuh saat error disimulasikan. |

---

### Gelombang 3 — Daftar, Pencarian, Detail, dan Edit Pesanan

Menyelesaikan pengelolaan daftar pesanan, pencarian berdasarkan nama/kode, filter status/tanggal/status pembayaran, detail item lengkap, dan pengeditan pesanan tanpa mengubah `order_code`.

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `DAF-01` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Buat halaman daftar pesanan data tiruan | Azim | Gelombang 1 selesai (paralel dengan API daftar). | Halaman tabel/kartu daftar pesanan dengan empty state jelas. |
| 2 | `DAF-02` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Tampilkan ringkasan pesanan dan status | Azim | `DAF-01`. | Menampilkan nama, kode pesanan, ringkasan box/produk, jadwal, status pesanan, dan status pembayaran. |
| 3 | `DAF-03` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Tambahkan pencarian nama atau kode | Azim | `DAF-01`. | Input pencarian `q` (nama pelanggan / `order_code`) dan reset pencarian. |
| 4 | `DAF-04` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Tambahkan filter status dan tanggal | Azim | `DAF-01`. | Filter status pesanan, rentang `fulfillment_date`, dan `payment_status` (Q-25). |
| 5 | `DAF-05` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Buat halaman detail pesanan data tiruan | Azim | `DAF-01`. | Menampilkan rincian pelanggan, item (`product_type`, ukuran box, `box_quantity`, `qty_pcs`, `topping_option`), dan riwayat status. |
| 6 | `DAF-06` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Buat form ubah pesanan data tiruan | Azim | `DAF-05`. | Form edit terisi data awal, mempertahankan `order_code`, dan tidak mengubah status pesanan/pembayaran. |
| 7 | `DAF-08` | `be35b0f1` (prefix) | Fase 3 — Daftar Pesanan | Buat endpoint daftar pesanan | Shahid | `LOG-09` + `DAF-07` + `LOG-12`. | `GET /api/v1/orders` (API-05) dengan paginasi dan format `{ data, meta }`. |
| 8 | `DAF-09` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Tambahkan pencarian filter endpoint pesanan | Shahid | `DAF-08`. | Validasi Joi & query filter `q`, `status`, `payment_status`, `fulfillment_date_from`, `fulfillment_date_to`. |
| 9 | `DAF-10` | `8458e450` (prefix) | Fase 3 — Daftar Pesanan | Buat endpoint detail pesanan | Shahid | `LOG-09` + `DAF-07` + `LOG-12`. | `GET /api/v1/orders/{orderId}` (API-06) mengembalikan detail pesanan beserta daftar `items`. |
| 10 | `DAF-11` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Sertakan riwayat status pada detail | Shahid | `DAF-10` + `STA-13`. | Respons detail menyertakan `status_logs` terurut kronologis. |
| 11 | `DAF-12` | Belum tercantum di ZIP | Fase 3 — Daftar Pesanan | Buat endpoint ubah pesanan | Shahid | `DAF-10` + `CAT-13`. | `PATCH /api/v1/orders/{orderId}` (API-07) memperbarui data & item secara transaksional tanpa mengubah `order_code`; menolak jika `ORDER_LOCKED`. |

---

### Gelombang 4 — Status Pesanan, Status Pembayaran, dan Riwayat

Mengelola pembaruan status pesanan dan status pembayaran secara terpisah (`BR-17`), pembatalan sebelum status `DIANTAR`, serta pencatatan riwayat perubahan status (`order_status_logs`).

> **Catatan Gate Q-06:** Alur status `DIPROSES → SIAP_DIANTAR → DIANTAR → SELESAI` dan pembatalan sebelum `DIANTAR` telah disetujui tim namun menunggu konfirmasi akhir pemilik UMKM. Simpan aturan transisi dalam konfigurasi/service terpusat agar mudah disesuaikan.

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `STA-01` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Bangun halaman detail status dengan data tiruan | Azim | Paralel dengan API status. | Area kontrol status pada halaman detail pesanan siap. |
| 2 | `STA-02` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Buat kontrol ubah status dengan simulasi error | Azim | `STA-01`. | Pemilih transisi status valid + tampilan pesan error jika transisi ditolak (`409`). |
| 3 | `STA-03` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Buat kontrol status pembayaran terpisah | Azim | `STA-01`. | Kontrol ubah `BELUM_DIBAYAR` ↔ `LUNAS` yang berdiri sendiri dari status pesanan. |
| 4 | `STA-04` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Tampilkan status di daftar pesanan | Azim | `DAF-02` + `STA-02` + `STA-03`. | Badge status pesanan dan status pembayaran tampil jelas di daftar pesanan. |
| 5 | `STA-05` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Tambahkan aksi batalkan pesanan | Azim | `STA-02`. | Tombol batalkan hanya aktif sebelum status `DIANTAR`, dengan dialog konfirmasi Admin. |
| 6 | `STA-06` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Tampilkan riwayat perubahan status pesanan | Azim | `STA-01`. | Timeline riwayat status (`previous_status` → `new_status`, waktu perubahan) tampil di detail pesanan. |
| 7 | `STA-09` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Terapkan status pembayaran awal Belum Dibayar | Shahid | `CAT-14`. | Setiap pesanan baru otomatis berstatus pembayaran `BELUM_DIBAYAR` (`BR-05`). |
| 8 | `STA-10` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Tambahkan status pesanan dan pembayaran ke API | Shahid | `LOG-09` + `LOG-10`. | Enum status pesanan & pembayaran terstandarisasi pada seluruh skema Joi dan respons API. |
| 9 | `STA-11` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Buat endpoint ubah status pesanan | Shahid | `STA-10` + `LOG-12`. | `PATCH /api/v1/orders/{orderId}/status` (API-08) memvalidasi aturan transisi (`409 INVALID_STATUS_TRANSITION`) tanpa mengubah `payment_status`. |
| 10 | `STA-12` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Buat endpoint ubah status pembayaran | Shahid | `STA-10` + `LOG-12`. | `PATCH /api/v1/orders/{orderId}/payment-status` (API-09) mengubah `BELUM_DIBAYAR`/`LUNAS` (termasuk pada pesanan `DIBATALKAN` per Q-26) tanpa mengubah `status`. |
| 11 | `STA-13` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Catat riwayat saat status pesanan berubah | Shahid | `STA-11`. | Setiap perubahan status menyimpan record baru di `order_status_logs` dalam transaksi yang sama. |
| 12 | `STA-14` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Buat endpoint riwayat status tanpa PII | Shahid | `STA-13`. | Data riwayat status yang dikembalikan API bebas dari nomor WhatsApp/PII pelanggan. |

---

### Gelombang 5 — Customer Viewer dan Verifikasi Pelacakan

Menyediakan akses pelacakan baca-saja untuk pelanggan menggunakan kode pesanan dan nomor WhatsApp tanpa registrasi, lengkap dengan *rate limiting* wajib MVP (`NFR-23`) dan penyiapan kredensial baca-saja Supabase untuk Data Science (`TRA-07`).

> **Catatan Gate Q-30:** *Rate limiting* wajib aktif di level endpoint (`API-10`), namun nilai awal (5 gagal/kode pesanan dan 20 gagal/IP dalam 15 menit) dibaca dari environment variable karena berstatus usulan yang perlu diuji.

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `TRA-01` | `e878002b` (prefix) | Fase 5 — Lacak Pesanan Pelanggan | Bangun halaman pelacakan dengan form verifikasi tiruan | Azim | Gelombang 1 selesai (paralel dengan API verifikasi). | Halaman publik `/lacak` dengan input `order_code` dan `customer_whatsapp`. |
| 2 | `TRA-02` | Belum tercantum di ZIP | Fase 5 — Lacak Pesanan Pelanggan | Tambahkan pintu masuk pelacakan dari halaman pelanggan | Azim | `LOG-02` + `LOG-04` + `TRA-01`. | Tombol *Masuk sebagai Pelanggan* di Landing Page & tautan di Login Admin terhubung ke halaman pelacakan. |
| 3 | `TRA-03` | Belum tercantum di ZIP | Fase 5 — Lacak Pesanan Pelanggan | Tampilkan detail pesanan terverifikasi dari data tiruan | Azim | `TRA-01`. | Menampilkan produk, ukuran box, jumlah box, `qty_pcs`, `topping_option`, dan jadwal secara baca-saja tanpa tombol edit. |
| 4 | `TRA-04` | Belum tercantum di ZIP | Fase 5 — Lacak Pesanan Pelanggan | Tampilkan status pesanan dan status pembayaran | Azim | `TRA-03`. | Badge status pesanan terkini dan status pembayaran tampil jelas pada halaman hasil pelacakan. |
| 5 | `TRA-05` | Belum tercantum di ZIP | Fase 5 — Lacak Pesanan Pelanggan | Tangani verifikasi gagal dengan pesan umum | Azim | `TRA-01`. | Menampilkan pesan error generik dan tidak menampilkan sisa data lama saat verifikasi gagal atau kena limit `429`. |
| 6 | `TRA-06` | Belum tercantum di ZIP | Fase 5 — Lacak Pesanan Pelanggan | Poles tampilan responsif dan teks Bahasa Indonesia | Azim | `TRA-02` s.d. `TRA-05`. | Tampilan mobile-first optimal untuk pelanggan yang membuka tautan dari WhatsApp. |
| 7 | `TRA-07` | `0392f048-c2fc-41c4-b379-0033a3d7cf15` | Fase 5 — Lacak Pesanan Pelanggan | Siapkan proyek Supabase dan kredensial baca-saja untuk Data Science | Shahid (review DS) | `LOG-09` + koneksi Supabase. | Role/koneksi PostgreSQL *read-only* untuk tim Data Science terbukti menolak `INSERT`/`UPDATE`/`DELETE`; prosedur backup manual terdokumentasi. |
| 8 | `TRA-11` | `09eb5d9f` (prefix) | Fase 5 — Lacak Pesanan Pelanggan | Validasi input kode dan format nomor WhatsApp | Shahid | `LOG-10` (paralel dengan `TRA-09`). | Validasi Joi format `order_code` (`SMY-YYYYMMDD-XXXXXX` & kompatibel kode historis `SMY-XXX`) serta normalisasi nomor WA ke `+62`. |
| 9 | `TRA-09` | `64ffd348` (prefix) | Fase 5 — Lacak Pesanan Pelanggan | Buat endpoint verifikasi kode dan nomor WhatsApp | Shahid | `LOG-09` + `DAF-07` + `TRA-11`. | `POST /api/v1/public/order-tracking` (API-10) mencocokkan kode + nomor WA; semua kegagalan mengembalikan `401 TRACKING_VERIFICATION_FAILED` identik. |
| 10 | `TRA-10` | `7b94653b` (prefix) | Fase 5 — Lacak Pesanan Pelanggan | Buat layanan ambil detail pesanan baca-saja | Shahid | `TRA-09`. | Mengembalikan detail terbatas (`customer_name` disamarkan, items, jadwal, status, `payment_status`) hanya saat verifikasi lolos. |
| 11 | `TRA-12` | `e49db0ba-f645-484e-b908-2f4af099460e` | Fase 5 — Lacak Pesanan Pelanggan | Batasi percobaan verifikasi pelanggan (rate limiting wajib MVP) | Shahid | `TRA-09` + `TRA-11`. | Rate limiter per kode pesanan dan per IP membaca ambang dari env (usulan Q-30: 5/kode & 20/IP per 15 menit) dan mengembalikan `429 TOO_MANY_ATTEMPTS`. |
| 12 | `LOG-13` | `25e05e63` (prefix) | Fase 1 — Login & Halaman Depan | Terapkan pembatasan akses lintas peran dan uji endpoint publik | Shahid | `LOG-12` + `TRA-09` + `TRA-10` + `TRA-12`. | Pengujian Supertest membuktikan endpoint Admin menolak akses tanpa sesi (`401`) dan endpoint publik tidak menerima operasi tulis. |

---

### Gelombang 6 — Generative AI — Input Cepat dari Chat

Membangun layanan ekstraksi Python + FastAPI dengan Google Gemini Developer API, integrasi backend Express (`API-11` s.d. `API-15`), alur koreksi & konfirmasi idempoten, serta eksperimen evaluasi dua model pada dataset *held-out*.

> **Catatan Gate Q-08, Q-12/Q-22, Q-28, Q-29, Q-33:** Gunakan variabel environment untuk kandidat model Gemini (`gemini-3.8-flash` / `gemini-3.5-flash-lite`), nilai timeout usulan (90s/75s/60s/45s), retensi teks mentah usulan (30 hari), *shared secret* antarlayanan, dan rasio split usulan (70:15:15).

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `AI-01` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat halaman Input Cepat data tiruan | Azim | Gelombang 1 selesai (paralel dengan layanan AI). | Halaman paste percakapan WhatsApp di area Admin. |
| 2 | `AI-02` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Validasi teks tempelan kosong atau tidak valid | Azim | `AI-01`. | Menolak input kosong/spasi saja sebelum mengirim request ke backend. |
| 3 | `AI-03` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Pertahankan teks tempelan antar langkah | Azim | `AI-01`. | Teks asli WhatsApp tetap tampil berdampingan saat review draft maupun saat kembali ke form manual. |
| 4 | `AI-04` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Tampilkan draft hasil uraian terstruktur | Azim | `AI-01`. | Menampilkan hasil ekstraksi pelanggan, item (`product_type`, `pieces_per_box`, `box_quantity`, `topping_option`), dan `fulfillment_date`. |
| 5 | `AI-05` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Tampilkan status proses dan pesan gagal | Azim | `AI-01`. | Indikator loading selama pemrosesan AI serta pesan jelas untuk error `429`/`502`/`503`/`504`. |
| 6 | `AI-06` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat formulir koreksi draft yang dapat diedit | Azim | `AI-04`. | Admin dapat menambah/mengubah item, ukuran box, `topping_option`, nama, nomor WA, dan tanggal pada draft. |
| 7 | `AI-07` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Tandai field ragu dengan daftar periksa | Azim | `AI-04` + `AI-06`. | Highlight visual dan checklist untuk setiap item di `uncertain_fields` serta `warnings` (termasuk penyebutan jam). |
| 8 | `AI-08` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat aksi konfirmasi simpan dengan validasi wajib | Azim | `AI-06` + `AI-07`. | Tombol konfirmasi memvalidasi kelengkapan field wajib sebelum memanggil `API-14`. |
| 9 | `AI-09` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Cegah konfirmasi berulang pada draft sama | Azim | `AI-08`. | Menonaktifkan tombol submit saat proses konfirmasi berlangsung dan menangani status `409 DRAFT_ALREADY_CONFIRMED`. |
| 10 | `AI-10` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat tampilan fallback manual tanpa kehilangan teks | Azim | `AI-03` + `AI-05` + `CAT-01`. | Tombol beralih ke formulir manual dengan teks WhatsApp tetap tersalin sebagai referensi Admin. |
| 11 | `AI-11` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Terapkan retensi teks WhatsApp dan redaksi data pribadi pada log | Shahid | `LOG-09`. | Logger memfilter PII (`customer_name`, `customer_whatsapp`, `raw_text`); mekanisme pembersihan `raw_text_retention_until` configurable (usulan Q-22). |
| 12 | `AI-19` | `75d5e680-8520-4c3a-b0dd-a8df796757b3` | Fase 6 — Input Cepat dari Chat | Pisahkan dataset menjadi development, validation, dan held-out test | Rizya / Anggie | Izin & penyamaran dataset `DATA_REVISI_2.0`. | Split berbasis `kode_pesanan` (354 kode unik, sehingga 17 pesanan 2-baris tidak bocor antar-split); rasio 70:15:15 dicatat sebagai usulan Q-33. |
| 13 | `AI-22` | `ca438b8a-4efd-4a71-be96-289a031f6c9c` | Fase 6 — Input Cepat dari Chat | Integrasikan FastAPI dengan Google Gemini Developer API | Rizya / Anggie | `CAT-11`. | Adapter/client Gemini membaca API key & nama model (`gemini-3.8-flash` / `gemini-3.5-flash-lite`) dari env dan memetakan error `429`/`502`/`503`/`504`. |
| 14 | `AI-12` | `f37a4171-e318-4544-bb3f-1d263566ff8e` | Fase 6 — Input Cepat dari Chat | Bangun layanan ekstraksi FastAPI ke Google Gemini Developer API | Rizya / Anggie | `AI-22`. | `POST /internal/v1/extractions` (`GEN-01`) dengan prompt template + few-shot menghasilkan JSON tervalidasi + `uncertain_fields` tanpa mengarang nilai. |
| 15 | `AI-13` | `e9acbc52-dcdc-4b9d-a255-516d0e3d8478` | Fase 6 — Input Cepat dari Chat | Buat endpoint ekstraksi teks chat dengan timeout terkonfigurasi | Shahid | `AI-12` + `LOG-10` + `LOG-12`. | `POST /api/v1/ai/extractions` (API-11) memanggil `GEN-01` dengan timeout dari env (usulan Q-28), memvalidasi skema, dan menyimpan draft `PENDING`. |
| 16 | `AI-14` | `ad64d4ca` (prefix) | Fase 6 — Input Cepat dari Chat | Validasi hasil ekstraksi dan tandai field ragu | Rizya / Anggie + Shahid | `AI-12` + `AI-13`. | Output di luar skema (mis. `topping_option` tidak valid atau ada komponen topping) ditolak sebagai `502 AI_UPSTREAM_ERROR` dan memicu fallback manual. |
| 17 | `AI-15` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat endpoint simpan koreksi draft | Shahid | `AI-13`. | `GET /api/v1/ai/extractions/{draftId}` (API-12) & `PATCH /api/v1/ai/extractions/{draftId}` (API-13) menyimpan koreksi Admin pada draft `PENDING`. |
| 18 | `AI-16` | `449e1185` (prefix) | Fase 6 — Input Cepat dari Chat | Buat endpoint konfirmasi draft jadi pesanan idempoten | Shahid | `AI-15` + `CAT-14`. | `POST /api/v1/ai/extractions/{draftId}/confirm` (API-14) & `discard` (API-15); update kondisional `PENDING → CONFIRMED` + `confirmed_order_id` unik + `orderService.createOrder` (`source = AI`). |
| 19 | `AI-17` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat endpoint status ketersediaan layanan AI | Rizya / Anggie | `AI-12`. | `GET /internal/v1/health` (`GEN-02`) dan `GET /internal/v1/models` (`GEN-03`) melaporkan kesiapan layanan dan konfigurasi model. |
| 20 | `AI-18` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Sediakan dokumentasi API internal terpisah | Rizya / Anggie | `AI-12` + `AI-17`. | Swagger/OpenAPI FastAPI (`/docs`) mendokumentasikan `GEN-01`..`GEN-03` secara terpisah dari dokumentasi API utama Express.js. |
| 21 | `AI-20` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Buat skrip evaluasi perbandingan dua model AI | Rizya / Anggie | `AI-19` + `AI-12`. | Evaluasi reproducible pada dataset *held-out* yang sama dengan metrik Q-18 (exact match, precision/recall/F1, JSON validity, hallucination rate). |
| 22 | `AI-21` | Belum tercantum di ZIP | Fase 6 — Input Cepat dari Chat | Susun laporan evaluasi dan keputusan model | Rizya / Anggie | `AI-20`. | Tabel perbandingan model, analisis kesalahan ekstraksi, dan alasan penetapan model final terdokumentasi di README/laporan. |

---

### Gelombang 7 — Data Science, Dashboard, Integrasi Akhir, dan Rilis

Menyelesaikan pipeline Data Science (Pandas/NumPy), penyajian API analitik (`API-16` s.d. `API-19`), visualisasi interaktif Recharts di Dashboard Admin, pengujian E2E menyeluruh, deployment (Netlify & Render), serta dokumentasi akhir.

| Urutan | Ref | ID Task Board Tersedia | Fitur Induk (Roadmap) | Task | PIC Usulan | Dependensi & Paralel | Kriteria Selesai Ringkas |
|---:|---|---|---|---|---|---|---|
| 1 | `DASH-01` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Bangun halaman Dashboard Admin dengan data tiruan | Azim | Gelombang 1 selesai (paralel dengan pipeline & API analitik). | Layout halaman Dashboard Admin responsif dengan skeleton loading. |
| 2 | `DASH-02` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Buat komponen ringkasan pesanan per status | Azim | `DASH-01`. | Kartu indikator jumlah pesanan per status (`DIPROSES` s.d. `DIBATALKAN`) dan total permintaan. |
| 3 | `DASH-03` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Buat komponen ringkasan status pembayaran | Azim | `DASH-01`. | Kartu indikator terpisah untuk `BELUM_DIBAYAR` dan `LUNAS` (mencakup pesanan Dibatalkan per Q-36). |
| 4 | `DASH-04` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Buat tabel rekap produk dan topping | Azim | `DASH-01`. | Tabel/grafik rekap produk (`order_count`, `box_quantity`) dan topping (`topping_frequency`, `topping_box_count`). |
| 5 | `DASH-05` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Buat grafik tren permintaan per periode | Azim | `DASH-01`. | Grafik Recharts tren bulanan (`period`, `order_count`) sesuai Q-13. |
| 6 | `DASH-06` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Buat daftar analisis kombinasi topping | Azim | `DASH-01`. | Tabel/daftar kombinasi `topping_option` yang muncul bersamaan per kode transaksi (`occurrences`). |
| 7 | `DASH-07` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Bangun panel filter periode produk topping | Azim | `DASH-01`. | Filter `date_from`, `date_to`, `product_type`, dan `topping_option` yang dapat dikombinasikan. |
| 8 | `DASH-08` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Terapkan filter aktif ke seluruh komponen dashboard | Azim | `DASH-02` s.d. `DASH-07`. | Setiap perubahan filter memperbarui indikator, tabel, dan grafik Recharts secara sinkron. |
| 9 | `DASH-09` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Tambahkan empty state dan pesan gagal analisis | Azim | `DASH-08`. | Menampilkan tampilan kosong informatif saat `meta.empty = true` dan alert ramah saat `502 ANALYTICS_UNAVAILABLE`. |
| 10 | `DASH-20` | `ebaecc51-8044-47d9-ae8a-45a7040d676e` | Fase 7 — Dashboard & Analisis | Susun Data Dictionary dan definisi metrik analitik | Durratul / Ananda | Definisi field & metrik PRD v19. | Data Dictionary rujukan tunggal (`topping_box_count`, `topping_frequency`, `qty_pcs`, aturan Campur utuh, & pengecualian Dibatalkan). |
| 11 | `STA-15` | `081981be-7454-421a-bed9-b1c9a7e04dfb` | Fase 4 — Kelola Status Pesanan | Terapkan pengecualian pesanan Dibatalkan pada metrik permintaan | Durratul / Ananda | `DASH-20`. | Query/agregasi metrik permintaan memfilter `status != 'DIBATALKAN'`, sedangkan `by_payment_status` menghitung seluruh pesanan. |
| 12 | `DASH-11` | `e7d816cc-3c83-45ff-b15a-e85127c89335` | Fase 7 — Dashboard & Analisis | Bangun pipeline pembersihan dan pemetaan kategori topping | Durratul (review Ananda) | `TRA-07` + `DASH-20`. | Pipeline Python (Pandas/NumPy) menyeragamkan produk & `topping_option` (`OCTOPUS`, `KEJU`, `CAMPUR`) dari sumber baca-saja tanpa memecah Campur. |
| 13 | `DASH-12` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Sediakan endpoint ringkasan pesanan per status | Shahid + Durratul/Ananda | `STA-11` + `STA-15`. | Bagian `total_orders` & `by_status` pada `GET /api/v1/dashboard/summary` (API-16) + `meta.metric_definitions`. |
| 14 | `DASH-13` | `ad588081-ecc0-4570-aa18-47022ba04403` | Fase 7 — Dashboard & Analisis | Sediakan endpoint ringkasan status pembayaran | Shahid + Durratul/Ananda | `STA-12` + `STA-15`. | Bagian `by_payment_status` pada `API-16` menghitung seluruh pesanan termasuk `DIBATALKAN` (Q-36). |
| 15 | `DASH-14` | `560b3bb9-e9ca-4ab0-b26f-899631724043` | Fase 7 — Dashboard & Analisis | Sediakan endpoint rekap produk dan topping | Shahid + Durratul/Ananda | `DASH-11` + `STA-15`. | `GET /api/v1/analytics/products` (API-18) & bagian `toppings` pada `GET /api/v1/analytics/toppings` (API-17) memakai `topping_frequency` & `topping_box_count`. |
| 16 | `DASH-15` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Sediakan endpoint tren permintaan per periode | Shahid + Durratul/Ananda | `DASH-11` + `STA-15`. | `GET /api/v1/analytics/trends` (API-19) mengembalikan tren bulanan (`granularity: "month"`) dengan filter rentang tanggal. |
| 17 | `DASH-16` | `89b005eb-5609-4987-8f71-3c252e79b353` | Fase 7 — Dashboard & Analisis | Sediakan endpoint analisis kombinasi topping | Shahid + Durratul/Ananda | `DASH-11` + `STA-15`. | Bagian `combinations` pada `API-17` menghitung himpunan `topping_option` utuh pada grain `order_code` (bukan per baris item). |
| 18 | `DASH-17` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Terapkan filter analisis pada semua endpoint | Shahid + Durratul/Ananda | `DASH-12` s.d. `DASH-16`. | Seluruh `API-16`..`API-19` mendukung kombinasi filter `date_from`, `date_to`, `product_type`, `topping_option` dan menggemakannya di `meta.filters`. |
| 19 | `DASH-18` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Validasi hasil hitungan dengan uji silang | Ananda (review Durratul) | `DASH-17`. | Uji silang angka agregat dengan data historis `DATA_REVISI_2.0` (Campur 173, Keju 132, Octopus 66; Selesai 348, Dibatalkan 23). |
| 20 | `DASH-19` | Belum tercantum di ZIP | Fase 7 — Dashboard & Analisis | Tangani kegagalan sumber analisis secara informatif | Shahid + Durratul/Ananda | `DASH-17`. | Backend mengembalikan `502 ANALYTICS_UNAVAILABLE` bila sumber analisis gagal tanpa mengganggu CRUD pesanan. |
| 21 | `DASH-10` | `7b720a15-3bdf-4c80-aa1e-42558b112e43` | Fase 7 — Dashboard & Analisis | Sambungkan dashboard ke kontrak API analitik (API-16..API-19) | Azim (bersama Shahid) | `DASH-09` + `DASH-17` + `DASH-19`. | Seluruh kartu indikator, tabel, dan grafik Recharts terhubung ke `API-16`..`API-19` tanpa data statis. |
| 22 | `STA-07` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Siapkan deployment backend Express.js ke Render | Shahid | `DASH-17` + `AI-16` + `TRA-12`. | Express.js berjalan di Render dengan env produksi, health check, dan tanpa penyimpanan file lokal persisten. |
| 23 | `STA-08` | Belum tercantum di ZIP | Fase 4 — Kelola Status Pesanan | Siapkan deployment Internal AI Service FastAPI ke Render | Rizya / Anggie | `AI-12` + `AI-17` + `AI-18`. | FastAPI berjalan terpisah di Render, hanya diakses Express.js via HTTPS + shared secret (`Q-29`). |
| 24 | `LOG-15` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Siapkan deployment frontend ke Netlify | Azim | `DASH-10` + `STA-07`. | Build React + Vite terpublikasi di Netlify dengan SPA redirect (`_redirects`) dan env `VITE_API_BASE_URL`. |
| 25 | `TRA-08` | Belum tercantum di ZIP | Fase 5 — Lacak Pesanan Pelanggan | Uji cold start Render dan dokumentasikan waktu tunggu | Shahid | `STA-07` + `STA-08`. | Waktu *cold start* Express & FastAPI setelah 15 menit idle diukur dan didokumentasikan tanpa mengubah timeout tanpa persetujuan. |
| 26 | `CAT-19` | `0694edeb` (prefix) | Fase 2 — Catat Pesanan | Uji end-to-end pesanan manual dan hasil konfirmasi AI | Azim + Shahid | Seluruh fitur terintegrasi (`LOG-15`). | Pengujian Playwright E2E lulus untuk alur manual, konfirmasi draft AI idempoten, verifikasi pelanggan, dan filter dashboard. |
| 27 | `LOG-16` | Belum tercantum di ZIP | Fase 1 — Login & Halaman Depan | Susun README dan panduan menjalankan aplikasi | Shahid (kontribusi semua divisi) | `CAT-19` + `TRA-08`. | README lengkap berisi cara setup, env, migrasi Prisma, tautan 2 Swagger docs, panduan Admin/Pelanggan, dan prosedur backup manual Supabase. |

---

## 5. Ringkasan Gate Keputusan (`TBD` / `Usulan`) yang Memengaruhi Kode

| ID | Butir | Status di PRD v19 | Implementasi Teknis yang Wajib Diterapkan |
|---|---|---|---|
| **Q-06** | Transisi status & pembatalan sebelum `DIANTAR` | Diputuskan tim; tunggu konfirmasi pemilik | Simpan aturan transisi di service/config terpusat agar mudah disesuaikan. |
| **Q-08** | Model Gemini final (`gemini-3.8-flash` vs `gemini-3.5-flash-lite`) | Provider diputuskan; model tunggu evaluasi | Baca nama model dari env `GEMINI_MODEL`; tetapkan default setelah laporan `AI-21`. |
| **Q-12 / Q-22** | Retensi `raw_text` WhatsApp (usulan 30 hari) | Usulan / Pending Validasi | Baca durasi hari retensi dari env `RAW_TEXT_RETENTION_DAYS`. |
| **Q-28** | Batas waktu (Axios 90s, Express 75s, FastAPI 60s, Gemini 45s) | Usulan / Pending Validasi | Baca seluruh nilai timeout dari env; uji saat *cold start* (`TRA-08`). |
| **Q-29** | Autentikasi antarlayanan (shared secret + HTTPS) | Usulan / Pending Validasi | Baca header & secret dari env `INTERNAL_AI_SERVICE_SECRET`. |
| **Q-30** | Rate limiting pelacakan (5/kode & 20/IP per 15 menit) | Usulan / Pending Validasi | Wajib aktif di `API-10` (`NFR-23`), ambang & window dibaca dari env. |
| **Q-33** | Rasio dataset GenAI (70:15:15) | Usulan / Pending Validasi DS | Split berbasis `kode_pesanan` (354 kode unik) dengan seed tetap; validasi bersama tim DS. |