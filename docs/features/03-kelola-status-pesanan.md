# Kelola Status Pesanan

Memperbarui posisi tiap pesanan agar progres dan pembayaran selalu terpantau.

## Spesifikasi

### Tujuan
Memperbarui status pesanan dan status pembayaran agar progres serta pembayaran selalu terpantau, dengan status pesanan terdiri dari tiga nilai.

### Selesai bila
- Status pesanan memiliki tiga nilai: `DIPROSES`, `SELESAI`, dan `DIBATALKAN`. Status Siap Diantar dan Diantar tidak ada lagi.
- Pesanan baru tersimpan dengan status awal `DIPROSES` dan `payment_status` awal `BELUM_DIBAYAR`.
- Admin dapat mengubah status dari `DIPROSES` menjadi `SELESAI` setelah pesanan tuntas, atau menjadi `DIBATALKAN` selama pesanan masih `DIPROSES`.
- `SELESAI` dan `DIBATALKAN` bersifat terminal: keduanya tidak dapat diubah lagi, sehingga transisi dari `DIBATALKAN` ke `SELESAI` maupun sebaliknya ditolak.
- Status pembayaran (`BELUM_DIBAYAR`/`LUNAS`) diubah terpisah dari status pesanan dan tetap dapat diperbarui pada pesanan DIBATALKAN tanpa pengelolaan refund.
- Pesanan berstatus `DIBATALKAN` tidak lagi dihitung pada analisis permintaan, tetapi tetap ditampilkan sebagai informasi operasional pada ringkasan status.
- Setiap perubahan status tercatat pada riwayat perubahan status untuk kebutuhan audit internal.

## Sub-fitur: Ubah Status Pesanan

Menggeser status pesanan dari diproses, siap diantar, diantar, hingga selesai.

### Tujuan
Memungkinkan Admin memindahkan pesanan dari status Diproses menjadi Selesai atau Dibatalkan, dengan aturan transisi yang jelas.

### Selesai bila
- Nilai status pesanan yang tersedia hanya `DIPROSES`, `SELESAI`, dan `DIBATALKAN`; pesanan baru tersimpan dengan status awal `DIPROSES`.
- Admin dapat mengubah status dari `DIPROSES` menjadi `SELESAI` setelah pesanan benar-benar tuntas.
- Admin dapat mengubah status dari `DIPROSES` menjadi `DIBATALKAN` selama pesanan belum `SELESAI`.
- Transisi lain ditolak, termasuk `DIBATALKAN` ke `SELESAI` dan `SELESAI` ke `DIBATALKAN`, karena kedua status tersebut bersifat terminal.
- Setiap perubahan status tercatat pada riwayat perubahan status beserta waktunya, Admin yang mengubah, dan alasannya.
- Setelah ditandai DIBATALKAN, pesanan tidak lagi dihitung pada analisis permintaan tetapi tetap tampil sebagai informasi operasional.

## Sub-fitur: Status Pembayaran

Menandai pesanan belum dibayar atau lunas sesuai pembayaran yang diterima.

### Tujuan
Memungkinkan Admin menandai pembayaran pesanan sebagai Belum Dibayar atau Lunas sesuai pembayaran yang diterima.

### Selesai bila
- Pesanan baru memiliki status pembayaran awal Belum Dibayar.
- Admin dapat mengubah status pembayaran menjadi Belum Dibayar atau Lunas pada detail pesanan.
- Status pembayaran terbaru tampil pada detail dan daftar pesanan tanpa mengubah status pesanan.

## Sub-fitur: Batalkan Pesanan

Menandai pesanan sebagai dibatalkan hanya sebelum status Diantar agar tidak lagi dihitung sebagai permintaan.

### Tujuan
Memungkinkan Admin menandai pesanan yang tidak dilanjutkan sebagai Dibatalkan agar tidak dihitung sebagai permintaan.

### Selesai bila
- Admin dapat menandai pesanan sebagai Dibatalkan dari detail pesanan.
- Pesanan berstatus Dibatalkan tetap terlihat dengan penanda status yang jelas dan tidak dihitung pada analisis permintaan, tren, serta rekap produk dan topping.
- Pembatalan pesanan tidak mengubah status pembayaran secara otomatis.

## Sub-fitur: Riwayat Perubahan Status

Mencatat setiap perubahan status pesanan untuk kebutuhan pemeriksaan internal.

