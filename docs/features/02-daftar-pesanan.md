# Daftar Pesanan

Melihat seluruh pesanan di satu tempat serta menemukan pesanan tertentu dengan cepat.

## Spesifikasi

### Tujuan
Memberi Admin satu tempat untuk melihat seluruh pesanan, menemukan pesanan tertentu dengan cepat, membuka rinciannya, dan memperbaiki data yang salah catat tanpa membuat pesanan baru.
### Selesai bila
- Halaman Daftar Pesanan menampilkan semua pesanan yang pernah dicatat beserta ringkasannya (nama pelanggan, kode pesanan, produk dan jumlah box, jadwal pemenuhan, status pesanan, status pembayaran) dan nyaman dibaca di desktop maupun ponsel.
- Status pesanan pada daftar hanya bernilai **Diproses**, **Selesai**, atau **Dibatalkan**; tidak ada status Siap Diantar maupun Diantar.
- Admin dapat mencari pesanan berdasarkan nama pelanggan atau kode pesanan dan menyaring daftar berdasarkan status, rentang tanggal pengantaran, serta status pembayaran, dengan hasil yang sesuai kriteria.
- Admin dapat membuka detail pesanan yang menampilkan produk, ukuran box, jumlah box, total pcs, dan pilihan topping tiap baris (Octopus, Keju, atau Campur); tidak ada rincian jumlah komponen topping.
- Admin dapat memperbaiki data pesanan lewat halaman ubah; kode pesanan tetap sama dan tidak ada pesanan baru yang terbentuk.
- Bila tidak ada pesanan atau tidak ada hasil yang cocok, tampil pesan kosong yang jelas, bukan tabel kosong tanpa keterangan.

## Sub-fitur: Daftar Semua Pesanan

Menampilkan semua pesanan yang pernah dicatat beserta ringkasannya.

### Tujuan
Menampilkan seluruh pesanan yang pernah dicatat dalam satu tampilan ringkas agar Admin dapat memantau semuanya sekaligus.
### Selesai bila
- Setiap baris daftar menampilkan minimal nama pelanggan, kode pesanan, ringkasan produk dan jumlah box, jadwal pemenuhan, status pesanan, serta status pembayaran.
- Semua pesanan yang tersimpan ikut tampil, termasuk pesanan berstatus Dibatalkan dengan penanda yang jelas, dan pesanan terbaru mudah ditemukan.
- Bila belum ada pesanan sama sekali, muncul pesan kosong yang jelas; tampilan daftar tetap nyaman dibaca pada layar ponsel.

## Sub-fitur: Pencarian Pesanan

Mencari pesanan berdasarkan nama pelanggan atau kode pesanan.

### Tujuan
Memudahkan Admin menemukan pesanan tertentu dengan cepat hanya dengan mengetik nama pelanggan atau kode pesanan.
### Selesai bila
- Kolom pencarian menerima nama pelanggan maupun kode pesanan.
- Daftar hanya menampilkan pesanan yang cocok dengan kata kunci; bila tidak ada yang cocok, muncul pesan jelas.
- Menghapus kata kunci mengembalikan daftar ke tampilan semula.

## Sub-fitur: Filter Pesanan

Menyaring pesanan berdasarkan status, tanggal pengantaran, dan status pembayaran.

### Tujuan
Menyaring daftar pesanan agar Admin cepat menemukan pesanan yang dicari.

### Selesai bila
- Filter status menyediakan tiga pilihan: **Diproses**, **Selesai**, dan **Dibatalkan**; tidak ada pilihan Siap Diantar maupun Diantar.
- Filter tanggal pengantaran (rentang) dan filter status pembayaran (`BELUM_DIBAYAR`/`LUNAS`) tetap tersedia.
- Beberapa filter dapat dikombinasikan dan hasilnya hanya memuat pesanan yang memenuhi seluruh kriteria.
- Bila tidak ada pesanan yang cocok, daftar menampilkan pesan kosong yang jelas, bukan tabel kosong tanpa keterangan.
- Filter dapat direset ke kondisi awal tanpa memuat ulang seluruh halaman.

## Sub-fitur: Detail Pesanan

Membuka rincian pesanan termasuk produk, ukuran box, jumlah box, dan pilihan topping tiap baris.

### Tujuan
Membuka satu pesanan untuk memeriksa seluruh rinciannya, termasuk pilihan topping pada tiap baris item.
### Selesai bila
- Detail menampilkan nama pelanggan, nomor WhatsApp, kode pesanan, jadwal pemenuhan, status pesanan, dan status pembayaran.
- Detail menampilkan tiap produk beserta ukuran box, jumlah box, total pcs, dan satu pilihan topping per baris (Octopus, Keju, atau Campur); tidak ada pilihan Polos/Campur maupun rincian jumlah komponen topping.
- Bila tersedia, riwayat perubahan status ikut ditampilkan, dan tersedia tombol menuju halaman ubah pesanan.

## Sub-fitur: Ubah Data Pesanan

Memperbaiki data pesanan yang salah catat tanpa membuat pesanan baru.

### Tujuan
Memungkinkan Admin memperbaiki data pesanan yang salah catat tanpa membuat pesanan baru.
### Selesai bila
- Formulir ubah terisi otomatis dengan data pesanan yang sedang dibuka.
- Setelah disimpan, data pesanan yang sama berubah dan kode pesanan tetap sama; tidak ada pesanan atau kode baru yang terbentuk.
- Bila ada isian tidak valid, muncul pesan per field dan data yang sudah diisi tidak hilang.
- Perubahan status pesanan dan status pembayaran tidak dilakukan melalui halaman ini.

## Task

### 1. Buat halaman daftar pesanan data tiruan

### 2. Tampilkan ringkasan pesanan dan status

### 3. Tambahkan pencarian nama atau kode

### 4. Tambahkan filter status dan tanggal

### 5. Buat halaman detail pesanan data tiruan

### 6. Buat form ubah pesanan data tiruan

### 7. Konfigurasi Prisma Client 7.x dengan @prisma/adapter-pg dan pg ke Supabase

PIC usulan: M. Shahid Kustiawan. Menggantikan task "Siapkan skema dan migrasi pesanan" yang sudah dipusatkan pada task skema utama. Fokus pada lapisan akses data: Prisma Client 7.x, driver adapter @prisma/adapter-pg + pg, connection string dari environment variable.

**Prompt:**

```
Konfigurasikan Prisma Client versi 7.x di backend Express.js memakai driver adapter @prisma/adapter-pg bersama pg untuk koneksi ke PostgreSQL Supabase. Baca connection string dari environment variable, kunci dependency pada major version 7, dan jangan memakai Prisma 8 Release Candidate. Pastikan Prisma hanya menangani akses data dan migrasi; validasi request tetap di Joi.
```

### 8. Buat endpoint daftar pesanan

### 9. Tambahkan pencarian filter endpoint pesanan

### 10. Buat endpoint detail pesanan

### 11. Sertakan riwayat status pada detail

### 12. Buat endpoint ubah pesanan
