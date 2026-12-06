# Login & Halaman Depan

Halaman pengenalan aplikasi serta pintu masuk bagi pemilik usaha dan pelanggan.

## Spesifikasi

### Tujuan
Menjadi pintu masuk yang jelas bagi pemilik usaha dan pelanggan, sekaligus memastikan hanya Admin yang dapat mengakses area pengelolaan.
### Selesai bila
- Halaman pengenalan menampilkan penjelasan singkat aplikasi serta dua pilihan akses: Login Admin dan Masuk sebagai Pelanggan.
- Pemilik usaha dapat masuk dengan akunnya, melihat menu area Admin, lalu keluar hingga area Admin tidak dapat dibuka kembali tanpa login.
- Pelanggan dapat menuju halaman pelacakan pesanan tanpa membuat akun.
- Membuka halaman area Admin tanpa status login diarahkan ke halaman login.
- Menu area Admin tampil konsisten dan setiap kesalahan ditampilkan dengan pesan yang jelas dalam Bahasa Indonesia.

## Sub-fitur: Halaman Pengenalan

Menjelaskan kegunaan aplikasi Sumoyaki dan pilihan yang tersedia.

### Tujuan
Memberi gambaran singkat tentang Sumoyaki dan mengarahkan pengunjung ke akses yang sesuai.
### Selesai bila
- Halaman menampilkan penjelasan kegunaan aplikasi, tujuan, dan fungsi utama dalam Bahasa Indonesia yang mudah dipahami.
- Tersedia dua pilihan aksi yang jelas: Login Admin dan Masuk sebagai Pelanggan.
- Tampilan nyaman dibaca di desktop dan ponsel, tanpa membuka menu area Admin untuk pengunjung.

## Sub-fitur: Login Admin

Pemilik usaha masuk ke dashboard dengan akunnya.

### Tujuan
Memungkinkan pemilik usaha masuk ke area Admin menggunakan akunnya.
### Selesai bila
- Formulir login meminta kredensial Admin; kredensial salah atau kosong menampilkan pesan kesalahan yang jelas tanpa detail teknis.
- Login berhasil membuka area Admin, dan membuka halaman Admin tanpa login diarahkan ke halaman login.
- Halaman login menyediakan tautan menuju halaman pelacakan pelanggan.

## Sub-fitur: Masuk sebagai Pelanggan

Pelanggan diarahkan ke halaman pelacakan pesanan tanpa perlu membuat akun.

### Tujuan
Mengarahkan pelanggan ke halaman pelacakan pesanan tanpa registrasi atau akun.
### Selesai bila
- Pilihan Masuk sebagai Pelanggan membawa pelanggan langsung ke halaman pelacakan pesanan.
- Halaman pelacakan menampilkan formulir verifikasi kode pesanan dan nomor WhatsApp tanpa meminta akun.
- Pelanggan tidak melihat menu atau akses ke area Admin.

## Sub-fitur: Keluar Akun

Pemilik usaha mengakhiri sesi agar dashboard tetap aman.

### Tujuan
Mengakhiri sesi Admin agar area pengelolaan tidak dapat diakses kembali tanpa login.
### Selesai bila
- Tersedia aksi Keluar Akun yang terlihat di area Admin.
- Setelah keluar, pengguna diarahkan ke halaman login atau halaman pengenalan dan area Admin tidak dapat dibuka kembali tanpa login.
- Status masuk sebelumnya tidak lagi memberi akses ke halaman Admin.

## Sub-fitur: Fondasi Aplikasi

Kerangka dasar aplikasi sehingga halaman, perpindahan antar halaman, dan pesan kesalahan dapat berjalan.

### Tujuan
Menyediakan kerangka dasar agar halaman, perpindahan antar halaman, dan pesan kesalahan berjalan konsisten.
### Selesai bila
- Aplikasi memiliki tampilan dasar yang konsisten dan dapat dibuka dengan nyaman di desktop maupun ponsel.
- Perpindahan antar halaman berjalan lancar, dan halaman yang tidak dikenal menampilkan pesan yang jelas.
- Kesalahan umum seperti halaman tidak ditemukan atau permintaan gagal ditampilkan dengan pesan ramah pengguna dalam Bahasa Indonesia.

## Sub-fitur: Fondasi Backend

Kerangka layanan server yang memeriksa data yang masuk, menangani kesalahan, dan menyediakan dokumentasi API awal.

