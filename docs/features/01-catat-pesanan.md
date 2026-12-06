# Catat Pesanan

Mencatat pesanan baru lengkap dengan produk, jumlah box, topping, dan jadwal pemenuhan dalam satu formulir.

## Spesifikasi

### Tujuan
Menyediakan satu formulir terpadu agar Admin dapat mencatat pesanan baru secara lengkap dan konsisten, mulai dari data pelanggan, produk, ukuran isi per box, jumlah box, pilihan topping, jadwal pemenuhan, sampai kode pesanan otomatis.
### Selesai bila
- Admin dapat mengisi dan menyimpan pesanan baru dengan data pelanggan, produk, ukuran isi per box, jumlah box, satu pilihan topping, dan jadwal pemenuhan.
- Ukuran box mengikuti produk: Takoyaki 5, 10, atau 15 pcs; Okonomiyaki 1 pcs berdasarkan data historis. Ukuran 5/10/15 pcs hanya berlaku untuk Takoyaki.
- Total pcs dihitung sistem dari jumlah box dikali isi per box dan bukan input terpisah.
- Pesanan valid tersimpan utuh dan muncul di daftar pesanan dengan kode pesanan unik berformat `SMY-YYYYMMDD-XXXXXX`.
- Data yang tidak valid ditolak dengan pesan jelas pada kolom bermasalah tanpa menghilangkan isian lain.
- Detail pesanan yang tersimpan menampilkan produk, ukuran box, jumlah box, total pcs, pilihan topping per baris (Octopus, Keju, atau Campur), dan jadwal sesuai input; tidak ada pilihan Polos atau Sosis dan tidak ada rincian jumlah komponen topping.

## Sub-fitur: Data Pelanggan

Mengisi nama pelanggan dan nomor WhatsApp sebagai identitas pesanan.

### Tujuan
Memastikan identitas pelanggan tercatat dengan benar sebagai dasar komunikasi pesanan dan verifikasi pelacakan.
### Selesai bila
- Admin dapat mengisi nama pelanggan dan nomor WhatsApp pada formulir pesanan.
- Kolom nama dan nomor WhatsApp ditandai jelas bila kosong atau tidak valid.
- Data pelanggan yang tersimpan tampil pada detail pesanan dan dapat dipakai untuk verifikasi pelacakan pelanggan.

## Sub-fitur: Produk & Jumlah Box

Memilih Takoyaki atau Okonomiyaki, ukuran isi per box, beserta jumlah box yang dipesan.

### Tujuan
Memungkinkan Admin mencatat jenis produk yang dipesan beserta jumlah box secara jelas.
### Selesai bila
- Admin dapat memilih produk Takoyaki atau Okonomiyaki dan mengisi jumlah box.
- Jumlah box hanya menerima angka lebih dari nol dan ditolak bila tidak sesuai.
- Produk dan jumlah box tampil pada ringkasan daftar serta detail pesanan.

## Sub-fitur: Kombinasi Topping

Mencatat satu pilihan topping per baris item: Octopus, Keju, atau Campur.

### Tujuan
Mencatat satu pilihan topping untuk setiap baris item pesanan sebagai kategori tunggal: Octopus, Keju, atau Campur.
### Selesai bila
- Admin dapat memilih satu dari tiga pilihan topping untuk tiap baris item: Octopus, Keju, atau Campur; tidak tersedia pilihan Polos maupun Sosis.
- Campur dicatat sebagai satu pilihan tanpa merinci jumlah komponennya, sehingga tidak ada input jumlah Octopus atau Keju.
- Satu pesanan dapat memuat beberapa baris item dengan pilihan topping berbeda; setiap baris disimpan pada kolom `topping_option` (`OCTOPUS`, `KEJU`, atau `CAMPUR`).
- Pilihan topping tiap baris tampil jelas pada detail pesanan.

## Sub-fitur: Jadwal Pemenuhan

Menentukan tanggal pesanan harus disiapkan atau diantar.

