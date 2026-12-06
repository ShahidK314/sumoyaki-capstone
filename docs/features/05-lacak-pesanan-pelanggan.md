# Lacak Pesanan Pelanggan

Pelanggan bisa memeriksa sendiri status pesanannya tanpa perlu bertanya lewat chat.

## Spesifikasi

### Tujuan
Pelanggan dapat memeriksa sendiri status pesanannya lewat halaman pelacakan tanpa akun, dengan verifikasi kode pesanan dan nomor WhatsApp serta tampilan baca-saja.
### Selesai bila
- Pelanggan dapat membuka halaman pelacakan dari pintu masuk pelanggan tanpa registrasi atau login.
- Form verifikasi meminta kode pesanan dan nomor WhatsApp, lalu menampilkan pesanan hanya jika keduanya cocok.
- Setelah verifikasi berhasil, pelanggan melihat produk, ukuran box, jumlah box, total pcs, pilihan topping tiap baris (Octopus, Keju, atau Campur), jadwal pemenuhan, status pesanan, dan status pembayaran secara baca-saja; tidak ada rincian jumlah komponen topping.
- Status pesanan yang tercetak hanya **Diproses**, **Selesai**, atau **Dibatalkan**, tanpa status Siap Diantar maupun Diantar.
- Jika verifikasi gagal, tidak ada detail pesanan yang tampil dan pesan yang muncul selalu umum untuk semua penyebab.
- Halaman responsif dan teks berbahasa Indonesia, tanpa tombol untuk mengubah pesanan.

## Sub-fitur: Verifikasi Kode & Nomor

Pelanggan memasukkan kode pesanan dan nomor WhatsApp untuk membuka pesanannya.

### Tujuan
Pelanggan memasukkan kode pesanan dan nomor WhatsApp untuk membuka pesanannya dengan aman.
### Selesai bila
- Form pelacakan memiliki dua isian: kode pesanan dan nomor WhatsApp, dengan label Bahasa Indonesia yang jelas.
- Menekan tombol verifikasi memproses kedua isian; bila kosong atau tidak valid, muncul pesan pada field terkait.
- Jika kode dan nomor cocok, pelanggan dapat membuka pesanannya; jika tidak cocok, berlaku penanganan verifikasi gagal.

## Sub-fitur: Lihat Detail Pesanan

Menampilkan produk, ukuran box, jumlah box, pilihan topping, dan jadwal pemenuhan.

### Tujuan
Pelanggan melihat rincian pesanan yang sudah terverifikasi agar yakin isi pesanannya benar.
### Selesai bila
- Halaman pesanan menampilkan produk, ukuran box, jumlah box, total pcs, dan satu pilihan topping per baris (Octopus, Keju, atau Campur); tidak ada pilihan Polos/Campur dan tidak ada rincian jumlah komponen topping.
- Jadwal pemenuhan tampil sebagai tanggal dengan format yang jelas dalam Bahasa Indonesia.
- Semua rincian hanya tampil setelah verifikasi berhasil dan tidak dapat diubah oleh pelanggan.

## Sub-fitur: Lihat Status Pesanan

Menampilkan posisi pesanan dan status pembayarannya saat ini.

### Tujuan
Pelanggan melihat posisi pesanannya secara jelas setelah verifikasi berhasil.

### Selesai bila
- Status pesanan yang ditampilkan hanya tiga kemungkinan: **Diproses**, **Selesai**, atau **Dibatalkan**; tidak ada tampilan status Siap Diantar maupun Diantar.
- Status pembayaran (Belum Dibayar/Lunas) ditampilkan terpisah dari status pesanan.
- Keduanya bersifat baca-saja dan tidak dapat diubah pelanggan.
- Bila pesanan berstatus Dibatalkan atau Selesai, tampilan tetap memperlihatkan rincian pesanan tanpa tombol tindakan apa pun.

## Sub-fitur: Penanganan Verifikasi Gagal

Tidak menampilkan detail apa pun saat kode atau nomor tidak cocok, dengan pesan yang selalu umum.

### Tujuan
Menjaga agar percobaan verifikasi yang gagal tidak membocorkan detail atau keberadaan pesanan.
### Selesai bila
- Kode tidak ditemukan, nomor tidak cocok, atau keduanya menghasilkan pesan gagal yang sama dan umum.
- Tidak ada detail pesanan, nama, item, topping, jadwal, status, atau status pembayaran yang ditampilkan saat gagal.
- Percobaan gagal berulang dibatasi dan pelanggan menerima penolakan sementara dengan pesan umum, tanpa petunjuk apakah kode atau nomor terdaftar.

## Task

### 1. Bangun halaman pelacakan dengan form verifikasi tiruan

### 2. Tambahkan pintu masuk pelacakan dari halaman pelanggan

### 3. Tampilkan detail pesanan terverifikasi dari data tiruan

### 4. Tampilkan status pesanan dan status pembayaran

### 5. Tangani verifikasi gagal dengan pesan umum