### Tujuan
Menyediakan kerangka layanan server yang memeriksa data masuk, menangani kesalahan, dan mendokumentasikan API awal.
### Selesai bila
- Layanan server dapat menerima permintaan dari aplikasi dan menolak data yang tidak sesuai dengan pesan kesalahan per bagian yang bermasalah.
- Kesalahan diproses secara terpusat sehingga pengguna menerima pesan yang konsisten dan tidak memuat detail teknis sensitif.
- Dokumentasi API awal tersedia dan dapat diakses, memuat daftar endpoint, metode, contoh permintaan dan respons, serta kode kesalahan.

## Sub-fitur: Navigasi Dasar Area Admin

Menu Dashboard, Catat Pesanan, Daftar Pesanan, Input Cepat dari Chat, dan Analisis yang konsisten di area Admin.

### Tujuan
Memberi Admin akses konsisten ke seluruh halaman utama area Admin.
### Selesai bila
- Menu area Admin menampilkan lima tujuan: Dashboard, Catat Pesanan, Daftar Pesanan, Input Cepat dari Chat, dan Analisis.
- Menu tampil konsisten di seluruh halaman Admin, menandai halaman yang sedang dibuka, dan nyaman digunakan di desktop maupun ponsel.
- Setiap menu membuka halaman yang sesuai tanpa meminta Admin login ulang selama sesi masih berlaku.

## Task

### 1. Bangun layout utama dan routing aplikasi

### 2. Buat halaman pengenalan Sumoyaki dua aksi

### 3. Buat halaman login Admin dengan validasi

### 4. Tambahkan tautan Masuk sebagai Pelanggan dari halaman Login Admin

PIC usulan: Azim Asshidiq Rama Dhani. Menggantikan task "Buat halaman pelacakan pesanan pelanggan" yang dipusatkan di fitur Lacak Pesanan Pelanggan. Di sini hanya pintu masuk/tautan menuju halaman pelacakan sesuai PRD 4.1 langkah 8.

**Prompt:**

```
Tambahkan tautan "Masuk sebagai Pelanggan" pada halaman Login Admin yang mengarah ke fitur Lacak Pesanan Pelanggan, sehingga pelanggan tidak perlu kembali ke Landing Page. Jangan menduplikasi form verifikasi atau logika pengambilan detail pesanan di halaman ini; seluruh halaman pelacakan, verifikasi, dan detail pesanan tetap berada di fitur Lacak Pesanan Pelanggan.
```

### 5. Bangun kerangka area Admin dan lima menu

### 6. Tambahkan penjagaan rute dan keluar akun

### 7. Rapikan responsivitas dan pesan kesalahan UI

### 8. Siapkan kerangka server Express dan middleware

### 9. Rancang skema database & migrasi Prisma awal untuk seluruh tabel PRD

Membuat skema dan migrasi awal sesuai PRD 6.1–6.7. Tabel: admin_users, orders, order_items, order_status_logs, ai_extraction_drafts. orders: order_code UNIQUE, status, payment_status, fulfillment_date DATE (tanpa jam), source (MANUAL/AI), TANPA kolom harga (Q-01). order_items: product_type, box_quantity, pieces_per_box, topping_option (OCTOPUS/KEJU/CAMPUR), notes; qty_pcs hanya nilai turunan (generated column atau dihitung saat query), bukan input terpisah. TIDAK membuat tabel order_item_toppings (Q-05). order_status_logs mencatat previous_status/new_status. ai_extraction_drafts memuat raw_text, raw_text_retention_until, extracted_data, uncertain_fields, model_info, extraction_meta, confirmed_order_id UNIQUE untuk idempotensi. Kriteria selesai: migrasi berjalan, seluruh relasi/constraint terbentuk, dan tidak ada tabel maupun kolom topping per komponen. Acuan: 6.2–6.7, BR-03, BR-09, BR-10, DP-07, Q-01, Q-05, Q-35.

**Prompt:**