### Tujuan
Menentukan tanggal pesanan harus disiapkan atau diantar agar jadwal pemenuhan tercatat dan mudah dipantau.
### Selesai bila
- Admin dapat memilih tanggal pemenuhan atau pengantaran pada formulir pesanan.
- Tanggal wajib diisi dan ditolak dengan pesan jelas bila kosong atau tidak valid.
- Jadwal pemenuhan tampil pada detail pesanan dan halaman pelacakan pelanggan setelah verifikasi berhasil.

## Sub-fitur: Kode Pesanan Otomatis

Sistem memberi kode pesanan unik setelah pesanan berhasil disimpan.

### Tujuan
Memberi kode unik pada setiap pesanan agar Admin dan pelanggan dapat merujuk pesanan yang sama tanpa kebingungan.
### Selesai bila
- Setelah pesanan berhasil disimpan, sistem menampilkan kode pesanan unik.
- Kode pesanan tetap sama saat data pesanan diedit dan tidak membuat kode baru.
- Kode pesanan dapat digunakan Admin untuk menyampaikan informasi pesanan dan digunakan pelanggan untuk verifikasi pelacakan.

## Sub-fitur: Validasi Input & Pesan Error

Memeriksa kelengkapan dan format data yang diisi serta menampilkan pesan kesalahan pada kolom yang bermasalah.

### Tujuan
Memastikan Admin mendapat petunjuk yang jelas saat data pesanan belum lengkap atau formatnya salah, sehingga pesanan tidak tersimpan dengan data bermasalah.
### Selesai bila
- Sistem menandai kolom wajib yang kosong atau tidak valid sebelum pesanan disimpan.
- Pesan kesalahan muncul pada kolom bermasalah dengan bahasa yang mudah dipahami, termasuk untuk tanggal, jumlah box, produk, dan topping.
- Jika validasi gagal, pesanan tidak tersimpan dan isian lain pada formulir tetap tersedia.

## Sub-fitur: Penyimpanan Transaksional

Menyimpan pesanan beserta item dan detail topping sekaligus sehingga tidak ada data yang tersimpan setengah.

### Tujuan
Menjaga agar pesanan beserta item produk dan detail topping tersimpan sebagai satu kesatuan utuh, bukan data yang tersimpan setengah.
### Selesai bila
- Saat Admin menyimpan pesanan, data pesanan, item produk, dan detail topping tersimpan bersama sebagai satu kesatuan.
- Jika salah satu bagian gagal disimpan, tidak ada pesanan setengah jadi yang muncul di daftar pesanan.
- Setelah penyimpanan berhasil, seluruh detail pesanan dapat dibuka kembali dengan lengkap dan konsisten.

## Task

### 1. Bangun halaman formulir catat pesanan

### 2. Buat input nama dan WhatsApp pelanggan

### 3. Buat pemilih produk dan jumlah box

### 4. Buat pemilih pilihan topping per item (Octopus/Keju/Campur)

Membuat pemilih topping pada formulir Catat Pesanan: satu pilihan per baris item dengan nilai OCTOPUS, KEJU, atau CAMPUR. Tidak ada pilihan Polos dan Sosis. Tidak ada input jumlah komponen; CAMPUR disimpan sebagai satu nilai tanpa rincian Octopus/Keju. Pemilih muncul per baris item, sehingga satu pesanan dapat memuat beberapa baris dengan pilihan berbeda. Nilai yang dikirim ke API adalah topping_option (bukan topping_mode/topping_type). Kriteria selesai: pilihan di layar hanya tiga nilai tersebut, tidak ada field jumlah komponen, dan payload sesuai kontrak API-04/API-07/API-14. Acuan: FR-05, BR-09, NFR-05, Q-04, Q-05, Q-35.

**Prompt:**