### Tujuan
Menyediakan catatan perubahan status pesanan agar Admin dapat memeriksa riwayat progres secara internal.

### Selesai bila
- Detail pesanan menampilkan riwayat perubahan status beserta status sebelum, status sesudah, dan waktu perubahan.
- Setiap perubahan status pesanan yang berhasil menambah satu catatan riwayat baru.
- Riwayat perubahan status dapat dilihat kembali tanpa menampilkan data pribadi pelanggan yang tidak diperlukan.

## Task

### 1. Bangun halaman detail status dengan data tiruan

### 2. Buat kontrol ubah status dengan simulasi error

### 3. Buat kontrol status pembayaran terpisah

### 4. Tampilkan status di daftar pesanan

### 5. Tambahkan aksi batalkan pesanan

### 6. Tampilkan riwayat perubahan status pesanan

### 7. Siapkan deployment backend Express.js ke Render

PIC usulan: M. Shahid Kustiawan. Menggantikan task "Tambahkan kolom status pesanan dan pembayaran" yang sudah tercakup pada skema utama. Deployment backend utama ke Render sebagai layanan terpisah dari Internal AI Service, termasuk environment dan pemeriksaan kesehatan.

**Prompt:**

```
Siapkan konfigurasi deployment backend Express.js ke Render: perintah build/start, variabel environment (connection string Supabase, kredensial layanan AI, URL Internal AI Service), health check, dan catatan batas paket Free (750 instance hours per workspace per bulan, filesystem ephemeral). Pastikan tidak ada file persisten yang bergantung pada penyimpanan lokal Render.
```

### 8. Siapkan deployment Internal AI Service FastAPI ke Render

PIC usulan: Rizya Humaira Badrun atau Anggie Rahmadina Nasution (pembagian spesifik perlu konfirmasi tim). Menggantikan task "Buat tabel riwayat perubahan status" yang sudah tercakup pada skema utama. Layanan FastAPI dideploy terpisah dan hanya dipanggil Express.js.

**Prompt:**

```
Siapkan deployment Internal AI Service (Python + FastAPI) ke Render sebagai layanan terpisah dari backend Express.js: perintah start, variabel environment berisi API key Gemini, endpoint health, dan URL internal yang dipakai Express.js. Pastikan layanan tidak dapat dipanggil langsung oleh frontend dan tidak menyimpan pesanan ke database.
```

### 9. Terapkan status pembayaran awal Belum Dibayar

### 10. Tambahkan status pesanan dan pembayaran ke API

### 11. Buat endpoint ubah status pesanan

### 12. Buat endpoint ubah status pembayaran

### 13. Catat riwayat saat status pesanan berubah

### 14. Buat endpoint riwayat status tanpa PII

### 15. Terapkan pengecualian pesanan Dibatalkan pada metrik permintaan

Menerapkan aturan BR-14 pada seluruh metrik permintaan: total_orders, rekap produk, rekap topping, kombinasi topping, dan tren TIDAK menghitung pesanan berstatus DIBATALKAN. Bedakan secara tegas dari ringkasan status pembayaran (lihat ad588081 / API-16 by_payment_status) yang justru MENGHITUNG pesanan Dibatalkan sesuai Q-36. Baris DIBATALKAN boleh muncul pada by_status sebagai informasi operasional, tetapi tidak masuk metrik permintaan. Kriteria selesai: pada data uji yang memuat pesanan Dibatalkan, angka metrik permintaan tidak berubah ketika pesanan Dibatalkan ditambahkan, sedangkan by_payment_status bertambah. Acuan: BR-14, DS-09, DP-08, Q-36, AC-07, AC-20, AC-28, TS-20.

**Prompt:**

```
Terapkan pengecualian pesanan berstatus DIBATALKAN pada semua query metrik permintaan: total pesanan, rekap produk, rekap topping, kombinasi topping, dan tren. Tambahkan kondisi status != 'DIBATALKAN' pada sumber agregat, bukan filter di sisi tampilan. Pastikan ringkasan status pembayaran TIDAK ikut mengecualikan Dibatalkan (Q-36) — keduanya harus memakai definisi berbeda dan didokumentasikan pada metric_definitions. Uji dengan dataset yang memuat pesanan Dibatalkan: tambahkan sejumlah pesanan Dibatalkan dan buktikan metrik permintaan tidak berubah, sementara by_payment_status bertambah sesuai jumlah tersebut. Laporkan angka sebelum dan sesudah pengujian.
```