```
Buat skema Prisma 7.x dan migrasi awal untuk PostgreSQL sesuai PRD bagian 6: admin_users, orders, order_items, order_status_logs, ai_extraction_drafts. Aturan wajib: (1) orders.order_code VARCHAR UNIQUE dengan format SMY-YYYYMMDD-XXXXXX; (2) orders tidak memiliki kolom price_per_box maupun total_price karena harga di luar MVP; (3) orders.fulfillment_date bertipe DATE saja; (4) order_items berisi product_type, box_quantity, pieces_per_box, topping_option VARCHAR dengan nilai OCTOPUS/KEJU/CAMPUR, notes; (5) qty_pcs adalah nilai turunan box_quantity x pieces_per_box — gunakan generated column atau komputasi saat query, jangan jadikan input yang bisa diubah terpisah; (6) JANGAN membuat tabel order_item_toppings maupun kolom jumlah per komponen topping; (7) ai_extraction_drafts memuat raw_text, raw_text_retention_until, extracted_data, uncertain_fields, model_info, extraction_meta, confirmed_order_id dengan constraint unik. Jalankan migrasi, lalu tunjukkan bukti struktur tabel (mis. hasil \d atau prisma migrate status) dan pastikan tidak ada tabel order_item_toppings.
```

### 10. Buat validasi input dan penanganan error terpusat

### 11. Implementasikan login, sesi, dan logout Admin (server-side session)

Menerapkan autentikasi Admin dengan server-side session sesuai Q-07: sesi disimpan di server (session store), cookie sesi diset HttpOnly dan Secure (SameSite), dan token autentikasi TIDAK disimpan di localStorage maupun sessionStorage. Endpoint: login (API-01), cek sesi (API-02 GET /auth/me), logout (API-03). Password diverifikasi terhadap password_hash; percobaan login dibatasi. Logout menghapus sesi di server dan mengosongkan cookie. Kriteria selesai: permintaan tanpa sesi valid ditolak 401, cookie tidak terbaca JavaScript, dan setelah logout sesi lama tidak berlaku. Acuan: FR-02, FS-09, NFR-02, Q-07.

**Prompt:**

```
Implementasikan autentikasi Admin dengan server-side session pada backend Express.js: endpoint POST /api/v1/auth/login, GET /api/v1/auth/me, POST /api/v1/auth/logout. Simpan sesi di sisi server (session store, mis. express-session dengan penyimpanan database/redis), set cookie dengan HttpOnly, Secure, SameSite, dan masa berlaku terbatas. Jangan mengirim atau menyimpan token di localStorage/sessionStorage pada frontend dan jangan memakai bearer token di body. Verifikasi password terhadap admin_users.password_hash, batasi percobaan login gagal, dan hapus sesi di server saat logout. Tambahkan pengujian: login benar, login salah, akses endpoint Admin tanpa sesi (401), dan akses setelah logout. Laporkan bukti cookie HttpOnly dan bahwa tidak ada token di penyimpanan browser.
```

### 12. Buat middleware penjagaan rute Admin

### 13. Terapkan pembatasan akses lintas peran dan uji endpoint publik

PIC usulan: M. Shahid Kustiawan. Menggantikan task "Buat endpoint verifikasi pelacakan pelanggan" yang dipusatkan di fitur Lacak Pesanan Pelanggan. Fokus pada pemisahan hak akses: endpoint Admin menolak permintaan tanpa sesi, endpoint publik hanya baca-saja.

**Prompt:**

```
Uji dan pastikan pembatasan akses sesuai peran: seluruh endpoint Admin menolak permintaan tanpa sesi valid, endpoint pelacakan pelanggan tidak menerima operasi tulis, dan tidak ada endpoint daftar pesanan untuk pelanggan. Dokumentasikan hasil pengujian, termasuk respons yang tidak membocorkan keberadaan pesanan.
```

### 14. Susun dokumentasi API awal

### 15. Siapkan deployment frontend ke Netlify

PIC usulan: Azim Asshidiq Rama Dhani. Melengkapi kebutuhan deployment frontend yang belum tercakup task lain (PRD C-04, NFR-11).

**Prompt:**

```
Siapkan deployment frontend React + Vite + Tailwind CSS ke Netlify: konfigurasi build, variabel environment berisi base URL API backend, pengalihan rute SPA ke index.html, dan pemeriksaan bahwa tidak ada kredensial di bundle. Uji akses aplikasi dari domain Netlify pada desktop dan mobile.
```

### 16. Susun README dan panduan menjalankan aplikasi

PIC usulan: M. Shahid Kustiawan dengan kontribusi semua divisi. Melengkapi DEL-10/DEL-11 yang belum punya task eksplisit.

**Prompt:**

```
Susun README dan panduan menjalankan aplikasi: prasyarat, cara mengisi environment (Supabase, Render, Gemini), perintah migrasi Prisma, cara menjalankan frontend, backend, dan Internal AI Service, tautan ke dua dokumentasi API (utama dan GenAI), serta langkah uji cepat. Cantumkan juga batasan paket Free Supabase/Render dan prosedur backup manual.
```