```
Bangun komponen pemilih topping pada formulir Catat Pesanan (React + Vite + Tailwind) yang menempel pada tiap baris item. Pilihan hanya OCTOPUS, KEJU, CAMPUR dengan label Indonesia (Octopus, Keju, Campur) dan penjelasan singkat bahwa Campur adalah kombinasi acak yang dicatat sebagai satu pilihan. Jangan menyediakan opsi Polos atau Sosis, dan jangan menyediakan input jumlah per komponen (tidak ada Octopus 1 / Keju 1). Payload yang dikirim ke backend memakai field topping_option bersama box_quantity dan pieces_per_box. Tampilkan ringkasan baris item (produk, ukuran box, jumlah box, total pcs, topping_option) dan pastikan validasi frontend menolak nilai di luar tiga pilihan tersebut. Laporkan bukti bahwa hanya tiga nilai tersedia dan tidak ada field jumlah komponen.
```

### 5. Buat input jadwal pemenuhan pesanan (tanggal)

Membuat input jadwal pemenuhan yang hanya menyimpan tanggal (fulfillment_date) sesuai Q-34. Tidak ada input jam atau rentang waktu. Tampilan memakai format DD/MM/YYYY dengan zona waktu Asia/Jakarta (Q-16), sedangkan payload API memakai tanggal. Bila hasil ekstraksi AI menyebut jam atau rentang waktu, tampilkan penanda "perlu diperiksa Admin" dan jangan mengisi nilai jam secara otomatis maupun mengarang jadwal. Kriteria selesai: field tanggal wajib dan tervalidasi, tidak ada field jam, dan penanda jam dari hasil AI muncul sebagai peringatan. Acuan: FR-04, FR-18, AI-05, Q-16, Q-34.

**Prompt:**

```
Buat input jadwal pemenuhan pada formulir Catat Pesanan yang hanya menerima tanggal. Gunakan date picker dengan tampilan DD/MM/YYYY dan zona waktu Asia/Jakarta, serta kirim fulfillment_date apa adanya ke API. Jangan menambahkan field jam atau rentang waktu, dan jangan menyimpannya di database. Jika data berasal dari draft AI dan teks asli memuat penyebutan jam (mis. "besok sore", "jam 4"), tampilkan peringatan "teks menyebut waktu, periksa jadwal" tanpa mengisi nilai jam. Validasi: tanggal wajib, tidak boleh kosong, format valid. Tunjukkan bukti bahwa hanya tanggal yang tersimpan dan penanda jam muncul sebagai peringatan.
```

### 6. Tampilkan validasi kolom dan pesan error

### 7. Simulasikan simpan pesanan dan kode mock

### 8. Tampilkan ringkasan detail pesanan mock

### 9. Pertahankan isian form saat validasi gagal

### 10. Rapikan tampilan responsif formulir pesanan

### 11. Siapkan konfigurasi environment dan pengamanan kredensial backend

PIC usulan: M. Shahid Kustiawan. Menggantikan task migrasi pesanan/item/topping yang sudah dipusatkan pada task skema utama. Mencakup variabel environment backend, kredensial Supabase, API key Gemini, serta larangan menaruh secret di frontend atau repository publik (PRD Bagian 5).

**Prompt:**

```
Siapkan file contoh environment dan mekanisme pembacaan konfigurasi di backend Express.js (port, connection string Supabase, kredensial layanan AI, URL Internal AI Service). Pastikan tidak ada API key Gemini, password database, atau connection string yang ikut ke bundle frontend maupun repository publik, dan tambahkan catatan pengelolaan rahasia di README.
```

### 12. Buat service kode pesanan unik

### 13. Buat validasi payload pesanan backend

### 14. Buat endpoint simpan pesanan transaksional

### 15. Tangani rollback transaksi penyimpanan pesanan

### 16. Buat endpoint cek sesi aktif Admin (GET /auth/me)

PIC usulan: M. Shahid Kustiawan. Menggantikan task "Buat endpoint detail pesanan lengkap" yang dipusatkan di fitur Daftar Pesanan. Endpoint ini dipakai penjagaan rute frontend dan belum tercakup task login.

**Prompt:**