### 6. Poles tampilan responsif dan teks Bahasa Indonesia

### 7. Siapkan proyek Supabase dan kredensial baca-saja untuk Data Science

Menyiapkan proyek Supabase sebagai PostgreSQL terkelola: membuat proyek, menjalankan skema/migrasi, menyimpan connection string hanya di environment variable backend, dan membuat kredensial serta akses BACA-SAJA khusus Data Science (user/role terbatas atau view read-only atas orders dan order_items). Dokumentasikan kewajiban BACKUP MANUAL berkala beserta prosedur pemulihannya, karena paket Free Supabase tidak menyediakan backup otomatis dan proyek dapat dijeda setelah periode tidak aktif (NFR-08, C-03). Data Science hanya membaca; tidak boleh menulis ke tabel pesanan. Kriteria selesai: koneksi baca-saja terbukti tidak dapat melakukan INSERT/UPDATE/DELETE, prosedur backup manual terdokumentasi, dan tidak ada kredensial di frontend/repo. Acuan: NFR-08, NFR-20, C-03, D-01, DP-01, DP-05.

**Prompt:**

```
Siapkan proyek Supabase untuk aplikasi Sumoyaki: buat proyek, jalankan skema/migrasi (admin_users, orders, order_items, order_status_logs, ai_extraction_drafts), dan simpan connection string hanya pada environment variable backend. Buat kredensial khusus dengan hak BACA-SAJA untuk Data Science (role terbatas atau view read-only atas orders dan order_items dengan kolom topping_option, box_quantity, pieces_per_box). Dokumentasikan prosedur backup manual berkala dan langkah pemulihannya, karena paket Free tidak menyediakan backup otomatis dan proyek dapat dijeda saat tidak aktif. Buktikan hak baca-saja dengan uji INSERT/UPDATE/DELETE yang ditolak, dan tunjukkan bahwa tidak ada kredensial tersimpan di repository atau frontend.
```

### 8. Uji cold start Render dan dokumentasikan waktu tunggu

PIC usulan: M. Shahid Kustiawan. Menggantikan task "Buat tabel varian topping pesanan" yang sudah dipusatkan pada task skema utama. Menguji dampak Render Free (sleep 15 menit, startup ±1 menit) terhadap alur aplikasi sebelum demonstrasi tanpa menetapkan angka timeout baru (Q-28 masih TBD).

**Prompt:**

```
Uji cold start kedua layanan Render (backend Express.js dan Internal AI Service FastAPI) setelah tidak aktif, catat waktu tunggu aktual, dan pastikan UI menampilkan status menunggu yang jelas tanpa membuat permintaan tulis terduplikasi. Dokumentasikan hasilnya dan jangan menetapkan nilai timeout final karena Q-28 masih menunggu keputusan tim.
```

### 9. Buat endpoint verifikasi kode dan nomor WhatsApp

### 10. Buat layanan ambil detail pesanan baca-saja

### 11. Validasi input kode dan format nomor WhatsApp

### 12. Batasi percobaan verifikasi pelanggan (rate limiting wajib MVP)

PIC usulan: M. Shahid Kustiawan. Menerapkan pembatasan percobaan verifikasi pelanggan pada endpoint verifikasi (API-10), bersandar pada endpoint verifikasi kode+nomor dan validasi inputnya — bukan pada penyelesaian halaman detail atau komponen UI. Angka masih USULAN dan belum final: 5 kegagalan per kode pesanan dan 20 kegagalan per IP dalam 15 menit, dilanjutkan cooldown (Q-30). Respons gagal tetap generik (401 TRACKING_VERIFICATION_FAILED) tanpa membedakan kode tidak ada atau nomor salah. Kriteria selesai: percobaan melewati batas ditolak sementara (429), respons tidak membocorkan detail, dan ambang mudah diubah lewat konfigurasi. Acuan: NFR-23, BR-13, NFR-03, AC-36, TS-27, Q-30.

**Prompt:**

```
Terapkan rate limiting pada endpoint verifikasi pelanggan POST /api/v1/public/order-tracking. Gunakan penyimpanan penghitung di server (mis. express-rate-limit dengan store) yang menghitung kegagalan per kode pesanan dan per alamat IP dalam jendela waktu, lalu menerapkan cooldown. Nilai awal 5 kegagalan per kode pesanan dan 20 kegagalan per IP dalam 15 menit HARUS dibaca dari konfigurasi dan ditandai sebagai usulan Q-30 yang belum final dan wajib diuji. Jangan bergantung pada komponen UI atau halaman detail pesanan untuk mengaktifkan pembatasan ini — pembatasan harus berlaku di level endpoint. Respons saat melewati batas memakai 429 dengan pesan generik, dan respons verifikasi gagal tetap tidak membedakan kode tidak ditemukan vs nomor salah. Sertakan uji: percobaan ke-6 untuk kode yang sama ditolak, dan percobaan lintas IP berbeda tetap dihitung terpisah.
```