```
Buat endpoint GET /api/v1/auth/me yang mengembalikan identitas Admin bila sesi valid dan 401 UNAUTHENTICATED bila tidak, tanpa membocorkan detail teknis. Endpoint ini dipakai guard route frontend; mekanisme autentikasi (session cookie atau bearer token) tetap mengikuti keputusan tim pada Q-07 dan belum ditetapkan.
```

### 17. Buat modul API client Axios terpusat di frontend

PIC usulan: Azim Asshidiq Rama Dhani. Menggantikan task "Buat endpoint daftar pesanan ringkas" yang dipusatkan di fitur Daftar Pesanan. Modul ini menjadi satu pintu komunikasi frontend ke backend (base URL environment, timeout, header, penanganan error).

**Prompt:**

```
Buat modul API client terpusat berbasis Axios di frontend: base URL dari environment, timeout, header JSON, serta penanganan respons dan error yang seragam (termasuk sesi kedaluwarsa dan kegagalan layanan). Semua pemanggilan API frontend wajib memakai modul ini, dan nilai timeout final mengikuti keputusan tim pada Q-28.
```

### 18. Uji integrasi penyimpanan pesanan transaksional

PIC usulan: M. Shahid Kustiawan. Lingkup hanya pada keutuhan transaksi penyimpanan, bukan alur aplikasi menyeluruh. Mencakup: (1) konsistensi penyimpanan data pesanan beserta item dan topping; (2) transaksi berhasil tersimpan utuh; (3) rollback ketika salah satu proses penyimpanan gagal; (4) memastikan tidak ada data pesanan parsial tersimpan saat transaksi gagal. Menjadi dependensi bagi pengujian end-to-end (0694edeb).

**Prompt:**

```
Uji integrasi penyimpanan pesanan pada level database: pastikan pesanan, item, dan detail topping tersimpan konsisten dalam satu transaksi; simulasikan kegagalan pada salah satu langkah penyimpanan dan buktikan seluruh perubahan dibatalkan (rollback) sehingga tidak ada pesanan atau item parsial yang tertinggal; lalu buka kembali pesanan hasil penyimpanan berhasil dan periksa kelengkapan detailnya. Laporkan hasil aktual termasuk skenario yang gagal, tanpa menguji alur UI atau konfirmasi draft AI (itu cakupan task end-to-end).
```

### 19. Uji end-to-end pesanan manual dan hasil konfirmasi AI

PIC usulan: Azim Asshidiq Rama Dhani dan M. Shahid Kustiawan (pengujian bersama; pembagian rinci perlu konfirmasi). Fokus pada alur aplikasi menyeluruh, bukan keutuhan transaksi (sudah diuji pada ecdc1ceb). Mencakup: (1) alur pembuatan pesanan manual dari aplikasi sampai database; (2) alur draft AI, pemeriksaan/koreksi Admin, hingga konfirmasi menjadi pesanan; (3) konfirmasi draft yang sama berulang tidak membuat pesanan ganda; (4) pemeriksaan hasil akhir melalui daftar dan detail pesanan. Dependensi: ecdc1ceb (uji transaksi) selesai lebih dulu.

**Prompt:**

```
Uji alur end-to-end dari UI sampai database untuk dua jalur. Jalur manual: isi formulir, simpan, lalu pastikan pesanan muncul di daftar dan detailnya lengkap dengan kode pesanan unik serta source MANUAL. Jalur AI: tempel teks chat, tampilkan draft, koreksi field ragu, konfirmasi, lalu pastikan pesanan terbentuk dengan source AI dan kode unik. Uji juga konfirmasi draft yang sama secara berulang (termasuk permintaan berdekatan) dan buktikan hanya satu pesanan terbentuk tanpa kode tambahan. Verifikasi hasil akhir melalui daftar dan detail pesanan. Laporkan hasil aktual termasuk skenario yang gagal; jangan mengulang pengujian rollback/atomisitas transaksi karena sudah dicakup ecdc1ceb.
```
